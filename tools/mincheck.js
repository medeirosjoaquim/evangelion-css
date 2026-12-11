async () => {
  // Compare two stylesheets as the browser parses them: same rules, same declarations.
  const cfg = (window.__MIN = window.__MIN || {});
  const load = (href) => new Promise((res, rej) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.onload = () => res(l.sheet); l.onerror = () => rej(new Error('load ' + href)); document.head.appendChild(l); l.href = href + '?v=' + Date.now(); });
  const out = {};
  for (const [name, a, b] of [['evangelion', '../../dist/evangelion.css', '../../dist/evangelion.min.css'], ['evangelion-core', '../../dist/evangelion-core.css', '../../dist/evangelion-core.min.css'], ['evangelion-blocks', '../../dist/evangelion-blocks.css', '../../dist/evangelion-blocks.min.css']]) {
    const sa = await load(a), sb = await load(b);
    const flat = (rules, ctx = '') => { const o = []; for (const r of rules) { if (r.cssRules && r.cssRules.length && !(r instanceof CSSStyleRule)) o.push(...flat(r.cssRules, ctx + '@' + (r.conditionText || r.name || '') + ' ')); else o.push(ctx + r.cssText.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')); } return o; };
    const fa = flat(sa.cssRules), fb = flat(sb.cssRules);
    const diffs = [];
    const n = Math.max(fa.length, fb.length);
    for (let i = 0; i < n; i++) if (fa[i] !== fb[i]) diffs.push({ i, a: fa[i], b: fb[i] });
    out[name] = { rulesReadable: fa.length, rulesMinified: fb.length, diffs: diffs.length, samples: diffs.slice(0, 3).map((d) => ({ readable: d.a.slice(0, 160), minified: (d.b || '').slice(0, 160) })) };
  }
  return out;
}
