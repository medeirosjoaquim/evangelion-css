#!/usr/bin/env node
/* scripts/agents-doc.mjs — generate AGENTS.md (the guide for AI coding agents), docs/RECIPES.md
 * and examples/wiring.html, and lint every class, attribute and value they mention against
 * the built stylesheet.
 *
 *   node scripts/agents-doc.mjs
 *
 * Sources: scripts/agents/AGENTS.template.md (prose, with {{PLACEHOLDERS}}),
 *          scripts/agents-components.mjs (hand-written component notes and skeletons),
 *          scripts/agents-recipes.mjs (the wiring recipes), css/ (the index of truth),
 *          tools/crawl (the recorded markup, for the coverage check).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, loadCrawl, previews, parseTitle, escHtml, ORDER } from './crawl-kit.mjs';
import { parseCSS, splitSelectorList, splitDecls } from './csskit.mjs';
import { recipes } from './agents-recipes.mjs';
import { cleanHtml, noCJK } from './labels.mjs';
import { components, HOOK_CLASSES } from './agents-components.mjs';

const CSS = path.join(ROOT, 'css');
const read = (p) => fs.readFileSync(p, 'utf8');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.relative(CSS, path.join(dir, e.name))] : []));
const LAYERS = ['reset.css', 'tokens.css', 'base.css', 'utilities.css', ...walk(path.join(CSS, 'components')).sort(), 'layouts/dashboard.css', 'themes.css', ...walk(path.join(CSS, 'blocks')).sort().filter((f) => f !== 'blocks/vendor-xyflow.css')];
const BASE_LAYER = ['reset.css', 'tokens.css', 'base.css', 'utilities.css'];

/* ── index of the built CSS ─────────────────────────────────────────────── */
// split an alternative into its compound selectors: ".a[x] > .b[y]" → [".a[x]", ".b[y]"]
const compoundsOf = (alt) => {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i <= alt.length; i++) {
    const c = alt[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (depth === 0 && (i === alt.length || /[\s>+~]/.test(c))) {
      let j = i;
      while (j < alt.length && /[\s>+~]/.test(alt[j])) j++;
      out.push(alt.slice(start, i));
      if (i === alt.length) break;
      start = j;
      i = j - 1;
    }
  }
  return out.filter(Boolean);
};
const ATTR_RE = /\[((?:data|aria)-[a-z-]+)(?:([\^$*~|]?=)\s*"?([^"\]]*?)"?)?\]/gi;
const classFiles = new Map();      // class → Set(file) of rules whose subject it is
const classAttrs = new Map();      // class → Map(attr → Map(value → Set(class)))
const classPseudo = new Map();     // class → Map(pseudo-class → count)
const allClasses = new Set();      // every .eu-* that appears in any selector
const freeAttrs = new Map();       // attr → Set(file): read on an element without a class of its own
const customProps = new Set();     // every --token defined or used
const tokenDefaults = new Map();   // root class → Map(token → default value)
for (const file of LAYERS) {
  const css = read(path.join(CSS, file));
  for (const m of css.matchAll(/--[a-zA-Z0-9-]+/g)) customProps.add(m[0]);
  const visit = (nodes, ctx) => {
    for (const n of nodes) {
      if (n.kind === 'at' && n.children) { visit(n.children, ctx + ' ' + n.prelude.replace(/\s+/g, ' ')); continue; }
      if (n.kind !== 'rule') continue;
      const coarse = /pointer:\s*coarse/.test(ctx);
      for (const alt of splitSelectorList(n.selector)) {
        const pretty = alt.replace(/\s+/g, ' ').trim();
        for (const m of pretty.matchAll(/\.(eu-[a-z0-9_-]+)/g)) { allClasses.add(m[1]); }
        const compounds = compoundsOf(pretty);
        compounds.forEach((compound, index) => {
          const classes = [...compound.matchAll(/\.(eu-[a-z0-9_-]+)/g)].map((m) => m[1]);
          const attrs = [...compound.matchAll(ATTR_RE)].map((m) => ({ name: m[1], value: m[2] ? `${m[2]}${m[3]}` : '' }));
          const pseudos = [...compound.matchAll(/:(?!not\()[a-z-]+/g)].map((m) => m[0]).filter((x) => !/^:-(webkit|moz)/.test(x) && x !== ':is' && x !== ':where');
          if (!classes.length) for (const a of attrs) { if (!freeAttrs.has(a.name)) freeAttrs.set(a.name, new Set()); freeAttrs.get(a.name).add(file); }
          for (const c of classes) {
            if (!coarse && index === compounds.length - 1) { if (!classFiles.has(c)) classFiles.set(c, new Set()); classFiles.get(c).add(file); }
            if (!classAttrs.has(c)) classAttrs.set(c, new Map());
            if (!classPseudo.has(c)) classPseudo.set(c, new Map());
            for (const a of attrs) {
              if (!classAttrs.get(c).has(a.name)) classAttrs.get(c).set(a.name, new Map());
              const vals = classAttrs.get(c).get(a.name);
              if (!vals.has(a.value)) vals.set(a.value, new Set());
              vals.get(a.value).add(c);
            }
            for (const ps of pseudos) classPseudo.get(c).set(ps, (classPseudo.get(c).get(ps) || 0) + 1);
          }
        });
        const first = compounds[0] || '';
        if (/^\.eu-[a-z0-9_-]+$/i.test(first) && !coarse) {
          for (const d of splitDecls(n.body)) {
            const t = d.match(/^(--[a-zA-Z0-9-]+)\s*:\s*(.+)$/);
            if (t) { const root = first.slice(1); if (!tokenDefaults.has(root)) tokenDefaults.set(root, new Map()); if (file !== 'themes.css' && !tokenDefaults.get(root).has(t[1])) tokenDefaults.get(root).set(t[1], t[2].trim()); }
          }
        }
      }
    }
  };
  visit(parseCSS(css), '');
}
// which file belongs to which component: the coverage check asks that every class a component's
// own files define is described in its entry (classes shared with another component's file are exempt)
const OWNERS = {
  'components/accordion.css': ['accordion'], 'components/alert.css': ['alert'], 'components/badge.css': ['badge'], 'components/button.css': ['button'],
  'components/card.css': ['card'], 'components/checkbox-radio.css': ['checkbox', 'radio'], 'components/collapsible.css': ['collapsible'],
  'components/countdown.css': ['countdown'], 'components/input.css': ['input'], 'components/life-columns.css': ['level-bars'],
  'components/progress.css': ['progress'], 'components/popover-tooltip.css': ['popover', 'tooltip'], 'components/segmented-control.css': ['segmented-control'],
  'components/select.css': ['select'], 'components/slider.css': ['slider'], 'components/switch.css': ['switch'], 'components/table.css': ['table'],
  'components/tabs.css': ['tabs'], 'components/toast.css': ['toast'], 'components/toggle-group.css': ['toggle-group'], 'components/dialog.css': ['dialog', 'alert-dialog'],
  'blocks/alert-flash.css': ['alert-flash'], 'blocks/area-chart.css': ['area-chart'], 'blocks/charts.css': ['bar-chart', 'line-chart'],
  'blocks/hex-field.css': ['hex-field'], 'blocks/meter.css': ['meter', 'level-bars', 'progress'], 'blocks/connectors.css': ['connectors'],
  'blocks/emergency.css': ['emergency-hex', 'emergency'], 'blocks/flow.css': ['flow'], 'blocks/waveform.css': ['waveform'],
  'blocks/sync.css': ['stat-tile', 'status-plate', 'phase-plot', 'scope', 'offset-strips', 'sync-block'], 'blocks/system-map.css': ['system-map'],
};
const allClassesInFiles = new Map();          // class → files whose selectors name it
const classesByFile = new Map();               // file → classes that only this file names
for (const file of LAYERS) {
  const css = read(path.join(CSS, file)).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/\.(eu-[a-z0-9_-]*[a-z0-9])/g)) { if (!allClassesInFiles.has(m[1])) allClassesInFiles.set(m[1], new Set()); allClassesInFiles.get(m[1]).add(file); }
}
for (const [c, files] of allClassesInFiles) if (allClasses.has(c) && files.size === 1) { const file = [...files][0]; if (!classesByFile.has(file)) classesByFile.set(file, new Set()); classesByFile.get(file).add(c); }
// every class that only one stylesheet names must be described by one of that stylesheet's components
const coverage = () => {
  const described = new Map(ORDER.map((slug) => [slug, JSON.stringify(components[slug] || {})]));
  for (const [file, slugs] of Object.entries(OWNERS)) for (const c of classesByFile.get(file) || []) {
    if (!slugs.some((slug) => described.get(slug).includes(c)) && !HOOK_CLASSES.has(c)) warnings.push(`${slugs.join('/')}: .${c} is defined in ${file.replace(/^(components|blocks)\//, '')} but not described`);
  }
};
const SHELL_ATTRS = new Set(['data-fui', 'data-theme', 'data-halation']);
const classesIn = (html) => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith('eu-')));
const depsOf = (html) => { const files = new Set(); for (const c of classesIn(html)) for (const f of classFiles.get(c) || []) if (!BASE_LAYER.includes(f) && f !== 'themes.css') files.add(f); return [...files].sort((a, b) => LAYERS.indexOf(a) - LAYERS.indexOf(b)); };
const short = (f) => f.replace(/^components\//, '').replace(/^blocks\//, '').replace(/^layouts\//, '');

/* ── reference crawl, for the coverage check ────────────────────────────── */
const amber = loadCrawl('amber');
const overlayHtml = (slug) => ((amber.overlays[slug] || {}).overlays || []).filter((o) => o.html && o.styles && o.styles.length <= 60).map((o) => o.html).join('\n');
const markupOf = (slug) => previews(slug, amber.pages[slug] || {}).map((p) => p.cap.html).join('\n') + '\n' + overlayHtml(slug);

/* ── component sections ─────────────────────────────────────────────────── */
const warnings = [];
const errors = [];
const exists = (cls) => allClasses.has(cls) || HOOK_CLASSES.has(cls);
const checkClasses = (html, where) => { for (const c of classesIn(html)) if (!exists(c)) errors.push(`${where}: class .${c} is not in the stylesheet`); };
const KNOWN_VALUES = (name) => { const out = new Set(); for (const map of classAttrs.values()) for (const [a, vals] of map) if (a === name) for (const v of vals.keys()) out.add(v.replace(/^[=^$*~|]+/, '')); return out; };
// values the stylesheet needs no rule for because they are the base style
// values that are the base style, so no rule names them
const BASE_VALUES = {
  'data-variant': ['secondary', 'warning', 'amber', 'slab'], 'data-vote': ['approved'], 'data-tone': ['default', 'ok', 'red'], 'data-power': ['internal'],
  'data-status': ['ok'], 'data-verdict': ['approve'], 'data-size': ['md'], 'data-state': ['lock'], 'data-kind': ['code'], 'data-theme': ['amber'], 'data-halation': ['on'],
};
const checkAttrs = (html, where) => {
  for (const tag of html.matchAll(/<([a-zA-Z][\w:-]*)([^<>]*)>/g)) {
    const classes = ((tag[2].match(/class="([^"]*)"/) || [])[1] || '').split(/\s+/).filter((c) => c.startsWith('eu-'));
    for (const m of tag[2].matchAll(/\s(data-[a-z-]+)(?:="([^"]*)")?/g)) {
      const [, name, value] = m;
      if (name.startsWith('data-eu')) continue;
      // what the stylesheet knows about this attribute, on the classes of this very element
      const known = new Set(BASE_VALUES[name] || []);
      let presence = false, read = false;
      for (const c of classes) for (const [a, vals] of classAttrs.get(c) || []) if (a === name) { read = true; for (const v of vals.keys()) (v === '' ? presence = true : known.add(v.replace(/^[=^$*~|]+/, ''))); }
      if (!read) {
        if (freeAttrs.has(name)) continue;                       // read on a class-less element (a child of a component)
        if ([...classAttrs.values()].some((map) => map.has(name))) warnings.push(`${where}: [${name}] on <${tag[1]} class="${classes.join(' ')}"> — the stylesheet reads it on other classes only`);
        else errors.push(`${where}: [${name}] is not read by any rule`);
        continue;
      }
      if (value === undefined || presence) continue;
      if (known.has('true')) known.add('false');
      if (!known.has(value)) errors.push(`${where}: [${name}="${value}"] on .${classes.join('.')} — the stylesheet only knows ${[...known].join(' | ')}`);
    }
  }
};

const sectionFor = (slug) => {
  const page = amber.pages[slug];
  let entry = components[slug];
  if (!entry) { errors.push(`no entry for ${slug}`); return ''; }
  const { num, en } = parseTitle(page || { title: slug });
  const markup = markupOf(slug);
  const named = markup + '\n' + JSON.stringify(entry);
  const deps = depsOf(named);
  // coverage: every class the recorded markup uses must be mentioned by the entry
  const text = JSON.stringify(entry);
  for (const row of entry.classes || []) for (const m of row.join(' ').matchAll(/\.?(eu-[a-z0-9_-]*[a-z0-9])/g)) if (!exists(m[1])) errors.push(`${slug}: described class .${m[1]} is not in the stylesheet`);
  // the hand-written skeleton gets the same English-only pass as the recorded examples
  entry = { ...entry, skeleton: entry.skeleton ? cleanHtml(entry.skeleton) : '' };
  if (entry.skeleton) { checkClasses(entry.skeleton, `${slug} skeleton`); checkAttrs(entry.skeleton, `${slug} skeleton`); }

  // states, straight from the CSS: attribute → values → classes
  const used = classesIn(named);
  const attrRows = new Map();
  const pseudos = new Map();
  for (const c of used) {
    for (const [name, vals] of classAttrs.get(c) || []) {
      if (SHELL_ATTRS.has(name) || name === 'data-fui') continue;
      if (!attrRows.has(name)) attrRows.set(name, new Map());
      for (const [v, on] of vals) attrRows.get(name).set(v, new Set([...(attrRows.get(name).get(v) || []), ...on]));
    }
    for (const [ps, n] of classPseudo.get(c) || []) if (![':root', ':host'].includes(ps)) pseudos.set(ps, Math.max(pseudos.get(ps) || 0, n));
  }
  const stateLines = [];
  for (const [name, vals] of [...attrRows].sort()) {
    const bare = [...vals.keys()].includes('');
    const valued = [...vals.keys()].filter((v) => v !== '').map((v) => v.replace(/^[=^$*~|]+/, ''));
    const on = new Set([...vals.values()].flatMap((s) => [...s]));
    if (name === 'disabled' || name === 'hidden') stateLines.push(`- \`${name}\` — boolean attribute — ${[...on].map((c) => '`.' + c + '`').join(' ')}`);
    else if (/^aria-(expanded|selected|checked|pressed)$/.test(name)) stateLines.push(`- \`${name}="true" | "false"\` — the state; the base style applies when it is \`"false"\` or absent — ${[...on].map((c) => '`.' + c + '`').join(' ')}`);
    else stateLines.push(`- \`${name}\`${valued.length ? ` — ${valued.map((v) => `\`${v}\``).join(' · ')}` : ''}${bare ? `${valued.length ? ', or present alone' : ' — present / absent'}` : ''} — ${[...on].map((c) => '`.' + c + '`').join(' ')}`);
  }
  const pseudoList = [...pseudos].sort().map(([ps]) => '`' + ps + '`').join(' ');
  const files = deps.map((d) => `\`${short(d)}\``).join(', ');
  const tokens = tokenDefaults.get(entry.root) || new Map();
  const tokenList = [...tokens].map(([k, v]) => `\`${k}: ${v.length > 40 ? v.slice(0, 37) + '…' : v}\``).join(' · ');

  const rows = (entry.classes || []).map(([cls, on, what]) => `| \`${cls}\` | ${on} | ${what} |`);
  return `
### ${num} · ${en}

**Needs:** ${files || 'nothing beyond the base layer'}${deps.some((d) => d.startsWith('blocks/')) && !deps.includes('themes.css') ? ' (plus `themes.css` for Modern / Mono)' : ''} · **Full markup:** \`examples/${slug}.html\`

${entry.summary}

| class | put it on | what it is |
|---|---|---|
${rows.join('\n')}

${stateLines.length ? `**States:**\n${stateLines.join('\n')}` : ''}
${pseudoList ? `\n**CSS states (no attribute needed):** ${pseudoList}` : ''}
${tokens.size ? `\n**Tokens on \`${entry.root}\` (Original values, override them on the element or a theme):** ${tokenList}` : ''}
${entry.skeleton ? `\n\`\`\`html\n${entry.skeleton.trim()}\n\`\`\`` : ''}
${(entry.notes || []).length ? '\n' + entry.notes.map((n) => `- ${n}`).join('\n') : ''}
${entry.extra ? '\n' + entry.extra : ''}
`;
};
const componentSections = ORDER.map(sectionFor).join('\n');

/* ── recipes ────────────────────────────────────────────────────────────── */
const recipeBlocks = recipes.map((raw) => {
  const r = { ...raw, html: cleanHtml(raw.html) };
  checkClasses(r.html, `recipe ${r.id} html`); checkAttrs(r.html, `recipe ${r.id} html`);
  return `
#### ${r.title}

${r.use}

\`\`\`html\n${r.html.trim()}\n\`\`\`${r.css ? `\n\nYour CSS (the library has no rule for these three hooks):\n\n\`\`\`css\n${r.css.trim()}\n\`\`\`` : ''}

\`\`\`js\n${r.js.trim()}\n\`\`\`${r.notes?.length ? '\n\n' + r.notes.map((n) => `- ${n}`).join('\n') : ''}`;
});
const recipeIndex = recipes.map((r) => `| [${r.title}](#${r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}) | ${(r.needs || []).map((s) => '`' + s + '`').join(', ')} |`).join('\n');

/* ── file tree ──────────────────────────────────────────────────────────── */
const tree = (dir, depth = 0, out = []) => {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith('.') || ['node_modules', 'tools', 'upstream', 'canvas', 'LICENSES'].includes(e.name)) continue;
    const rel = dir ? dir + '/' + e.name : e.name;
    if (e.isDirectory()) { out.push('  '.repeat(depth) + e.name + '/'); if (depth < 1) tree(rel, depth + 1, out); else out.push('  '.repeat(depth + 1) + '…'); }
    else out.push('  '.repeat(depth) + e.name);
  }
  return out;
};

/* ── lint a whole document's fenced blocks ──────────────────────────────── */
const lintDoc = (doc, label) => {
  const blocks = [...doc.matchAll(/```(html|jsx|js|css)\n([\s\S]*?)```/g)];
  for (const [, lang, code] of blocks) {
    if (lang === 'html' || lang === 'jsx') { checkClasses(code, label); checkAttrs(code, label); }
    if (lang === 'css') {
      for (const m of code.matchAll(/\.((?:eu|w)-[a-z0-9_-]+)/g)) if (!m[1].startsWith('w-') && !exists(m[1])) errors.push(`${label} (css): class .${m[1]} is not in the stylesheet`);
      for (const m of code.matchAll(/var\((--[a-zA-Z0-9-]+)/g)) if (!customProps.has(m[1])) errors.push(`${label} (css): token ${m[1]} is not defined by the library`);
      for (const m of code.matchAll(/\[(data-[a-z-]+)/g)) if (!m[1].startsWith('data-eu') && ![...classAttrs.values()].some((map) => map.has(m[1]))) errors.push(`${label} (css): [${m[1]}] is not read by any rule`);
    }
    if (lang === 'js') {
      for (const m of code.matchAll(/\.((?:eu)-[a-z0-9_-]+)/g)) if (!exists(m[1])) errors.push(`${label} (js): class .${m[1]} is not in the stylesheet`);
      for (const m of code.matchAll(/['"`](eu-[a-z][a-z0-9-]*)['"`]/g)) if (m[1] !== 'eu-change' && m[1] !== 'eu-embed' && !exists(m[1])) errors.push(`${label} (js): '${m[1]}' is not a class in the stylesheet`);
      for (const m of code.matchAll(/\b(data-[a-z-]+)/g)) if (!m[1].startsWith('data-eu') && ![...classAttrs.values()].some((map) => map.has(m[1]))) errors.push(`${label} (js): [${m[1]}] is not read by any rule`);
      for (const m of code.matchAll(/(--[a-zA-Z0-9-]+)/g)) if (!customProps.has(m[1])) errors.push(`${label} (js): token ${m[1]} is not defined by the library`);
    }
  }
};

/* ── assemble ───────────────────────────────────────────────────────────── */
const template = read(path.join(ROOT, 'scripts/agents/AGENTS.template.md'));
const shellRecipe = recipes.find((r) => r.id === 'shell');
const stats = { components: ORDER.length, classes: allClasses.size, tokens: [...customProps].filter((t) => t.startsWith('--eu-') || t.startsWith('--fx-')).length };
const out = template
  .replace('{{COMPONENTS}}', componentSections)
  .replace('{{RECIPES}}', recipeBlocks.join('\n'))
  .replace('{{RECIPE_INDEX}}', recipeIndex)
  .replace('{{FILE_TREE}}', tree('').join('\n'))
  .replace('{{SHELL_HTML}}', shellRecipe.html.trim())
  .replace('{{SHELL_JS}}', shellRecipe.js.trim())
  .replace(/\{\{STATS:(\w+)\}\}/g, (_, k) => stats[k]);
lintDoc(out, 'AGENTS.md');
noCJK('AGENTS.md', out);
fs.writeFileSync(path.join(ROOT, 'AGENTS.md'), out);

// docs/RECIPES.md: the same recipes for humans
const human = `# Wiring recipes\n\nEvery recipe is plain JavaScript, needs no framework, and is exercised by \`examples/wiring.html\`. They are the same text as the "Wiring recipes" chapter of \`AGENTS.md\`.\n\n## Shell and theme switch\n\n\`\`\`html\n${shellRecipe.html.trim()}\n\`\`\`\n\n\`\`\`js\n${shellRecipe.js.trim()}\n\`\`\`\n${shellRecipe.notes.map((n) => `- ${n}`).join('\n')}\n${recipeBlocks.filter((_, i) => recipes[i].id !== 'shell').join('\n')}\n\n---\n\nBack to the [README](../README.md) · component reference in [docs/README.md](README.md).\n`;
noCJK('docs/RECIPES.md', human);
fs.writeFileSync(path.join(ROOT, 'docs/RECIPES.md'), human);

// examples/wiring.html: every recipe on one page, inside the shell recipe
const sections = recipes.filter((r) => r.id !== 'shell').map((r) => `
  <section class="eu-dash-card" id="r-${r.id}" data-recipe="${r.id}">
    <div class="eu-dash-card-head">
      <span class="eu-dash-card-title">${escHtml(r.title)}</span>
      <span class="eu-inline-meta">components: ${(r.needs || []).map((s) => `<code>${escHtml(s)}</code>`).join(' ')}</span>
    </div>
    <div class="eu-dash-card-body eu-stack-md" style="padding: 20px">${cleanHtml(r.html)}</div>
  </section>`);
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EVA-UI · wiring recipes</title>
<link rel="stylesheet" href="../dist/fonts.css">
<link rel="stylesheet" href="../dist/evangelion.css">
<style>
  /* page chrome only */
  body { margin: 0; }
  main { padding: 20px; display: grid; gap: 18px; grid-template-columns: minmax(0, 1fr); }
  code { font-family: var(--eva-mono), monospace; font-size: 11px; }
${recipes.map((r) => r.css || '').join('\n')}
</style>
</head>
<body>
${shellRecipe.html.trim().replace('  <!-- components go here -->', `<main>${sections.join('')}</main>`)}
<script>
${recipes.map((r) => `// ── ${r.title} ${'─'.repeat(Math.max(0, 60 - r.title.length))}\n${r.js.trim()}${r.demo ? `\n\n// on this page only:\n${r.demo.trim()}` : ''}`).join('\n\n')}
</script>
</body>
</html>
`;
noCJK('examples/wiring.html', page);
fs.writeFileSync(path.join(ROOT, 'examples/wiring.html'), page);

coverage();
console.log(`AGENTS.md: ${out.split('\n').length} lines · docs/RECIPES.md · examples/wiring.html (${(page.length / 1024).toFixed(0)} KB)`);
if (warnings.length) { console.log(`\nwarnings (${warnings.length}):`); for (const w of [...new Set(warnings)]) console.log('  ~ ' + w); }
if (errors.length) { console.log(`\nERRORS (${errors.length}) — the document names things the stylesheet does not have:`); for (const e of [...new Set(errors)]) console.log('  ✗ ' + e); process.exitCode = 1; }
else console.log('lint: every class, attribute, value and token in the document exists in the stylesheet ✓');
