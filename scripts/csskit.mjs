/* Minimal, dependency-free CSS parsing/formatting helpers for scripts/build.mjs.
   Not a full CSS parser: it understands top-level rules, block at-rules
   (@media, @supports, @container, @layer, @starting-style), comments, nested
   rules and declarations — enough to re-organise stylesheets losslessly. */

// Split a stylesheet into an ordered list of nodes.
//   { kind: 'comment', text } | { kind: 'rule', selector, body } | { kind: 'at', name, prelude, body, children? }
export function parseCSS(text) {
  const nodes = [];
  let i = 0;
  const n = text.length;
  let pending = ''; // whitespace between nodes is dropped; comments become nodes
  const skipWs = () => { while (i < n && /\s/.test(text[i])) i++; };
  while (i < n) {
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      nodes.push({ kind: 'comment', text: text.slice(i, stop) });
      i = stop;
      continue;
    }
    skipWs();
    // comments may sit between whitespace and the next node: emit them as their own nodes
    while (i < n && text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      nodes.push({ kind: 'comment', text: text.slice(i, stop) });
      i = stop;
      skipWs();
    }
    if (i >= n) break;
    // read the prelude up to the first top-level "{"
    const start = i;
    let depth = 0;
    while (i < n) {
      const c = text[i];
      if (c === '\\') { i += 2; continue; }
      if (text.startsWith('/*', i)) { const e = text.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === '"' || c === "'") { i++; while (i < n && text[i] !== c) { if (text[i] === '\\') i++; i++; } i++; continue; }
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (c === '{' && depth === 0) break;
      else if (c === '}' && depth === 0) { i++; continue; }
      i++;
    }
    const prelude = text.slice(start, i).trim();
    if (i >= n) { if (prelude) nodes.push({ kind: 'rule', selector: prelude, body: '' }); break; }
    i++; // consume "{"
    const bodyStart = i;
    let d = 1;
    while (i < n && d > 0) {
      const c = text[i];
      if (c === '\\') { i += 2; continue; }
      if (text.startsWith('/*', i)) { const e = text.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === '"' || c === "'") { i++; while (i < n && text[i] !== c) { if (text[i] === '\\') i++; i++; } i++; continue; }
      if (c === '{') d++;
      else if (c === '}') d--;
      i++;
    }
    const body = text.slice(bodyStart, i - 1);
    if (prelude.startsWith('@')) {
      const name = prelude.match(/^@([a-z-]+)/)[1];
      const node = { kind: 'at', name, prelude, body };
      if (BLOCK_AT.has(name) && !/^@keyframes|^@font-face|^@property/.test(prelude)) node.children = parseCSS(body);
      nodes.push(node);
    } else {
      nodes.push({ kind: 'rule', selector: prelude, body });
    }
  }
  return nodes;
}

const BLOCK_AT = new Set(['media', 'supports', 'container', 'layer', 'scope', 'document', 'starting-style']);

// Split a declaration block into declaration chunks (strings, parens, braces respected).
// A chunk may itself contain a nested block (CSS nesting), kept verbatim.
export function splitDecls(body) {
  const out = [];
  let buf = '';
  let depth = 0;
  let i = 0;
  const n = body.length;
  while (i < n) {
    const c = body[i];
    if (body.startsWith('/*', i)) {
      const e = body.indexOf('*/', i + 2);
      const stop = e < 0 ? n : e + 2;
      // keep comments that sit on their own; drop trailing same-line comments? keep all
      const before = buf.replace(/\s+$/, '');
      if (before.endsWith(';') || before === '') { if (buf.trim()) out.push(buf.trim()); buf = ''; out.push(body.slice(i, stop)); }
      else buf += ' ' + body.slice(i, stop);
      i = stop;
      continue;
    }
    if (c === '\\' && i + 1 < n) { buf += c + body[i + 1]; i += 2; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && body[j] !== c) { if (body[j] === '\\') j++; j++; }
      buf += body.slice(i, j + 1); i = j + 1; continue;
    }
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') depth--;
    if (c === ';' && depth === 0) { if (buf.trim()) out.push(buf.trim()); buf = ''; i++; continue; }
    buf += c;
    i++;
  }
  if (buf.trim()) out.push(buf.trim());
  return out.filter((chunk) => !(chunk.startsWith('/*') && chunk.endsWith('*/') && chunk.length < 3));
}

function splitTopList(text, sep) {
  const parts = [];
  let buf = '';
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') { buf += c + (text[i + 1] || ''); i++; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < text.length && text[j] !== c) { if (text[j] === '\\') j++; j++; } buf += text.slice(i, j + 1); i = j; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    if (c === sep && depth === 0) { parts.push(buf); buf = ''; continue; }
    buf += c;
  }
  parts.push(buf);
  return parts.map((p) => p.trim()).filter(Boolean);
}
export const splitSelectorList = (sel) => splitTopList(sel, ',');

export function splitDeclarationsFlat(body) {
  // declarations only (no nested blocks): used for minify-unsafe checks
  return splitDecls(body);
}

// Pretty-print nodes.
export function emitCSS(nodes, indent = '', opts = {}) {
  const pad = (s) => s.split('\n').map((l) => (l ? indent + l : l)).join('\n');
  let out = '';
  for (const node of nodes) {
    if (node.kind === 'comment') { out += pad(node.text) + '\n'; continue; }
    if (node.kind === 'at') {
      if (node.children) {
        out += `${indent}${node.prelude.replace(/\s+/g, ' ')} {\n` + emitCSS(node.children, indent + '  ', opts) + `${indent}}\n`;
      } else if (node.name === 'keyframes' || node.name === 'font-face' || node.name === 'property') {
        out += `${indent}${node.prelude.replace(/\s+/g, ' ')} {\n` + formatDecls(node.body, indent + '  ', opts) + `\n${indent}}\n`;
      } else {
        out += `${indent}${node.prelude} {${node.body}}\n`;
      }
      continue;
    }
    // keep a multi-line selector (wrapped :is() lists) but re-indent it to this rule's depth
    const selector = opts.oneLineSelectors ? node.selector.replace(/\s+/g, ' ') : node.selector.replace(/\r/g, '').replace(/\n[ \t]*/g, (m) => '\n' + indent + (/^\n[ \t]/.test(m) ? '  ' : ''));
    out += `${indent}${selector} {\n` + formatDecls(node.body, indent + '  ', opts) + `\n${indent}}\n`;
  }
  return out;
}

function formatDecls(body, indent, opts) {
  const chunks = splitDecls(body);
  const lines = [];
  for (const chunk of chunks) {
    if (chunk.startsWith('/*')) { lines.push(indent + chunk.replace(/\s*\n\s*/g, ' ')); continue; }
    if (chunk.includes('{')) {
      const m = chunk.match(/^([^{}]*)\{([\s\S]*)\}\s*$/);
      if (m) { lines.push(indent + m[1].trim() + ' {'); lines.push(formatDecls(m[2], indent + '  ', opts)); lines.push(indent + '}'); continue; }
    }
    lines.push(indent + chunk + ';');
  }
  return lines.join('\n');
}

export function formatRule(selector, body, indent = '') {
  return `${indent}${selector} {\n` + formatDecls(body, indent + '  ') + `\n${indent}}\n`;
}

// Normalise a rule for equality comparisons (whitespace-insensitive).
export function normText(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '').replace(/"/g, "'").replace(/;}/g, '}');
}

// All class names in a selector.
export const classesIn = (sel) => [...sel.matchAll(/\.((?:eu|eva)-[a-zA-Z0-9_-]+)/g)].map((m) => m[1]);

// Conservative token-aware minifier: strips comments and whitespace only. Strings,
// urls and data URIs are copied byte for byte. Whitespace is removed ONLY next to
// punctuation where it can never be a token separator ({ ; , > ~ / on the left,
// { ; : , > ~ / on the right); everywhere else — before "(" after an at-keyword, after
// ")" or around "+", before ":" or "." in a descendant selector — it is kept.
export function minifyCSS(text) {
  let out = '';
  let i = 0;
  const n = text.length;
  const DROP_BEFORE = '{};,>~/';  // whitespace directly before one of these can go
  const DROP_AFTER = '{;:,>~/';    // whitespace directly after one of these can go
  // (never "(" ")" "+": "@media (x) and (y)", "rgba(0,0,0) 0" and "calc(1px + 2px)" need their spaces)
  while (i < n) {
    const c = text[i];
    if (text.startsWith('/*', i)) {
      const e = text.indexOf('*/', i + 2);
      const comment = text.slice(i, e < 0 ? n : e + 2);
      if (/^\/\*\s*!/.test(comment)) out += comment; // keep licence / preservation comments
      i = e < 0 ? n : e + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && text[j] !== c) { if (text[j] === '\\') j++; j++; }
      out += text.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === '\\') { out += c + (text[i + 1] || ''); i += 2; continue; }
    if (/\s/.test(c)) {
      let j = i;
      while (j < n && /\s/.test(text[j])) j++;
      const b = out.slice(-1);
      const a = text[j] || '';
      // custom-property values are token streams: never squeeze whitespace inside them
      // a custom-property value is an arbitrary token stream: its inner spaces are separators
      const tail = out.slice(Math.max(out.lastIndexOf(';'), out.lastIndexOf('{'), out.lastIndexOf('}')) + 1);
      const inCustom = /^\s*--[a-zA-Z0-9-]+\s*:\s*\S/.test(tail);
      const keep = inCustom ? true : (!DROP_BEFORE.includes(a) && !DROP_AFTER.includes(b));
      if (b && a && keep) out += ' ';
      i = j;
      continue;
    }
    if (c === ';' && text[i + 1] === '}') { i++; continue; } // last declaration of a block
    out += c;
    i++;
  }
  return out.trim();
}

// Make minified declarations readable: "a:b,c.5" → "a: b, c 0.5". Strings, url()
// and data: URIs are left byte-identical.
export function tidyDeclarations(body) {
  return splitDecls(body).map((chunk) => {
    if (chunk.startsWith('/*')) return chunk;
    if (chunk.includes('{')) {
      const m = chunk.match(/^([^{}]*)\{([\s\S]*)\}\s*$/);
      if (m) return m[1].trim() + ' { ' + tidyDeclarations(m[2]).replace(/\n/g, ' ') + ' }';
    }
    const ci = chunk.indexOf(':');
    if (ci < 0) return chunk;
    const prop = chunk.slice(0, ci).trim();
    const val = chunk.slice(ci + 1).trim().replace(/\s+/g, ' ');
    // protect strings and url() before punctuation edits
    const protected_ = [];
    let v = val.replace(/"[^"]*"|'[^']*'|url\([^)]*\)/g, (m) => { protected_.push(m); return `\u0000${protected_.length - 1}\u0000`; });
    v = v.replace(/\s*,\s*/g, ', ').replace(/([a-z]+)\(\s*/gi, '$1(').replace(/\s*\)/g, ')').replace(/(^|[\s,(])\.(\d)/g, '$10.$2').replace(/\s*!\s*important/g, ' !important');
    v = v.replace(/\u0000(\d+)\u0000/g, (m, k) => protected_[+k]);
    return `${prop}: ${v.trim()}`;
  }).join(';\n') + ';';
}
