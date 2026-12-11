#!/usr/bin/env node
/* tools/gallery.mjs — render every crawled preview with ONLY the library's CSS.
 *
 *   node tools/gallery.mjs [theme…]        (default: amber modern mono)
 *
 * Writes tools/verify/gallery-<theme>.html + tools/verify/canvas/<theme>/*.png.
 * Each preview sits in its own stage wrapper that reproduces the docs stage
 * (same width, padding, alignment), inside one .eu-shell carrying the theme
 * attributes recorded during the crawl. scripts/verify.mjs then compares the
 * computed style of every element against the live-site snapshot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CRAWL = path.join(ROOT, 'tools/crawl');
const OUT = path.join(ROOT, 'tools/verify');
const themes = process.argv.slice(2).length ? process.argv.slice(2) : ['amber', 'modern', 'mono'];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function loadCrawl(theme) {
  const dir = path.join(CRAWL, theme);
  const pages = {};
  for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('batch-')).sort()) Object.assign(pages, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const overview = Object.values(JSON.parse(fs.readFileSync(path.join(dir, 'overview.json'), 'utf8')))[0] || null;
  return { pages, overview };
}

for (const theme of themes) {
  const { pages, overview } = loadCrawl(theme);
  const canvasDir = path.join(OUT, 'canvas', theme);
  fs.rmSync(canvasDir, { recursive: true, force: true });
  fs.mkdirSync(canvasDir, { recursive: true });
  const first = Object.values(pages).find((p) => p.shell) || {};
  const shellAttrs = overview ? overview.shell : first.shell;
  const attrs = [];
  for (const [k, v] of Object.entries(shellAttrs || {})) {
    if (k === 'class' || k === 'style' || k === 'data-layout') continue;
    attrs.push(v === '' ? k : `${k}="${esc(v)}"`);
  }

  // <canvas> stays a real <canvas> (same intrinsic size and box as on the live page);
  // a script at the end paints the recorded frame into it.
  const withCanvases = (html, save) => html.replace(/<canvas([^>]*)><\/canvas>/g, (m, a) => `<canvas${a} data-shot="${save()}"></canvas>`);

  const blocks = [];
  const stageOf = (cap, id) => {
    const c = cap.ctx;
    let ci = 0;
    const inner = withCanvases(cap.html, () => {
      const cv = cap.canvases[ci++];
      if (!cv || !cv.data) return 'about:blank';
      const file = `${id.replace(/^s-/, '')}-${ci - 1}.png`;
      fs.writeFileSync(path.join(canvasDir, file), Buffer.from(cv.data.split(',')[1], 'base64'));
      return `canvas/${theme}/${file}`;
    });
    const style = [
      `width:${Math.round(c.width * 100) / 100}px`, `padding:${c.padding}`, `min-height:${c.minHeight}`, `display:${c.display}`,
      `align-items:${c.alignItems}`, `justify-content:${c.justifyContent}`, c.gap && c.gap !== 'normal' ? `gap:${c.gap}` : '',
      c.flexDirection ? `flex-direction:${c.flexDirection}` : '',
      `background:${theme === 'amber' ? 'radial-gradient(circle at 50% 45%, rgba(240,135,36,0.04), transparent 70%), var(--eu-bg)' : 'transparent'}`,
    ].filter(Boolean).join(';');
    return `<!-- ${id} -->\n<div class="v-stage" data-v-stage id="${id}" style="${style}">\n${inner}\n</div>\n`;
  };

  for (const [slug, p] of Object.entries(pages)) {
    if (!p.hero) continue;
    blocks.push(stageOf(p.hero, `s-${slug}-hero`));
    (p.examples || []).forEach((e, i) => { if (e.preview) blocks.push(stageOf(e.preview, `s-${slug}-ex${i}`)); });
  }
  if (overview) {
    const w = Math.round(overview.ctx.parentContentWidth * 100) / 100;
    let ci = 0;
    // the crawl root (the showcase <section>) is compared itself: mark it in place
    const inner = withCanvases(overview.html, () => {
      const cv = overview.canvases[ci++];
      if (!cv || !cv.data) return 'about:blank';
      const file = `overview-${ci - 1}.png`;
      fs.writeFileSync(path.join(canvasDir, file), Buffer.from(cv.data.split(',')[1], 'base64'));
      return `canvas/${theme}/${file}`;
    }).replace(/^<(\w+)([^>]*?)>/, (m, tag, a) => `<${tag}${a} id="s-overview" data-v-stage>`);
    blocks.push(`<!-- s-overview -->\n<div class="v-wide" style="width:${w}px;display:${overview.ctx.parentDisplay}">\n${inner}\n</div>\n`);
  }

  const V = Date.now().toString(36);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>EVA-UI verification gallery · ${theme}</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="../../dist/fonts.css?v=${V}">
<link rel="stylesheet" href="../../dist/${process.env.MIN ? 'evangelion.min.css' : 'evangelion.css'}?v=${V}">
<style>
  /* verification-page chrome only: nothing here styles a component */
  html { background: #300; }
  body { margin: 0; }
  .v-shell { min-height: 0; }
  .v-stage { box-sizing: border-box; flex: none; }
</style>
</head>
<body>
<div class="eu-shell v-shell" ${attrs.join(' ')}>
${blocks.join('\n')}
</div>
<script>
  // paint the recorded frames into the canvases (verification only)
  for (const c of document.querySelectorAll('canvas[data-shot]')) {
    const img = new Image();
    img.onload = () => c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    img.src = c.dataset.shot;
  }
</script>
</body>
</html>
`;
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, `gallery-${theme}.html`), html);
  console.log(`${theme}: gallery-${theme}.html  ${blocks.length} stages  shell: ${attrs.join(' ')}  (${(html.length / 1024).toFixed(0)} KB)`);
}
