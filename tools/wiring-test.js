async () => {
  // Drive every recipe on examples/wiring.html and report pass/fail per check.
  // Run on the wiring page itself (top level), with window.__EVA_SER not required.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const visible = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
  const results = [];
  const check = (recipe, name, ok, detail = '') => results.push({ recipe, name, ok: !!ok, detail: String(detail).slice(0, 120) });
  const section = (id) => $(`#r-${id}`);

  // ── shell + theme switch ────────────────────────────────────────────────
  const shell = $('#console');
  click($('[data-eu-theme] [data-eu-value="modern"]'));
  check('shell', 'modern: data-theme=modern', shell.dataset.theme === 'modern');
  check('shell', 'modern: data-fui present', shell.hasAttribute('data-fui'));
  check('shell', 'modern: halation on', shell.dataset.halation === 'on');
  check('shell', 'modern: computed font is Geist', getComputedStyle(shell).fontFamily.includes('Geist'));
  click($('[data-eu-theme] [data-eu-value="mono"]'));
  check('shell', 'mono: halation off', shell.dataset.theme === 'mono' && shell.dataset.halation === 'off');
  check('shell', 'mono: glow token none', getComputedStyle(shell).getPropertyValue('--eu-glow').trim() === 'none');
  click($('[data-eu-theme] [data-eu-value="original"]'));
  check('shell', 'original: amber, no data-fui', shell.dataset.theme === 'amber' && !shell.hasAttribute('data-fui'));
  check('shell', 'original: switch reflects choice', $('[data-eu-theme] [data-eu-value="original"]').getAttribute('aria-checked') === 'true' && $('[data-eu-theme] [data-eu-value="modern"]').tabIndex === -1);

  // ── tabs ────────────────────────────────────────────────────────────────
  const tabs = section('tabs');
  const tab = (n) => $(`#feed-${n}`, tabs), panel = (n) => $(`#feed-panel-${n}`, tabs);
  check('tabs', 'one panel visible at start', visible(panel(1)) && !visible(panel(2)) && !visible(panel(3)));
  click(tab(2));
  check('tabs', 'click selects tab 2', tab(2).getAttribute('aria-selected') === 'true' && tab(1).getAttribute('aria-selected') === 'false');
  check('tabs', 'only its panel shows', visible(panel(2)) && !visible(panel(1)));
  check('tabs', 'roving tab stop', tab(2).tabIndex === 0 && tab(1).tabIndex === -1);
  tab(2).focus(); key(tab(2), 'ArrowRight');
  check('tabs', 'ArrowRight selects and focuses tab 3', tab(3).getAttribute('aria-selected') === 'true' && document.activeElement === tab(3) && visible(panel(3)));
  key(tab(3), 'End'); check('tabs', 'End → last', tab(3).getAttribute('aria-selected') === 'true');
  key(tab(3), 'Home'); check('tabs', 'Home → first', tab(1).getAttribute('aria-selected') === 'true' && document.activeElement === tab(1));
  key(tab(1), 'ArrowLeft'); check('tabs', 'ArrowLeft wraps to last', tab(3).getAttribute('aria-selected') === 'true');

  // ── expand / collapse ───────────────────────────────────────────────────
  const acc = section('expand');
  click($('#acc-1', acc));
  check('expand', 'accordion: open item closes', $('#acc-1', acc).getAttribute('aria-expanded') === 'false' && !visible($('#acc-panel-1', acc)));
  click($('#acc-2', acc));
  check('expand', 'accordion: closed item opens', $('#acc-2', acc).getAttribute('aria-expanded') === 'true' && visible($('#acc-panel-2', acc)));
  const coll = $('button[aria-controls="bio-panel"]', acc);
  click(coll);
  check('expand', 'collapsible opens', coll.getAttribute('aria-expanded') === 'true' && visible($('#bio-panel', acc)));

  // ── single choice ───────────────────────────────────────────────────────
  const sc = section('single-choice');
  const events = [];
  const onChange = (e) => events.push(e.detail);
  document.addEventListener('eu-change', onChange);
  const seg = $$('.eu-seg [role="radio"]', sc);
  click(seg[1]);
  check('single-choice', 'segmented: clicked item checked', seg[1].getAttribute('aria-checked') === 'true' && seg[0].getAttribute('aria-checked') === 'false' && seg[2].getAttribute('aria-checked') === 'false');
  check('single-choice', 'segmented: roving tab stop', seg[1].tabIndex === 0 && seg[0].tabIndex === -1);
  check('single-choice', 'segmented: eu-change carries data-eu-value', events.at(-1)?.value === 'breach', JSON.stringify(events.at(-1)));
  seg[1].focus(); key(seg[1], 'ArrowDown');
  check('single-choice', 'segmented: ArrowDown moves to SPREAD', seg[2].getAttribute('aria-checked') === 'true' && events.at(-1)?.value === 'spread');
  const radios = $$('.eu-radio-btn', sc);
  click(radios[1]);
  check('single-choice', 'radio: clicked one checked, dot moves', radios[1].getAttribute('aria-checked') === 'true' && !!$('.eu-radio-dot', radios[1]) && !$('.eu-radio-dot', radios[0]));
  radios[1].focus(); key(radios[1], 'ArrowUp');
  check('single-choice', 'radio: ArrowUp wraps to the first', radios[0].getAttribute('aria-checked') === 'true' && events.at(-1)?.value === 'external');

  // ── checkbox + switch ───────────────────────────────────────────────────
  const cs = section('check-switch');
  const boxes = $$('[role="checkbox"]', cs);
  const before = boxes[0].getAttribute('aria-checked');
  click(boxes[0]);
  check('check-switch', 'checkbox toggles and loses its indicator', boxes[0].getAttribute('aria-checked') !== before && !$('.eu-check-ind', boxes[0]) && events.at(-1)?.checked === false);
  click($('span.eu-check-label', boxes[1].closest('label')));   // the browser forwards a label click to the button: exactly one toggle
  check('check-switch', 'checkbox: label click checks it once, indicator appears', boxes[1].getAttribute('aria-checked') === 'true' && $('.eu-check-ind', boxes[1]).textContent === '■');
  const sw = $('[role="switch"]', cs);
  click(sw);
  check('check-switch', 'switch: aria-checked flips', sw.getAttribute('aria-checked') === 'true');
  check('switch', 'switch: thumb slides (computed transform)', getComputedStyle($('.eu-switch-thumb', sw)).transform !== 'none');

  // ── pressable toggles ───────────────────────────────────────────────────
  const pr = section('press');
  const toggles = $$('.eu-toggle-group:not([data-eu-single]) .eu-toggle', pr);
  click(toggles[1]); check('press', 'toggle flips on', toggles[1].getAttribute('aria-pressed') === 'true');
  click(toggles[1]); check('press', 'toggle flips off', toggles[1].getAttribute('aria-pressed') === 'false');
  const single = $$('[data-eu-single] .eu-toggle', pr);
  click(single[1]);
  check('press', 'single group: one pressed at a time', single[1].getAttribute('aria-pressed') === 'true' && single[0].getAttribute('aria-pressed') === 'false');

  // ── slider ──────────────────────────────────────────────────────────────
  const sl = section('slider');
  const input = $('input[type="range"]', sl);
  input.value = '30'; input.dispatchEvent(new Event('input', { bubbles: true }));
  const track = $('.eu-slider-track', sl).getBoundingClientRect(), thumb = $('.eu-slider-thumb', sl).getBoundingClientRect();
  const centre = thumb.left + thumb.width / 2, expected = track.left + track.width * 0.3;
  check('slider', 'fill width follows the value', $('.eu-slider-fill', sl).style.width === '30%');
  check('slider', 'thumb sits at 30% of the track', Math.abs(centre - expected) < 1.5, `${centre.toFixed(1)} vs ${expected.toFixed(1)}`);
  check('slider', 'thumb is centred on the track line', Math.abs((thumb.top + thumb.height / 2) - (track.top + track.height / 2)) < 1.5);
  check('slider', 'readout updates', $('.eu-ctrl-val', sl).textContent === '30%');
  setSlider($('[data-eu="slider"]', sl), 80);
  check('slider', 'setSlider()', input.value === '80' && $('.eu-slider-fill', sl).style.width === '80%');

  // ── select ──────────────────────────────────────────────────────────────
  const se = section('select');
  const trigger = $('.eu-select-trigger', se), list = $('[role="listbox"]', se), options = $$('[role="option"]', se);
  click(trigger);
  check('select', 'opens: aria-expanded, listbox visible', trigger.getAttribute('aria-expanded') === 'true' && visible(list));
  check('select', 'selected option highlighted, aria-activedescendant set', options[0].hasAttribute('data-highlighted') && trigger.getAttribute('aria-activedescendant') === options[0].id);
  trigger.focus(); key(trigger, 'ArrowDown');
  check('select', 'ArrowDown highlights the next option', options[1].hasAttribute('data-highlighted') && !options[0].hasAttribute('data-highlighted'));
  key(trigger, 'Enter');
  check('select', 'Enter chooses it: aria-selected, text, closed', options[1].getAttribute('aria-selected') === 'true' && $('.w-select-value', se).textContent === 'UNIT KESTREL-02 · STANDBY' && !visible(list));
  check('select', 'eu-change carries the option value', events.at(-1)?.value === 'kestrel-02', JSON.stringify(events.at(-1)));
  click(trigger); key(trigger, 'Escape');
  check('select', 'Escape closes', !visible(list) && trigger.getAttribute('aria-expanded') === 'false');
  click(trigger); click(document.body);
  check('select', 'click outside closes', !visible(list));

  // ── dialog ──────────────────────────────────────────────────────────────
  const dl = section('dialog');
  const opener = $('[data-eu-open="plug-dialog"]', dl), dialog = $('#plug-dialog'), backdrop = $('[data-eu-backdrop="plug-dialog"]');
  click(opener); await sleep(80);
  check('dialog', 'opens with its backdrop', visible(dialog) && visible(backdrop));
  check('dialog', 'focus moves inside', dialog.contains(document.activeElement));
  check('dialog', 'entry transition attribute cleared', !dialog.hasAttribute('data-starting-style'));
  const focusables = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', dialog);
  focusables.at(-1).focus(); key(focusables.at(-1), 'Tab');
  check('dialog', 'Tab wraps inside', document.activeElement === focusables[0]);
  key(document.activeElement, 'Escape'); await sleep(260);
  check('dialog', 'Escape closes and hides the backdrop', !visible(dialog) && !visible(backdrop));
  check('dialog', 'focus returns to the trigger', document.activeElement === opener);
  click($('[data-eu-open="sever-dialog"]', dl)); await sleep(80);
  click($('[data-eu-close]', $('#sever-dialog'))); await sleep(260);
  check('dialog', 'data-eu-close button closes', !visible($('#sever-dialog')));
  click($('[data-eu-open="plug-dialog"]', dl)); await sleep(80); click(backdrop); await sleep(260);
  check('dialog', 'backdrop click closes', !visible(dialog));

  // ── popover ─────────────────────────────────────────────────────────────
  const po = section('popover');
  const poTrigger = $('[aria-controls]', po), popover = $('.eu-popover', po);
  click(poTrigger); await sleep(80);
  check('popover', 'opens under aria-expanded', visible(popover) && poTrigger.getAttribute('aria-expanded') === 'true');
  key(document.activeElement, 'Escape'); await sleep(260);
  check('popover', 'Escape closes', !visible(popover));

  // ── tooltip ─────────────────────────────────────────────────────────────
  const ti = section('tooltip');
  const tiTrigger = $('button', ti), tip = $('.eu-tooltip', ti);
  tiTrigger.focus(); await sleep(80);
  check('tooltip', 'shows on focus', visible(tip));
  tiTrigger.blur(); await sleep(260);
  check('tooltip', 'hides on blur', !visible(tip));
  tiTrigger.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); await sleep(80);
  check('tooltip', 'shows on hover', visible(tip));
  tiTrigger.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse', relatedTarget: document.body })); await sleep(260);
  check('tooltip', 'hides on leave', !visible(tip));

  // ── toast ───────────────────────────────────────────────────────────────
  const stack = $('[data-eu="toasts"]');
  const t1 = toast({ message: 'BLOOD TYPE CONFIRMED: PATTERN BLUE' });
  check('toast', 'appended to the stack with role=status', t1.parentElement === stack && t1.getAttribute('role') === 'status' && $('.eu-toast-msg', t1).textContent === 'BLOOD TYPE CONFIRMED: PATTERN BLUE');
  check('toast', 'no sub-label cell, message in column 2', !$('.eu-toast-jp', t1) && getComputedStyle($('.eu-toast-msg', t1)).gridColumnStart === '2' && getComputedStyle($('.eu-toast-x', t1)).gridColumnStart === '3');
  const t2 = toast({ message: 'SYNC EXCEEDS 400% · BERSERK', variant: 'emergency', timeout: 0 });
  check('toast', 'emergency variant is role=alert', t2.getAttribute('role') === 'alert' && t2.dataset.variant === 'emergency');
  click($('.eu-toast-x', t1)); await sleep(300);
  check('toast', 'dismiss removes it', !t1.isConnected);
  const t3 = toast({ message: 'AUTO', timeout: 120 }); await sleep(420);
  check('toast', 'timeout removes it', !t3.isConnected);

  // ── values ──────────────────────────────────────────────────────────────
  const va = section('values');
  const bar = $('[data-eu="progress"]', va);
  setProgress(bar, 30);
  check('values', 'setProgress: width, aria, readout', $('.eu-prog-fill', bar).style.width === '30%' && bar.getAttribute('aria-valuenow') === '30' && $('.eu-ctrl-val', bar).textContent === '30%');
  setProgress(bar, null);
  check('values', 'setProgress(null): indeterminate everywhere', [bar, $('.eu-prog-track', bar), $('.eu-prog-fill', bar)].every((e) => e.hasAttribute('data-indeterminate')) && !bar.hasAttribute('aria-valuenow'));
  setProgress(bar, 62);
  const cols = $$('.eu-life-segs', va);
  setLevel(cols[0], 50);
  check('values', 'setLevel: half the cells lit', $$('.eu-life-seg[data-lit="true"]', cols[0]).length === 4 && cols[0].getAttribute('aria-valuenow') === '50');
  setLevel(cols[1], 34, 55);
  check('values', 'setLevel below the minimum is bad', cols[1].getAttribute('aria-valuetext').includes('below threshold') && $$('.eu-life-seg', cols[1]).every((s) => s.dataset.bad === 'true'));

  // ── chamber card ────────────────────────────────────────────────────────
  const cd = section('card');
  const card = $('[data-eu="chamber"]', cd);
  click(card); check('card', 'click cycles to rejected', card.dataset.vote === 'rejected' && $('.eu-chamber-verdict', card).textContent === 'REJECTED');
  click(card); click(card); check('card', '…and round to approved', card.dataset.vote === 'approved');
  card.focus(); key(card, 'Enter'); check('card', 'Enter cycles too', card.dataset.vote === 'rejected');

  // ── alert flash ─────────────────────────────────────────────────────────
  const af = section('alert-flash');
  const box = $('#alarm-box', af);
  const stage = document.createElement('div'); stage.className = 'eu-af-stage'; stage.style.width = '480px'; box.parentElement.appendChild(stage);
  const build = (opts) => { stage.replaceChildren(alertFlash(opts)); return stage.firstElementChild; };
  const em = build({ word: 'EMERGENCY', label: 'ALARM' });
  check('alert-flash', 'emergency: contained, chevrons, plates, marquee', em.dataset.variant === 'emergency' && em.hasAttribute('data-contained') && $$('.eu-af-chev', em).length === 2 && $$('.eu-af-plate', em).length === 16 && $$('.eu-af-word', em).length === 6);
  check('alert-flash', 'sized in container units (position absolute, container-type size)', getComputedStyle(em).position === 'absolute' && getComputedStyle(em).containerType === 'size');
  check('alert-flash', 'the plates carry the label, no Japanese', $$('.eu-af-plate', em).every((p) => p.textContent === 'ALARM'));
  check('alert-flash', 'alarm beat defaults to 500 ms', em.style.getPropertyValue('--af-blink') === '500ms');
  const da = build({ variant: 'danger', word: 'OVERHEAT', label: 'OVERHEAT', tag: 'CORE', blink: 1000 });
  check('alert-flash', 'danger variant: corner tags, single plates', da.dataset.variant === 'danger' && $$('.eu-af-tag', da).length === 2 && $$('.eu-af-plates-solo', da).length === 2 && da.style.getPropertyValue('--af-blink') === '1000ms');
  const al = build({ variant: 'alert', word: 'LOCKDOWN', label: 'LOCKDOWN', tag: 'SECTOR 7', centre: true });
  check('alert-flash', 'alert variant: tapes and caution plate', al.dataset.variant === 'alert' && $$('.eu-af-tape', al).length === 2 && !!$('.eu-af-caution', al) && al.hasAttribute('data-align'));
  check('alert-flash', 'centre: one held word (data-still)', $$('.eu-af-word', al).length === 1 && al.hasAttribute('data-still'));
  const full = alertFlash({ contained: false, word: 'TEST', label: 'TEST' });
  $('.eu-shell').appendChild(full);
  check('alert-flash', 'full screen: fixed, ignores the pointer', getComputedStyle(full).position === 'fixed' && getComputedStyle(full).pointerEvents === 'none');
  full.remove(); stage.remove();

  // ── countdown ───────────────────────────────────────────────────────────
  const co = section('countdown');
  const svg = $('[data-eu="countdown"]', co);
  const lit = () => $$('polygon.eu-7seg-on', svg).length;
  setCountdown(svg, '4:53.59');
  check('countdown', '5 digit cells × 7 segments + 2 colons × 2 dots', $$('polygon', svg).length === 35 && $$('circle', svg).length === 4);
  check('countdown', '4:53.59 lights 25 segments', lit() === 25, lit());
  setCountdown(svg, '0:00.00');
  check('countdown', 'zeros light 30 segments (six per zero)', lit() === 30, lit());
  setCountdown(svg, '8:00.00');
  setCountdown(svg, '8:88.88');
  check('countdown', '8:88.88 lights 35 segments (all seven per digit)', lit() === 35, lit());
  check('countdown', 'chassis: internal power, caption kept, sub-label slot left out', $('.eu-countdown-chassis', co).dataset.power === 'internal' && $('.eu-cd-en', co).textContent === 'ACTIVE TIME REMAINING' && $$('.eu-cd-jp', co).length === 0);
  check('countdown', 'digits tick on their own', svg.getAttribute('aria-label') !== '4:53.59' && /^\d:\d\d\.\d\d$/.test(svg.getAttribute('aria-label')), svg.getAttribute('aria-label'));
  check('countdown', 'no kanji anywhere on the page', !/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(document.body.innerText + document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '')));

  document.removeEventListener('eu-change', onChange);
  const failed = results.filter((r) => !r.ok);
  return { passed: results.length - failed.length, failed: failed.length, failures: failed, total: results.length };
}
