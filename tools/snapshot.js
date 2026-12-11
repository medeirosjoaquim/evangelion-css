async () => {
  // Snapshot the computed style of every element in the verification gallery, in a 1280x900
  // iframe like the crawl, with animations frozen at t=0 like the crawl.
  const cfg = (window.__VER = window.__VER || {});
  const SER = window.__EVA_SER;
  if (!SER) throw new Error('install tools/ser.js first');
  const PROPS = SER.PROPS;
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:900px;border:0;z-index:99999';
  document.body.appendChild(iframe);
  await new Promise((res, rej) => { iframe.onload = res; iframe.onerror = () => rej(new Error('load')); iframe.src = cfg.url; });
  const doc = iframe.contentDocument, win = iframe.contentWindow;
  for (let i = 0; i < 100; i++) { await doc.fonts.ready; if ([...doc.fonts].every((f) => f.status !== 'loading')) break; await new Promise((r) => setTimeout(r, 100)); }
  await Promise.all([...doc.images].map((im) => im.complete ? null : new Promise((r) => { im.onload = im.onerror = r; })));
  await new Promise((r) => setTimeout(r, 500));
  const freeze = () => { try { doc.getAnimations().forEach((a) => { try { a.pause(); a.currentTime = 0; } catch (e) {} }); } catch (e) {} };
  const out = {};
  for (const stage of doc.querySelectorAll('[data-v-stage]')) {
    freeze();
    const includeRoot = stage.id === 's-overview';
    const els = includeRoot ? [stage, ...stage.querySelectorAll('*')] : [...stage.querySelectorAll('*')];
    out[stage.id] = {
      styles: els.map((el) => { const cs = win.getComputedStyle(el); return { el: el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].join('.') : ''), v: PROPS.map((p) => cs.getPropertyValue(p)) }; }),
    };
  }
  out.__meta = { fonts: [...doc.fonts].map((f) => f.family + ':' + f.status), sheets: [...doc.styleSheets].map((s) => (s.href || 'inline').split('/').pop() + ':' + (() => { try { return s.cssRules.length; } catch (e) { return 'ERR'; } })()), viewport: [win.innerWidth, win.innerHeight] };
  iframe.remove();
  return out;
}
