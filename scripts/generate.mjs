#!/usr/bin/env node
/* scripts/generate.mjs — generate the developer-facing output from the reference crawl:
 *   examples/<slug>.html   copy-paste markup, one file per component
 *   demo/index.html        a static gallery with a theme switch (no build step)
 *   docs/components/*.md   per-component reference: stylesheets, state contract, markup, upstream API
 *
 *   node scripts/generate.mjs        (needs tools/crawl/{amber,modern,mono}; see tools/crawl.js)
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, loadCrawl, previews, parseTitle, mapCanvases, escHtml, commentSafe, ORDER } from './crawl-kit.mjs';
import { parseCSS, splitSelectorList } from './csskit.mjs';
import { cleanHtml, cleanProse, noCJK } from './labels.mjs';

import { BASE_LAYER, LAYER_ORDER, layerRank, classFiles, classAttrs, classPseudo, classesIn, depsOf, attrsOf, pseudosOf } from './css-index.mjs';

/* ── the recorded crawl → English-only markup ── */
// Upstream's headless primitives (Base UI) show/hide popups with the Popover API: a `popover`
// attribute keeps the element display:none until showPopover() is called. The CSS never reads it,
// so the static examples drop it — showing and hiding is left to whatever wires the component.
const cleanRuntime = (html) => html.replace(/\s+popover="manual"/g, '');
/** ids recorded as eva-N get a per-snippet prefix, so several snippets can share a page */
const namespaceIds = (html, prefix) => (prefix ? html.replace(/\beva-(\d+)\b/g, `${prefix}-$1`) : html);
/** English-only markup — the kanji sub-labels upstream fills in are left out or replaced — re-indented */
const markup = (html, prefix) => namespaceIds(cleanHtml(cleanRuntime(html)), prefix);
/** source code (TSX usage blocks): the same cleaning, formatting untouched */
const code = (src) => cleanHtml(cleanRuntime(String(src)), { reindent: false });
const prose = (text) => cleanProse(String(text ?? '').replace(/\s+/g, ' ').trim());
/** the recorded open-state markup of a page (dialogs, popovers, selects, tooltips, toasts) */
const overlayHtml = (page, overlays) => ((overlays[page.slug] || {}).overlays || []).filter((o) => o.html && o.styles && o.styles.length <= 60).map((o) => cleanRuntime(o.html)).join('\n');

/* ── reference data ── */
const amber = loadCrawl('amber');
const themes = { amber, modern: loadCrawl('modern'), mono: loadCrawl('mono') };
const CANVAS = new Set(['hex-field', 'waveform']);
const THIRD_PARTY = new Set(['flow']);
const SVG_DRAWN = new Set(['area-chart', 'bar-chart', 'line-chart', 'connectors', 'countdown', 'emergency-hex', 'stat-tile', 'status-plate', 'phase-plot', 'scope', 'offset-strips', 'sync-block', 'system-map']);
const kindOf = (slug) => (THIRD_PARTY.has(slug) ? 'third-party' : CANVAS.has(slug) ? 'canvas' : SVG_DRAWN.has(slug) ? 'svg' : 'markup');

/* ── 1. examples/<slug>.html ─────────────────────────────────────────────── */
const EX = path.join(ROOT, 'examples');
fs.rmSync(EX, { recursive: true, force: true });
fs.mkdirSync(EX, { recursive: true });
const keepCanvas = (html, note) => mapCanvases(html, (attrs, i) => `${i === 0 ? `<!-- ${note} -->\n` : ''}<canvas${attrs}></canvas>`);

for (const slug of ORDER) {
  const page = amber.pages[slug];
  if (!page) continue;
  const { num, en } = parseTitle(page);
  const list = previews(slug, page);
  const all = list.map((p) => p.cap.html).join('\n') + '\n' + overlayHtml(page, amber.overlays);
  const deps = depsOf(all);
  const intro = prose(page.notes?.[0]);
  const parts = [];
  parts.push(`<!--\n  EVA-UI · ${num} ${en}\n  ${commentSafe(intro)}\n\n  Paste inside a themed shell:\n\n    <link rel="stylesheet" href="dist/fonts.css">\n    <link rel="stylesheet" href="dist/evangelion.css">\n    <div class="eu-shell" data-theme="amber"> … </div>\n\n  Or import only what this component needs (in this order):\n    ${[...BASE_LAYER, ...deps].map((d) => 'css/' + d).join('\n    ')}\n\n  Markup captured from the live docs (React-primitive internals removed; the primitives' popover=\"manual\"\n  toggle is dropped too — show/hide is up to you, the CSS only reads the state attributes).\n  Canvas elements are left empty: the upstream React components draw them in JS.\n-->\n`);
  for (const p of list) {
    const note = CANVAS.has(slug) ? 'canvas: draw with your own code — the upstream React component does this in JS' : 'example';
    parts.push(`\n<!-- ${commentSafe(prose(p.title))}${p.desc ? ' — ' + commentSafe(prose(p.desc)) : ''} -->\n`);
    parts.push(keepCanvas(markup(p.cap.html, p.id), note) + '\n');
  }
  // overlay open states
  const ov = amber.overlays[slug];
  if (ov && ov.overlays) {
    const shown = ov.overlays.filter((o) => o.html && o.rootTag !== 'section');
    if (shown.length) {
      parts.push(`\n<!-- Open states (portals rendered in place, as upstream does — keep them inside .eu-shell) -->\n`);
      const seen = new Set();
      for (const o of shown) {
        if (o.styles && o.styles.length > 60) { parts.push(`<!-- ${o.rootClass}: ${o.styles.length} elements — see https://www.ff.bio/ui/evangelion/components/${slug} -->\n`); continue; }
        if (seen.has(o.html)) continue;
        seen.add(o.html);
        parts.push(markup(o.html, `${slug}-open-${seen.size}`).replace(/^\s*</, '<').replace(/style="[^"]*(position:\s*(fixed|absolute)|inset|transform|translate|margin)[^"]*"/, '').replace(/\s+>/g, '>') + '\n');
      }
    }
  }
  noCJK(`examples/${slug}.html`, parts.join(''));
  fs.writeFileSync(path.join(EX, `${slug}.html`), parts.join(''));
}
const nExamples = fs.readdirSync(EX).length;

/* ── 2. demo/index.html ──────────────────────────────────────────────────── */
const DEMO = path.join(ROOT, 'demo');
fs.rmSync(DEMO, { recursive: true, force: true });
fs.mkdirSync(path.join(DEMO, 'canvas'), { recursive: true });
const shotPaths = new Map(); // `${previewId}#${i}` → file (theme-agnostic name)
for (const [theme, crawl] of Object.entries(themes)) {
  fs.mkdirSync(path.join(DEMO, 'canvas', theme), { recursive: true });
  for (const slug of ORDER) {
    const page = crawl.pages[slug];
    if (!page) continue;
    for (const p of previews(slug, page)) {
      (p.cap.canvases || []).forEach((cv, i) => {
        if (!cv.data) return;
        const png = path.join(DEMO, 'canvas', theme, `${p.id}-${i}.png`);
        fs.writeFileSync(png, Buffer.from(cv.data.split(',')[1], 'base64'));
        // the crawl records at device-pixel scale: halve and re-encode for the demo (PNG → WebP, ~15× smaller)
        const r = spawnSync('magick', [png, '-resize', '50%', '-quality', '82', png.replace(/\.png$/, '.webp')], { stdio: 'ignore' });
        const file = `${p.id}-${i}.${r.status === 0 ? 'webp' : 'png'}`;
        if (r.status === 0) fs.unlinkSync(png);
        shotPaths.set(`${p.id}#${i}`, file);
      });
    }
  }
}
const MAX_BYTES = 70e3, MAX_PREVIEWS = 4;
const sections = [];
const index = [];
for (const slug of ORDER) {
  const page = amber.pages[slug];
  if (!page) continue;
  const { num, en } = parseTitle(page);
  const deps = depsOf(previews(slug, page).map((p) => p.cap.html).join('\n')).filter((d) => d !== 'themes.css');
  index.push(`<a class="eu-badge" data-variant="amber" href="#c-${slug}">${escHtml(num)} ${escHtml(en)}</a>`);
  const bodies = [];
  let shown = 0, skipped = 0;
  for (const p of previews(slug, page)) {
    if (shown >= MAX_PREVIEWS) { skipped++; continue; }
    if (p.cap.html.length > MAX_BYTES) { skipped++; bodies.push(`<div class="eu-inline-meta">${escHtml(prose(p.title))}: ${Math.round(p.cap.html.length / 1024)} KB of markup — see <a href="../examples/${slug}.html">examples/${slug}.html</a></div>`); continue; }
    shown++;
    let inner = mapCanvases(markup(p.cap.html, p.id), (attrs, i) => `<canvas${attrs.replace(/\s(?:width|height)="[^"]*"/g, '')} data-shot="canvas/{theme}/${shotPaths.get(`${p.id}#${i}`) || ''}" width="${p.cap.canvases[i].w}" height="${p.cap.canvases[i].h}"></canvas>`);
    const isAf = /^\s*<div class="eu-af[\s"]/.test(inner);
    if (isAf) inner = `<div class="eu-af-stage">${inner.replace(/<div class="eu-af(?![a-z-])/, '<div class="eu-af" data-contained=""')}</div>`;
    bodies.push(`<div class="demo-stage">${inner}</div>`);
    bodies.push(`<div class="eu-inline-meta">${escHtml(prose(p.title))}${p.desc ? ' — ' + escHtml(prose(p.desc)) : ''}</div>`);
  }
  // open states for the overlay components
  const ov = amber.overlays[slug];
  if (ov && ov.overlays) {
    const open = ov.overlays.filter((o) => o.html && o.styles && o.styles.length <= 40);
    const seen = new Set();
    const boxes = [];
    for (const o of open) {
      if (seen.has(o.html)) continue;
      seen.add(o.html);
      const html = markup(o.html, `${slug}-open`).replace(/style="[^"]*"/g, (m) => (/position|inset|translate|transform|margin/.test(m) ? '' : m));
      boxes.push(html);
    }
    if (boxes.length) bodies.push(`<div class="demo-stage demo-overlay eu-stack-sm">${boxes.join('\n')}</div><div class="eu-inline-meta">Open state (static)</div>`);
  }
  if (slug === 'emergency') bodies.push(`<div class="eu-inline-meta">The takeover itself is 838 elements of animated markup — see docs/components/emergency.md and the upstream page.</div>`);
  if (skipped) bodies.push(`<div class="eu-inline-meta">+${skipped} more example${skipped > 1 ? 's' : ''} in <a href="../examples/${slug}.html">examples/${slug}.html</a></div>`);
  sections.push(`  <section class="eu-dash-card" id="c-${slug}">
    <div class="eu-dash-card-head">
      <span class="eu-dash-card-title">${escHtml(num)} · ${escHtml(en)}</span>
      <span class="eu-inline-meta">${deps.map((d) => `<code>${escHtml(d)}</code>`).join(' ')}</span>
    </div>
    <div class="eu-dash-card-body eu-stack-md">
      <div class="eu-inline-meta">${escHtml(prose(page.notes?.[0]))}</div>
      ${bodies.join('\n      ')}
    </div>
  </section>`);
}

const demoHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EVA-UI · CSS library demo</title>
<link rel="stylesheet" href="../dist/fonts.css">
<link rel="stylesheet" href="../dist/evangelion.css">
<link rel="stylesheet" href="../css/blocks/vendor-xyflow.css">
<style>
  /* demo-page chrome only — nothing below styles a component */
  .demo-bar { position: sticky; top: 0; z-index: 50; }
  .demo-bar .eu-seg-item { cursor: pointer; }
  .demo-index { display: flex; flex-wrap: wrap; gap: 6px; }
  .demo-index a { text-decoration: none; }
  code { font-family: var(--eva-mono), monospace; font-size: 11px; color: var(--eu-muted); }
  a { color: var(--eu-accent); }
  .demo-stage { position: relative; display: flex; align-items: center; justify-content: center; padding: 28px 20px; background: radial-gradient(circle at 50% 45%, rgba(240, 135, 36, 0.04), transparent 70%), var(--eu-bg); overflow: hidden; }
  .eu-shell[data-fui] .demo-stage { background: transparent; }
  .demo-stage > * { flex: none; }
  .demo-overlay { align-items: flex-start; justify-content: flex-start; min-height: 120px; gap: 12px; flex-wrap: wrap; }
  .demo-overlay .eu-dialog-backdrop { position: absolute; }
  .demo-overlay .eu-dialog { position: relative; top: auto; left: auto; transform: none; }
  .demo-overlay .eu-popover, .demo-overlay .eu-select-content, .demo-overlay .eu-tooltip { position: relative; }
  @media (max-width: 720px) { .demo-bar .eu-inline-meta { display: none; } }
</style>
</head>
<body>
<div class="eva-root">
  <div class="eu-shell" id="shell" data-theme="amber" data-halation="on">
    <header class="eu-dash-bar demo-bar">
      <div class="eu-dash-bar-left">
        <span class="eu-dash-jp">TACTICAL BOARD</span>
        <span class="eu-dash-unit">EVA-UI · CSS LIBRARY DEMO</span>
      </div>
      <div class="eu-dash-bar-right">
        <span class="eu-inline-meta">plain CSS · no shadcn · no build step</span>
        <div class="eu-seg" role="radiogroup" aria-label="Theme" id="theme-seg">
          <button class="eu-seg-item" role="radio" aria-checked="true" data-theme-choice="original" type="button">ORIGINAL</button>
          <button class="eu-seg-item" role="radio" aria-checked="false" data-theme-choice="modern" type="button">MODERN</button>
          <button class="eu-seg-item" role="radio" aria-checked="false" data-theme-choice="mono" type="button">MONO</button>
        </div>
      </div>
    </header>
    <main class="eu-dash" style="grid-template-columns: minmax(0, 1fr); padding: 20px; gap: 18px;">
      <nav class="demo-index" aria-label="Components">${index.join('\n        ')}</nav>
${sections.join('\n')}
      <div class="eu-inline-meta">Static markup captured from the live docs; canvases show recorded frames. Behaviours (tabs, dialogs, toasts…) are yours to wire — the CSS only reads the state attributes listed in docs/components.</div>
    </main>
  </div>
</div>
<script>
  // theme switch: the whole contract is three attributes on .eu-shell
  const THEMES = { original: { theme: 'amber', fui: false, halation: 'on', shots: 'amber' }, modern: { theme: 'modern', fui: true, halation: 'on', shots: 'modern' }, mono: { theme: 'mono', fui: true, halation: 'off', shots: 'mono' } };
  const shell = document.getElementById('shell');
  const paint = (name) => document.querySelectorAll('canvas[data-shot]').forEach((c) => { const img = new Image(); img.onload = () => c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.src = c.dataset.shot.replace('{theme}', THEMES[name].shots); });
  function setTheme(name) {
    const t = THEMES[name]; if (!t) return;
    shell.dataset.theme = t.theme; shell.dataset.halation = t.halation;
    if (t.fui) shell.setAttribute('data-fui', ''); else shell.removeAttribute('data-fui');
    document.querySelectorAll('[data-theme-choice]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeChoice === name)));
    try { localStorage.setItem('eva-demo-theme', name); } catch (e) {}
    paint(name);
  }
  document.getElementById('theme-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-theme-choice]'); if (b) setTheme(b.dataset.themeChoice); });
  let saved = 'original'; try { saved = localStorage.getItem('eva-demo-theme') || 'original'; } catch (e) {}
  setTheme(THEMES[saved] ? saved : 'original');
</script>
</body>
</html>
`;
noCJK('demo/index.html', demoHtml);
fs.writeFileSync(path.join(DEMO, 'index.html'), demoHtml);

/* ── 3. docs ─────────────────────────────────────────────────────────────── */
const DOCS = path.join(ROOT, 'docs/components');
fs.rmSync(DOCS, { recursive: true, force: true });
fs.mkdirSync(DOCS, { recursive: true });
const KIND_TEXT = {
  markup: 'Static markup. Every state is an attribute; wire it with whatever you like.',
  svg: 'Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.',
  canvas: 'Chrome only (frame, header, legend, readout). The plot is a `<canvas>` the upstream component draws in JS; bring your own drawing.',
  'third-party': 'Restyles React Flow. Needs `@xyflow/react` (or `css/blocks/vendor-xyflow.css`) plus your own graph.',
};
const rows = [];
for (const slug of ORDER) {
  const page = amber.pages[slug];
  if (!page) continue;
  const { num, en } = parseTitle(page);
  const list = previews(slug, page);
  const all = list.map((p) => p.cap.html).join('\n') + '\n' + overlayHtml(page, amber.overlays);
  const deps = depsOf(all);
  const kind = kindOf(slug);
  const attrs = attrsOf(all);
  const md = [];
  md.push(`# ${num} · ${en}`, '');
  md.push(prose(page.notes?.[0]), '');
  md.push(`**Kind**: ${kind} — ${KIND_TEXT[kind]}`, '');
  md.push(`**Stylesheets**: always \`reset.css\`, \`tokens.css\`, \`base.css\`, \`utilities.css\` (or simply \`dist/evangelion-core.css\` / \`dist/evangelion.css\`)${deps.length ? `, plus ${deps.map((d) => `\`${d}\``).join(', ')}` : ''}.`, '');
  // state contract
  const attrRows = [];
  for (const [name, vals] of [...attrs].sort()) {
    const values = [...vals.keys()];
    const bare = values.filter((v) => v === '');
    const valued = values.filter((v) => v !== '').map((v) => v.replace(/^([\^$*~|]?=)"?(.*?)"?$/, (m, op, val) => (op ? `${op}${val}` : val)));
    const pretty = valued.map((v) => (v.startsWith('=') ? v.slice(1) : v));
    const how = name === 'disabled' || name === 'hidden' || /^aria-(expanded|selected|checked|pressed|disabled|hidden)$/.test(name)
      ? (name.startsWith('aria-') ? `\`${name}="true"\` / \`${name}="false"\`` : 'boolean attribute')
      : bare.length && !valued.length ? 'present / absent' : `one of ${pretty.map((p) => `\`${p}\``).join(' · ')}`;
    const on = new Set([...vals.values()].flatMap((s) => [...s].flatMap((sel) => [...sel.matchAll(/\.(eu-[a-z0-9_-]+)/g)].map((m) => m[0]))));
    attrRows.push(`| \`${name}\` | ${how} | ${[...on].filter(Boolean).slice(0, 4).map((c) => `\`${c}\``).join(' ')} |`);
  }
  const pseudoRows = [...pseudosOf(all)].filter(([ps]) => ![':root', ':host'].includes(ps)).sort((a, b) => b[1].n - a[1].n).map(([ps, v]) => `\`${ps}\` (${'`' + v.on + '`'})`);
  if (attrRows.length || pseudoRows.length) {
    md.push('## States & variants (what the CSS reads)', '');
    if (attrRows.length) md.push('| attribute | how to set it | styled on |', '|---|---|---|', ...attrRows, '', 'An attribute that is absent uses the component\'s base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.', '');
    if (pseudoRows.length) md.push(`CSS states, no attribute needed: ${pseudoRows.join(' · ')}`, '');
  }
  md.push('## Markup', '', 'Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/' + slug + '.html`](../examples/' + slug + '.html).', '');
  let shownHtml = 0;
  for (const p of list) {
    if (shownHtml >= 3) break;
    const html = keepCanvas(markup(p.cap.html, p.id), 'canvas: drawn by your own code');
    if (html.length > 5000) { md.push(`### ${prose(p.title)}`, '', `_(${Math.round(html.length / 1024)} KB of markup — in examples/${slug}.html)_`, ''); shownHtml++; continue; }
    md.push(`### ${prose(p.title)}${p.desc ? ` — ${prose(p.desc)}` : ''}`, '', '```html', html, '```', '');
    shownHtml++;
  }
  const ov = amber.overlays[slug];
  if (ov && ov.overlays) {
    const open = ov.overlays.find((o) => o.html && o.styles && o.styles.length <= 40);
    if (open) md.push('### Open state (static)', '', 'Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.', '', '```html', markup(open.html, `${slug}-open`).replace(/style="[^"]*(position|inset|translate|transform|margin)[^"]*"/g, ''), '```', '');
  }
  md.push('## Upstream React API (reference)', '');
  if (page.api && page.api.length > 1) {
    const cols = Math.max(...page.api.map((r) => r.length));
    md.push('| ' + page.api[0].concat(Array(cols - page.api[0].length).fill('')).join(' | ') + ' |', '|' + Array(cols).fill('---').join('|') + '|');
    for (const r of page.api.slice(1)) md.push('| ' + r.concat(Array(cols - r.length).fill('')).map((c) => prose(c).replace(/\|/g, '\\|')).join(' | ') + ' |');
  }
  for (const u of page.usage || []) md.push('', '```tsx', code(u), '```');
  if (page.heroCode) md.push('', '```tsx', code(page.heroCode), '```');
  md.push('', `---`, `_Upstream page: https://www.ff.bio/ui/evangelion/components/${slug} · MIT licensed_`, '');
  noCJK(`docs/components/${slug}.md`, md.join('\n'));
  fs.writeFileSync(path.join(DOCS, `${slug}.md`), md.join('\n'));
  rows.push(`| ${num} | [${en}](components/${slug}.md) | ${kind} | ${deps.map((d) => `\`${d.replace(/^(components|blocks)\//, '')}\``).join(', ') || '—'} |`);
}

const readme = `# EVA-UI CSS · component reference

Every component, the stylesheets it needs, the attributes its CSS reads, copy-paste markup and the upstream React API for reference.
All of it lives under \`<div class="eu-shell" data-theme="…">\`. See the [README](../README.md) for installation and theming.

| # | component | kind | extra stylesheets (beyond the base layer) |
|---|---|---|---|
${rows.join('\n')}

**Kind** — \`markup\`: static markup, states are attributes · \`svg\`: drawn as inline SVG (snapshot here; reuse the classes) · \`canvas\`: chrome only, you draw the plot · \`third-party\`: restyles React Flow.
`;
noCJK('docs/README.md', readme);
fs.writeFileSync(path.join(ROOT, 'docs/README.md'), readme);

console.log(`examples/: ${nExamples} files · demo/index.html ${(demoHtml.length / 1024).toFixed(0)} KB with ${sections.length} components and ${shotPaths.size} canvas frames × 3 themes · docs/components/: ${rows.length} files`);
