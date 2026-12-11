async () => {
  // Capture the homepage dashboard showcase (it exercises the rescued .eu-dash/.eu-kpi/.eu-panel
  // layout classes). The theme comes from the eva-theme cookie, like the rest of the site.
  const cfg = (window.__EVA = window.__EVA || {});
  cfg.out = cfg.out || {};
  const SER = window.__EVA_SER;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const theme = cfg.theme || 'amber';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:900px;z-index:2147483647;border:0';
  document.body.appendChild(iframe);
  const rec = { slug: 'overview', theme };
  try {
    await new Promise((res, rej) => { iframe.onload = res; iframe.onerror = () => rej(new Error('iframe error')); iframe.src = 'https://www.ff.bio/ui/evangelion'; });
    const doc = iframe.contentDocument, win = iframe.contentWindow;
    const find = () => doc.querySelector('[aria-label="Live Evangelion Component Dashboard Showcase"]') || doc.querySelector('.eu-showcase-frame') || doc.querySelector('.eu-dash');
    for (let i = 0; i < 200 && !find(); i++) await sleep(100);
    await sleep(6000); // let the telemetry settle into a steady, repeatable state
    try { await win.navigator.fonts.ready; } catch (e) {}
    const root = find();
    const shell = doc.querySelector('.eu-shell');
    rec.shell = Object.fromEntries([...shell.attributes].map((a) => [a.name, a.value]));
    rec.chain = []; for (let e = root; e && e !== shell; e = e.parentElement) rec.chain.push(e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + (e.getAttribute('style') ? ' [' + e.getAttribute('style').slice(0, 80) + ']' : ''));
    try { doc.getAnimations().forEach((a) => { try { a.pause(); a.currentTime = 0; } catch (e) {} }); } catch (e) {}
    const S = SER.make(win);
    S.run(root, true);
    const cs = win.getComputedStyle(root);
    const pr = root.parentElement;
    rec.html = S.state.html;
    rec.styles = S.state.styles;
    rec.canvases = S.state.canvases;
    rec.ctx = { parentContentWidth: pr.clientWidth - parseFloat(win.getComputedStyle(pr).paddingLeft) - parseFloat(win.getComputedStyle(pr).paddingRight), parentDisplay: win.getComputedStyle(pr).display, rect: root.getBoundingClientRect().toJSON(), padding: cs.padding, font: cs.font, color: cs.color };
    rec.ok = true;
  } catch (e) { rec.ok = false; rec.error = String((e && e.stack) || e); }
  iframe.remove();
  cfg.out['overview@' + theme] = rec;
  return { ok: rec.ok, error: rec.error, els: rec.styles && rec.styles.length, canvases: rec.canvases && rec.canvases.length, html: rec.html && rec.html.length, shell: rec.shell, chain: rec.chain, ctx: rec.ctx, head: rec.html && rec.html.slice(0, 700) };
}
