/* ── kitchen-sink page glue ────────────────────────────────────────────────────────────────────
   Inlined into examples/kitchen-sink.html by scripts/kitchen-sink.mjs, after the wiring
   recipes, whose functions it calls (setTheme, checkItem, toast, alertFlash, startCountdown,
   setProgress, setLevel). This is page code: the library itself ships no JavaScript. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const on = (el, attr) => el.getAttribute(attr) === 'true';
  const shell = $('#console');
  const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const painters = [];                                  // re-run when the theme changes

  /* ── theme: restore the last choice, remember it, keep the halation switch in step ─────── */
  const saved = (() => { try { return localStorage.getItem('eva-sink-theme'); } catch { return null; } })();
  if (['original', 'modern', 'mono'].includes(saved)) {
    setTheme(shell, saved);
    const choice = $('[data-eu-theme] [data-eu-value="' + saved + '"]');
    if (choice) checkItem(choice);                      // reflect it in the switch
  }
  document.addEventListener('eu-change', (event) => {
    if (event.target.matches('[data-eu-theme]')) { try { localStorage.setItem('eva-sink-theme', event.detail.value); } catch { /* private mode */ } }
  });
  const halation = $('[data-sink-halation]');
  const syncHalation = () => halation.setAttribute('aria-checked', String(shell.dataset.halation === 'on'));
  document.addEventListener('click', (event) => {       // after the check recipe flipped the switch
    if (event.target.closest('.sink-halation')) shell.dataset.halation = on(halation, 'aria-checked') ? 'on' : 'off';
  });

  /* ── recorded canvas frames: one per theme ─────────────────────────────────────────────── */
  const paintFrames = () => {
    for (const canvas of $$('canvas[data-shot]')) {
      const theme = shell.dataset.theme;                 // amber · modern · mono = the folder names
      const image = new Image();
      image.onload = () => { if (canvas.dataset.sinkPainted !== theme) { canvas.dataset.sinkPainted = theme; canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); } };
      image.src = canvas.dataset.shot.replace('{theme}', theme);
    }
  };

  /* ── tokens: swatches read live from the shell, through a hidden probe per component root ─ */
  const probes = new Map();
  const probeFor = (selector, tag) => {
    if (selector === '.eu-shell') return getComputedStyle(shell);
    if (!probes.has(selector)) {
      const probe = document.createElement(tag || 'div');
      probe.setAttribute('class', selector.slice(1));
      probe.hidden = true;
      shell.appendChild(probe);
      probes.set(selector, probe);
    }
    return getComputedStyle(probes.get(selector));
  };
  const renderSwatches = () => {
    const host = $('#sink-token-grid');
    const groups = JSON.parse($('#sink-token-groups').textContent);
    host.replaceChildren();
    for (const group of groups) {
      const style = probeFor(group.root, group.tag);
      const head = document.createElement('div');
      head.className = 'eu-panel-head';
      head.style.gridColumn = '1 / -1';
      head.textContent = group.title;
      host.append(head);
      for (const name of group.tokens) {
        const value = style.getPropertyValue(name).trim();
        const swatch = document.createElement('div');
        swatch.className = 'sink-swatch';
        swatch.innerHTML = '<i></i><code></code><span></span>';
        swatch.querySelector('i').toggleAttribute('data-none', !value || !CSS.supports('color', value));
        if (value && CSS.supports('color', value)) swatch.querySelector('i').style.background = value;
        swatch.querySelector('code').textContent = name;
        swatch.querySelector('span').textContent = value || 'not set in this theme';
        host.append(swatch);
      }
    }
  };

  /* ── the theme changed: repaint everything the page draws itself ─────────────────────── */
  const repaint = () => { paintFrames(); for (const paint of painters) paint(); renderSwatches(); syncHalation(); };
  new MutationObserver(repaint).observe(shell, { attributes: true, attributeFilter: ['data-theme', 'data-fui', 'data-halation'] });

  /* ── canvases: size to their plot in device pixels ─────────────────────────────────────── */
  const fit = (canvas) => {
    const box = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(box.width * dpr)), h = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h, dpr };
  };

  /* ── A.T. field: a honeycomb that heats up around one or more points ────────────────── */
  function drawField(canvas) {
    const { w, h, dpr } = fit(canvas);
    const ctx = canvas.getContext('2d');
    const root = canvas.closest('.eu-atf');
    const mode = root.dataset.sinkMode || 'operation';
    const intensity = Number(root.dataset.sinkIntensity ?? 70) / 100;
    const style = getComputedStyle(root);
    const hot = style.getPropertyValue(mode === 'breach' ? '--eu-alert' : '--eu-accent').trim();
    ctx.clearRect(0, 0, w, h);
    const R = 14 * dpr, dx = R * 1.5, dy = R * Math.sqrt(3);     // flat-top hexagons
    const top = [96, 104, 214], bottom = [70, 222, 166];           // indigo → teal: the page's own colours
    const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const rgb = (a) => 'rgb(' + a.map(Math.round).join(',') + ')';
    const centres = mode === 'spread' ? [[0.3, 0.36], [0.7, 0.3], [0.46, 0.64], [0.78, 0.7]] : [[0.52, 0.46]];
    const reach = (1.6 + 5 * intensity) * R;
    for (let col = 0, x = 0; x < w + R; col++, x += dx) {
      for (let y = (col % 2 ? dy / 2 : 0) - R; y < h + R; y += dy) {
        let dist = Infinity;
        for (const [cx, cy] of centres) dist = Math.min(dist, Math.hypot(x - w * cx, y - h * cy));
        const heat = Math.max(0, 1 - dist / (reach * 2.4));
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; const px = x + R * Math.cos(a), py = y + R * Math.sin(a); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.closePath();
        if (dist <= reach) {
          const glow = 1 - dist / reach;
          ctx.globalAlpha = 0.55 + 0.45 * glow;
          ctx.fillStyle = hot;
          ctx.shadowColor = hot;
          ctx.shadowBlur = 16 * dpr * (0.4 + glow);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        } else {
          ctx.strokeStyle = rgb(lerp3(lerp3(top, bottom, y / h), [240, 135, 36], heat * 0.7));
          ctx.globalAlpha = 0.5 + heat * 0.5;
          ctx.lineWidth = dpr;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  const FIELD_WORDS = { operation: ['SHIELD HOLDING', 'LOAD AT {n}% OF LIMIT'], breach: ['FIELD BREACHED', 'CRITICAL · LOAD AT {n}%'], spread: ['MULTIPLE BREACHES', 'CRITICAL · LOAD AT {n}%'] };
  for (const root of $$('[data-sink-play="atf"]')) {
    const canvas = $('canvas.eu-atf-canvas', root);
    if (!canvas) continue;
    const field = $('.eu-atf', root);
    const draw = () => drawField(canvas);
    painters.push(draw);
    requestAnimationFrame(draw);
    const updateText = () => {
      const n = $('.eu-slider input', root)?.value ?? 70;
      const [headline, subline] = FIELD_WORDS[field.dataset.sinkMode] || FIELD_WORDS.operation;
      $('.eu-atf-headline', field).textContent = headline;
      $('.eu-atf-subline', field).textContent = subline.replace('{n}', n);
    };
    document.addEventListener('input', (event) => {       // the intensity slider (wired by the slider recipe)
      if (root.contains(event.target) && event.target.matches('input[type="range"]')) { field.dataset.sinkIntensity = event.target.value; updateText(); draw(); }
    });
    document.addEventListener('eu-change', (event) => {   // OPERATION · BREACH · SPREAD
      if (root.contains(event.target) && event.target.matches('[data-sink-atf-mode]')) { field.dataset.sinkMode = event.detail.value.toLowerCase(); updateText(); draw(); }
    });
    document.addEventListener('click', (event) => {      // LABEL · BANDS
      if (!root.contains(event.target) || !event.target.closest('.eu-toggle')) return;
      for (const toggle of $$('.eu-toggle', root)) {
        const show = on(toggle, 'aria-pressed');
        if (toggle.textContent.trim() === 'LABEL') $$('.eu-atf-plate-outer', root).forEach((el) => { el.hidden = !show; });
        if (toggle.textContent.trim() === 'BANDS') $$('.eu-atf-band', root).forEach((el) => { el.hidden = !show; });
      }
    });
  }

  /* ── waveform: three bands of one signal, a reference and a scale ───────────────────── */
  function drawWave(canvas, time) {
    const { w, h, dpr } = fit(canvas);
    const ctx = canvas.getContext('2d');
    const root = canvas.closest('.eu-wf');
    const style = getComputedStyle(root);
    const colour = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    const bg = colour('--wf-bg', '');
    if (bg && bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); } else ctx.clearRect(0, 0, w, h);
    const mid = h / 2, amp = h * 0.3;
    const phase = (Number(root.dataset.sinkPhase) || 0) * Math.PI / 180;
    const rail = colour('--wf-rail', style.getPropertyValue('--eu-ink').trim());
    ctx.strokeStyle = rail; ctx.lineWidth = 2 * dpr;
    for (const y of [3 * dpr, h - 3 * dpr]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const tube = (colourName, fallback, width, offset, dash) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2 * dpr) {
        const u = x / w;
        const y = mid + amp * (0.62 * Math.sin(u * 9 + time * 1.9 + phase + offset) + 0.28 * Math.sin(u * 23 - time * 3.1) + 0.1 * Math.sin(u * 61 + time * 5));
        if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.setLineDash(dash ? [6 * dpr, 5 * dpr] : []);
      ctx.strokeStyle = colour(colourName, fallback);
      ctx.lineWidth = width * dpr;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.setLineDash([]);
    };
    if (root.dataset.sinkReference === 'true') tube('--wf-ref-1', rail, 1, Math.PI / 2, true);
    tube('--wf-main-3', '#f86024', 7, 0);                // back band
    tube('--wf-main-2', '#d84eb4', 3.5, 0.15);           // middle band
    tube('--wf-main-1', '#4c7cff', 1.4, 0.3);            // the bright front
    if (root.dataset.sinkAxis === 'true') {
      const scale = colour('--wf-scale', style.getPropertyValue('--eu-muted').trim());
      ctx.fillStyle = scale; ctx.strokeStyle = scale; ctx.lineWidth = dpr;
      ctx.font = `${10 * dpr}px ${style.getPropertyValue('--eva-mono').trim() || 'monospace'}`;
      for (let i = 0; i <= 8; i++) {
        const x = (w * i) / 8;
        ctx.beginPath(); ctx.moveTo(x, h - 9 * dpr); ctx.lineTo(x, h - 4 * dpr); ctx.stroke();
        ctx.textAlign = i === 0 ? 'left' : i === 8 ? 'right' : 'center';   // the end labels stay inside the plot
        ctx.fillText(i === 4 ? '±0' : (i < 4 ? '−' : '+') + Math.abs(i - 4) * 90 + '°', i === 0 ? 2 * dpr : i === 8 ? w - 2 * dpr : x, h - 12 * dpr);
      }
    }
  }
  let waveTime = 0;
  const waves = $$('[data-sink-play="wf"] canvas.eu-wf-canvas');
  const animateWaves = () => { if (motionOK()) waveTime += 1 / 60; for (const canvas of waves) if (canvas.isConnected) drawWave(canvas, waveTime); };
  for (const root of $$('[data-sink-play="wf"]')) {
    const canvas = $('canvas.eu-wf-canvas', root);
    if (!canvas) continue;
    painters.push(() => drawWave(canvas, waveTime));
    document.addEventListener('input', (event) => {       // PHASE: 0–100 → −180°…+180°
      if (root.contains(event.target) && event.target.matches('input[type="range"]')) {
        $('.eu-wf', root).dataset.sinkPhase = String((Number(event.target.value) - 50) * 3.6);
        drawWave(canvas, waveTime);
      }
    });
    document.addEventListener('click', (event) => {      // REFERENCE · AXIS
      if (!root.contains(event.target) || !event.target.closest('.eu-toggle')) return;
      const wf = $('.eu-wf', root);
      for (const toggle of $$('.eu-toggle', root)) {
        if (toggle.textContent.trim() === 'REFERENCE') wf.dataset.sinkReference = String(on(toggle, 'aria-pressed'));
        if (toggle.textContent.trim() === 'AXIS') wf.dataset.sinkAxis = String(on(toggle, 'aria-pressed'));
      }
      drawWave(canvas, waveTime);
    });
  }
  if (waves.length) {
    requestAnimationFrame(function loop() { animateWaves(); if (!document.hidden) requestAnimationFrame(loop); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(function loop() { animateWaves(); if (!document.hidden) requestAnimationFrame(loop); }); });
  }

  /* ── countdown: the lamps set the drain tempo, the switches the power supply ─────────── */
  const TEMPO = { STOP: 0, SLOW: 90, NORMAL: 10, RACING: 2, DANGER: 1 };   // ms per centisecond
  document.addEventListener('eu-change', (event) => {
    const lamps = event.target.closest('.eu-cd-lamps');
    const svg = lamps && $('svg[data-eu="countdown"]', lamps.closest('.eu-countdown-chassis'));
    if (!svg) return;
    const [m, s, c] = (svg.getAttribute('aria-label') || '0:00.00').split(/[:.]/).map(Number);
    startCountdown(svg, m * 6000 + s * 100 + c, TEMPO[event.detail.value] ?? 10);
  });
  document.addEventListener('click', (event) => {
    const box = event.target.closest('.eu-cd-power-box');
    if (!box) return;
    const chassis = box.closest('.eu-countdown-chassis');
    for (const other of $$('.eu-cd-power-box', chassis)) other.setAttribute('data-lit', String(other === box));
    chassis.dataset.power = $('strong', box).textContent.trim().toLowerCase();   // internal · external
  });

  /* ── progress · meter · level bars: their demo controls, replayed ────────────────────── */
  const toggles = (root) => Object.fromEntries($$('.eu-toggle', root).map((t) => [t.textContent.trim(), on(t, 'aria-pressed')]));
  const inRoot = (root, event) => root.contains(event.target);
  for (const root of $$('[data-sink-play="progress"]')) {
    const bar = $('.eu-progress', root), input = $('.eu-slider input', root);
    if (!bar || !input) continue;
    const apply = () => {
      const t = toggles(root);
      const label = $('.eu-field-label', root), readout = $('.eu-mtr-val', root);
      if (label) label.hidden = t.LABEL === false;
      if (readout) readout.hidden = t.VALUE === false;
      bar.classList.toggle('eu-life-box', t.BOX !== false);
      bar.classList.toggle('eu-mtr-box', t.BOX !== false);
      setProgress(bar, t.INDETERMINATE ? null : Number(input.value));
    };
    document.addEventListener('input', (event) => { if (inRoot(root, event)) apply(); });
    document.addEventListener('click', (event) => { if (inRoot(root, event) && event.target.closest('.eu-toggle')) apply(); });
    document.addEventListener('eu-change', (event) => { if (inRoot(root, event) && event.target.matches('.eu-seg')) bar.dataset.tone = event.detail.value.toLowerCase(); });
  }
  for (const root of $$('[data-sink-play="meter"]')) {
    const bar = $('.eu-progress', root), input = $('.eu-slider input', root);
    if (!bar || !input) continue;
    const cells = () => {                                  // the segmented alternative to the track
      let row = $('.eu-mtr-cells', root);
      if (!row) {
        row = document.createElement('div');
        row.className = 'eu-mtr-cells';
        row.dataset.size = 'md';
        row.setAttribute('aria-hidden', 'true');
        row.append(...Array.from({ length: 16 }, () => Object.assign(document.createElement('span'), { className: 'eu-mtr-cell' })));
        $('.eu-mtr-rail', root).append(row);
      }
      return row;
    };
    const apply = () => {
      const t = toggles(root);
      setProgress(bar, Number(input.value));
      $('.eu-field-label', root).hidden = t.LABEL === false;
      $('.eu-mtr-ticks', root).hidden = t.TICKS === false;
      const segmented = t.SEGMENTS === true;
      $('.eu-prog-track', root).hidden = segmented;
      for (const track of $$('.eu-mtr-mark', root)) track.hidden = segmented;
      bar.classList.toggle('eu-life-box', t.BOX !== false);
      bar.classList.toggle('eu-mtr-box', t.BOX !== false);
      const row = segmented ? cells() : $('.eu-mtr-cells', root);
      if (row) row.hidden = !segmented;
      if (row) [...row.children].forEach((cell, index) => cell.toggleAttribute('data-lit', index < Math.round((Number(input.value) / 100) * 16)));
    };
    document.addEventListener('input', (event) => { if (inRoot(root, event)) apply(); });
    document.addEventListener('click', (event) => { if (inRoot(root, event) && event.target.closest('.eu-toggle')) apply(); });
  }
  for (const root of $$('[data-sink-play="level"]')) {
    const input = $('.eu-slider input', root);
    const columns = $$('.eu-life-segs[role="meter"]', root);
    if (!input || !columns.length) continue;
    const values = columns.map((column) => Number(column.getAttribute('aria-valuenow')));
    const block = $('.eu-mtr-lb', root);
    const apply = () => {
      const t = toggles(root), threshold = Number(input.value);
      columns.forEach((column, index) => setLevel(column, values[index], threshold));
      $$('.eu-life-lbl', root).forEach((label, index) => label.setAttribute('data-bad', String(values[index] < threshold)));
      const line = $('.eu-safety-line', root);
      line.style.bottom = threshold + '%';
      line.hidden = t.LINE === false;
      $('.eu-mtr-lb-labels', root).hidden = t.LABELS === false;
      $('.eu-life-head', root).hidden = t.HEADING === false;
      $('.eu-txt-alert', root).textContent = 'MIN ' + threshold + '%';
      block.classList.toggle('eu-life-box', t.BOX !== false);
      block.classList.toggle('eu-mtr-box', t.BOX !== false);
    };
    document.addEventListener('input', (event) => { if (inRoot(root, event)) apply(); });
    document.addEventListener('click', (event) => { if (inRoot(root, event) && event.target.closest('.eu-toggle')) apply(); });
  }

  /* ── connector wall: a bar seats and severs with its aria-pressed ──────────────────── */
  document.addEventListener('click', (event) => {          // after the press recipe flipped aria-pressed
    const bar = event.target.closest('.eu-cb-bar');
    if (bar) bar.setAttribute('data-engaged', bar.getAttribute('aria-pressed') || 'false');
  });

  /* ── system map: slabs and the core are selectable ─────────────────────────────────── */
  const flipSlab = (slab) => { const selected = !on(slab, 'aria-pressed'); slab.setAttribute('aria-pressed', String(selected)); slab.toggleAttribute('data-selected', selected); };
  document.addEventListener('click', (event) => { const slab = event.target.closest('.eu-sm-slab, .eu-sm-core'); if (slab) flipSlab(slab); });
  document.addEventListener('keydown', (event) => {
    const slab = event.target.closest && event.target.closest('.eu-sm-slab, .eu-sm-core');
    if (slab && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); flipSlab(slab); }
  });

  /* ── toasts ────────────────────────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-sink-toast]');
    if (trigger) toast({ message: trigger.dataset.sinkMessage, variant: trigger.dataset.sinkToast, timeout: 6000 });
  });

  /* ── alert flash: the demo controls rebuild the card; the button fires it full screen ── */
  const FLASH = { emergency: ['EMERGENCY', 'ALARM', 'CORE'], danger: ['OVERHEAT', 'OVERHEAT', 'CORE'], alert: ['LOCKDOWN', 'ALERT', 'SECTOR 7'] };
  const buildFlash = (play) => {
    const stage = $('[data-sink-af-box]', play);
    if (!stage) return;
    const picked = (selector) => {                         // the checked item's value: data-eu-value, else its text
      const item = $('[aria-checked="true"]', $(selector, play) || document);
      return item ? (item.dataset.euValue ?? item.textContent.trim().toLowerCase()) : undefined;
    };
    const mode = picked('[data-sink-af-mode]') || 'emergency';
    const [word, label, tag] = FLASH[mode];
    stage.replaceChildren(alertFlash({ variant: mode, word, label, tag, centre: picked('[data-sink-af-layout]') === 'center' }));
  };
  document.addEventListener('eu-change', (event) => {
    if (event.target.matches('[data-sink-af-mode], [data-sink-af-layout]')) buildFlash(event.target.closest('[data-sink-play="alert-flash"]'));
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-sink-af-full]')) return;
    const alarm = alertFlash({ contained: false, word: 'EMERGENCY', label: 'ALARM' });
    shell.appendChild(alarm);
    setTimeout(() => alarm.remove(), 3000);
  });

  /* ── emergency: the recorded takeover replays its ignition on insertion ─────────────── */
  const takeoverTemplate = $('#sink-emergency');
  let takeover = null;
  const closeEmergency = (instant) => {
    if (!takeover) return;
    const el = takeover;
    takeover = null;
    if (instant) return el.remove();
    el.setAttribute('data-ending-style', '');            // the exit transition
    setTimeout(() => el.remove(), 500);
  };
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-sink-emergency]')) {
      closeEmergency(true);
      takeover = takeoverTemplate.content.firstElementChild.cloneNode(true);
      shell.appendChild(takeover);                         // inside the shell: it needs the tokens
      const wall = $('.eu-emg-wall', takeover);            // the recorded layout covers 1265 × 900: scale it to cover
      wall.style.transform = 'scale(' + Math.max(innerWidth / 1265, innerHeight / 900) + ')';
      wall.style.transformOrigin = '0 0';
      const ack = $('.eu-emg-ack', takeover);
      if (ack) ack.focus();
      return;
    }
    if (takeover && event.target.closest('.eu-emg-ack')) closeEmergency();
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeEmergency(); });

  /* ── sidebar: mark the section in view ─────────────────────────────────────────────── */
  const links = new Map($$('.sink-nav a[href^="#k-"]').map((a) => [a.getAttribute('href').slice(1), a]));
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) { if (entry.isIntersecting) visible.add(entry.target.id); else visible.delete(entry.target.id); }
    const first = $$('.sink-section').find((section) => visible.has(section.id));
    for (const [id, link] of links) link.classList.toggle('is-active', first !== undefined && id === first.id);
  }, { rootMargin: '-70px 0px -60% 0px' });
  for (const section of $$('.sink-section')) observer.observe(section);

  /* ── canvases follow their box ─────────────────────────────────────────────────────── */
  const resize = new ResizeObserver(() => { for (const paint of painters) paint(); });
  for (const canvas of $$('canvas[data-sink-live]')) resize.observe(canvas.parentElement);

  repaint();
  syncHalation();
})();
