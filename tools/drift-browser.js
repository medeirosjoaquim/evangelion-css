async () => {
  // Semantic comparison of two declaration sets, expanded by the browser's own CSS engine.
  // Run on a blank same-origin page (tools/verify/host.html) with window.__EVA_SER installed.
  const SER = window.__EVA_SER;
  const PROPS = SER.PROPS;
  const input = await (await fetch('drift-input.json', { cache: 'no-store' })).json();
  const host = document.createElement('div');
  document.body.appendChild(host);
  // a fresh element per rule: a transition can only run between two style resolutions of
  // the same element, so reusing one would catch mid-transition values
  const scratch = () => { const el = document.createElement('div'); host.appendChild(el); return el; };
  // #f0872480 ≡ rgba(240,135,36,.5) · .5s ≡ 500ms · .34 ≡ 0.34
  const hex = (h) => { h = h.replace('#', ''); if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join(''); const n = (i) => parseInt(h.slice(i, i + 2), 16); return h.length === 8 ? `rgba(${n(0)},${n(2)},${n(4)},${Math.round((n(6) / 255) * 100) / 100})` : `rgb(${n(0)},${n(2)},${n(4)})`; };
  const num = (x) => String(parseFloat(x));
  const normTokens = (v) => v.replace(/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, hex)
    .replace(/rgba?\(([^)]+)\)/g, (m, inner) => { const p = inner.split(/\s*,\s*/).map((x) => x.trim()); const a = p.length > 3 ? parseFloat(p[3]) : 1; return a >= 1 ? `rgb(${num(p[0])},${num(p[1])},${num(p[2])})` : `rgba(${num(p[0])},${num(p[1])},${num(p[2])},${a})`; })
    .replace(/(^|\s|[(,])\.(\d)/g, '$10.$2')
    .replace(/(\d*\.?\d+)s\b/g, (m, x) => (parseFloat(x) * 1000) % 1 === 0 ? parseFloat(x) * 1000 + 'ms' : parseFloat(x) * 1000 + 'ms')
    .replace(/\s+/g, ' ').trim();
  const canon = (decls) => {
    const el = scratch();
    el.style.cssText = decls.join(';');
    const cs = getComputedStyle(el);
    const custom = [...new Set(decls.flatMap((d) => [...d.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1])))].sort();
    const vec = {};
    for (const p of PROPS.concat(custom)) {
      let v = cs.getPropertyValue(p);
      if (p === 'background-position') v = v.replace(/0px/g, '0%'); // `background: 0 0` (bundler) ≡ `transparent`
      if (p.startsWith('--')) v = normTokens(v); // custom properties are token streams: spell colours/times the same way
      vec[p] = v;
    }
    el.remove();
    return vec;
  };
  const vecs = (list) => { const m = new Map(); for (const e of list) m.set(e.key, canon(e.decls)); return m; };
  const reg = vecs(input.reg), site = vecs(input.site);
  const diff = [];
  for (const [k, rv] of reg) {
    const sv = site.get(k);
    if (!sv) continue;
    const d = [];
    for (const p of Object.keys(rv)) if (rv[p] !== (sv[p] ?? '')) d.push(`${p}: ${sv[p] || '(unset)'} → ${rv[p] || '(unset)'}`);
    // ignore empty-string vs missing for props the other side never set identically
    if (d.length) diff.push({ key: k, reg: d.map((x) => x.split(' → ')[1]).join(' ; '), site: d.map((x) => x.split(' → ')[0]).join(' ; '), props: d.map((x) => x.split(':')[0]) });
  }
  return { compared: reg.size, diff };
}
