() => {
  // Installs window.__EVA_SER: a fidelity-preserving DOM serializer that also
  // snapshots the computed style of every element it visits.
  const KEEP_DATA = new Set([
    "fui", "tone", "state", "variant", "theme", "status", "lit", "selected", "pulse", "verdict", "size",
    "engaged", "layout", "weight", "ending-style", "side", "phase", "level", "kind", "spike", "hot",
    "align", "zero", "vote", "settled", "flip", "checked", "starting-style", "out", "indeterminate",
    "chrome", "bad", "alert", "active", "strong", "scope", "pressed", "power", "plot", "major",
    "ignite", "highlighted", "disabled", "dir", "corner", "still", "ready", "hit", "halation", "frame",
    "dragging", "contained", "bloom-cover", "span", "open", "closed", "expanded", "nav-open", "anim", "on",
  ].map((s) => "data-" + s));
  const PROPS = [
    "display", "position", "z-index", "float", "box-sizing", "width", "height", "min-width", "min-height", "max-width", "max-height",
    "padding-top", "padding-right", "padding-bottom", "padding-left",
    "margin-top", "margin-right", "margin-bottom", "margin-left",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
    "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
    "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
    "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
    "background-color", "background-image", "background-size", "background-position", "background-repeat",
    "color", "opacity", "visibility",
    "font-family", "font-size", "font-weight", "font-style", "font-stretch", "font-variant-numeric", "line-height",
    "letter-spacing", "word-spacing", "text-transform", "text-decoration-line", "text-align", "text-shadow", "text-indent",
    "white-space", "word-break", "overflow-wrap", "vertical-align", "-webkit-text-stroke-width", "-webkit-text-stroke-color",
    "outline-style", "outline-width", "outline-color", "outline-offset",
    "box-shadow", "filter", "backdrop-filter", "mix-blend-mode", "clip-path", "transform", "transform-origin",
    "transition-property", "transition-duration", "transition-timing-function", "transition-delay",
    "animation-name", "animation-duration", "animation-timing-function", "animation-delay", "animation-iteration-count", "animation-direction", "animation-fill-mode", "animation-play-state",
    "overflow-x", "overflow-y", "overscroll-behavior",
    "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis", "align-items", "align-content", "align-self",
    "justify-items", "justify-content", "justify-self", "order", "row-gap", "column-gap",
    "grid-template-columns", "grid-template-rows", "grid-auto-columns", "grid-auto-rows", "grid-auto-flow",
    "grid-column-start", "grid-column-end", "grid-row-start", "grid-row-end",
    "table-layout", "border-collapse", "border-spacing", "list-style-type", "list-style-position",
    "cursor", "pointer-events", "user-select", "touch-action", "resize", "appearance",
    "direction", "isolation", "contain", "container-type", "aspect-ratio", "object-fit", "object-position",
    "fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin",
    "stroke-opacity", "fill-opacity", "fill-rule", "text-anchor", "dominant-baseline", "stop-color", "stop-opacity",
    "-webkit-font-smoothing", "-webkit-tap-highlight-color", "font-feature-settings", "font-variation-settings",
    "scale", "translate", "rotate",
  ];
  const BOOL_ATTRS = new Set(["disabled", "checked", "open", "hidden", "selected", "readonly", "multiple", "required", "muted", "loop", "autoplay", "controls", "novalidate", "download", "ismap"]);

  window.__EVA_SER = { PROPS, KEEP_DATA, make: function (win) {
    const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const escAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const state = { html: "", styles: [], canvases: [], idMap: {}, idn: 0, foreignClasses: new Set() };
    const getCS = (el) => win.getComputedStyle(el);
    const alias = (v) => state.idMap[v] || (state.idMap[v] = "eva-" + ++state.idn);
    const isRemoved = (el) => {
      if (el.nodeType !== 1) return false;
      if (el.tagName.toLowerCase() === "input") {
        if (el.type === "hidden") return true;
        if (getCS(el).opacity === "0" && (el.getAttribute("aria-hidden") === "true" || el.type === "range" || el.getAttribute("role") === "slider")) return true;
      }
      return false;
    };
    const isInlineLevel = (node) => {
      if (node.nodeType === 3) return true;
      const d = getCS(node).display;
      return d.startsWith("inline") || d === "contents";
    };
    const fmtAttrs = (el) => {
      let s = "";
      for (const a of el.attributes) {
        const n = a.name;
        const v = a.value;
        if (n.startsWith("data-") && !KEEP_DATA.has(n)) continue;
        if (n === "id" && /^ui-sdk-/.test(v)) { s += ` id="${alias(v)}"`; continue; }
        if (/^(aria-labelledby|aria-describedby|aria-controls|for|aria-owns|headers)$/.test(n) && v) {
          s += ` ${n}="${escAttr(v.split(/\s+/).map((t) => (/^ui-sdk-/.test(t) ? alias(t) : t)).join(" "))}"`;
          continue;
        }
        if (n === "style") {
          const sv = v.replace(/\s*--(slider|progress|accordion|tabs|collapsible|popup|menu|select|tooltip)[a-z-]*:\s*[^;]+;?/g, "").replace(/;\s*;/g, ";").trim().replace(/^;|;$/g, "");
          if (!sv) continue;
          s += ` style="${escAttr(sv)}"`;
          continue;
        }
        if (n === "class") {
          const cls = v.split(/\s+/).filter(Boolean);
          for (const c of cls) if (!/^(eu-|eva-|react-flow|xyflow|dragging$|selected$|dark$)/.test(c)) state.foreignClasses.add(c);
          if (!cls.length) continue;
          s += ` class="${escAttr(cls.join(" "))}"`;
          continue;
        }
        if (v === "") {
          // boolean-style attributes: bare for real booleans, explicit "" for state attributes
          // (the CSS matches [data-contained], [data-major] … by presence)
          if (BOOL_ATTRS.has(n)) s += ` ${n}`;
          else if (n.startsWith("aria-") || n.startsWith("data-")) s += ` ${n}=""`;
          continue;
        }
        s += ` ${n}="${escAttr(v)}"`;
      }
      return s;
    };
    const snap = (el) => {
      const cs = getCS(el);
      state.styles.push({ el: el.tagName.toLowerCase() + (el.classList.length ? "." + [...el.classList].join(".") : ""), v: PROPS.map((p) => cs.getPropertyValue(p)) });
    };
    const out = [];
    const keep = (el) => [...el.childNodes].filter((k) => !isRemoved(k) && !(k.nodeType === 3 && !k.nodeValue.length) && k.nodeType !== 8);
    const hasWs = (el, a, b) => { for (let n = a ? a.nextSibling : el.firstChild; n && n !== b; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.length) return true; return false; };
    const snapCanvas = (c) => {
      try {
        if (!c.width || !c.height || c.width > 4000 || c.height > 4000) return { w: c.width, h: c.height, data: "" };
        return { w: c.width, h: c.height, data: c.toDataURL("image/png") };
      } catch (e) { return { w: c.width, h: c.height, data: "", error: String(e) }; }
    };
    function emitKids(el, depth) {
      const ind = "  ".repeat(depth + 1);
      const closeInd = "  ".repeat(Math.max(0, depth));
      const kids = keep(el);
      const cs = getCS(el);
      const flexish = /flex|grid|contents/.test(cs.display);
      const pre = /^pre|break-spaces/.test(cs.whiteSpace);
      let started = false;
      for (let i = 0; i < kids.length; i++) {
        const prev = i > 0 ? kids[i - 1] : null;
        const next = kids[i];
        const ws = hasWs(el, prev, next);
        const nbrBlock = (prev && prev.nodeType === 1 && !isInlineLevel(prev)) || (next.nodeType === 1 && !isInlineLevel(next));
        const broke = ws || ((flexish || nbrBlock) && !pre);
        // inside an element every child starts on its own line; at the virtual root the first does not
        if (broke) out.push(!started && depth < 0 ? "" : "\n" + ind);
        started = true;
        if (next.nodeType === 3) out.push(esc(next.nodeValue));
        else ser(next, depth + 1);
      }
      if (kids.length && depth >= 0) {
        const prev = kids[kids.length - 1];
        const ws = hasWs(el, prev, null);
        const nbrBlock = prev.nodeType === 1 && !isInlineLevel(prev);
        if (ws || ((flexish || nbrBlock) && !pre)) out.push("\n" + closeInd);
      }
    }
    function ser(el, depth) {
      snap(el);
      const isSvg = el instanceof win.SVGElement;
      const tag = el.tagName.toLowerCase();
      const attrs = fmtAttrs(el);
      if (!isSvg && VOID.has(tag)) { out.push(`<${tag}${attrs}>`); return; }
      const kids = keep(el);
      if (tag === "canvas") state.canvases.push(snapCanvas(el));
      const raw = el.textContent;
      if (!kids.length) {
        if (!raw.length) { out.push(isSvg ? `<${tag}${attrs} />` : `<${tag}${attrs}></${tag}>`); return; }
        out.push(`<${tag}${attrs}>${esc(raw)}</${tag}>`);
        return;
      }
      out.push(`<${tag}${attrs}>`);
      emitKids(el, depth);
      out.push(`</${tag}>`);
    }
    function run(root, includeRoot) {
      out.length = 0; state.styles.length = 0; state.canvases.length = 0;
      if (includeRoot) ser(root, 0);
      else emitKids(root, -1);
      state.html = out.join("");
      return state;
    }
    return { run, state };
  } };
  return "installed";
}
