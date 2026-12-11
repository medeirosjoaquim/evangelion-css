/* scripts/crawl-kit.mjs — access to the reference crawl (tools/crawl/<theme>/…). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CRAWL = path.join(ROOT, 'tools/crawl');
/** the 41 components in the docs sidebar order, then the one block */
export const ORDER = ['accordion', 'alert', 'alert-dialog', 'alert-flash', 'area-chart', 'bar-chart', 'line-chart', 'hex-field', 'badge', 'button', 'card', 'checkbox', 'collapsible', 'connectors', 'countdown', 'dialog', 'emergency-hex', 'emergency', 'flow', 'waveform', 'input', 'progress', 'meter', 'level-bars', 'popover', 'radio', 'segmented-control', 'select', 'slider', 'switch', 'stat-tile', 'status-plate', 'phase-plot', 'scope', 'offset-strips', 'system-map', 'tabs', 'table', 'toast', 'toggle-group', 'tooltip', 'sync-block'];
export const BLOCKS = new Set(['alert-flash', 'area-chart', 'bar-chart', 'line-chart', 'hex-field', 'connectors', 'emergency-hex', 'emergency', 'flow', 'waveform', 'progress', 'meter', 'level-bars', 'stat-tile', 'status-plate', 'phase-plot', 'scope', 'offset-strips', 'system-map', 'sync-block']);

export function loadCrawl(theme) {
  const dir = path.join(CRAWL, theme);
  const pages = {};
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('batch-')).sort()) Object.assign(pages, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  const json = (name) => (fs.existsSync(path.join(dir, name)) ? JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')) : {});
  const overview = Object.values(json('overview.json'))[0] || null;
  const overlays = json('overlays.json');
  return { pages, overview, overlays };
}

/** every preview of a page, in page order: [{ id, title, desc, cap }] */
export function previews(slug, page) {
  const out = [];
  if (page.hero) out.push({ id: `${slug}-hero`, title: 'Default', desc: '', cap: page.hero });
  (page.examples || []).forEach((e, i) => { if (e.preview) out.push({ id: `${slug}-ex${i}`, title: e.title, desc: e.desc, cap: e.preview }); });
  return out;
}

export function parseTitle(page) {
  const t = (page.title || '').trim();
  const m = t.match(/^(\d+)\s+(.+?)\s+([^\s]+)\s*$/);
  if (!m) return { num: '', en: t, jp: '' };
  return { num: m[1], en: m[2], jp: m[3] };
}

/** <canvas …></canvas> → anything you like (the React components draw them in JS) */
export function mapCanvases(html, fn) {
  let i = 0;
  return html.replace(/<canvas([^>]*)><\/canvas>/g, (m, attrs) => fn(attrs, i++, m));
}

export const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** text that is safe inside an HTML comment (no "--" sequences) */
export const commentSafe = (s) => String(s).replace(/--/g, '–').replace(/<\/?\w/g, (m) => (m === '<' ? '&lt;' : m));
