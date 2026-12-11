#!/usr/bin/env node
/* scripts/kitchen-sink.mjs — examples/kitchen-sink.html
 *
 *   node scripts/kitchen-sink.mjs        (after build.mjs, generate.mjs and agents-doc.mjs)
 *
 * One page with everything: live token swatches, type, utilities, the dashboard composites,
 * then all 42 components — a live block wired with the recipes where there is one, and every
 * recorded example. The recorded examples are wired automatically (see `wire()`): the recipes'
 * hooks are added, upstream's stale data-* twins of the ARIA state are dropped so the
 * recipes' aria-* updates show, a native range input is injected into every slider, tooltip
 * pairs are wrapped for the tooltip recipe, and tabs get stub panels for the panels upstream
 * never rendered.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, loadCrawl, previews, parseTitle, mapCanvases, escHtml, ORDER } from './crawl-kit.mjs';
import { BASE_LAYER, LAYER_ORDER, classFiles, classAttrs, depsOf } from './css-index.mjs';
import { cleanHtml, cleanProse, noCJK } from './labels.mjs';
import { reindent } from './reformat.mjs';
import { recipes } from './agents-recipes.mjs';
import { HOOK_CLASSES, components } from './agents-components.mjs';

const ROOT_DIR = ROOT;
const read = (p) => fs.readFileSync(path.join(ROOT_DIR, p), 'utf8');
const PAGE_CSS = read('scripts/kitchen-sink/page.css');
const PAGE_JS = read('scripts/kitchen-sink/page.js');
const amber = loadCrawl('amber');

const CONTROLS = new Set(['accordion', 'alert', 'alert-dialog', 'badge', 'button', 'card', 'checkbox', 'collapsible', 'dialog', 'input', 'popover', 'radio', 'segmented-control', 'select', 'slider', 'switch', 'tabs', 'table', 'toast', 'toggle-group', 'tooltip']);
const CANVAS_LIVE = new Set(['hex-field', 'waveform']);
const MAX_BYTES = 60e3, MAX_EXAMPLES = 4;

/* ── markup helpers ─────────────────────────────────────────────────────── */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'line', 'rect', 'polyline', 'polygon', 'ellipse', 'use', 'stop', 'animate', 'set']);
const TOKENS = /<!--[\s\S]*?-->|<\/?[^>]+>|[^<]+/g;
const getAttr = (attrs, name) => (attrs.match(new RegExp('(?:^|\\s)' + name + '="([^"]*)"', 'i')) || [])[1];
/** the top-level elements of a markup string (text between them is dropped) */
const topLevel = (html) => {
  const out = [];
  let depth = 0, current = null;
  for (const t of html.match(TOKENS) || []) {
    if (t.startsWith('<!--')) { if (current) current.push(t); continue; }
    if (t.startsWith('</')) { depth--; if (current) { current.push(t); if (depth === 0) { out.push(current.join('').trim()); current = null; } } continue; }
    if (t.startsWith('<')) {
      const name = (t.match(/^<([a-zA-Z][\w:-]*)/) || [])[1];
      const selfClosing = t.endsWith('/>') || VOID.has(name);
      if (!current) current = [];
      current.push(t);
      if (selfClosing) { if (depth === 0) { out.push(current.join('').trim()); current = null; } }
      else depth++;
      continue;
    }
    if (current) current.push(t);
  }
  return out;
};
/** ids of recipe markup get a prefix, so several recipes can share a page */
const namespaceIds = (html, prefix) => html.replace(/\b(id|aria-controls|aria-labelledby|aria-describedby|for|aria-owns|data-eu-open|data-eu-backdrop)="([a-zA-Z][\w-]*)"/g, (m, name, value) => (value.startsWith(prefix + '-') ? m : `${name}="${prefix}-${value}"`));

const cssText = fs.readdirSync(path.join(ROOT_DIR, 'css'), { recursive: true }).filter((f) => String(f).endsWith('.css')).map((f) => read('css/' + String(f))).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
/** is this attribute value something a rule reads (or a base value no rule needs)? */
const readByCSS = (name, value) => cssText.includes(`[${name}="${value}"`) || (BASE_VALUE[name] || []).includes(value) || /^(true|false)$/.test(value);
const stripped = new Map();

/* upstream's data-* twins of the ARIA state: the recipes only write aria-*, so these must go */
const STALE = ['data-open', 'data-closed', 'data-checked', 'data-unchecked', 'data-pressed', 'data-highlighted'];

/** wire one recorded preview: hooks, sliders, tooltips, tab stubs */
function wire(html) {
  html = html.replace(/<div class="eu-slider-fill" style="[^"]*width:([\d.]+)%[^"]*"/g, '<div class="eu-slider-fill" style="inset-inline-start: 0; width: $1%"');
  const tooltipIds = new Set([...html.matchAll(/<div class="eu-tooltip"[^>]*\sid="([^"]+)"/g)].map((m) => m[1]));
  const out = [], stack = [];
  let tip = null, tabs = null;
  const push = (frame) => stack.push(frame);
  const parent = () => stack[stack.length - 1];
  for (const token of html.match(TOKENS) || []) {
    if (token.startsWith('<!--')) { out.push(token); continue; }
    if (token.startsWith('</')) {
      const name = token.slice(2, -1).trim().toLowerCase();
      if (tip && tip.phase === 'tooltip' && stack.length === tip.depth && name === tip.tag) { stack.pop(); out.push(token, '</span>'); tip = null; continue; }
      const frame = stack.pop();
      if (tip && tip.phase === 'button' && stack.length === tip.depth - 1) tip.phase = 'afterButton';
      if (tabs && stack.length === tabs.depth) { for (const item of tabs.items) if (!tabs.panels.has(item.controls)) out.push(stubPanel(item)); tabs = null; }
      out.push(token);
      void frame;
      continue;
    }
    if (!token.startsWith('<')) {
      if (tabs && parent() && parent().role === 'tab') tabs.items[tabs.items.length - 1].text += token;
      out.push(token);
      continue;
    }
    const name = (token.match(/^<([a-zA-Z][\w:-]*)/) || [])[1];
    const attrs = token.slice(name.length + 1, token.length - (token.endsWith('/>') ? 2 : 1));
    const classes = new Set((getAttr(attrs, 'class') || '').split(/\s+/).filter(Boolean));
    const role = getAttr(attrs, 'role');
    const selfClosing = token.endsWith('/>') || VOID.has(name);
    let tag = token;
    const add = (str) => { tag = tag.replace(/\s*(\/?>)$/, (m, end) => ' ' + str + (end === '/>' ? ' />' : '>')); };

    // a tooltip that follows its trigger: wrap the pair for the tooltip recipe
    if (tip && tip.phase === 'afterButton' && !(classes.has('eu-tooltip') && getAttr(attrs, 'id') === tip.id)) { out[tip.wrapperIndex] = ''; tip = null; }
    if (!tip && name === 'button' && tooltipIds.has(getAttr(attrs, 'aria-describedby')) && !stack.some((f) => f.classes.has('w-tip'))) {
      tip = { id: getAttr(attrs, 'aria-describedby'), wrapperIndex: out.length, phase: 'button', depth: stack.length + 1, tag: name };
      out.push('<span class="w-tip" data-eu="tooltip">');
    }
    if (tip && tip.phase === 'afterButton' && classes.has('eu-tooltip') && getAttr(attrs, 'id') === tip.id) { tip.phase = 'tooltip'; tip.depth = stack.length + 1; tip.tag = name; }

    for (const stale of STALE) tag = tag.replace(new RegExp('\\s' + stale + '(="[^"]*")?'), '');
    // upstream's own hooks whose value no rule reads (data-level="suboptimal", data-kind="chamber" …)
    for (const m of attrs.matchAll(/\s(data-[a-z-]+)="([^"]*)"/g)) {
      if (m[2] === '' || /^data-(eu|sink|shot)/.test(m[1]) || readByCSS(m[1], m[2])) continue;   // page hooks; an empty value is a presence attribute
      tag = tag.replace(m[0], '');
      stripped.set(m[1] + '=' + m[2], (stripped.get(m[1] + '=' + m[2]) || 0) + 1);
    }
    if (getAttr(attrs, 'data-selected') !== undefined && (getAttr(attrs, 'aria-selected') !== undefined || classes.has('eu-tab') || classes.has('eu-seg-item') || classes.has('eu-tabpanel'))) tag = tag.replace(/\sdata-selected(="[^"]*")?/, '');

    if (classes.has('eu-tabs')) tabs = { depth: stack.length, items: [], panels: new Set() };
    if (tabs && stack.length > tabs.depth && role === 'tab') {
      const id = getAttr(attrs, 'id') || 'tab';
      let controls = getAttr(attrs, 'aria-controls');
      if (!controls) { controls = id + '-panel'; add(`aria-controls="${controls}"`); }
      tabs.items.push({ id, controls, text: '' });
    }
    if (tabs && stack.length > tabs.depth && role === 'tabpanel' && getAttr(attrs, 'id')) tabs.panels.add(getAttr(attrs, 'id'));

    if (!getAttr(attrs, 'data-eu')) {
      if (role === 'radiogroup' && (classes.has('eu-seg') || classes.has('eu-radio-group') || classes.has('eu-cd-lamps'))) add('data-eu="segmented"');
      else if (classes.has('eu-check-group') || classes.has('eu-switch-row')) add('data-eu="check"');
      else if (classes.has('eu-toggle-group')) add('data-eu="press"');
      else if (classes.has('eu-ac-ranges')) add('data-eu="press" data-eu-single');
      else if (classes.has('eu-cb-wrap')) add('data-eu="press"');
      else if (classes.has('eu-chamber-card') && role === 'button') add('data-eu="chamber"');
      else if (classes.has('eu-tabs')) add('data-eu="tabs"');
      else if (classes.has('eu-slider')) add('data-eu="slider"');
      else if ((classes.has('eu-acc-trigger') || (name === 'button' && classes.has('eu-btn') && stack.some((f) => f.classes.has('eu-coll-head')))) && getAttr(attrs, 'aria-controls')) add('data-eu-toggle');
    }
    // a toggle outside a toggle group: its parent becomes the group the press recipe reads
    if (name === 'button' && classes.has('eu-toggle') && getAttr(attrs, 'aria-pressed') !== undefined && !(parent() && parent().press)) {
      const p = parent();
      if (p) { out[p.outIndex] = out[p.outIndex].replace(/\s*(\/?>)$/, ' data-eu="press"$1'); p.press = true; }
    }
    // a slider: a native range input drives fill and thumb (the slider recipe)
    if (classes.has('eu-slider-thumb') && stack.some((f) => f.classes.has('eu-slider'))) {
      const percent = (getAttr(attrs, 'style').match(/inset-inline:calc\(([\d.]+)%/) || getAttr(attrs, 'style').match(/inset-inline-start:\s*([\d.]+)%/) || [])[1] || '0';
      tag = tag.replace(/\sstyle="[^"]*"/, ` style="inset-inline-start: ${percent}%"`);
      const group = [...stack].reverse().find((f) => f.classes.has('eu-slider'));
      out.push(`<input class="w-slider-input" type="range" min="0" max="100" step="1" value="${percent}" aria-label="${escHtml(getAttr(group.attrs, 'aria-label') || 'value')}">`);
    }
    if (!selfClosing) push({ tag: name, attrs, classes, role, outIndex: out.length, press: /data-eu="press"/.test(tag) || !!(parent() && parent().press) });
    out.push(tag);
  }
  return reindent(out.join(''));
}
function stubPanel(item) {
  return `<div class="eu-tabpanel" role="tabpanel" id="${item.controls}" aria-labelledby="${item.id}" tabindex="0" hidden>Panel for “${escHtml(reindent(item.text).trim())}”. Upstream renders only the active panel; the content goes here.</div>`;
}

/* ── per-component touches on the recorded hero, which doubles as the live block ── */
const mark = (html, attr) => html.replace(/^<div /, `<div ${attr} `);
const TWEAKS = {
  'hex-field': (h) => mark(h, 'data-sink-play="atf"')
    .replace(/<div class="eu-atf">/, '<div class="eu-atf" data-sink-mode="operation" data-sink-intensity="67">')
    .replace('<canvas class="eu-atf-canvas"', '<canvas class="eu-atf-canvas" data-sink-live')
    .replace(/<div aria-label="Field mode"/, '<div data-sink-atf-mode aria-label="Field mode"'),
  waveform: (h) => mark(h, 'data-sink-play="wf"')
    .replace(/<div class="eu-wf">/, '<div class="eu-wf" data-sink-phase="0" data-sink-reference="false" data-sink-axis="true">')
    .replace('<canvas class="eu-wf-canvas"', '<canvas class="eu-wf-canvas" data-sink-live'),
  countdown: (h) => mark(h, 'data-sink-play="countdown"').replace(/<svg ([^>]*class="eu-cd-svg"[^>]*)>[\s\S]*?<\/svg>/, '<svg $1 data-eu="countdown"></svg>'),
  progress: (h) => mark(h, 'data-sink-play="progress"'),
  meter: (h) => mark(h, 'data-sink-play="meter"'),
  'level-bars': (h) => mark(h, 'data-sink-play="level"'),
  'alert-flash': (h) => mark(h, 'data-sink-play="alert-flash"')
    .replace(/<div class="eu-af-stage">/, '<div class="eu-af-stage" data-sink-af-box>')
    .replace(/<div aria-label="Alert flash look"/, '<div data-sink-af-mode aria-label="Alert flash look"')
    .replace(/<div aria-label="Word layout"/, '<div data-sink-af-layout aria-label="Word layout"')
    .replace(/<button class="eu-btn" data-variant="emergency" type="button">/, '<button class="eu-btn" data-variant="emergency" type="button" data-sink-af-full>'),
};
/** the recorded previews of a component, wired; the hero may double as the live block */
function recorded(slug, { liveHero = false } = {}) {
  const page = amber.pages[slug];
  const list = previews(slug, page);
  const out = [];
  const rest = list.slice(liveHero ? 1 : 0);
  for (const [i, p] of rest.entries()) {
    if (out.length >= MAX_EXAMPLES) break;
    let html = cleanHtml(p.cap.html);
    if (html.length > MAX_BYTES) { out.push({ skipped: true, p }); continue; }
    html = html.replace(/\beva-(\d+)\b/g, `k-${p.id}-$1`);         // ids: unique across the page
    html = mapCanvases(html, (attrs, n) => `<canvas${attrs} data-shot="../demo/canvas/{theme}/${p.id}-${n}.webp"></canvas>`);
    html = wire(html);
    out.push({ p, html });
  }
  return { blocks: out, total: rest.length };
}

/* ── live blocks from the recipes ───────────────────────────────────────── */
const recipe = (id) => topLevel(cleanHtml(recipes.find((r) => r.id === id).html)).map((h) => namespaceIds(h, 'ks'));
const LIVE = {
  accordion: { note: 'Accordion wired with the expand/collapse recipe', html: () => recipe('expand')[0] },
  collapsible: { note: 'Collapsible wired with the expand/collapse recipe', html: () => recipe('expand')[1] },
  'segmented-control': { note: 'Single-choice recipe: click or arrow keys; emits eu-change', html: () => recipe('single-choice')[0] },
  radio: { note: 'Single-choice recipe: the dot follows aria-checked', html: () => recipe('single-choice')[1] },
  checkbox: { note: 'Checkbox recipe: the ■ indicator follows aria-checked', html: () => recipe('check-switch')[0] },
  switch: { note: 'Switch recipe', html: () => recipe('check-switch')[1] },
  'toggle-group': { note: 'Pressable toggles: free, and one at a time', html: () => recipe('press').join('\n') },
  slider: { note: 'A native range input drives fill and thumb', html: () => recipe('slider')[0] },
  select: { note: 'Combobox and listbox: arrows, Enter, Escape, outside click', html: () => recipe('select')[0] },
  dialog: { note: 'Dialog recipe: focus moves in, Tab stays inside, Escape and backdrop close', html: () => [0, 2, 3].map((i) => recipe('dialog')[i]).join('\n') },
  'alert-dialog': { note: 'The same recipe, emergency variant', html: () => [1, 4, 5].map((i) => recipe('dialog')[i]).join('\n') },
  popover: { note: 'Popover recipe: Escape closes from anywhere', html: () => recipe('popover')[0] },
  tooltip: { note: 'Tooltip recipe: hover and keyboard focus', html: () => recipe('tooltip')[0] },
  card: { note: 'Chamber card: click, Enter or Space cycles the vote', html: () => recipe('card')[0] },
  toast: {
    note: 'Toast recipe: toasts slide in, auto-dismiss, and can be closed',
    html: () => `<div class="sink-toast-demo">
  <div class="eu-wrap-row">
    <button class="eu-btn" data-variant="nominal" type="button" data-sink-toast="mint" data-sink-message="COOLANT FLOOD COMPLETE (96%)">NOMINAL</button>
    <button class="eu-btn" data-variant="primary" type="button" data-sink-toast="amber" data-sink-message="TARGET CLOSING · RANGE 280M">WARNING</button>
    <button class="eu-btn" data-variant="emergency" type="button" data-sink-toast="emergency" data-sink-message="SYNC EXCEEDS 400% · BERSERK">EMERGENCY</button>
  </div>
  <div class="eu-toast-stack" data-eu="toasts" aria-live="polite"></div>
</div>`,
  },
  emergency: { note: 'The recorded takeover replays its ignition sweep whenever it is inserted; Escape or ACKNOWLEDGE closes it', html: () => emergencyBlock() },
};
/** the live heroes: the recorded hero, wired by hand */
for (const slug of ['hex-field', 'waveform', 'countdown', 'progress', 'meter', 'level-bars', 'alert-flash']) {
  LIVE[slug] = {
    liveHero: true,
    note: { 'hex-field': 'The canvas is drawn by this page: the mode switch, the intensity slider and the toggles drive it', waveform: 'The canvas is drawn by this page: the phase slider and the toggles drive it', countdown: 'The digits are drawn by the countdown recipe; the lamps set the tempo, the switches the power supply', progress: 'The demo controls drive the bar: value, tone, label, readout, box, indeterminate', meter: 'Value, label, ticks or segments, box', 'level-bars': 'The threshold slider moves the safety line and recolours the columns; the toggles strip the frame', 'alert-flash': 'The switches rebuild the card through the alert-flash recipe; the button fires it full screen for three seconds' }[slug],
    html: () => {
      const hero = amber.pages[slug] && previews(slug, amber.pages[slug])[0];
      let html = cleanHtml(hero.cap.html).replace(/\beva-(\d+)\b/g, `k-${hero.id}-$1`);
      html = wire(html);
      return TWEAKS[slug](html);
    },
  };
}
function emergencyBlock() {
  const overlay = (amber.overlays.emergency.overlays || []).find((o) => o.html && o.styles && o.styles.length > 100);
  let takeover = cleanHtml(overlay.html).replace(/\beva-(\d+)\b/g, 'k-emergency-$1');
  takeover = takeover
    .replace(/\s+popover="manual"/g, '')                     // the upstream primitive's Popover API toggle: an unopened popover is display:none
    .replace(/\sdata-(open|bloom-cover)="[^"]*"/g, '')
    .replace(/\s--(dialog-stack|keyboard-inset|visual-viewport-height):\s*[^;"<>}]+;?/g, '');   // the upstream primitive's layout variables: a value never crosses a quote or a tag
  noCJK('kitchen-sink emergency', takeover);
  return `<div class="eu-stack-md eu-center" style="max-width: 460px">
  <div class="eu-inline-meta">ALARM STATE: <strong class="eu-txt-mint">CLEAR</strong></div>
  <div class="eu-ctrl-row">
    <button class="eu-btn" data-variant="emergency" type="button" data-sink-emergency>RAISE EMERGENCY</button>
    <button class="eu-btn" data-variant="secondary" type="button" data-sink-emergency>RAISE WITH MESSAGE</button>
  </div>
  <div class="eu-inline-meta">The wall is the recorded 1280 × 900 layout, scaled to cover the viewport.</div>
</div>
<template id="sink-emergency">${takeover}</template>`;
}
/** recorded previews that are only a trigger: the live block replaces them */
const SKIP_RECORDED = new Set(['dialog', 'alert-dialog', 'popover', 'select', 'toast']);

/* ── the page ───────────────────────────────────────────────────────────── */
/** values that are a component's base style: no rule names them; DEFAULT marks the one that is the default */
const DEFAULT = { 'data-variant': 'secondary', 'data-tone': 'default', 'data-power': 'internal', 'data-status': 'ok', 'data-verdict': 'approve', 'data-size': 'md', 'data-state': 'lock', 'data-theme': 'amber', 'data-halation': 'on' };
const BASE_VALUE = { 'data-variant': ['secondary', 'amber', 'warning', 'approved', 'slab'], 'data-tone': ['default'], 'data-theme': ['amber'], 'data-halation': ['on'], 'data-vote': ['approved'], 'data-power': ['internal'], 'data-status': ['ok'], 'data-verdict': ['approve'], 'data-size': ['md'], 'data-state': ['lock'], 'data-kind': ['code'], 'data-dir': ['up'] };
const block = (badge, variant, note, inner, align) => `
    <div class="sink-block">
      <div class="sink-block-head"><span class="eu-badge" data-variant="${variant}">${badge}</span><span class="eu-inline-meta">${note}</span></div>
      <div class="sink-stage"${align ? ` data-sink-align="${align}"` : ''}>${inner}</div>
    </div>`;

function component(slug) {
  const page = amber.pages[slug];
  const { num, en } = parseTitle(page);
  const live = LIVE[slug];
  const { blocks, total } = recorded(slug, { liveHero: !!live?.liveHero });
  const markup = previews(slug, page).map((p) => p.cap.html).join('\n');
  const deps = depsOf(markup);
  // what the CSS reads for this component: the attributes on the classes styled by the stylesheets of its own
  // documented classes (the reference entry's class list) — not those of the demo controls around it
  const own = new Set();
  for (const [sel] of components[slug]?.classes || []) {
    for (const [, cls] of sel.matchAll(/\.([\w-]+)/g)) for (const f of classFiles.get(cls) || []) if (!BASE_LAYER.includes(f) && f !== 'layouts/dashboard.css' && f !== 'themes.css' && !(f === 'blocks/connectors.css' && slug !== 'connectors')) own.add(f);   // the connectors block layers over controls; its attributes belong to its own section
  }
  const attrMap = new Map();
  for (const [cls, files] of classFiles) {
    if (![...files].some((d) => own.has(d))) continue;
    for (const [name, vals] of classAttrs.get(cls) || []) {
      if (['data-fui', 'data-theme', 'data-halation', 'aria-hidden'].includes(name)) continue;
      if (!attrMap.has(name)) attrMap.set(name, new Map());
      for (const [v, on] of vals) attrMap.get(name).set(v, new Set([...(attrMap.get(name).get(v) || []), ...on]));
    }
  }
  const chips = [...attrMap].sort().map(([name, vals]) => {
    const values = [...vals.keys()];
    const valued = values.filter((v) => v !== '').map((v) => v.replace(/^[=^$*~|]+/, '').replace(/"/g, ''));
    const bare = values.includes('');
    const how = name === 'disabled' || name === 'hidden' ? 'boolean attribute'
      : /^aria-(expanded|selected|checked|pressed)$/.test(name) ? '"true" | "false"'
      : [...new Set([...valued, ...(BASE_VALUE[name] || [])])].map((v) => (DEFAULT[name] === v && !valued.includes(v) && v !== 'default' ? v + ' (default)' : v)).join(' · ') + (bare ? (valued.length ? ' · or present alone' : 'present / absent') : '');
    return `<span class="sink-state"><span class="eu-badge" data-variant="amber">${name}</span><code>${escHtml(how)}</code></span>`;
  }).join('\n          ');
  const files = deps.map((d) => `<code>${escHtml(d.replace(/^(components|blocks|layouts)\//, ''))}</code>`).join(' ');
  const liveHtml = live ? block('LIVE', 'mint', live.note, live.html()) : '';
  const examples = blocks.filter((b) => !b.skipped).map(({ p, html }) => block(live?.liveHero ? 'EXAMPLE' : 'WIRED', live?.liveHero ? 'amber' : 'blue', `${escHtml(prose(p.title))}${p.desc ? ' — ' + escHtml(prose(p.desc)) : ''}`, html, CANVAS_LIVE.has(slug) || slug === 'connectors' || slug === 'sync-block' ? 'stretch' : '')).join('');
  const skipped = blocks.filter((b) => b.skipped).length + Math.max(0, total - blocks.length);
  const more = skipped ? `<div class="sink-more">+${skipped} more example${skipped > 1 ? 's' : ''} in <a href="./${slug}.html">examples/${slug}.html</a>${live?.liveHero ? '' : ' (the first one is shown above)'}</div>` : '';
  return `
  <section class="eu-dash-card sink-section" id="k-${slug}">
    <div class="eu-dash-card-head">
      <span class="eu-dash-card-title">${escHtml(num)} · ${escHtml(en)}</span>
      <span class="eu-inline-meta">${files} · <a href="./${slug}.html">examples/${slug}.html</a> · <a href="../docs/components/${slug}.md">notes</a></span>
    </div>
    <div class="eu-dash-card-body eu-stack-md">
      <div class="eu-inline-meta">${escHtml(prose(page.notes?.[0]))}</div>
      ${chips ? `<div class="sink-chips">${chips}</div>` : `<div class="eu-inline-meta">No <code>data-*</code> state to set: the stylesheet reads structure and pseudo-classes only.</div>`}
      ${liveHtml}${examples}${more}
    </div>
  </section>`;
}
const prose = (text) => cleanProse(String(text ?? '').replace(/\s+/g, ' ').trim());

/* basics: tokens, type, utilities, dashboard */
const TOKEN_GROUPS = [
  { root: '.eu-shell', title: 'SHELL · the --eu-* tokens every component reads (Original values; Modern and Mono redefine them)', file: 'css/tokens.css', prefix: '--eu-' },
  { root: '.eu-shell', title: 'MODERN & MONO · the --fx-* set (only defined with data-fui)', file: 'css/themes.css', prefix: '--fx-' },
  { root: '.eu-ac', title: 'CHART CARD · --ac-*', file: 'css/blocks/area-chart.css', prefix: '--ac-' },
  { root: '.eu-bc', title: 'BAR & LINE CHART · --chart-*', file: 'css/blocks/charts.css', prefix: '--chart-' },
  { root: '.eu-mtr', title: 'PROGRESS · METER · LEVEL BARS · --mtr-*', file: 'css/blocks/meter.css', prefix: '--mtr-' },
  { root: '.eu-wf', title: 'WAVEFORM · --wf-*', file: 'css/blocks/waveform.css', prefix: '--wf-' },
  { root: '.eu-cb', title: 'CONNECTOR WALL · --cb-*', file: 'css/blocks/connectors.css', prefix: '--cb-' },
  { root: '.eu-countdown-chassis', title: 'COUNTDOWN · --cd-*', file: 'css/components/countdown.css', prefix: '--cd-' },
  { root: '.eu-af', title: 'ALERT FLASH · --af-*', file: 'css/blocks/alert-flash.css', prefix: '--af-' },
  { root: '.eu-hex', tag: 'svg', title: 'EMERGENCY TILE · --hex-*', file: 'css/blocks/emergency.css', prefix: '--hex-' },
  { root: '.eu-emg', title: 'EMERGENCY TAKEOVER · --emg-*', file: 'css/blocks/emergency.css', prefix: '--emg-' },
  { root: '.eu-sync', title: 'SYNCHRONIZATION · --sy-*', file: 'css/blocks/sync.css', prefix: '--sy-' },
  { root: '.eu-sysmap', title: 'SYSTEM MAP · --sm-*', file: 'css/blocks/system-map.css', prefix: '--sm-' },
  { root: '.eu-flow', title: 'LOGIC FLOW · --eu-flow-*', file: 'css/blocks/flow.css', prefix: '--eu-flow-' },
  { root: '.eu-dash', title: 'DASHBOARD · --dash-gap', file: 'css/layouts/dashboard.css', prefix: '--dash-' },
].map((group) => ({ ...group, tokens: [...new Set([...read(group.file).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]).filter((t) => t.startsWith(group.prefix)))] })).filter((group) => group.tokens.length);

const basics = {
  tokens: `<div class="sink-block"><div class="sink-block-head"><span class="eu-badge" data-variant="mint">LIVE</span><span class="eu-inline-meta">read from the shell as you switch themes</span></div><div id="sink-token-grid" class="sink-swatches"></div></div>`,
  type: `<div class="sink-block"><div class="sink-block-head"><span class="eu-badge" data-variant="amber">EXAMPLE</span><span class="eu-inline-meta">the nine font variables; the shell itself is 14px / 20px at weight 460</span></div>
  <div class="sink-type"><code>--eva-telop · Barlow Condensed</code><div style="font-family: var(--eva-telop), sans-serif; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase">Active time remaining 04:58 — Pattern Blue detected</div></div>
  <div class="sink-type"><code>--eva-mono · Share Tech Mono</code><div style="font-family: var(--eva-mono), monospace; font-weight: 400; font-size: 16px">Sync ratio 73.4% · worst offset +134.0 ms · limit ±30°</div></div>
  <div class="sink-type"><code>--eva-mincho · Shippori Mincho B1</code><div style="font-family: var(--eva-mincho), serif; font-weight: 800">Alarm · Tactical board · Absolute terror</div></div>
  <div class="sink-type"><code>--eva-display · League Gothic</code><div style="font-family: var(--eva-display), sans-serif; font-size: 44px">01 04:58 400%</div></div>
  <div class="sink-type"><code>--eva-serif · Newsreader</code><div style="font-family: var(--eva-serif), Georgia, serif; font-weight: 700">Episode: 01 — Angel Attack</div></div>
  <div class="sink-type"><code>--eva-wide · Archivo</code><div style="font-family: var(--eva-wide), sans-serif; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; font-size: 13px">Modern and Mono set their small labels in this</div></div>
  <div class="sink-type"><code>--eva-type · Courier Prime</code><div style="font-family: var(--eva-type), monospace">LDA #$04 / STA $1F22 / SEI — program logic listing</div></div>
  <div class="sink-type"><code>--eva-geist · Geist</code><div style="font-family: var(--eva-geist), ui-sans-serif, system-ui, sans-serif; font-weight: 600">Everything in Modern and Mono</div></div>
  <div class="sink-type"><code>--eva-geist-mono · Geist Mono</code><div style="font-family: var(--eva-geist-mono), ui-monospace, monospace">Readouts in Modern and Mono</div></div>
</div>`,
  utilities: `<div class="sink-block"><div class="sink-block-head"><span class="eu-badge" data-variant="amber">EXAMPLE</span><span class="eu-inline-meta">css/utilities.css</span></div>
  <div class="sink-stage" data-sink-align="stretch">
    <div class="eu-stack-md" style="max-width: 520px; padding: 16px">
      <div class="eu-stack-xs"><span class="eu-inline-meta">.eu-stack-xs · 6px gap</span><span class="eu-inline-meta">second item</span></div>
      <div class="eu-stack-sm"><span class="eu-inline-meta">.eu-stack-sm · 10px gap</span><span class="eu-inline-meta">second item</span></div>
      <div class="eu-stack-md eu-center"><span class="eu-inline-meta">.eu-stack-md.eu-center · centred</span><button class="eu-btn" data-variant="secondary" type="button">BUTTON</button></div>
      <div class="eu-wrap-row"><span class="eu-inline-meta">.eu-wrap-row</span><span class="eu-badge" data-variant="mint">NOMINAL</span><button class="eu-toggle" type="button" aria-pressed="true">ON</button><button class="eu-toggle" type="button" aria-pressed="false">OFF</button></div>
      <div class="eu-inline-meta">.eu-inline-meta with a value: SEATED <strong>62/95</strong> · <span class="eu-txt-mint">.eu-txt-mint</span> · <span class="eu-txt-alert">.eu-txt-alert</span></div>
      <div class="eu-ctrl-row"><span class="eu-ctrl-lbl">.eu-ctrl-lbl</span><span class="eu-badge" data-variant="amber">control</span><span class="eu-ctrl-val">.eu-ctrl-val</span></div>
      <div class="eu-kbd">⌘K</div>
      <div class="eu-wrap-row"><button class="eu-copy-btn" type="button">COPY</button><button class="eu-crumb-btn" type="button">DOCS ↗</button></div>
    </div>
  </div>
</div>`,
  dashboard: `<div class="sink-block"><div class="sink-block-head"><span class="eu-badge" data-variant="amber">EXAMPLE</span><span class="eu-inline-meta">css/layouts/dashboard.css — the showcase composites</span></div>
  <div class="sink-stage" data-sink-align="stretch">
    <div class="eu-dash">
      <div class="eu-dash-bar">
        <div class="eu-dash-bar-left"><span class="eu-dash-jp">TACTICAL BOARD</span><span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span></div>
        <div class="eu-dash-bar-right">
          <div class="eu-seg" role="radiogroup" aria-label="Combat alert level" data-eu="segmented">
            <button class="eu-seg-item" role="radio" type="button" aria-checked="true">STANDBY</button>
            <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">CRITICAL</button>
          </div>
          <button class="eu-btn" data-variant="emergency" type="button" data-sink-toast="emergency" data-sink-message="EMERGENCY OVERRIDE ACCEPTED">EMERGENCY</button>
        </div>
      </div>
      <div class="eu-kpi-grid">
        <div class="eu-kpi-card"><div class="eu-kpi-top"><span>SYNCHRO RATIO</span></div><div class="eu-kpi-val" data-tone="mint">73.4%</div><div class="eu-kpi-sub">A10 TRIM +12</div></div>
        <div class="eu-kpi-card"><div class="eu-kpi-top"><span>A.T. NEUTRALIZATION</span></div><div class="eu-kpi-val" data-tone="amber">63%</div><div class="eu-kpi-sub">COUNTER 74 KU</div></div>
        <div class="eu-kpi-card"><div class="eu-kpi-top"><span>HOSTILE TARGET</span></div><div class="eu-kpi-val" data-tone="blue">364 M</div><div class="eu-kpi-sub">ENTITY-IX // SERAPHIM-TYPE</div></div>
        <div class="eu-kpi-card"><div class="eu-kpi-top"><span>PLUG DEPTH</span></div><div class="eu-kpi-val" data-tone="alert">−17.6</div><div class="eu-kpi-sub">TOXICITY 67% · LCL 99.98%</div></div>
      </div>
      <div class="eu-dash-card" data-span="6">
        <div class="eu-dash-card-head"><span class="eu-dash-card-title">SECTOR TELEMETRY</span><button class="eu-crumb-btn" type="button">DETAILS ↗</button></div>
        <div class="eu-dash-card-body eu-stack-md">
          <div class="eu-table-wrap">
            <table class="eu-table">
              <thead><tr><th>CODE</th><th>SECTOR</th><th>STATUS</th></tr></thead>
              <tbody>
                <tr><td class="eu-td-mono">K4-01</td><td>CRANIAL / A10 LINK</td><td><span class="eu-badge" data-variant="mint">NOMINAL</span></td></tr>
                <tr><td class="eu-td-mono">K4-03</td><td>PORT RESTRAINT PYLON</td><td><span class="eu-badge" data-variant="emergency">CRITICAL</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="eu-dash-controls">
          <div class="eu-stack-xs">
            <label class="eu-switch-row" data-eu="check"><div><div class="eu-check-label">AUTO SWEEP</div></div><button class="eu-switch" role="switch" type="button" aria-checked="true"><span class="eu-switch-thumb"></span></button></label>
          </div>
          <div class="eu-dash-switch-bar"><span class="eu-inline-meta">SWEEP <strong>ON</strong></span><button class="eu-btn" data-variant="secondary" type="button">RUN NOW</button></div>
        </div>
      </div>
      <div class="eu-dash-card" data-span="6">
        <div class="eu-dash-card-head"><span class="eu-dash-card-title">TRIAD CONSENSUS</span></div>
        <div class="eu-dash-card-body eu-stack-sm">
          <div class="eu-panel"><div class="eu-panel-head">.eu-panel-head</div><div style="padding: 12px" class="eu-stack-xs">
            <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" style="text-align: left; width: 100%">THALAMUS·1 · NOMINAL · LOAD 71%</button>
            <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" style="text-align: left; width: 100%">CORTEX·2 · DEGRADED · LOAD 88%</button>
          </div></div>
        </div>
      </div>
      <div class="eu-showcase-frame">
        <div class="eu-showcase-chrome"><div class="eu-showcase-chrome-left"><span class="eu-showcase-dot"></span><span>SHOWCASE FRAME</span></div><div class="eu-showcase-chrome-right">.eu-showcase-frame · .eu-showcase-chrome</div></div>
        <div class="eu-stack-md eu-center" style="padding: 20px"><div class="eu-harmonics-frame" style="width: 100%; max-width: 480px"></div></div>
      </div>
    </div>
  </div>
</div>`,
};

const nav = (title, ids) => `      <h2>${title}</h2>\n${ids.map(([id, label]) => `      <a href="#${id}">${escHtml(label)}</a>`).join('\n')}`;
const componentLabel = (slug) => { const { num, en } = parseTitle(amber.pages[slug]); return `${num} ${en}`; };
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EVA-UI · kitchen sink</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../dist/fonts.css">
<link rel="stylesheet" href="../dist/evangelion.css">
<link rel="stylesheet" href="../css/blocks/vendor-xyflow.css">
<style>
${recipes.map((r) => r.css || '').join('\n')}
${PAGE_CSS}
/* the colours the two canvases on this page read, named as upstream's waveform component names them */
.eu-shell {
  --wf-bg: transparent;
  --wf-rail: var(--eu-ink);
  --wf-scale: var(--eu-muted);
  --wf-ref-1: var(--eu-ink);
  --wf-main-1: #4c7cff;
  --wf-main-2: #d84eb4;
  --wf-main-3: #f86024;
}
.eu-shell[data-fui] {
  --wf-main-1: var(--fx-blue);
  --wf-main-2: var(--fx-grey);
  --wf-main-3: var(--fx-yellow);
}
.sink-stage a { color: var(--eu-accent); }
.sink-dash-card-title a, .sink-inline-links a { color: var(--eu-accent); }
.sink-main a { color: var(--eu-accent); }
</style>
<script type="application/json" id="sink-token-groups">${JSON.stringify(TOKEN_GROUPS)}</script>
</head>
<body>
<div class="eva-root">
  <div class="eu-shell" id="console" data-theme="amber" data-halation="on">
    <header class="eu-dash-bar sink-bar">
      <div class="eu-dash-bar-left">
        <span class="eu-dash-jp">KITCHEN SINK</span>
        <span class="eu-dash-unit">EVERY COMPONENT · EVERY EXAMPLE · WIRED</span>
      </div>
      <div class="eu-dash-bar-right">
        <label class="sink-halation" data-eu="check"><span class="eu-inline-meta">HALATION</span><button class="eu-switch" role="switch" type="button" aria-checked="true" data-sink-halation><span class="eu-switch-thumb"></span></button></label>
        <div class="eu-seg" role="radiogroup" aria-label="Theme" data-eu="segmented" data-eu-theme>
          <button class="eu-seg-item" role="radio" type="button" aria-checked="true" data-eu-value="original">ORIGINAL</button>
          <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="modern">MODERN</button>
          <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="mono">MONO</button>
        </div>
      </div>
    </header>
    <div class="sink-layout">
      <nav class="sink-nav" aria-label="On this page">
${nav('BASICS', [['k-tokens', 'Tokens'], ['k-type', 'Type'], ['k-utilities', 'Utilities'], ['k-dashboard', 'Dashboard']])}
${nav('CONTROLS', [...CONTROLS].map((slug) => [`k-${slug}`, componentLabel(slug)]))}
${nav('TELEMETRY', ORDER.filter((slug) => !CONTROLS.has(slug)).map((slug) => [`k-${slug}`, componentLabel(slug)]))}
      </nav>
      <main class="sink-main">
        <div class="sink-intro">
          <div class="eu-inline-meta">EVANGELION CSS · KITCHEN SINK</div>
          <p>Everything the library ships, on one page: the tokens, the type, the utilities, the dashboard composites, then all 41 components and the Sync Block.
          Blocks marked <strong>LIVE</strong> are wired with the recipes from <a href="../AGENTS.md">AGENTS.md</a>; blocks marked <strong>WIRED</strong> are the recorded upstream markup, wired the same way;
          <strong>EXAMPLE</strong> blocks are static. The two canvases are drawn by this page's own code to show where your drawing goes.
          Switch the theme above — everything follows, including the swatches. Start every static server at the repository root:
          <code>python3 -m http.server 8080</code>, then open <code>/examples/kitchen-sink.html</code>.</p>
        </div>
        <section class="eu-dash-card sink-section" id="k-tokens">
          <div class="eu-dash-card-head"><span class="eu-dash-card-title">TOKENS</span><span class="eu-inline-meta">css/tokens.css · css/themes.css · each component's root rule</span></div>
          ${basics.tokens}
        </section>
        <section class="eu-dash-card sink-section" id="k-type">
          <div class="eu-dash-card-head"><span class="eu-dash-card-title">TYPE</span><span class="eu-inline-meta">the --eva-* font variables</span></div>
          ${basics.type}
        </section>
        <section class="eu-dash-card sink-section" id="k-utilities">
          <div class="eu-dash-card-head"><span class="eu-dash-card-title">UTILITIES</span><span class="eu-inline-meta">stacks, rows, meta text, control rows, small atoms</span></div>
          ${basics.utilities}
        </section>
        <section class="eu-dash-card sink-section" id="k-dashboard">
          <div class="eu-dash-card-head"><span class="eu-dash-card-title">DASHBOARD COMPOSITES</span><span class="eu-inline-meta">css/layouts/dashboard.css</span></div>
          ${basics.dashboard}
        </section>
${ORDER.map(component).join('\n')}
        <div class="sink-footer">Evangelion CSS · kitchen sink · generated by <code>scripts/kitchen-sink.mjs</code> from the recorded upstream examples and the wiring recipes.
        Every class and attribute on this page is checked against the stylesheet. Upstream: <a href="https://www.ff.bio/ui/evangelion">ff.bio/ui/evangelion</a> (MIT).</div>
      </main>
    </div>
  </div>
</div>
<script>
${recipes.map((r) => `// ── ${r.title} ${'─'.repeat(Math.max(0, 60 - r.title.length))}\n${r.js.trim()}`).join('\n\n')}
</script>
<script>
${PAGE_JS}
</script>
</body>
</html>
`;

/* ── lint: what the page names must exist in the stylesheet ────────────────── */
const cssClasses = new Set([...cssText.matchAll(/\.(eu-[a-z0-9_-]*[a-z0-9])/g)].map((m) => m[1]));
const errors = [];
for (const m of page.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (/^eu-/.test(c) && !cssClasses.has(c) && !HOOK_CLASSES.has(c)) errors.push(`class .${c} is not in the stylesheet`);
for (const m of page.matchAll(/\s(data-[a-z-]+)="([^"]*)"/g)) {
  if (/^data-(eu|sink|shot|theme-choice)/.test(m[1]) || m[2] === '') continue;   // page hooks; presence-only attributes
  if (!cssText.includes(`[${m[1]}`)) errors.push(`[${m[1]}] is not read by any rule`);
  else if (!readByCSS(m[1], m[2])) errors.push(`[${m[1]}="${m[2]}"] — no rule has that value`);
}
for (const m of page.matchAll(/\s(data-[a-z-]+)(?=[\s>])/g)) if (!/^data-(eu|sink|shot)/.test(m[1]) && !cssText.includes(`[${m[1]}`)) errors.push(`[${m[1]}] is not read by any rule`);
const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) errors.push(`duplicate id "${id}"`);
noCJK('examples/kitchen-sink.html', page);
if (errors.length) { console.log('kitchen-sink lint:'); for (const e of [...new Set(errors)]) console.log('  ✗ ' + e); process.exit(1); }

fs.writeFileSync(path.join(ROOT_DIR, 'examples/kitchen-sink.html'), page);
console.log(`examples/kitchen-sink.html  ${(page.length / 1024).toFixed(0)} KB · ${ORDER.length} components · ${TOKEN_GROUPS.length} token groups · lint ✓`);
if (stripped.size) console.log('upstream hook values no rule reads, dropped from the wired markup: ' + [...stripped.keys()].sort().join(', '));
