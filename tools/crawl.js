async () => {
  // Crawl EVA-UI docs pages inside same-origin iframes.
  // Config + results live on window.__EVA so this file can be re-used per batch.
  const cfg = (window.__EVA = window.__EVA || {});
  const urls = cfg.queue || [];
  cfg.out = cfg.out || {};
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const SER = window.__EVA_SER;
  if (!SER) throw new Error('install tools/ser.js first (window.__EVA_SER missing)');
  const PROPS = SER.PROPS;

  function stageContext(win, stage) {
    const cs = win.getComputedStyle(stage);
    const r = stage.getBoundingClientRect();
    return { width: r.width, padding: cs.padding, font: cs.font, fontFamily: cs.fontFamily, fontSize: cs.fontSize, lineHeight: cs.lineHeight, color: cs.color,
      letterSpacing: cs.letterSpacing, textTransform: cs.textTransform, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, wordSpacing: cs.wordSpacing,
      display: cs.display, flexDirection: cs.flexDirection, alignItems: cs.alignItems, justifyContent: cs.justifyContent, gap: cs.gap, minHeight: cs.minHeight,
      background: cs.backgroundColor, backgroundImage: cs.backgroundImage, boxSizing: cs.boxSizing, textAlign: cs.textAlign, fontVariantNumeric: cs.fontVariantNumeric, textDecorationLine: cs.textDecorationLine };
  }
  async function freezeAnimations(doc) {
    try { doc.getAnimations().forEach((a) => { try { a.pause(); a.currentTime = 0; } catch (e) {} }); } catch (e) {}
  }
  async function captureStage(doc, stage, includeRoot) {
    if (!stage) return null;
    await freezeAnimations(doc);
    const S = SER.make(stage.ownerDocument.defaultView);
    S.run(stage, !!includeRoot);
    return { html: S.state.html, styles: S.state.styles, canvases: S.state.canvases, ctx: stageContext(stage.ownerDocument.defaultView, stage), foreignClasses: [...S.state.foreignClasses] };
  }
  const reactKeys = (el) => Object.keys(el).some((k) => k.startsWith("__react"));
  async function waitHydrated(el, win, ms) {
    for (let i = 0; i < ms / 100; i++) { if (el && reactKeys(el)) return true; await sleep(100); }
    return false;
  }
  async function readTabpanelCode(scope, re) {
    for (let i = 0; i < 30; i++) {
      await sleep(120);
      const panel = scope.querySelector('[role="tabpanel"]');
      const pre = panel && panel.querySelector("pre");
      if (pre) return pre.innerText.replace(/COPY\s*$/, "").trim();
    }
    return null;
  }

  const results = {};
  for (const url of urls) {
    const slug = url.split("/").pop();
    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;left:0;top:0;width:1280px;height:900px;z-index:2147483647;border:0";
    document.body.appendChild(iframe);
    const rec = { slug, url, theme: cfg.theme || null };
    const t0 = Date.now();
    try {
      await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error("load timeout")), 60000); iframe.onload = () => { clearTimeout(to); res(); }; iframe.onerror = () => { clearTimeout(to); rej(new Error("iframe error")); }; iframe.src = url; });
      const doc = iframe.contentDocument, win = iframe.contentWindow;
      for (let i = 0; i < 150 && !doc.querySelector(".eu-preview-stage"); i++) await sleep(100);
      try { await win.navigator.fonts.ready; } catch (e) {}
      const main = doc.querySelector("main") || doc.body;
      rec.hydrated = await waitHydrated(main.querySelector('[role="tab"], button'), win, 15000);
      await sleep(300);
      const h1 = main.querySelector("h1");
      rec.title = h1 ? h1.innerText.replace(/\s+/g, " ").trim() : doc.title;
      const shell = doc.querySelector(".eu-shell");
      rec.shell = shell ? Object.fromEntries([...shell.attributes].filter((a) => a.name.startsWith("data-") || a.name === "class").map((a) => [a.name, a.value])) : null;
      rec.sections = [...main.querySelectorAll("h2")].map((h) => h.innerText.replace(/\s+/g, " ").trim());

      const heroStage = main.querySelector(".eu-preview-stage:not(.eu-example-stage)");
      rec.hero = await captureStage(doc, heroStage);
      {
        const heroTabsBox = heroStage && heroStage.closest(".eu-doc-tabs");
        const tabs = heroTabsBox ? [...heroTabsBox.querySelectorAll('[role="tab"]')] : [];
        const codeTab = tabs.find((t) => /code/i.test(t.textContent));
        const prevTab = tabs.find((t) => /preview/i.test(t.textContent));
        if (codeTab) { codeTab.click(); rec.heroCode = await readTabpanelCode(heroTabsBox); if (prevTab) { prevTab.click(); await sleep(150); } }
      }
      rec.usage = [...main.querySelectorAll("pre")].map((p) => p.innerText.replace(/COPY\s*$/, "").trim()).filter((t) => t && !/shadcn@latest add/.test(t));

      rec.examples = [];
      for (const ex of main.querySelectorAll(".eu-example")) {
        const h3 = ex.querySelector("h3");
        const desc = ex.querySelector(".eu-example-desc");
        const stage = ex.querySelector(".eu-example-stage");
        const item = { title: h3 ? h3.innerText.trim() : "", desc: desc ? desc.innerText.trim() : "" };
        item.preview = await captureStage(doc, stage);
        const bar = ex.querySelector(".eu-doc-tabs-bar");
        const tabs = bar ? [...bar.querySelectorAll('[role="tab"]')] : [];
        const codeTab = tabs.find((t) => /code/i.test(t.textContent));
        const prevTab = tabs.find((t) => /preview/i.test(t.textContent));
        if (codeTab) { codeTab.click(); item.code = await readTabpanelCode(ex); if (prevTab) { prevTab.click(); await sleep(150); } }
        rec.examples.push(item);
      }
      if (!rec.examples.length) {
        rec.stages = [];
        const all = [...main.querySelectorAll(".eu-preview-stage")];
        for (const st of (all.length > 1 ? all.filter((x) => x !== heroStage) : [])) {
          const cap = await captureStage(doc, st);
          let heading = "";
          let n = st;
          while (n && n !== main && !heading) { let p = n.previousElementSibling; while (p && !heading) { if (/^H[1-6]$/.test(p.tagName)) heading = p.innerText.replace(/\s+/g, " ").trim(); p = p.previousElementSibling; } n = n.parentElement; }
          const box = st.closest(".eu-doc-tabs");
          const tabs = box ? [...box.querySelectorAll('[role="tab"]')] : [];
          const codeTab = tabs.find((t) => /code/i.test(t.textContent));
          const prevTab = tabs.find((t) => /preview/i.test(t.textContent));
          let code = null;
          if (codeTab) { codeTab.click(); code = await readTabpanelCode(box); if (prevTab) { prevTab.click(); await sleep(120); } }
          rec.stages.push({ heading, code, ...cap });
        }
      }
      rec.api = [];
      for (const tr of main.querySelectorAll("table tr")) {
        const cells = [...tr.querySelectorAll("th,td")].map((c) => c.innerText.replace(/\s+/g, " ").trim());
        if (cells.length) rec.api.push(cells);
      }
      rec.notes = [...main.querySelectorAll(".eu-doc-view p, .eu-doc-view ul, .eu-doc-view ol")]
        .filter((p) => !p.closest(".eu-example") && !p.closest("table") && !p.closest("pre") && !p.closest(".eu-preview-stage"))
        .map((p) => p.innerText.replace(/\s+/g, " ").trim()).filter(Boolean);
      rec.prose = [...main.querySelectorAll(".eu-doc-view > *, .eu-doc-section > *, .eu-doc-sub > *")]
        .filter((n) => /^(P|UL|OL|H2|H3|H4|TABLE|PRE|BLOCKQUOTE)$/.test(n.tagName) && !n.closest(".eu-example"))
        .map((n) => n.tagName + ": " + n.innerText.replace(/\s+/g, " ").trim().slice(0, 1500));
      rec.ok = true;
    } catch (e) {
      rec.ok = false; rec.error = String((e && e.stack) || e);
    }
    rec.ms = Date.now() - t0;
    results[slug] = rec;
    iframe.remove();
  }
  Object.assign(cfg.out, results);
  return Object.fromEntries(Object.entries(results).map(([k, v]) => [k, {
    ok: v.ok, error: v.error, ms: v.ms, examples: (v.examples || []).length, stages: (v.stages || []).length,
    heroEls: v.hero && v.hero.styles.length, heroCanvas: v.hero && v.hero.canvases.length, heroCtx: v.hero && v.hero.ctx,
    foreign: v.hero && v.hero.foreignClasses, shell: v.shell,
  }]));
}
