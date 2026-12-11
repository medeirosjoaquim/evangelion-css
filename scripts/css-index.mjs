/* scripts/css-index.mjs — index of the built stylesheet: which file styles a class, which
 * attributes (and values) and pseudo-classes its rules read, which tokens a root defines. Shared by
 * scripts/generate.mjs, scripts/kitchen-sink.mjs and anything else that needs "what does the CSS
 * read for this component". Reads css/, so run scripts/build.mjs first. */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './crawl-kit.mjs';
import { parseCSS, splitSelectorList } from './csskit.mjs';

const CSS = path.join(ROOT, 'css');
const BASE_LAYER = ['reset.css', 'tokens.css', 'base.css', 'utilities.css'];
const walkFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walkFiles(path.join(dir, d.name)) : d.name.endsWith('.css') ? [path.join(dir, d.name)] : []));
const rel = (p) => path.relative(CSS, p).split(path.sep).join('/');
const LAYER_ORDER = [...BASE_LAYER, ...walkFiles(path.join(CSS, 'components')).map(rel), 'layouts/dashboard.css', 'themes.css', ...walkFiles(path.join(CSS, 'blocks')).map(rel)];
const layerRank = (f) => { const i = LAYER_ORDER.indexOf(f); return i < 0 ? 999 : i; };

/* ── index the built CSS: which file styles a class, which attributes and pseudo-classes its rules read ── */
const classFiles = new Map(); // class → Set(file)            (files with a rule whose SUBJECT is the class)
const classAttrs = new Map(); // class → Map(attr → Map(value → Set(selector)))
const classPseudo = new Map(); // class → Map(pseudo-class → count)
const ATTR_RE = /\[((?:data|aria)-[a-z-]+)(?:([\^$*~|]?=)\s*"?([^"\]]*?)"?)?\]/gi;
// the subject of an alternative: its last compound, including the class lists inside :is()/:where()
const subjectOf = (alt) => {
  let depth = 0, cut = 0;
  for (let i = 0; i < alt.length; i++) {
    const c = alt[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (depth === 0 && /[\s>+~]/.test(c)) { let j = i; while (j < alt.length && /[\s>+~]/.test(alt[j])) j++; cut = j; i = j - 1; }
  }
  return alt.slice(cut);
};
for (const file of LAYER_ORDER) {
  const abs = path.join(CSS, file);
  if (!fs.existsSync(abs)) continue;
  const visit = (nodes, ctx) => {
    for (const n of nodes) {
      if (n.kind === 'at' && n.children) { visit(n.children, ctx + ' ' + n.prelude); continue; }
      if (n.kind !== 'rule' || /pointer:\s*coarse/.test(ctx)) continue; // the touch-target rule lists unrelated controls
      for (const alt of splitSelectorList(n.selector)) {
        const subj = subjectOf(alt);
        const classes = [...subj.matchAll(/\.(eu-[a-z0-9_-]+)/g)].map((m) => m[1]);
        const attrs = [...subj.matchAll(ATTR_RE)].map((m) => ({ name: m[1], value: m[2] ? `${m[2]}"${m[3]}"` : '' }));
        const pseudos = [...subj.matchAll(/:(?!not\()[a-z-]+/g)].map((m) => m[0]).filter((x) => !/^:-(webkit|moz)/.test(x) && x !== ':is' && x !== ':where');
        for (const c of classes) {
          if (!classFiles.has(c)) classFiles.set(c, new Set());
          classFiles.get(c).add(file);
          if (!classAttrs.has(c)) classAttrs.set(c, new Map());
          if (!classPseudo.has(c)) classPseudo.set(c, new Map());
          for (const a of attrs) {
            if (!classAttrs.get(c).has(a.name)) classAttrs.get(c).set(a.name, new Map());
            const vals = classAttrs.get(c).get(a.name);
            if (!vals.has(a.value)) vals.set(a.value, new Set());
            vals.get(a.value).add(subj.replace(/\s+/g, ' ').trim()); // the subject compound, for the "styled on" column
          }
          for (const ps of pseudos) classPseudo.get(c).set(ps, (classPseudo.get(c).get(ps) || 0) + 1);
        }
      }
    }
  };
  visit(parseCSS(fs.readFileSync(abs, 'utf8')), '');
}
const SHELL_ATTRS = new Set(['data-fui', 'data-theme', 'data-halation']);

const classesIn = (html) => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith('eu-')));
const depsOf = (html) => {
  const files = new Set();
  for (const c of classesIn(html)) for (const f of classFiles.get(c) || []) if (!BASE_LAYER.includes(f) && f !== 'themes.css') files.add(f);
  return [...files].sort((a, b) => layerRank(a) - layerRank(b));
};
const attrsOf = (html) => {
  const out = new Map();
  for (const c of classesIn(html)) {
    for (const [name, vals] of classAttrs.get(c) || []) {
      if (SHELL_ATTRS.has(name)) continue;
      if (!out.has(name)) out.set(name, new Map());
      for (const [v, sels] of vals) out.get(name).set(v, new Set([...(out.get(name).get(v) || []), ...sels]));
    }
  }
  return out;
};
const pseudosOf = (html) => {
  const out = new Map();
  for (const c of classesIn(html)) for (const [ps, n] of classPseudo.get(c) || []) if (!out.has(ps) || n > out.get(ps).n) out.set(ps, { n, on: c });
  return out;
};
/** the attributes and pseudo-classes of the component's main class (most used class in its markup) */
const mainClassOf = (html) => {
  const count = new Map();
  for (const m of html.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c.startsWith('eu-') && classFiles.has(c)) count.set(c, (count.get(c) || 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
};


export { CSS, BASE_LAYER, LAYER_ORDER, layerRank, classFiles, classAttrs, classPseudo, SHELL_ATTRS, classesIn, depsOf, attrsOf, pseudosOf, mainClassOf };
