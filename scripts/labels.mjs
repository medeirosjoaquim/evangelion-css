/* scripts/labels.mjs — the English-only pass.
 *
 * Upstream fills a sub-label slot in many components with kanji (a Japanese translation of the
 * English label beside it), and a few elements carry nothing but Japanese. This package is
 * English-only. The recorded upstream markup in tools/crawl/ is left verbatim; everything
 * generated from it goes through cleanHtml()/cleanText() here, and noCJK() refuses to write a
 * file that still contains Japanese.
 *
 * Three policies, by what the Japanese is:
 *   OMIT      a sub-label that only repeats the English next to it  → the element is left out
 *   ENGLISH   the only content of an element (plates, titles, verdict marks) → English instead
 *   strip     a Japanese tail on an English string ("SECTOR TELEMETRY // 機体各部監視") → dropped
 */
import { reindent } from './reformat.mjs';

export const CJK = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
const RUN = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+/g;
export const hasCJK = (text) => CJK.test(String(text));

/** slots that only repeat, in Japanese, the English label beside them */
const OMIT = new Set([
  'eu-ac-jp', 'eu-acc-jp', 'eu-alert-jp', 'eu-cd-jp', 'eu-check-jp', 'eu-dialog-jp', 'eu-kpi-jp', 'eu-pop-jp',
  'eu-select-jp', 'eu-sync-alarm-jp', 'eu-sync-cap-jp', 'eu-sync-tag-jp', 'eu-sync-title-jp', 'eu-toast-jp',
]);
/** `<i>` kanji after a label, inside these */
const INLINE_OMIT = new Set(['eu-sync-ro-k', 'eu-sync-plate']);
/** English for elements whose only content was Japanese, by the nearest class on the element */
const ENGLISH = {
  'eu-af-plate': { '非常事態': 'ALARM', '過熱': 'OVERHEAT', '警報': 'ALERT' },
  'eu-atf-nameplate': { '防壁': 'A.T. FIELD' },
  'eu-cd-power-box': { '内部': 'INTERNAL', '外部': 'EXTERNAL' },
  'eu-cd-mid-plate': { '主電源供給システム': 'MAIN POWER SUPPLY' },
  'eu-dash-jp': { '統合戦術盤': 'TACTICAL BOARD', '新世紀部品体系': 'EVA-UI' },
  'eu-ep-jp': { '使': 'ANGEL', '徒、襲来': 'ATTACK' },
  'eu-emg-jp': { '非常事態': 'ALARM' },
  'eu-sm-title-jp': { '決議': 'DECISION', '系統図': 'SYSTEM MAP', '通信網': 'NETWORK' },
  'eu-coll-jp': { '機密記録 · FILE 4088': 'CLASSIFIED · FILE 4088' },
};
/** mixed strings whose Japanese part is dropped, never translated */
const STRIP = new Set(['eu-dash-card-title', 'eu-field-label', 'eu-chamber-verdict']);
/** Japanese words that appear inside otherwise-English strings */
const WORDS = { '可決': 'PASSED', '否決': 'REJECTED', '審議': 'PENDING', '差し迫った脅威': 'IMMINENT THREAT' };
const VERDICT = { approve: 'PASS', reject: 'FAIL', pending: 'HOLD' };

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'line', 'rect', 'polyline', 'polygon', 'ellipse', 'use', 'stop', 'animate', 'set']);
const TAG_RE = /<\/?[]>|<!--[\s\S]*?-->|<\/?[^>]+>|[^<]+/g;   // <> and </> (JSX fragments) too
const classOf = (tag) => ((tag.match(/\sclass(?:Name)?="([^"]*)"/) || [])[1] || '').split(/\s+/).filter(Boolean);
const nameOf = (tag) => (tag.match(/^<\/?([a-zA-Z][\w:-]*)/) || [])[1];
const isSelfClosing = (tag, name) => /\/>\s*$/.test(tag) || VOID.has(name);

const tidy = (s) => s
  .replace(/\s+/g, ' ')
  .replace(/\s+([,;:·])/g, '$1')
  .replace(/^[\s·]+|[·\s]+$/g, '')
  .trim();

/** the English for one string. mode 'map' translates known words, 'strip' only removes. */
export function cleanText(text, mode = 'map') {
  if (!hasCJK(text)) return text;
  const lead = (text.match(/^\s*/) || [''])[0];
  const trail = (text.match(/\s*$/) || [''])[0];
  const parts = [];
  for (const segment of text.replace(/\s+/g, ' ').trim().split(' // ')) {
    let seg = segment, joiner = ' // ';
    // "神経接続 · 5/95": Japanese first, an English tail after a middle dot → keep the tail, join with the dot
    const tail = seg.match(/^([^\x00-\x7F·]+?)\s·\s(.+)$/);
    if (tail && hasCJK(tail[1])) { seg = tail[2]; joiner = ' · '; }
    let out;
    if (mode === 'map' && WORDS[seg]) out = WORDS[seg];
    else out = seg.replace(RUN, (run) => (mode === 'map' && WORDS[run]) || '');
    out = tidy(out);
    if (out) parts.push({ out, joiner });
  }
  return lead + parts.map((p, index) => (index ? p.joiner : '') + p.out).join('') + trail;
}

const nearestClass = (stack) => { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].eu) return stack[i].eu; return ''; };

/** the kanji verdict plate of the system map: `<g class="eu-sm-verdict" data-verdict="…"><rect/><text>可</text><text>決</text></g>`
 *  becomes the same group with one English word in the first text slot (small enough for the plate). */
function verdictGroup(tokens, start, tag) {
  const word = VERDICT[(tag.match(/data-verdict="([^"]*)"/) || [])[1]] || 'PASS';
  let depth = 0, end = start;
  for (let i = start; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.startsWith('<') && !t.startsWith('</') && !isSelfClosing(t, nameOf(t))) depth++;
    if (t.startsWith('</') && --depth === 0) { end = i; break; }
  }
  const inner = tokens.slice(start + 1, end);
  const shapes = inner.filter((t) => /^<rect[\s>]/.test(t));
  const texts = inner.filter((t) => /^<text[\s>]/.test(t));
  const textTag = texts[0];
  return {
    tokens: [tag, ...shapes, ...(textTag ? [textTag.replace(/--fs:[\d.]+/, '--fs:10')] + word + '</text>' : []), tokens[end]],
    end,
    removed: texts.length - (textTag ? 1 : 0),          // the extra kanji texts are left out
  };
}

/** English-only markup. `reindent: false` for source code (TSX), whose formatting must not change. */
export function cleanHtml(html, { reindent: doReindent = true } = {}) {
  const tokens = html.match(TAG_RE) || [];
  const out = [];
  const stack = [];
  let omitted = 0;                       // > 0 while inside an omitted element
  let removed = 0;                       // elements left out on purpose (for the integrity check)
  const leftovers = [];
  const startTags = (text) => (text.match(/<[a-zA-Z][\w:-]*(?=[\s/>])/g) || []).length;
  const before = startTags(html);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.startsWith('<!--')) { if (!omitted) out.push(t); continue; }
    if (t.startsWith('</')) {
      const frame = stack.pop();
      if (frame?.omitted) { omitted--; continue; }        // the omitted element's own end tag: not printed
      if (!omitted) out.push(t);
      continue;
    }
    if (t.startsWith('<')) {
      const name = nameOf(t);
      const classes = classOf(t);
      const eu = classes.find((c) => c.startsWith('eu-')) || '';
      const selfClosing = isSelfClosing(t, name);
      if (omitted) { if (!selfClosing) stack.push({ tag: name }); continue; }
      const omitThis = OMIT.has(eu) || (name === 'i' && INLINE_OMIT.has(nearestClass(stack)) && hasCJK(tokens[i + 1] || ''));
      if (omitThis) {
        removed++;
        // when it was the last thing on a line of text ("SYNC RATIO⏎    <i>…</i>"), the line break goes with it
        const prev = out[out.length - 1];
        if (prev !== undefined && !prev.startsWith('<') && /[^\s][ \t]*\r?\n[ \t]*$/.test(prev)) out[out.length - 1] = prev.replace(/[ \t]*\r?\n[ \t]*$/, '');
        if (!selfClosing) { stack.push({ tag: name, omitted: true }); omitted++; }
        continue;
      }
      if (eu === 'eu-sm-verdict' && hasCJK(tokens.slice(i, i + 8).join(''))) {
        const group = verdictGroup(tokens, i, t);
        removed += group.removed;
        out.push(...group.tokens);
        i = group.end;
        continue;
      }
      // an aria-label with a Japanese tail loses the tail
      const tag = hasCJK(t) ? t.replace(/([\w:-]+=")([^"]*)"/g, (m, head, value) => (hasCJK(value) ? head + cleanText(value, 'strip').trim() + '"' : m)) : t;
      if (!selfClosing) stack.push({ tag: name, eu });
      out.push(tag);
      continue;
    }
    if (omitted) continue;
    const ctx = nearestClass(stack);
    const parent = stack[stack.length - 1] || {};
    const trimmed = t.replace(/\s+/g, ' ').trim();
    // the countdown's power switch: the big word is English now, so the small caption names the supply
    if (parent.tag === 'small' && ctx === 'eu-cd-power-box' && /^(INTERNAL|EXTERNAL)$/.test(trimmed)) { out.push(t.replace(trimmed, 'POWER')); continue; }
    if (!hasCJK(t)) { out.push(t); continue; }
    if (ENGLISH[ctx] && ENGLISH[ctx][trimmed] !== undefined) { out.push(t.replace(trimmed, ENGLISH[ctx][trimmed])); continue; }
    const cleaned = cleanText(t, STRIP.has(ctx) ? 'strip' : 'map');
    if (hasCJK(cleaned)) leftovers.push(trimmed.slice(0, 40));
    out.push(cleaned);
  }
  const result = doReindent ? reindent(out.join('')) : out.join('');
  if (leftovers.length || hasCJK(result)) throw new Error('labels: Japanese left after cleaning: ' + [...new Set(leftovers)].join(' | '));
  // integrity: exactly the elements left out on purpose are missing, nothing else
  const after = startTags(result);
  if (before - removed !== after) throw new Error(`labels: ${before} elements in, ${after} out, ${removed} meant to be left out`);
  return result;
}

/** prose (titles, descriptions): known words translated, anything else dropped */
export const cleanProse = (text) => (hasCJK(text) ? tidy(cleanText(String(text), 'map')) : text);

/** refuse to ship Japanese: call with every generated string before writing it */
export function noCJK(label, ...strings) {
  for (const s of strings) {
    if (s && hasCJK(s)) {
      const at = String(s).match(/[\s\S]{0,60}[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef][\s\S]{0,30}/)[0];
      throw new Error(`${label} still contains Japanese: ${JSON.stringify(at)}`);
    }
  }
}
