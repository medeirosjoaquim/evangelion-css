#!/usr/bin/env node
/* scripts/reformat.mjs — re-indent the markup recorded by the crawl without changing
 * any whitespace that renders. Whitespace between two nodes is kept wherever the
 * recording had some (a line break and indentation collapse to one space exactly like
 * the original run of spaces) and never introduced where there was none.
 *
 *   node scripts/reformat.mjs [theme…]      (default: amber modern mono)
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './crawl-kit.mjs';
import { pathToFileURL } from 'node:url';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'line', 'rect', 'polyline', 'polygon', 'ellipse', 'use', 'stop', 'animate', 'set']);

export function reindent(html) {
  const tokens = html.match(/<!--[\s\S]*?-->|<\/?[^>]+>|[^<]+/g) || [];
  const out = [];
  let depth = 0;
  let pendingWs = false;   // there was whitespace since the previous token
  let literal = false;     // inside <pre> or <textarea>: content is kept verbatim
  let first = true;
  // whitespace between two nodes collapses to a single space wherever it sits, so a line break
  // plus indentation renders exactly like the original run of spaces — and none is invented
  const emitWs = () => { if (!first && pendingWs) out.push('\n' + '  '.repeat(depth)); pendingWs = false; };
  for (const t of tokens) {
    if (literal && !t.startsWith('</')) { out.push(t); continue; }
    if (t.startsWith('<!--')) { emitWs(); out.push(t); first = false; continue; }
    if (t.startsWith('<')) {
      const close = t[1] === '/';
      const selfClose = /\/>$/.test(t);
      const name = (t.match(/^<\/?([a-zA-Z][\w:-]*)/) || [])[1];
      if (close) depth = Math.max(0, depth - 1);
      emitWs();
      out.push(t);
      first = false;
      if (close) { if (name === 'pre' || name === 'textarea') literal = false; continue; }
      if (name === 'pre' || name === 'textarea') literal = true;
      if (!selfClose && !VOID.has(name)) depth++;
      continue;
    }
    if (/^\s+$/.test(t)) { pendingWs = true; continue; }
    const leadWs = /^\s/.test(t), trailWs = /\s$/.test(t);
    const text = t.replace(/\s+/g, ' ').trim();
    if (leadWs) pendingWs = true;
    emitWs();
    out.push(text);
    if (trailWs) pendingWs = true;
    first = false;
  }
  return out.join('').replace(/[ \t]+$/gm, '').trim();
}

const themes = process.argv.slice(2).length ? process.argv.slice(2) : ['amber', 'modern', 'mono'];
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const theme of themes) {
  let n = 0;
  const dir = path.join(ROOT, 'tools/crawl', theme);
  for (const f of fs.readdirSync(dir).filter((x) => x.startsWith('batch-') && x.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const page of Object.values(data)) {
      const fix = (cap) => { if (cap && cap.html) { cap.html = reindent(cap.html); n++; } };
      fix(page.hero);
      (page.examples || []).forEach((e) => fix(e.preview));
      (page.stages || []).forEach(fix);
    }
    fs.writeFileSync(path.join(dir, f), JSON.stringify(data));
  }
  for (const name of ['overlays.json', 'overview.json']) {
    const p = path.join(dir, name);
    if (!fs.existsSync(p)) continue;
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const v of Object.values(data)) {
      if (v.html) { v.html = reindent(v.html); n++; }
      (v.overlays || []).forEach((o) => { if (o.html) { o.html = reindent(o.html); n++; } });
    }
    fs.writeFileSync(p, JSON.stringify(data));
  }
  console.log(`${theme}: re-indented ${n} markup blocks`);
}
