async () => {
  // Second pass: capture the OPEN state of overlay components (dialog, popover,
  // select, tooltip, toast, emergency takeover, collapsible panel).
  const cfg = (window.__EVA = window.__EVA || {});
  cfg.out = cfg.out || {};
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const SER = window.__EVA_SER;
  const PLAN = [
    { url: "https://www.ff.bio/ui/evangelion/components/dialog", acts: [["hero", /OPEN PLUG CONFIG/i, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/alert-dialog", acts: [["hero", /SEVER UMBILICAL CABLE/i, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/popover", acts: [["hero", /INSPECT SECTOR/i, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/select", acts: [["hero", /.*/, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/tooltip", acts: [["hero", /A10 NERVE/i, "hover"], ["hero", /A\.T\. FIELD/i, "focus"], ["hero", /S² ENGINE/i, "hover"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/toast", acts: [["hero", /NOMINAL TELOP/i, "click"], ["hero", /WARNING TELOP/i, "click"], ["hero", /EMERGENCY TELOP/i, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/emergency", acts: [["hero", /RAISE EMERGENCY/i, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/collapsible", acts: [["hero", /.*/, "click"]] },
    { url: "https://www.ff.bio/ui/evangelion/components/accordion", acts: [["hero", /ENTRY PLUG DEPTH/i, "click"]] },
  ];
  const POPUP_SEL = ".eu-popover, .eu-tooltip, .eu-select-content, .eu-dialog, .eu-toast, .eu-dialog-backdrop, .eu-acc-panel, .eu-coll-panel";
  const reactKeys = (el) => Object.keys(el).some((k) => k.startsWith("__react"));
  const visible = (el, win) => { const cs = win.getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") return false; const r = el.getBoundingClientRect(); return r.width > 0 || r.height > 0 || cs.position === "fixed"; };
  const settle = (doc) => { try { doc.getAnimations().forEach((a) => { try { if (a.effect && a.effect.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; } else a.finish(); } catch (e) {} }); } catch (e) {} };

  const results = {};
  for (const page of PLAN) {
    const slug = page.url.split("/").pop();
    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;left:0;top:0;width:1280px;height:900px;z-index:2147483647;border:0";
    document.body.appendChild(iframe);
    const rec = { slug, overlays: [] };
    try {
      await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error("load timeout")), 60000); iframe.onload = () => { clearTimeout(to); res(); }; iframe.src = page.url; });
      const doc = iframe.contentDocument, win = iframe.contentWindow;
      const main = doc.querySelector("main") || doc.body;
      for (let i = 0; i < 150 && !(main.querySelector(".eu-preview-stage") && reactKeys(main.querySelector('[role="tab"], button') || main)); i++) await sleep(100);
      try { await win.navigator.fonts.ready; } catch (e) {}
      await sleep(500);
      for (const [where, re, act] of page.acts) {
        const exIndex = where.startsWith("ex:") ? parseInt(where.slice(3), 10) : -1;
        const stage = exIndex >= 0 ? (main.querySelectorAll(".eu-example")[exIndex] || { querySelector: () => null }).querySelector(".eu-example-stage") : main.querySelector(".eu-preview-stage:not(.eu-example-stage)");
        if (!stage) { rec.overlays.push({ where, error: "no stage" }); continue; }
        const triggers = [...stage.querySelectorAll("button, [role=button], [role=combobox], [role=tab], [role=radio]")].filter((b) => re.test(b.textContent));
        const trigger = triggers[0];
        if (!trigger) { rec.overlays.push({ where, error: "no trigger for " + re, candidates: [...stage.querySelectorAll("button")].map((b) => b.textContent.trim().slice(0, 30)) }); continue; }
        const before = new Set(doc.querySelectorAll("*"));
        const beforeVisible = new Set([...doc.querySelectorAll(POPUP_SEL)].filter((e) => visible(e, win)));
        // reset: close anything open first
        try { doc.activeElement && doc.activeElement.blur(); } catch (e) {}
        if (act === "click") trigger.click();
        else if (act === "focus") trigger.focus();
        else if (act === "hover") {
          const fire = (type, Ctor, extra) => trigger.dispatchEvent(new Ctor(type, Object.assign({ bubbles: true, cancelable: true, composed: true, view: win }, extra)));
          fire("pointerover", win.PointerEvent, { pointerType: "mouse" });
          fire("pointerenter", win.PointerEvent, { pointerType: "mouse", bubbles: false });
          fire("pointermove", win.PointerEvent, { pointerType: "mouse" });
          fire("mouseover", win.MouseEvent, {});
          fire("mouseenter", win.MouseEvent, { bubbles: false });
          fire("mousemove", win.MouseEvent, {});
        }
        let roots = [];
        for (let t = 0; t < 40 && !roots.length; t++) {
          await sleep(100);
          const all = [...doc.querySelectorAll("*")];
          const fresh = all.filter((e) => !before.has(e));
          const tops = fresh.filter((e) => !(e.parentElement && fresh.includes(e.parentElement)));
          const revealed = [...doc.querySelectorAll(POPUP_SEL)].filter((e) => !beforeVisible.has(e) && visible(e, win) && !e.closest("[hidden]"));
          // prefer the styled popup node itself (not the positioning wrapper)
          const pick = (n) => (n.matches(POPUP_SEL) ? n : (n.querySelector(POPUP_SEL) || n.querySelector(".eu-dialog, .eu-popover, .eu-tooltip, .eu-select-content, .eu-toast, .eu-emg, [role=dialog], [role=listbox]") || n));
          roots = [...new Set([...tops.map(pick), ...revealed])];
        }
        await sleep(500);
        settle(doc);
        const trigS = SER.make(win); trigS.run(trigger, true);
        const trigAfter = { html: trigS.state.html, styles: trigS.state.styles };
        for (const root of roots) {
          const S = SER.make(win);
          S.run(root, true);
          const r = root.getBoundingClientRect();
          rec.overlays.push({
            where, action: act, rootClass: root.className && String(root.className).slice(0, 80), rootTag: root.tagName.toLowerCase(),
            rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
            inShell: !!root.closest(".eu-shell"), ancestors: (() => { const a = []; for (let e = root.parentElement; e && a.length < 6; e = e.parentElement) a.push(e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (e.hasAttribute("data-slot") ? "[slot=" + e.getAttribute("data-slot") + "]" : "")); return a; })(),
            html: S.state.html, styles: S.state.styles, triggerHtml: trigAfter.html, triggerStyles: trigAfter.styles,
          });
        }
        if (!roots.length) rec.overlays.push({ where, action: act, error: "nothing appeared" });
        // close
        try { (doc.activeElement || doc.body).dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true })); } catch (e) {}
        await sleep(500);
        if ([...doc.querySelectorAll(POPUP_SEL)].some((e) => !beforeVisible.has(e) && visible(e, win))) { try { trigger.click(); } catch (e) {} await sleep(500); }
        if ([...doc.querySelectorAll(POPUP_SEL)].some((e) => !beforeVisible.has(e) && visible(e, win))) { try { doc.body.click(); } catch (e) {} await sleep(400); }
        // toasts stay: remove them from the stack after capture so the next one is fresh
        for (const t of doc.querySelectorAll(".eu-toast")) { const x = t.querySelector(".eu-toast-x"); if (x) { x.click(); await sleep(350); } }
      }
      rec.ok = true;
    } catch (e) { rec.ok = false; rec.error = String((e && e.stack) || e); }
    results[slug] = rec;
    iframe.remove();
  }
  Object.assign(cfg.out, results);
  return Object.fromEntries(Object.entries(results).map(([k, v]) => [k, { ok: v.ok, error: v.error, overlays: v.overlays.map((o) => ({ where: o.where, action: o.action, root: o.rootTag + "." + o.rootClass, rect: o.rect, els: o.styles && o.styles.length, inShell: o.inShell, anc: o.ancestors, error: o.error, cands: o.candidates })) }]));
}
