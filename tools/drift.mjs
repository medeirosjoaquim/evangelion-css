#!/usr/bin/env node
/* tools/drift.mjs — does the deployed site CSS mean the same as the registry source?
 *
 *   node tools/drift.mjs prep     → tools/verify/drift-input.json
 *   (in Chrome, on a blank same-origin page) run tools/drift-browser.js, save to tools/verify/drift-out.json
 *   node tools/drift.mjs report   → the true differences
 *
 * Selectors are compared textually after canonicalisation (combinators, ::, and
 * :is()/:where() lists expanded); declarations are compared *semantically* by
 * letting the browser expand them into longhands (tools/drift-browser.js).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSS, splitSelectorList, splitDecls } from '../scripts/csskit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UP = path.join(ROOT, 'upstream/src/components/evangelion/styles');
const SITE = path.join(ROOT, 'upstream/site-css');
const DOCS = /^eu-(brand|code-stage|count-pill|crumb-curr|breadcrumb|dir-|doc-|example|hero-|home-|inline-switch|install-|layout$|main$|mobile-menu-btn|mode-|overview|pager|post|preview-stage|sample-|search-|section-h|side-|sidebar|theme-|toc|top-|tab-cursor|topbar|type-|variant-code|pm-|pre$|file-|social-link|palette-strip|props-table|prop-|inline-code|typeset|ts-)/;
const mode = process.argv[2] || 'prep';

const canonAlt = (alt) => alt.replace(/\s+/g, ' ').replace(/\s*\*::(before|after)/g, ' ::$1').replace(/\s*([>+~])\s*/g, '$1').replace(/(["'])(.*?)\1/g, '$2').replace(/(^|[^:])(:before|:after)\b/g, '$1:$2').trim();
function expand(alt) {
  // expand the first :is()/:where() list into one alternative per item
  const m = alt.match(/:(?:is|where)\(/);
  if (!m) return [canonAlt(alt)];
  const open = m.index;
  let d = 0, j = alt.indexOf('(', open);
  for (; j < alt.length; j++) { if (alt[j] === '(') d++; else if (alt[j] === ')') { d--; if (!d) break; } }
  const inner = alt.slice(open + m[0].length, j);
  const out = [];
  for (const item of splitSelectorList(inner)) for (const x of expand(alt.slice(0, open) + item + alt.slice(j + 1))) out.push(x);
  return out;
}
const flat = (nodes, ctx = [], out = []) => {
  for (const n of nodes) {
    if (n.kind === 'comment') continue;
    if (n.kind === 'at' && n.children) { flat(n.children, [...ctx, n.prelude.replace(/\s+/g, ' ').replace(/\s*([():])\s*/g, '$1')], out); continue; }
    if (n.kind !== 'rule') continue;
    for (const alt of splitSelectorList(n.selector)) {
      const cls = (alt.match(/\.(eu-[a-z0-9-]+)/g) || []).map((c) => c.slice(1));
      if (!cls.length || cls.some((c) => DOCS.test(c))) continue;
      const decls = splitDecls(n.body).filter((c) => !c.startsWith('/*') && !c.includes('{')).map((d) => d.replace(/\s*!important/, ' !important') + ';');
      for (const key of expand(alt)) out.push({ key: ctx.join('|') + '\u0001' + key, decls });
    }
  }
  return out;
};
const collect = (files, dir) => {
  const map = new Map();
  for (const f of files) for (const e of flat(parseCSS(fs.readFileSync(path.join(dir, f), 'utf8')))) {
    if (!map.has(e.key)) map.set(e.key, []);
    for (const d of e.decls) if (!map.get(e.key).includes(d)) map.get(e.key).push(d);
  }
  return [...map].map(([key, decls]) => ({ key, decls }));
};

if (mode === 'prep') {
  const reg = collect(fs.readdirSync(UP).filter((f) => f.endsWith('.css')).sort(), UP);
  const site = collect(['eva-base-and-docs.css', 'eva-blocks.css', 'eva-alert-flash.css', 'vendor-xyflow.css'], SITE); // the flow route chunk bundles the Logic Flow CSS
  fs.writeFileSync(path.join(ROOT, 'tools/verify/drift-input.json'), JSON.stringify({ reg, site }));
  const rk = new Set(reg.map((e) => e.key)), sk = new Set(site.map((e) => e.key));
  console.log(`registry: ${reg.length} selector alternatives · deployed: ${site.length} · only-registry: ${[...rk].filter((k) => !sk.has(k)).length} · only-deployed: ${[...sk].filter((k) => !rk.has(k)).length}`);
  for (const k of [...sk].filter((k) => !rk.has(k))) console.log('  deployed only: ' + k.replace(/\u0001/g, '  '));
  for (const k of [...rk].filter((k) => !sk.has(k))) console.log('  registry only: ' + k.replace(/\u0001/g, '  '));
} else {
  const input = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/verify/drift-input.json'), 'utf8'));
  const out = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/verify/drift-out.json'), 'utf8'));
  const rk = new Set(input.reg.map((e) => e.key)), sk = new Set(input.site.map((e) => e.key));
  const declDiff = out.diff || [];
  console.log(`selectors only in the registry (${[...rk].filter((k) => !sk.has(k)).length}) · only in the deployed build (${[...sk].filter((k) => !rk.has(k)).length}) · same selector but different meaning (${declDiff.length})`);
  for (const d of declDiff) console.log(`  ${d.key.replace(/\u0001/g, '  ')}\n      registry: ${d.reg}\n      deployed: ${d.site}`);
}
