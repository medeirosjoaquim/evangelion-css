async () => {
  // Collect the stylesheet URLs every docs route loads (the app code-splits CSS per route).
  const cfg = (window.__EVA = window.__EVA || {});
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const out = {};
  for (const url of cfg.queue) {
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:900px;z-index:2147483647;border:0';
    document.body.appendChild(iframe);
    try {
      await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('timeout')), 60000); iframe.onload = () => { clearTimeout(to); res(); }; iframe.src = url; });
      const doc = iframe.contentDocument;
      for (let i = 0; i < 80 && !(doc.querySelector('.eu-shell') && Object.keys(doc.querySelector('.eu-shell')).some((k) => k.startsWith('__react'))); i++) await sleep(100);
      await sleep(600);
      out[url.split('/').pop()] = [...doc.styleSheets].map((s) => s.href ? s.href.split('?')[0].split('/').pop() : 'inline(' + s.ownerNode.textContent.length + ')');
    } catch (e) { out[url.split('/').pop()] = 'ERR ' + e; }
    iframe.remove();
  }
  return out;
}
