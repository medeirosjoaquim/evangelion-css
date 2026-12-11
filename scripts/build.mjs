#!/usr/bin/env node
/* scripts/build.mjs — regenerate css/ (modular source) and dist/ (bundles) from upstream/.
 *
 *   node scripts/build.mjs
 *
 * The upstream files are never edited. Everything under css/components, css/layouts,
 * css/themes.css, css/blocks, css/index.css, css/core.css and dist/ is generated here.
 * Hand-authored files: css/reset.css, css/fonts.css (tools/fetch_fonts.py), docs, demo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSS, emitCSS, splitSelectorList, splitDecls, normText, minifyCSS, tidyDeclarations } from './csskit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UP = path.join(ROOT, 'upstream/src/components/evangelion/styles');
const SITE = path.join(ROOT, 'upstream/site-css');
const OUT = path.join(ROOT, 'css');
const DIST = path.join(ROOT, 'dist');
const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

const ORIGIN = 'Evangelion UI — https://www.ff.bio/ui/evangelion — MIT licensed';
const RULE = '   ──────────────────────────────────────────────────────────────────────';

function banner(title, lines = []) {
  const body = [`   ${title}`, ...lines.map((l) => `   ${l}`)];
  return `/*${RULE}\n${body.join('\n')}\n   Source: ${ORIGIN}\n${RULE} */\n\n`;
}

/* ── 1. classify the rules of evangelion.css ─────────────────────────────── */

const UTIL = /^eu-(stack-xs|stack-sm|stack-md|center|wrap-row|inline-meta|txt-alert|txt-mint|ctrl-row|ctrl-lbl|ctrl-val|harmonics-frame)$/;
const FAMILY = [
  [/^eu-(acc)/, 'accordion'],
  [/^eu-alert/, 'alert'],
  [/^eu-badge$/, 'badge'],
  [/^eu-btn/, 'button'],
  [/^eu-(card-grid|episode-card|ep-|monolith-card|mono-|chamber-)/, 'card'],
  [/^eu-(check|radio)/, 'checkbox-radio'],
  [/^eu-(coll|kv-row)/, 'collapsible'],
  [/^eu-(countdown-chassis|cd-|7seg)/, 'countdown'],
  [/^eu-(field|input|textarea)/, 'input'],
  [/^eu-(life|safety-line)/, 'life-columns'],
  [/^eu-(progress|prog-)/, 'progress'],
  [/^eu-(popover|tooltip|pop-)/, 'popover-tooltip'],
  [/^eu-seg/, 'segmented-control'],
  [/^eu-select/, 'select'],
  [/^eu-slider/, 'slider'],
  [/^eu-switch/, 'switch'],
  [/^eu-(tabs|tablist|tabpanel|tab$)/, 'tabs'],
  [/^eu-(table|td-)/, 'table'],
  [/^eu-toast/, 'toast'],
  [/^eu-toggle/, 'toggle-group'],
  [/^eu-dialog/, 'dialog'],
];

function targetOf(selector, body = '') {
  const s = selector.replace(/\s+/g, ' ');
  if (s === 'body:has(.eva-root)' || s === 'body:has(.eva-root) ::selection' || s === '.eu-shell ::selection' || s === '.eva-root') return 'base';
  if (s === 'body:has(.eva-root) > div[aria-hidden="true"]') return null; // docs-app hack, dropped
  if (/^\.eu-shell(\[data-(theme|halation)[^\]]*\])?$/.test(s)) return 'tokens';
  if (s.startsWith('.eu-shell button:focus-visible') || s.startsWith('.eu-shell :is(') || s.startsWith('.eu-shell a:focus-visible')) return 'base';
  const cls = (s.match(/\.(eu-[a-z0-9-]+)/g) || []).map((c) => c.slice(1));
  if (!cls.length) return 'base';
  const first = cls[0];
  if (UTIL.test(first)) return 'utilities';
  // the reduced-motion lists name one element per component: route by that element
  for (const [re, t] of FAMILY) if (re.test(first)) return t;
  return 'base';
}

/* Split a parsed node into per-target nodes, preserving order. */
function assign(node, ctx = []) {
  if (node.kind === 'comment') return [{ target: '__comment', node }];
  if (node.kind === 'at') {
    if (!node.children) return [{ target: 'base', node }];
    const out = [];
    for (const child of node.children) {
      for (const piece of assign(child)) {
        if (piece.target === '__comment') { out.push({ target: '__comment', node: piece.node, parent: node }); continue; }
        out.push({ target: piece.target, node: { ...node, children: [piece.node] } });
      }
    }
    return out;
  }
  const alts = splitSelectorList(node.selector);
  const groups = new Map();
  for (const alt of alts) {
    const t = targetOf(alt, node.body);
    if (!t) continue;
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push(alt);
  }
  return [...groups].map(([t, list]) => ({ target: t, node: { ...node, selector: list.join(', ') } }));
}

/* ── 2. docs-chrome filtering (selectors that only exist on the docs site) ── */

const DOCS = /^eu-(brand|code-stage|count-pill|crumb-curr|breadcrumb|dir-[a-z-]+|doc-[a-z0-9-]+|hero-[a-z-]+|home-[a-z-]+|inline-switch|install-[a-z-]+|layout|main|mobile-menu-btn|mode-[a-z-]+|overview|post|post-light|post-shade|preview-stage|sample-[a-z-]+|search-[a-z-]+|section-h|side-[a-z-]+|sidebar|theme-[a-z-]+|toc-[a-z-]+|top-nav-btn|topbar|type-[a-z-]+|variant-code|example[a-z-]*|pm-[a-z-]+|pre|file-[a-z-]+|social-link|palette-strip|props-table|prop-[a-z-]+|inline-code|typeset|ts-[a-z-]+)$/;
const isDocsClass = (c) => DOCS.test(c);

function filterComplex(alt, dropped) {
  let out = '';
  let i = 0;
  const open = alt.search(/:(is|where)\(/);
  if (open < 0) {
    const hit = (alt.match(/\.(eu-[a-z0-9-]+)/g) || []).map((c) => c.slice(1)).filter(isDocsClass);
    if (hit.length) { dropped.push(...hit); return null; }
    return alt;
  }
  const head = alt.slice(0, open);
  const name = alt.slice(open + 1, alt.indexOf('(', open));
  let d = 0; let j = alt.indexOf('(', open);
  for (; j < alt.length; j++) { if (alt[j] === '(') d++; else if (alt[j] === ')') { d--; if (d === 0) break; } }
  const inner = alt.slice(alt.indexOf('(', open) + 1, j);
  const tail = alt.slice(j + 1);
  const kept = [];
  for (const item of splitSelectorList(inner)) {
    const r = filterComplex(item, dropped);
    if (r) kept.push(r);
  }
  const tailF = filterComplex(tail, dropped);
  if (tailF === null) return null;
  if (!kept.length) return null; // the group matched only docs chrome: the alternative goes
  if (kept.length === 1 && name === 'is') return head + kept[0] + tailF;
  return head + ':' + name + '(' + kept.join(', ') + ')' + tailF;
}

function filterSelector(selector, dropped) {
  const kept = [];
  for (const alt of splitSelectorList(selector)) {
    const r = filterComplex(alt, dropped);
    if (r) kept.push(r);
  }
  return kept;
}

function wrapLong(selector) {
  // put long :is()/:where() lists on their own lines, several per line, like the upstream source
  return selector.replace(/:(is|where)\(([^()]{70,})\)/g, (m, n, inner) => {
    const items = splitSelectorList(inner);
    const lines = [];
    let line = '  ';
    for (const it of items) {
      if (line.trim() && line.length + it.length + 2 > 96) { lines.push(line.trimEnd()); line = '  '; }
      line += it + ', ';
    }
    if (line.trim()) lines.push(line.trimEnd().replace(/,$/, ''));
    return `:${n}(\n${lines.join('\n')}\n)`;
  });
}

function curate(nodes, dropped) {
  const out = [];
  for (const node of nodes) {
    if (node.kind === 'comment') { out.push(node); continue; }
    if (node.kind === 'at' && node.children) {
      const kids = curate(node.children, dropped);
      if (!kids.some((k) => k.kind !== 'comment')) continue;
      out.push({ ...node, children: kids });
      continue;
    }
    const kept = filterSelector(node.selector, dropped);
    if (!kept.length) continue;
    out.push({ ...node, selector: kept.join(',\n') });
  }
  return trimComments(out);
}
function trimComments(nodes) {
  // drop comments that now have no following rule
  const res = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.kind === 'comment') {
      let j = i + 1;
      while (j < nodes.length && nodes[j].kind === 'comment') j++;
      if (j >= nodes.length) continue; // nothing follows: its rule was removed
      if (!n.text.includes('\n') && nodes[i + 1] && nodes[i + 1].kind === 'comment') continue; // lead-in of a removed rule
    }
    res.push(n);
  }
  return res;
}

/* ── 3. build ────────────────────────────────────────────────────────────── */

const report = { droppedSelectors: [], files: [] };

// --- 3a. tokens / base / utilities / components ---------------------------
const baseSrc = read(path.join(UP, 'evangelion.css'));
const baseNodes = parseCSS(baseSrc).filter((n) => !(n.kind === 'comment' && /EVA-UI · Evangelion Component Library|Scoped strictly under/.test(n.text)));
const buckets = new Map();
const commentsPending = [];
for (const node of baseNodes) {
  if (node.kind === 'comment') { commentsPending.push(node); continue; }
  let pieces = assign(node);
  // the amber theme rule carries both the tokens and the shell layout: split it so the
  // custom properties live in tokens.css and the layout in base.css (same order, same cascade)
  pieces = pieces.flatMap((p) => {
    if (p.target !== 'tokens' || p.node.kind !== 'rule') return [p];
    const chunks = splitDecls(p.node.body);
    const isProp = (c) => /^--[a-zA-Z0-9-]+\s*:/.test(c);
    if (!chunks.some(isProp) || chunks.every(isProp) || chunks.every((c) => c.startsWith('/*') || isProp(c))) return [p];
    const props = [], rest = []; let pending = [];
    for (const c of chunks) { if (c.startsWith('/*')) { pending.push(c); continue; } (isProp(c) ? props : rest).push(...pending, c); pending = []; }
    return [{ target: 'tokens', node: { ...p.node, body: props.join(';\n') + ';' } }, { target: 'base', node: { ...p.node, body: rest.join(';\n') + ';' } }];
  });
  const seen = new Set();
  for (const p of pieces) {
    if (!buckets.has(p.target)) buckets.set(p.target, []);
    if (p.target !== '__comment' && !seen.has(p.target) && commentsPending.length) {
      // a section header comment goes with its first target only
      buckets.get(p.target).push(...commentsPending);
      seen.add(p.target);
    }
    if (p.target !== '__comment') buckets.get(p.target).push(p.node);
  }
  commentsPending.length = 0;
}

// drop docs-chrome names from the micro-interaction / reduced-motion lists
for (const [t, list] of buckets) {
  const dropped = [];
  buckets.set(t, curate(list, dropped));
  for (const d of dropped) report.droppedSelectors.push(`components/${t}: ${d}`);
}

const COMPONENT_INFO = {
  accordion: ['01 · Accordion', 'accordion'],
  alert: ['02 · Alert', 'alert'],
  badge: ['04 · Badge', 'badge'],
  button: ['05 · Button', 'button'],
  card: ['06 · Card — episode card, SOUND ONLY monolith, MAGI chamber', 'card'],
  'checkbox-radio': ['07 · Checkbox & 15 · Radio Group', 'checkbox, radio'],
  collapsible: ['08 · Collapsible', 'collapsible'],
  countdown: ['09 · Countdown chassis, lamps, power boxes and 7-segment digits', 'countdown'],
  input: ['12 · Input & Textarea', 'input'],
  'life-columns': ['13 · LIFE columns (the segmented meter cells Progress, Meter and Level Bars draw)', 'meter, level-bars, progress'],
  progress: ['13 · Progress track', 'progress'],
  'popover-tooltip': ['14 · Popover & 24 · Tooltip', 'popover, tooltip'],
  'segmented-control': ['16 · Segmented Control', 'segmented-control'],
  select: ['17 · Select', 'select'],
  slider: ['18 · Slider', 'slider'],
  switch: ['19 · Switch', 'switch'],
  tabs: ['20 · Tabs', 'tabs'],
  table: ['21 · Table', 'table'],
  toast: ['22 · Toast', 'toast'],
  'toggle-group': ['23 · Toggle & Toggle Group', 'toggle-group'],
  dialog: ['Dialogs', 'dialog, alert-dialog'],
};

const TOKEN_ADDITIONS = `/* ── additions (not in the upstream file) ───────────────────────────────────
   Upstream got these two things from its host app rather than from its CSS:
   the font variables came from next/font (fonts.ts) and the base type context
   came from Tailwind classes on the docs <body> (text-[0.875rem] leading-5
   font-[460] tracking-[-0.00563rem]). Text inside a component that does not
   set its own font inherits them, so they are part of the look. ──────────── */

/* the nine faces. css/fonts.css declares them (self-hosted); a Google Fonts
   <link> with the same family names works just as well. */
:is(.eva-root, .eu-shell) {
  --eva-mincho: "Shippori Mincho B1", "Shippori Mincho B1 Fallback", "Hiragino Mincho ProN", "Yu Mincho", serif;
  --eva-telop: "Barlow Condensed", "Barlow Condensed Fallback", sans-serif;
  --eva-display: "League Gothic", "League Gothic Fallback", sans-serif;
  --eva-serif: "Newsreader", "Newsreader Fallback", Georgia, serif;
  --eva-mono: "Share Tech Mono", "Share Tech Mono Fallback", monospace;
  --eva-wide: "Archivo", "Archivo Fallback", sans-serif;
  --eva-type: "Courier Prime", "Courier Prime Fallback", monospace;
  --eva-geist: "Geist", "Geist Fallback", ui-sans-serif, system-ui, sans-serif;
  --eva-geist-mono: "Geist Mono", "Geist Mono Fallback", ui-monospace, monospace;
}

/* base type context: 14px / 20px Barlow Condensed, weight 460 (the static 500
   face), a hair of negative tracking. Override on .eu-shell if you like. */
.eu-shell {
  font-family: var(--eva-telop), "Barlow Condensed", sans-serif;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 460;
  letter-spacing: -0.00563rem;
  /* the docs <html> carries Tailwind's antialiased and preflight's transparent tap highlight;
     both are inherited, so they belong to the look */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-tap-highlight-color: transparent;
}
`;

const UTIL_ADDITIONS = `/* ── addition (not in the upstream file) ─────────────────────────────────────
   .eu-shell fills the viewport (min-height: 100dvh), as the upstream shell does, because
   upstream is a full-page app. For a panel that should only be as tall as its content: */
.eu-shell.eu-embed {
  min-height: 0;
}
`;

const componentOrder = [...FAMILY.map(([, t]) => t)].filter((t, i, a) => a.indexOf(t) === i);

function emitFile(file, title, lines, nodes, after = '') {
  const body = emitCSS(nodes);
  write(path.join(OUT, file), banner(title, lines) + body + after);
  report.files.push([file, countRules(nodes)]);
}
function countRules(nodes) { return nodes.reduce((n, x) => n + (x.kind === 'at' && x.children ? countRules(x.children) : x.kind === 'rule' ? 1 : 0), 0); }

emitFile('tokens.css', 'Tokens — the four original themes, the fonts and the motion clock', [
  'Every colour a component draws is one of these custom properties, all set on .eu-shell.',
  'Switch theme with data-theme="amber" (default) · "red" · "episode-bw" · "sound-only";',
  'the Modern and Mono looks are layered on top by themes.css via data-fui.',
  'Set data-halation="off" on the shell to turn the glows off (--eu-glow, --eu-alert-glow).',
], buckets.get('tokens'), TOKEN_ADDITIONS);

const BASE_ADDITIONS = `/* ── addition (not in the upstream file) ─────────────────────────────────────
   Upstream fills a few grid cells with a kanji sub-label (.eu-acc-jp, .eu-toast-jp). The slots
   are optional: these rules keep the remaining cells in their columns when they are left out.
   They match only the slot-less markup, so with the slot present nothing changes at all. */
.eu-acc-trigger > .eu-acc-chevron:nth-child(3) {   /* number, title, chevron */
  grid-column: 4;
}
.eu-toast > .eu-toast-msg:nth-child(1) {              /* message, dismiss */
  grid-column: 2;
}
.eu-toast > .eu-toast-x:nth-child(2) {
  grid-column: 3;
}
`;

emitFile('base.css', 'Base — the shell, full-page mode, selection, focus ring and micro-interactions', [
  'Load after css/reset.css and css/tokens.css, before any component.',
  'The body:has(.eva-root) rules are full-page mode: they only apply if you opt in by wrapping',
  'your page in <div class="eva-root">. For an embedded panel, use .eu-shell on its own.',
], buckets.get('base'), BASE_ADDITIONS);

emitFile('utilities.css', 'Utilities — stacks, rows, meta text and control rows', [
  'Small layout helpers the components and the docs demos are built with.',
], buckets.get('utilities'), UTIL_ADDITIONS);

for (const t of componentOrder) {
  const [title, slugs] = COMPONENT_INFO[t];
  emitFile(`components/${t}.css`, `Component · ${title}`, [
    `Components: ${slugs}. Load after css/reset.css, css/tokens.css, css/base.css and css/utilities.css.`,
  ], buckets.get(t) || []);
}

// --- 3b. themes -----------------------------------------------------------
const themesSrc = read(path.join(UP, 'evangelion-themes.css'));
const droppedT = [];
const themesNodes = curate(parseCSS(themesSrc).slice(1), droppedT); // [0] is the upstream file header; the banner replaces it
const themesOut = themesNodes.map((n) => (n.kind === 'rule' ? { ...n, selector: wrapLong(n.selector) } : n.kind === 'at' && n.children ? { ...n, children: n.children.map((c) => (c.kind === 'rule' ? { ...c, selector: wrapLong(c.selector) } : c)) } : n));
for (const d of droppedT) report.droppedSelectors.push(`themes: ${d}`);
emitFile('themes.css', 'Themes — Modern (data-fui) and Mono (data-theme="mono") overrides', [
  'css/tokens.css + css/components/* are the Original theme. This file only overrides them.',
  'Everything is scoped to .eu-shell[data-fui], which the shell carries for the two modern looks:',
  '  data-theme="modern" + data-fui  → Geist on zinc, amber live values, red alarm, blue second series',
  '  data-theme="mono"   + data-fui  → the same in pure greys, no hue, no glow',
  'A theme only restyles: markup, geometry and drawings never change.',
  'Load AFTER css/components/* and css/layouts/*, and BEFORE css/blocks/* (each block file',
  'carries its own theme overrides inline).',
], themesOut);

// --- 3c. dashboard composites (only ever shipped inside the docs site) ----
const DASH = /^eu-(dash[a-z-]*|kpi[a-z-]+|panel[a-z-]*|showcase[a-z-]*|triad-mini|kbd|copy-btn|crumb-btn)$/;
const normSel = (s) => s.replace(/\s+/g, '').replace(/["']/g, '');
const registrySels = new Set();
for (const f of fs.readdirSync(UP)) {
  for (const n of parseCSS(read(path.join(UP, f)))) {
    const walk = (x) => { if (x.kind === 'rule') registrySels.add(normSel(x.selector)); else if (x.children) x.children.forEach(walk); };
    walk(n);
  }
}
const siteNodes = [...parseCSS(read(path.join(SITE, 'eva-base-and-docs.css'))), ...parseCSS(read(path.join(SITE, 'eva-blocks.css')))];
const dashNodes = [];
const dashSeen = new Set();
const dashDropped = [];
for (const node of siteNodes) {
  const visit = (n, wrap) => {
    if (n.kind === 'comment') return;
    if (n.kind === 'at' && n.children) { for (const c of n.children) visit(c, [...wrap, n]); return; }
    if (n.kind !== 'rule') return;
    const kept = [];
    for (const alt of splitSelectorList(n.selector)) {
      const cls = (alt.match(/\.(eu-[a-z0-9-]+)/g) || []).map((c) => c.slice(1));
      const hasDash = cls.some((c) => DASH.test(c));
      const docs = cls.filter(isDocsClass);
      if (!hasDash) continue;
      if (docs.length) { dashDropped.push(`${alt}  (docs: ${docs.join(',')})`); continue; }
      kept.push(alt);
    }
    if (!kept.length) return;
    const key = normSel(kept.join(','));
    if (registrySels.has(key)) return; // already in a registry file
    if (dashSeen.has(key)) return;
    dashSeen.add(key);
    // re-wrap in its at-rules, merging with the previous entry when identical
    const wk = wrap.map((w) => w.prelude.replace(/\s+/g, ' ')).join('|');
    const last = dashNodes[dashNodes.length - 1];
    const rule = { kind: 'rule', selector: kept.join(', ').replace(/\s*([>+~])\s*/g, ' $1 '), body: n.body };
    if (wrap.length && last && last.kind === 'at' && last.prelude.replace(/\s+/g, ' ') === wk) last.children.push(rule);
    else if (wrap.length) dashNodes.push({ kind: 'at', name: wrap[wrap.length - 1].name, prelude: wk.split('|').pop(), children: [rule] });
    else dashNodes.push(rule);
  };
  visit(node, []);
}
write(path.join(OUT, 'layouts/dashboard.css'), banner('Layout · Dashboard composites — 12-column board, KPI tiles, cards, panels, console frames', [
  'These classes build the showcase dashboard out of the components:',
  '  .eu-dash         12-column grid board; children span all 12 unless data-span="6"',
  '  .eu-dash-bar     title bar  ·  .eu-dash-jp  ·  .eu-dash-unit',
  '  .eu-kpi-grid / .eu-kpi-card / .eu-kpi-top / .eu-kpi-jp / .eu-kpi-val[data-tone] / .eu-kpi-sub',
  '  .eu-dash-card / .eu-dash-card-head / .eu-dash-card-title / .eu-dash-card-body / .eu-dash-controls',
  '  .eu-panel / .eu-panel-head      head strip panels',
  '  .eu-showcase-frame / .eu-showcase-chrome  a framed console with a status bar',
  '  .eu-triad-mini  the small MAGI verdict plate  ·  .eu-kbd  ·  .eu-copy-btn  ·  .eu-crumb-btn (card-header action button)',
  'They were only ever shipped inside the docs site (not in the shadcn registry); they are',
  'rescued here from the published stylesheet. Optional: nothing in css/components needs them.',
  'Load after css/components/* and before css/themes.css (themes.css restyles them).',
]) + emitCSS(dashNodes.map(function tidy(n) { return n.kind === 'rule' ? { ...n, body: tidyDeclarations(n.body) } : n.children ? { ...n, children: n.children.map(tidy) } : n; })));
report.files.push(['layouts/dashboard.css', countRules(dashNodes)]);

// --- 3d. blocks: verbatim copies with a provenance header -----------------
const BLOCKS = [
  ['evangelion-alert-flash.css', 'alert-flash.css', '04 · Alert Flash — full-screen alarm card (emergency, danger, alert)'],
  ['evangelion-area-chart.css', 'area-chart.css', '05 · Area Chart — SVG chart card, --ac-* tokens'],
  ['evangelion-charts.css', 'charts.css', '06 · Bar Chart & 07 · Line Chart — share the Area Chart card (--ac-*)'],
  ['evangelion-hex-field.css', 'hex-field.css', '08 · Hex Field — A.T. field monitor chrome (the canvas is drawn by your own code)'],
  ['evangelion-meter.css', 'meter.css', '22 · Progress, 23 · Meter, 24 · Level Bars — tones, sizes, ticks, cells, thresholds'],
  ['evangelion-connectors.css', 'connectors.css', '14 · Connectors — the nerve-connector wall'],
  ['evangelion-emergency.css', 'emergency.css', '17 · Emergency Hex & 18 · Emergency takeover'],
  ['evangelion-flow.css', 'flow.css', '19 · Logic Flow — restyles React Flow (needs @xyflow/react plus blocks/vendor-xyflow.css)'],
  ['evangelion-waveform.css', 'waveform.css', '20 · Waveform — chart chrome (the canvas is drawn by your own code)'],
  ['evangelion-sync.css', 'sync.css', '31 · Stat Tile, 32 · Status Plate, 33 · Phase Plot, 34 · Scope, 35 · Offset Strips, Sync Block'],
  ['evangelion-system-map.css', 'system-map.css', '36 · System Map — extendable system diagram (SVG)'],
];
// The chunk the docs site serves on the /flow route bundles React Flow's base stylesheet with
// the compiled Logic Flow rules. Only the `@layer xyflow { … }` block is React Flow's; the rest
// is already in blocks/flow.css from the registry source.
function xyflowBase() {
  const css = read(path.join(SITE, 'vendor-xyflow.css'));
  const start = css.indexOf('@layer xyflow');
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    const c = css[i];
    if (c === '\\') { i++; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < css.length && css[j] !== c) { if (css[j] === '\\') j++; j++; } i = j; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return css.slice(start, i + 1);
  }
  throw new Error('vendor-xyflow.css: @layer xyflow block not found');
}
// React Flow's own base stylesheet is required by blocks/flow.css. It is third-party (MIT, xyflow)
// and only needed for Logic Flow, so it is vendored as an optional file and not wired into index.css.
write(path.join(OUT, 'blocks/vendor-xyflow.css'), banner('Vendor · React Flow base stylesheet (required by blocks/flow.css)', [
  'The @layer xyflow { … } block of the chunk the docs site serves, which is the @xyflow/react',
  'base stylesheet verbatim (the same chunk also carried the compiled Logic Flow rules,',
  'left out here because blocks/flow.css has them from the registry source).',
  '(MIT License, Copyright (c) 2024 xyflow). It sits in @layer xyflow, so blocks/flow.css wins',
  'without !important. Optional: import it only with the Logic Flow block, or install',
  '@xyflow/react and import its dist/style.css instead.',
]) + xyflowBase().trim() + '\n');
const blockImports = [];
for (const [src, dest, title] of BLOCKS) {
  const body = read(path.join(UP, src));
  write(path.join(OUT, 'blocks', dest), banner(`Block · ${title}`, [
    `Verbatim copy of upstream styles/${src}. Load after css/themes.css and after the components it reuses`,
    '(docs/README.md lists the stylesheets each component and block needs).',
  ]) + body.trim() + '\n');
  blockImports.push(dest);
  report.files.push([`blocks/${dest}`, countRules(parseCSS(body))]);
}

// --- 3e. entry points ------------------------------------------------------
const imports = (list) => list.map((f) => `@import url("./${f}");`).join('\n');
const componentImports = componentOrder.map((t) => `components/${t}.css`);
const order = ['reset.css', 'tokens.css', 'base.css', 'utilities.css', ...componentImports, 'layouts/dashboard.css', 'themes.css'];
write(path.join(OUT, 'index.css'), banner('EVA-UI · full stylesheet (everything)', [
  'Import this one file, or link dist/evangelion.css, to get tokens, reset, every component,',
  'the dashboard layout, both modern themes and all blocks. For a smaller build import only',
  'the layers you need, in this order:',
  '  1. reset.css   2. tokens.css   3. base.css   4. utilities.css',
  '  5. components/*.css   6. layouts/dashboard.css (optional)   7. themes.css   8. blocks/*.css (optional)',
  'Fonts are not included: add css/fonts.css (self-hosted) or a Google Fonts <link> — see README.',
]) + imports(order.concat(blockImports.map((b) => `blocks/${b}`))) + '\n');
write(path.join(OUT, 'core.css'), banner('EVA-UI · core (no blocks)', [
  'Reset, tokens, base, utilities, every control/component, dashboard layout and themes.',
  'Add css/blocks/*.css on top for the telemetry blocks.',
]) + imports(order) + '\n');
write(path.join(OUT, 'blocks.css'), banner('EVA-UI · blocks only', [
  'Telemetry blocks. Requires css/core.css (or index.css minus blocks) to be loaded first.',
]) + imports(blockImports.map((b) => `blocks/${b}`)) + '\n');

// --- 3f. dist bundles ------------------------------------------------------
const layer = (file) => `\n/* ${'═'.repeat(3)} css/${file} ${'═'.repeat(Math.max(3, 70 - file.length))} */\n`;
// strip the per-file banner (a "/* ───…" block that ends with "   ───… */") when concatenating
const stripBanner = (css) => css.replace(/^\/\* ─{20,}\n[\s\S]*?\n   ─{20,} \*\/\n\n/, '');
const bundle = (files, title, desc) => {
  const parts = files.map((f) => layer(f) + stripBanner(read(path.join(OUT, f))));
  const css = `/*${RULE}\n   ${title}\n${desc.map((d) => `   ${d}`).join('\n')}\n   Source: ${ORIGIN}\n${RULE} */\n` + parts.join('\n');
  return css;
};
const resetAndFonts = [];
const full = bundle(['reset.css', 'tokens.css', 'base.css', 'utilities.css', ...componentImports, 'layouts/dashboard.css', 'themes.css', ...blockImports.map((b) => `blocks/${b}`)],
  'EVA-UI · evangelion.css — the complete stylesheet',
  ['Single-file build of css/index.css. Usage:', '  <link rel="stylesheet" href="fonts.css">      (fonts, self-hosted — or use the Google Fonts link in the README)', '  <link rel="stylesheet" href="evangelion.css">', '  <div class="eu-shell" data-theme="amber"> … </div>']);
const core = bundle(['reset.css', 'tokens.css', 'base.css', 'utilities.css', ...componentImports, 'layouts/dashboard.css', 'themes.css'],
  'EVA-UI · evangelion-core.css — tokens, controls, dashboard and themes, without the telemetry blocks',
  ['Single-file build of css/core.css. Add evangelion-blocks.css for the blocks.']);
const blocks = bundle(blockImports.map((b) => `blocks/${b}`), 'EVA-UI · evangelion-blocks.css — telemetry blocks', ['Requires evangelion-core.css.']);
fs.mkdirSync(DIST, { recursive: true });
write(path.join(DIST, 'evangelion.css'), full);
write(path.join(DIST, 'evangelion.min.css'), minifyCSS(full) + '\n');
write(path.join(DIST, 'evangelion-core.css'), core);
write(path.join(DIST, 'evangelion-core.min.css'), minifyCSS(core) + '\n');
write(path.join(DIST, 'evangelion-blocks.css'), blocks);
write(path.join(DIST, 'evangelion-blocks.min.css'), minifyCSS(blocks) + '\n');
write(path.join(DIST, 'fonts.css'), read(path.join(OUT, 'fonts.css')));

// --- 3f'. coverage: nothing lost, nothing invented -------------------------
function flatAlts(nodes, ctx = []) {
  const out = [];
  for (const n of nodes) {
    if (n.kind === 'comment') continue;
    if (n.kind === 'at' && n.children) { out.push(...flatAlts(n.children, [...ctx, n.prelude.replace(/\s+/g, ' ')])); continue; }
    if (n.kind !== 'rule') continue;
    const key = ctx.join('|') + '\u0001' + n.selector.replace(/\s+/g, ' ');
    const decls = splitDecls(n.body).filter((c) => !c.startsWith('/*')).map((d) => d.replace(/\s+/g, ' '));
    out.push({ key, decls, alts: splitSelectorList(n.selector) });
  }
  return out;
}
function coverage(label, original, produced) {
  const o = new Map(), m = new Map();
  const add = (map, e) => { const altKeys = e.alts.map((a) => a.replace(/\s+/g, ' ')); for (const k of altKeys) { const id = e.key.replace(/\s+/g, ' '); const kk = id; if (!map.has(kk)) map.set(kk, []); } };
  // compare per full selector key (selector list may have been split across targets: union decls by alternative)
  const byAlt = (list) => { const map = new Map(); for (const e of list) { const ctxKey = e.key.split('\u0001')[0]; for (const a of e.alts) { const k = ctxKey + '\u0001' + a.replace(/\s+/g, ' '); if (!map.has(k)) map.set(k, new Set()); for (const d of e.decls) map.get(k).add(d); } } return map; };
  // upstream alternatives are compared in their curated form (docs-chrome classes removed)
  const curated = (list) => { const map = new Map(); let dropped = 0; for (const e of list) { const ctxKey = e.key.split('\u0001')[0]; const kept = filterSelector(e.key.split('\u0001')[1], []); if (!kept.length) { dropped++; continue; } for (const a of kept) { const k = ctxKey + '\u0001' + a.replace(/\s+/g, ' '); if (!map.has(k)) map.set(k, new Set()); for (const d of e.decls) map.get(k).add(d); } } return { map, dropped }; };
  const om = curated(original), mm = byAlt(produced);
  let droppedAlts = om.dropped;
  const lost = [], added = [];
  for (const [k, decls] of om.map) {
    const mine = mm.get(k);
    if (!mine) { lost.push([k, [...decls]]); continue; }
    for (const d of decls) if (!mine.has(d)) lost.push([k, [d]]);
  }
  for (const [k, decls] of mm) { const theirs = om.map.get(k); if (!theirs) { added.push([k, [...decls]]); continue; } for (const d of decls) if (!theirs.has(d)) added.push([k, [d]]); }
  console.log(`\ncoverage ${label}: ${om.dropped} docs-chrome alternatives dropped (expected) · ${lost.length} UNEXPECTEDLY LOST · ${added.length} invented`);
  for (const [k, d] of lost) console.log('  LOST  ' + k + '  →  ' + d.join(' ; '));
  for (const [k, d] of added) console.log('  NEW?  ' + k + '  →  ' + d.join(' ; '));
}
const producedBase = [];
// re-assemble in upstream order for the comparison: walk the original nodes and look each up
{
  const all = new Map();
  for (const [t, list] of buckets) for (const e of flatAlts(list)) { const id = e.key; if (!all.has(id)) all.set(id, e); else for (const d of e.decls) { if (!all.get(id).decls.includes(d)) all.get(id).decls.push(d); } }
  producedBase.push(...all.values());
}
coverage('evangelion.css → tokens/base/utilities/components', flatAlts(baseNodes), producedBase);
coverage('evangelion-themes.css → themes.css', flatAlts(parseCSS(themesSrc)), flatAlts(themesNodes));

// --- 3g. report -----------------------------------------------------------
console.log('generated files (rules):');
for (const [f, n] of report.files) console.log(`  ${String(n).padStart(4)}  css/${f}`);
console.log(`\ndocs-chrome selectors removed (${report.droppedSelectors.length}):`);
for (const d of [...new Set(report.droppedSelectors)].sort()) console.log('  - ' + d);
console.log(`\ndashboard rules rescued: ${countRules(dashNodes)}; skipped (docs chrome in the same selector): ${dashDropped.length}`);
for (const d of dashDropped) console.log('  - ' + d);
const kb = (f) => (fs.statSync(path.join(DIST, f)).size / 1024).toFixed(1) + ' KB';
console.log(`\ndist: evangelion.css ${kb('evangelion.css')} · .min ${kb('evangelion.min.css')} · core ${kb('evangelion-core.css')} · core.min ${kb('evangelion-core.min.css')} · blocks ${kb('evangelion-blocks.css')} · blocks.min ${kb('evangelion-blocks.min.css')}`);
