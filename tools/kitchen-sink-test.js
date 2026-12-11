async () => {
  // Drive examples/kitchen-sink.html: the theme switch, every automatic wiring of the recorded
  // examples, and every live block. Reports pass/fail per check.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => (r ? [...r.querySelectorAll(s)] : []);          // tolerant: a missing root is an empty list, never a crash
  const click = (el) => { if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };
  const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const visible = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
  const on = (el, attr) => el.getAttribute(attr) === 'true';
  const results = [];
  const check = (group, name, ok, detail = '') => results.push({ group, name, ok: !!ok, detail: String(detail).slice(0, 110) });
  const sec = (slug) => $('#k-' + slug);
  const live = (slug) => $('.sink-block:has(.eu-badge[data-variant="mint"])', sec(slug));   // the live block of a section
  const range = (input, value) => { input.value = String(value); input.dispatchEvent(new Event('input', { bubbles: true })); };
  const painted = (canvas) => { if (!canvas) return 0; const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };

  // ── page structure ───────────────────────────────────────────────────────
  check('page', '46 sections (4 basics + 42 components)', $$('.sink-section').length === 46, $$('.sink-section').length);
  check('page', 'no duplicate ids', (() => { const ids = $$('[id]').map((e) => e.id); return ids.length === new Set(ids).size; })());
  check('page', 'no Japanese', !/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(document.body.innerText));
  check('page', 'token swatches rendered', $$('.sink-swatch').length > 100, $$('.sink-swatch').length);
  check('page', 'every slider has a native input', $$('.eu-slider').length > 0 && $$('.eu-slider').every((s) => $('input[type="range"]', s)), `${$$('.eu-slider input[type="range"]').length}/${$$('.eu-slider').length}`);
  check('page', 'stale data-checked twins removed', !$$('[data-checked], [data-pressed], [data-selected][aria-selected]').some((e) => !e.matches('svg, svg *')));

  // ── theme + halation ─────────────────────────────────────────────────────
  const shell = $('#console');
  click($('[data-eu-theme] [data-eu-value="modern"]'));
  await sleep(600);
  check('theme', 'modern: theme, fui, swatch follows', shell.dataset.theme === 'modern' && shell.hasAttribute('data-fui') && $('.sink-swatch i[style*="213, 180, 101"]'));
  await sleep(200);
  check('theme', 'modern: recorded frames repainted for the theme', $$('canvas[data-shot]').every((c) => c.dataset.sinkPainted === 'modern'));
  click($('[data-eu-theme] [data-eu-value="mono"]'));
  await sleep(100);
  check('theme', 'mono: halation off and the switch says so', shell.dataset.halation === 'off' && !on($('[data-sink-halation]'), 'aria-checked'));
  click($('[data-eu-theme] [data-eu-value="original"]'));
  await sleep(100);
  check('theme', 'original: amber, no fui, halation on', shell.dataset.theme === 'amber' && !shell.hasAttribute('data-fui') && on($('[data-sink-halation]'), 'aria-checked'));
  click($('[data-sink-halation]'));
  check('theme', 'halation switch turns the glow off', shell.dataset.halation === 'off' && getComputedStyle(shell).getPropertyValue('--eu-glow').trim() === 'none');
  click($('[data-sink-halation]'));
  check('theme', '…and back on', shell.dataset.halation === 'on');

  // ── recorded examples, wired ─────────────────────────────────────────────
  let r = sec('segmented-control');
  let items = $$('.eu-seg-item', r);
  click(items[1]);
  check('wired', 'segmented control: selection moves', on(items[1], 'aria-checked') && !on(items[0], 'aria-checked') && items[1].tabIndex === 0);
  r = sec('switch');
  let sw = $('.eu-switch', r); const was = on(sw, 'aria-checked'); click(sw);
  check('wired', 'switch: aria-checked toggles', on(sw, 'aria-checked') !== was);
  r = sec('checkbox');
  let box = $('[role="checkbox"]', r); const b0 = on(box, 'aria-checked'); click(box);
  check('wired', 'checkbox: toggles, indicator follows', on(box, 'aria-checked') !== b0 && !!$('.eu-check-ind', box) === !b0);
  r = $('[role="radiogroup"]', live('radio'));
  let radios = $$('.eu-radio-btn', r); click(radios[0]);
  check('live', 'radio group: the dot moves, one checked per group', on(radios[0], 'aria-checked') && !!$('.eu-radio-dot', radios[0]) && radios.filter((x) => on(x, 'aria-checked')).length === 1);
  r = sec('toggle-group');
  let tg = $('.eu-toggle', r); const p0 = on(tg, 'aria-pressed'); click(tg);
  check('wired', 'toggle group: aria-pressed toggles', on(tg, 'aria-pressed') !== p0);
  r = sec('accordion');
  let tr = $('.eu-acc-trigger', r); const e0 = on(tr, 'aria-expanded'); click(tr);
  check('wired', 'accordion: trigger and panel follow', on(tr, 'aria-expanded') !== e0 && visible($('#' + tr.getAttribute('aria-controls'))) === !e0);
  r = sec('collapsible');
  let cr = $('.eu-coll-head [aria-controls]', r); const c0 = on(cr, 'aria-expanded'); click(cr);
  check('wired', 'collapsible: trigger and panel follow', on(cr, 'aria-expanded') !== c0 && visible($('#' + cr.getAttribute('aria-controls'))) === !c0);
  r = sec('tabs');
  const tabs = $$('.eu-tab', r), panels = $$('.eu-tabpanel', r);
  check('wired', 'tabs: a panel for every tab (stubs for the ones upstream never rendered)', tabs.length === 4 && panels.length === 4 && panels.filter((p) => !p.hidden).length === 1, `${tabs.length}/${panels.length}`);
  click(tabs[2]);
  check('wired', 'tabs: clicking the third tab shows its panel', on(tabs[2], 'aria-selected') && visible($('#' + tabs[2].getAttribute('aria-controls'))) && panels.filter((p) => !p.hidden).length === 1);
  key(tabs[2], 'ArrowRight');
  check('wired', 'tabs: arrow keys move too', on(tabs[3], 'aria-selected'));
  r = sec('slider');
  const input = $('.eu-slider input', r), slider = $('.eu-slider', r);
  range(input, 20);
  const track = $('.eu-slider-track', slider).getBoundingClientRect(), thumb = $('.eu-slider-thumb', slider).getBoundingClientRect();
  check('wired', 'slider: fill and thumb follow the input', $('.eu-slider-fill', slider).style.width === '20%' && Math.abs(thumb.left + thumb.width / 2 - (track.left + track.width * 0.2)) < 1.5);
  r = sec('tooltip');
  const tips = $$('.sink-block:not(:has(.eu-badge[data-variant="mint"])) .w-tip', r), tipButton = $('button', tips[0]);
  check('wired', 'tooltip: every recorded pair wrapped', tips.length === 3 && tips.every((t) => $('.eu-tooltip', t) && $('button', t)), tips.length);
  tipButton.focus(); await sleep(100);
  check('wired', 'tooltip: focus shows it', visible($('.eu-tooltip', tips[0])));
  tipButton.blur(); await sleep(280);
  check('wired', 'tooltip: blur hides it', !visible($('.eu-tooltip', tips[0])));
  r = sec('connectors');
  const bar = $('.eu-cb-bar', r); const seated = on(bar, 'aria-pressed'); click(bar);
  check('wired', 'connector bar: aria-pressed and data-engaged flip together', on(bar, 'aria-pressed') !== seated && bar.getAttribute('data-engaged') === bar.getAttribute('aria-pressed'));
  r = sec('system-map');
  const slab = $('.eu-sm-slab', r); const sel = on(slab, 'aria-pressed'); click(slab);
  check('wired', 'system map: slab selection flips (aria + data-selected)', on(slab, 'aria-pressed') !== sel && slab.hasAttribute('data-selected') === !sel);
  slab.focus(); key(slab, 'Enter');
  check('wired', 'system map: Enter toggles too', on(slab, 'aria-pressed') === sel);
  r = sec('card');
  const chamber = $('[data-eu="chamber"]', r); const vote = chamber.dataset.vote; click(chamber);
  check('wired', 'chamber card: the vote cycles', chamber.dataset.vote !== vote);
  r = live('alert-flash');
  click($('[data-sink-af-mode] .eu-seg-item:nth-child(2)', r));
  check('wired', 'alert flash: the mode switch rebuilds the card', $('.eu-af', r).dataset.variant === 'danger' && $$('.eu-af-tag', r).length === 2);
  click($('[data-sink-af-layout] .eu-seg-item:first-child', r));
  check('wired', 'alert flash: the layout switch holds one word', $$('.eu-af-word', $('.eu-af', r)).length === 1 && $('.eu-af', r).hasAttribute('data-align'));
  click($('[data-sink-af-full]', r));
  const fullscreen = $('.eu-shell > .eu-af:not([hidden])');
  check('wired', 'alert flash: the button fires it full screen', !!fullscreen && getComputedStyle(fullscreen).position === 'fixed');
  await sleep(3300);
  check('wired', 'alert flash: …for three seconds', !$('.eu-shell > .eu-af:not([hidden])'));

  // ── live canvases ────────────────────────────────────────────────────────
  r = live('hex-field');
  const atf = $('canvas.eu-atf-canvas', r), field = $('.eu-atf', r);
  check('live', 'A.T. field: the page paints its canvas', painted(atf) > 5000, painted(atf));
  const before = painted(atf);
  click($('[data-sink-atf-mode] .eu-seg-item:nth-child(2)', r));
  await sleep(100);
  check('live', 'A.T. field: BREACH redraws in red and rewrites the plate', $('.eu-atf-headline', r).textContent === 'FIELD BREACHED' && field.dataset.sinkMode === 'breach');
  const d = atf.getContext('2d').getImageData(0, 0, atf.width, atf.height).data;
  let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] > 200 && d[i + 1] < 60) red++;
  check('live', 'A.T. field: red cells on the canvas', red > 1000, `${red} red px (was ${before} px)`);
  range($('.eu-slider input', r), 95);
  check('live', 'A.T. field: the intensity slider feeds the drawing and the sub-line', field.dataset.sinkIntensity === '95' && $('.eu-atf-subline', r).textContent.includes('95%'));
  click($$('.eu-toggle', r).find((t) => t.textContent.trim() === 'BANDS'));
  check('live', 'A.T. field: the BANDS toggle hides the bands', $$('.eu-atf-band', r).every((b) => b.hidden));
  r = live('waveform');
  const wf = $('canvas.eu-wf-canvas', r);
  check('live', 'waveform: the page paints its canvas', painted(wf) > 2000, painted(wf));
  click($$('.eu-toggle', r).find((t) => t.textContent.trim() === 'REFERENCE'));
  range($('.eu-slider input', r), 80);
  check('live', 'waveform: the toggles and the phase slider are read', $('.eu-wf', r).dataset.sinkReference === 'true' && $('.eu-wf', r).dataset.sinkPhase === '108');

  // ── countdown ───────────────────────────────────────────────────────────
  r = live('countdown');
  const svg = $('svg[data-eu="countdown"]', r), chassis = $('.eu-countdown-chassis', r);
  await sleep(250);
  check('live', 'countdown: the digits tick', svg.getAttribute('aria-label') !== '4:53.59' && /^\d:\d\d\.\d\d$/.test(svg.getAttribute('aria-label')), svg.getAttribute('aria-label'));
  click($$('.eu-cd-lamp', r)[0]);                 // STOP
  const stopped = svg.getAttribute('aria-label'); await sleep(250);
  check('live', 'countdown: the STOP lamp freezes it', svg.getAttribute('aria-label') === stopped, stopped);
  click($$('.eu-cd-lamp', r)[3]);                 // RACING
  await sleep(120);
  check('live', 'countdown: RACING drains it fast', svg.getAttribute('aria-label') !== stopped);
  click($$('.eu-cd-power-box', r)[1]);
  check('live', 'countdown: the EXTERNAL switch changes the power', chassis.dataset.power === 'external' && $$('.eu-cd-power-box', r)[0].getAttribute('data-lit') === 'false' && $$('.eu-cd-power-box', r)[1].getAttribute('data-lit') === 'true' && $$('.eu-cd-power-box', r)[1].textContent.includes('EXTERNAL'));

  // ── bars ────────────────────────────────────────────────────────────────
  r = live('progress');
  const bar2 = $('.eu-progress', r);
  range($('.eu-slider input', r), 30);
  check('live', 'progress: value follows the slider', $('.eu-prog-fill', bar2).style.width === '30%' && bar2.getAttribute('aria-valuenow') === '30');
  click($$('.eu-seg-item', r).find((b) => b.textContent.trim() === 'AMBER'));
  check('live', 'progress: tone follows the switch', bar2.dataset.tone === 'amber');
  click($$('.eu-toggle', r).find((b) => b.textContent.trim() === 'BOX'));
  check('live', 'progress: BOX toggles the frame', !bar2.classList.contains('eu-life-box'));
  click($$('.eu-toggle', r).find((b) => b.textContent.trim() === 'INDETERMINATE'));
  check('live', 'progress: INDETERMINATE sweeps', [bar2, $('.eu-prog-track', bar2), $('.eu-prog-fill', bar2)].every((e) => e.hasAttribute('data-indeterminate')) && !bar2.hasAttribute('aria-valuenow'));
  r = live('meter');
  click($$('.eu-toggle', r).find((b) => b.textContent.trim() === 'SEGMENTS'));
  check('live', 'meter: SEGMENTS swaps the track for cells', visible($('.eu-mtr-cells', r)) && $('.eu-prog-track', r).hidden && $$('.eu-mtr-cell[data-lit]', r).length === 10, $$('.eu-mtr-cell[data-lit]', r).length);
  r = live('level-bars');
  range($('.eu-slider input', r), 95);                                    // every column is below 95 %
  check('live', 'level bars: the threshold moves the line and marks columns bad', $('.eu-safety-line', r).style.bottom === '95%' && $$('.eu-life-lbl', r).every((l) => l.dataset.bad === 'true') && $('.eu-txt-alert', r).textContent === 'MIN 95%');

  // ── overlays and the takeover ───────────────────────────────────────────
  click($('[data-eu-open="ks-plug-dialog"]')); await sleep(120);
  check('live', 'dialog: opens', visible($('#ks-plug-dialog')));
  key(document.activeElement, 'Escape'); await sleep(280);
  r = sec('toast');
  click($('[data-sink-toast="emergency"]', r));
  const toastEl = $('.eu-toast', r);
  check('live', 'toast: the emergency button raises an alert toast', toastEl && toastEl.getAttribute('role') === 'alert');
  r = sec('emergency');
  click($('[data-sink-emergency]', r));
  const emg = $('.eu-shell > .eu-emg:not([hidden])');
  check('live', 'emergency: the takeover is inserted inside the shell with its wall and dock', !!emg && $$('.eu-emg-tile', emg).length > 50 && !!$('.eu-emg-dock', emg), emg && $$('.eu-emg-tile', emg).length);
  check('live', 'emergency: covers the viewport, scaled from the recorded layout', emg && getComputedStyle($('.eu-emg-wall', emg)).transform.startsWith('matrix') && emg.getBoundingClientRect().width === innerWidth);
  await sleep(400);
  click($('.eu-emg-ack', emg)); await sleep(700);
  check('live', 'emergency: ACKNOWLEDGE closes it', !$('.eu-shell > .eu-emg:not([hidden])'));
  click($('[data-sink-emergency]', r)); await sleep(100);
  key(document.activeElement, 'Escape'); await sleep(700);
  check('live', 'emergency: Escape closes it too', !$('.eu-shell > .eu-emg:not([hidden])'));

  const failed = results.filter((x) => !x.ok);
  return { passed: results.length - failed.length, failed: failed.length, total: results.length, failures: failed };
}
