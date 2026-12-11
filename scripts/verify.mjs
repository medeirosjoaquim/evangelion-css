#!/usr/bin/env node
/* scripts/verify.mjs — prove the rebuilt stylesheet renders like the live site.
 *
 *   python3 -m http.server 8765 &            (serve the repo root)
 *   node tools/gallery.mjs                   (write tools/verify/gallery-<theme>.html)
 *   → in Chrome, run tools/snapshot.js on a same-origin blank page with
 *     window.__VER = { url: 'http://localhost:8765/tools/verify/gallery-amber.html' }
 *     and save its output to tools/verify/snap-<theme>.json
 *   node scripts/verify.mjs [theme…]         (default: all three)
 *
 * Compares, element by element, the computed style recorded on the live docs
 * site (tools/crawl) with the same markup under css/ only. Properties that
 * resolve to pixel sizes are reported separately ("layout"), because they also
 * depend on the host page's width; everything else is "strict".
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(i > 0 && all[i - 1].startsWith('--')));
const opt = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const themes = argv.length ? argv : ['amber', 'modern', 'mono'];
const IGNORE = new Set((opt('ignore', '') || '').split(',').filter(Boolean));
const SHOW = parseInt(opt('show', '140'), 10);
// accepted, intentional differences: clean markup has no hidden <input> after the last
// segmented-control item, so :last-child applies as the stylesheet intends.
// `background: transparent` in the source is minified to `background: 0 0` in the deployed bundle:
// same meaning, but the computed background-position reads 0px instead of 0%.
const EQUIV = new Set(['background-position']);
// On the docs site these three sit inside the preview panel (.eu-doc-tabs), which the themes
// stylesheet treats as a card container, so they take the "card inside a card" colour there.
const CONTEXT = [{ slugs: ['accordion', 'collapsible', 'tabs'], cls: ['eu-accordion', 'eu-collapsible', 'eu-tabs'], props: ['background-color'] }];
const ACCEPT = [{ cls: 'eu-seg-item', props: ['border-right-width', 'border-right-style', 'border-right-color'] }];
const serSrc = fs.readFileSync(path.join(ROOT, 'tools/ser.js'), 'utf8');
const PROPS = new Function('return ' + serSrc.match(/const PROPS = (\[[\s\S]*?\]);/)[1])();
const LAYOUT = new Set(['width', 'height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'flex-basis', 'grid-template-columns', 'grid-template-rows', 'grid-auto-columns', 'grid-auto-rows', 'transform', 'transform-origin', 'background-size', 'background-position']);
const SKIP_SLUGS = new Set(['flow']); // React Flow needs its own base stylesheet, which is not part of this library

const alias = { mincho: 'Shippori Mincho B1' };
function norm(prop, v) {
  if (prop === 'font-family') {
    const first = v.replace(/"/g, '').split(',')[0].trim();
    return alias[first] || first;
  }
  return v;
}

function loadCrawl(theme) {
  const dir = path.join(ROOT, 'tools/crawl', theme);
  const pages = {};
  for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('batch-')).sort()) Object.assign(pages, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const overview = JSON.parse(fs.readFileSync(path.join(dir, 'overview.json'), 'utf8'));
  const stages = {};
  for (const [slug, p] of Object.entries(pages)) {
    if (p.hero) stages[`s-${slug}-hero`] = p.hero;
    (p.examples || []).forEach((e, i) => { if (e.preview) stages[`s-${slug}-ex${i}`] = e.preview; });
  }
  if (overview['overview@' + theme]) stages['s-overview'] = overview['overview@' + theme];
  return stages;
}

let grand = [];
for (const theme of themes) {
  const crawl = loadCrawl(theme);
  const snapFile = path.join(ROOT, `tools/verify/snap-${theme}.json`);
  if (!fs.existsSync(snapFile)) { console.log(`\n=== ${theme}: no snapshot yet (tools/verify/snap-${theme}.json)`); continue; }
  const snap = JSON.parse(fs.readFileSync(snapFile, 'utf8'));
  const strictByProp = {}, strictBySlug = {}, layoutByProp = {};
  const samples = [], layoutSamples = [];
  let elements = 0, strict = 0, layout = 0, accepted = 0, equiv = 0, context = 0, misaligned = [], missing = [];
  for (const [id, cap] of Object.entries(crawl)) {
    const slug = id.replace(/^s-/, '').replace(/-(hero|ex\d+)$/, '');
    if (SKIP_SLUGS.has(slug)) continue;
    const mine = snap[id];
    if (!mine) { missing.push(id); continue; }
    if (mine.styles.length !== cap.styles.length) { misaligned.push(`${id}: live ${cap.styles.length} elements, mine ${mine.styles.length}`); continue; }
    for (let i = 0; i < cap.styles.length; i++) {
      elements++;
      const a = cap.styles[i], b = mine.styles[i];
      const la = a.el, lb = b.el;
      if (la !== lb) { misaligned.push(`${id}#${i}: live ${a.el} ≠ mine ${b.el}`); break; }
      for (let k = 0; k < PROPS.length; k++) {
        const p = PROPS[k];
        if (IGNORE.has(p)) continue;
        if (EQUIV.has(p)) { equiv++; continue; }
        if (CONTEXT.some((r) => r.slugs.includes(slug) && r.cls.some((c) => a.el.split('.').includes(c)) && r.props.includes(p))) { context++; continue; }
        if (ACCEPT.some((r) => r.props.includes(p) && a.el.split('.').includes(r.cls))) { accepted++; continue; }
        const va = norm(p, a.v[k]), vb = norm(p, b.v[k]);
        if (va === vb) continue;
        if (LAYOUT.has(p)) { layout++; layoutByProp[p] = (layoutByProp[p] || 0) + 1; if (layoutSamples.length < 1500) layoutSamples.push({ id, el: a.el, p, va, vb }); continue; }
        strict++; strictByProp[p] = (strictByProp[p] || 0) + 1; strictBySlug[slug] = (strictBySlug[slug] || 0) + 1;
        if (samples.length < 4000) samples.push({ id, el: a.el, p, va, vb });
      }
    }
  }
  const top = (o, n = 18) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => `${k}=${v}`).join('  ');
  console.log(`\n═══ ${theme.toUpperCase()} · ${Object.keys(crawl).length} stages · ${elements} elements compared`);
  console.log(`    strict mismatches: ${strict}   layout-only: ${layout}   equivalent spellings: ${equiv}   docs-context only: ${context}   accepted (documented): ${accepted}   missing: ${missing.length}   misaligned: ${misaligned.length}`);
  if (missing.length) console.log('    missing: ' + missing.join(', '));
  if (misaligned.length) console.log('    misaligned: ' + misaligned.slice(0, 12).join(' | '));
  if (strict) console.log('    strict by property: ' + top(strictByProp));
  if (strict) console.log('    strict by component: ' + top(strictBySlug, 40));
  if (layout) console.log('    layout by property: ' + top(layoutByProp));
  // group samples by (component, property) and show one example per group
  const groups = new Map();
  for (const s of samples) {
    const slug = s.id.replace(/^s-/, '').replace(/-(hero|ex\d+)$/, '');
    const key = slug + ' · ' + s.p;
    if (!groups.has(key)) groups.set(key, { n: 0, ex: s });
    groups.get(key).n++;
  }
  for (const [key, g] of [...groups].slice(0, SHOW)) console.log(`    ✗ ${key}  ×${g.n}   ${g.ex.el}   live: ${g.ex.va.slice(0, 70)}   mine: ${g.ex.vb.slice(0, 70)}`);
  if (layout && opt('layout', '0') !== '0') {
    const lg = new Map();
    for (const s of layoutSamples) { const slug = s.id.replace(/^s-/, '').replace(/-(hero|ex\d+)$/, ''); const key = slug + ' · ' + s.p; if (!lg.has(key)) lg.set(key, { n: 0, ex: s }); lg.get(key).n++; }
    console.log('    layout samples:');
    for (const [key, g] of [...lg].slice(0, parseInt(opt('layout', '0'), 10))) console.log(`    ~ ${key}  ×${g.n}   ${g.ex.el}   live: ${g.ex.va.slice(0, 60)}   mine: ${g.ex.vb.slice(0, 60)}`);
  }
  grand.push({ theme, elements, strict, layout, misaligned: misaligned.length });
}
if (grand.length) console.log('\nSUMMARY ' + grand.map((g) => `${g.theme}: ${g.strict} strict / ${g.layout} layout diffs over ${g.elements} elements${g.misaligned ? ` (${g.misaligned} misaligned)` : ''}`).join(' · '));
