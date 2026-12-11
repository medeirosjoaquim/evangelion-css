/* scripts/agents-recipes.mjs — the wiring recipes published in AGENTS.md and exercised by
 * examples/wiring.html. Vanilla JS only; every recipe is a delegated listener on `document`
 * keyed by a data-eu="…" hook, so there is nothing to initialise per instance and recipes
 * can be combined freely. tools/wiring-test.js runs every recipe in a browser.
 *
 * Conventions: the library styles state attributes (aria-*, data-*), never classes for state;
 * the helpers below therefore only flip those attributes and toggle `hidden`.
 */

export const recipes = [
  {
    id: 'shell',
    title: 'Shell and theme switch',
    use: 'The page wrapper every component must sit in, and a segmented control that switches Original / Modern / Mono at runtime.',
    needs: ['segmented', 'single-choice'],
    html: `
<div class="eu-shell" id="console" data-theme="amber" data-halation="on">
  <header class="eu-dash-bar">
    <span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span>
    <div class="eu-seg" role="radiogroup" aria-label="Theme" data-eu="segmented" data-eu-theme>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" data-eu-value="original">ORIGINAL</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="modern">MODERN</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="mono">MONO</button>
    </div>
  </header>
  <!-- components go here -->
</div>`,
    js: `
// The whole theme contract is three attributes on the shell.
const THEMES = {
  original: { theme: 'amber', fui: false, halation: 'on' },
  modern: { theme: 'modern', fui: true, halation: 'on' },
  mono: { theme: 'mono', fui: true, halation: 'off' },
};

function setTheme(shell, name) {
  const t = THEMES[name];
  if (!t) throw new Error('unknown theme: ' + name);
  shell.dataset.theme = t.theme;
  shell.dataset.halation = t.halation;
  shell.toggleAttribute('data-fui', t.fui);
}

// A segmented control marked data-eu-theme switches the shell it sits in (it emits
// "eu-change" through the single-choice recipe).
document.addEventListener('eu-change', (event) => {
  const group = event.target.closest('[data-eu-theme]');
  if (group) setTheme(group.closest('.eu-shell'), event.detail.value);
});`,
    notes: [
      '`data-theme="amber"` is the Original look and the default; `data-halation="on"` is the default too, so a minimal shell is just `<div class="eu-shell">`.',
      'Modern and Mono need the extra `data-fui` attribute: `themes.css` keys every one of their rules on it.',
      'Add the class `eu-embed` when the shell is a panel rather than the page (drops `min-height: 100dvh`).',
    ],
  },
  {
    id: 'tabs',
    title: 'Tabs',
    use: '`.eu-tabs`: click or arrow keys move `aria-selected`, the tab list is a roving tab stop, the other panels are `hidden`.',
    needs: ['tabs'],
    html: `
<div class="eu-tabs" data-eu="tabs">
  <div class="eu-tablist" role="tablist" aria-label="Monitor feed">
    <button class="eu-tab" role="tab" type="button" id="feed-1" aria-selected="true" aria-controls="feed-panel-1">01 ANATOMY</button>
    <button class="eu-tab" role="tab" type="button" id="feed-2" aria-selected="false" aria-controls="feed-panel-2" tabindex="-1">02 HARMONICS</button>
    <button class="eu-tab" role="tab" type="button" id="feed-3" aria-selected="false" aria-controls="feed-panel-3" tabindex="-1">03 CORE HEX</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-1" aria-labelledby="feed-1" tabindex="0">Port shoulder pylon integrity 34%.</div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-2" aria-labelledby="feed-2" tabindex="0" hidden>All three bands inside ±12 trim.</div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-3" aria-labelledby="feed-3" tabindex="0" hidden>A.T. field neutralization at 63%.</div>
</div>`,
    js: `
function selectTab(tab) {
  for (const other of tab.parentElement.querySelectorAll('[role="tab"]')) {
    const on = other === tab;
    other.setAttribute('aria-selected', String(on));
    other.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(other.getAttribute('aria-controls'));
    if (panel) panel.hidden = !on;
  }
}

document.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-eu="tabs"] [role="tab"]');
  if (tab) selectTab(tab);
});

document.addEventListener('keydown', (event) => {
  const tab = event.target.closest('[data-eu="tabs"] [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
  const step = getComputedStyle(tab).direction === 'rtl' ? -1 : 1;
  const index = tabs.indexOf(tab);
  const next =
    event.key === 'Home' ? tabs[0] :
    event.key === 'End' ? tabs[tabs.length - 1] :
    tabs[(index + step * (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
  event.preventDefault();
  selectTab(next);
  next.focus();
});`,
    notes: [
      'The stylesheet reads `aria-selected="true"` (it also accepts `data-selected`). Panels without the attribute are not hidden by CSS — set `hidden` yourself, as above.',
      'A tab list without panels is just a row of tabs: the same recipe works for `.eu-tablist` alone.',
    ],
  },
  {
    id: 'expand',
    title: 'Expand / collapse — Accordion and Collapsible',
    use: 'Any button with `data-eu-toggle` and `aria-controls` flips `aria-expanded` and the `hidden` of the panel it controls. Covers `.eu-acc-trigger` and the Collapsible trigger.',
    needs: ['accordion', 'collapsible'],
    html: `
<div class="eu-accordion">
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" id="acc-1" data-eu-toggle aria-expanded="true" aria-controls="acc-panel-1">
        <span class="eu-acc-num">01</span>
        <span class="eu-acc-title">A.T. FIELD NEUTRALIZATION</span>
        <span class="eu-acc-jp">絶対恐怖領域</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-1" aria-labelledby="acc-1">Deploy opposing phase barrier to erode hostile Pattern Blue field.</div>
  </div>
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" id="acc-2" data-eu-toggle aria-expanded="false" aria-controls="acc-panel-2">
        <span class="eu-acc-num">02</span>
        <span class="eu-acc-title">ENTRY PLUG DEPTH</span>
        <span class="eu-acc-jp">プラグ深度</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-2" aria-labelledby="acc-2" hidden>Plug depth −17.6, LCL purity 99.98%.</div>
  </div>
</div>

<div class="eu-collapsible">
  <div class="eu-coll-head">
    <div>
      <div class="eu-coll-jp">機密記録 · FILE 4088</div>
      <div class="eu-coll-title">ENTRY PLUG BIO-METRICS</div>
    </div>
    <button class="eu-btn" data-variant="secondary" type="button" data-eu-toggle aria-expanded="false" aria-controls="bio-panel">DECLASSIFY</button>
  </div>
  <div class="eu-coll-panel" id="bio-panel" hidden>
    <div class="eu-kv-row"><span>PLUG DEPTH</span><strong class="eu-txt-alert">−14.6 (NEGATIVE)</strong></div>
    <div class="eu-kv-row"><span>LCL OXYGENATION</span><strong class="eu-txt-mint">99.9984%</strong></div>
  </div>
</div>`,
    js: `
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-eu-toggle]');
  if (!trigger) return;
  const open = trigger.getAttribute('aria-expanded') !== 'true';
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.setAttribute('aria-expanded', String(open));
  if (panel) panel.hidden = !open;
});`,
    notes: [
      'For an accordion where only one item may be open, collapse the other triggers of the same `.eu-accordion` inside the same handler.',
      'Upstream swaps the trigger label with the state (CONCEAL / DECLASSIFY); that is a `textContent` change, nothing in the CSS is involved.',
    ],
  },
  {
    id: 'single-choice',
    title: 'Single-choice group — segmented control, radio group, countdown lamps',
    use: 'Any `role="radiogroup"`: click or arrow keys move `aria-checked`, the group is a roving tab stop, and an `eu-change` event carries the chosen `data-eu-value`. One recipe for `.eu-seg`, `.eu-radio-group` and `.eu-cd-lamps`.',
    needs: ['segmented-control', 'radio', 'countdown'],
    html: `
<div class="eu-seg" role="radiogroup" aria-label="Field mode" data-eu="segmented">
  <button class="eu-seg-item" role="radio" type="button" aria-checked="true" data-eu-value="operation">OPERATION</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="breach" data-tone="alert">BREACH</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="spread" data-tone="alert">SPREAD</button>
</div>

<div class="eu-radio-group" role="radiogroup" aria-label="Main energy supply mode" data-eu="segmented">
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="true" data-eu-value="external"><span class="eu-radio-dot"></span></button>
    <span class="eu-check-label">EXTERNAL UMBILICAL CABLE</span>
    <span class="eu-check-jp">外部電源</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="internal"></button>
    <span class="eu-check-label">INTERNAL BATTERY · 05:00</span>
    <span class="eu-check-jp">内部通常</span>
  </label>
</div>`,
    js: `
// The dot of a radio button is only in the markup while it is checked (as upstream renders it).
function syncRadioDot(radio) {
  const on = radio.getAttribute('aria-checked') === 'true';
  let dot = radio.querySelector('.eu-radio-dot');
  if (on && !dot) radio.appendChild(Object.assign(document.createElement('span'), { className: 'eu-radio-dot' }));
  if (!on && dot) dot.remove();
}

function checkItem(item) {
  const group = item.closest('[role="radiogroup"]') || item.parentElement;   // radio rows wrap each button in a <label>
  for (const other of group.querySelectorAll('[role="radio"]')) {
    const on = other === item;
    other.setAttribute('aria-checked', String(on));
    other.tabIndex = on ? 0 : -1;
    syncRadioDot(other);
  }
  group.dispatchEvent(new CustomEvent('eu-change', {
    bubbles: true,
    detail: { value: item.dataset.euValue ?? item.textContent.trim() },
  }));
}

document.addEventListener('click', (event) => {
  const item = event.target.closest('[data-eu="segmented"] [role="radio"]');
  if (item) checkItem(item);
});

document.addEventListener('keydown', (event) => {
  const item = event.target.closest('[data-eu="segmented"] [role="radio"]');
  if (!item || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  const items = [...item.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
  const step = getComputedStyle(item).direction === 'rtl' ? -1 : 1;
  const index = items.indexOf(item);
  const forward = ['ArrowRight', 'ArrowDown'].includes(event.key);
  const next =
    event.key === 'Home' ? items[0] :
    event.key === 'End' ? items[items.length - 1] :
    items[(index + step * (forward ? 1 : -1) + items.length) % items.length];
  event.preventDefault();
  checkItem(next);
  next.focus();
});`,
    notes: [
      '`.eu-radio-row` is a `<label>` around the `<button>`: clicking the text makes the browser click the button, which is why the handler only looks at clicks that reach a `[role="radio"]`.',
      'Put `data-eu="segmented"` on the group, whatever its class. The stylesheet reads `aria-checked="true"` (or `data-selected`); the `data-tone="alert"` / `"mint"` on a segmented item colours the selected state.',
    ],
  },
  {
    id: 'check-switch',
    title: 'Checkboxes and switches',
    use: '`role="checkbox"` and `role="switch"` buttons flip `aria-checked`. The checkbox indicator (■) is inserted while checked, as upstream renders it.',
    needs: ['checkbox', 'switch'],
    html: `
<div class="eu-check-group" role="group" aria-label="Launch sequence pre-flight checks" data-eu="check">
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="true"><span class="eu-check-ind" aria-hidden="true">■</span></button>
    <span class="eu-check-label">LCL ENTRY PLUG PRESSURIZED</span>
    <span class="eu-check-jp">LCL注水</span>
  </label>
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="false"></button>
    <span class="eu-check-label">RELEASE RESTRAINT BOLTS</span>
    <span class="eu-check-jp">制限解除</span>
  </label>
</div>

<div class="eu-stack-sm" style="max-width: 440px">
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">DUMMY PLUG OVERRIDE</div>
      <div class="eu-check-jp">ダミープラグ</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="false" data-eu="check"><span class="eu-switch-thumb"></span></button>
  </label>
</div>`,
    js: `
function syncCheck(box) {
  const on = box.getAttribute('aria-checked') === 'true';
  if (box.classList.contains('eu-check-box')) {
    let ind = box.querySelector('.eu-check-ind');
    if (on && !ind) box.appendChild(Object.assign(document.createElement('span'), { className: 'eu-check-ind', textContent: '■' }));
    if (!on && ind) ind.remove();
  }
}

function toggleChecked(box) {
  box.setAttribute('aria-checked', String(box.getAttribute('aria-checked') !== 'true'));
  syncCheck(box);
  box.dispatchEvent(new CustomEvent('eu-change', { bubbles: true, detail: { checked: box.getAttribute('aria-checked') === 'true' } }));
}

document.addEventListener('click', (event) => {
  const box = event.target.closest('[role="checkbox"], [role="switch"]');
  if (box && box.closest('[data-eu="check"]')) toggleChecked(box);
});`,
    notes: [
      'A checkbox group takes `data-eu="check"` on the group; a standalone switch carries it on the row or on the button itself, as here.',
      'The stylesheet reads `aria-checked="true"` (or `data-checked`). Native `<input type="checkbox">` is not styled: the controls are buttons, which is what makes them themeable.',
    ],
  },
  {
    id: 'press',
    title: 'Pressable toggles',
    use: 'Any button with `aria-pressed` flips it: `.eu-toggle` in a Toggle Group, the range buttons of a chart, the connector bars.',
    needs: ['toggle-group'],
    html: `
<div class="eu-toggle-group" role="group" aria-label="Active cortical nerve channels" data-eu="press">
  <button class="eu-toggle" type="button" aria-pressed="true">01 AMYGDALA</button>
  <button class="eu-toggle" type="button" aria-pressed="false">02 HIPPOCAMPUS</button>
  <button class="eu-toggle" type="button" aria-pressed="false">03 PARIETAL</button>
</div>

<div class="eu-toggle-group" role="group" aria-label="Pilot link (one at a time)" data-eu="press" data-eu-single>
  <button class="eu-toggle" type="button" aria-pressed="true">A10</button>
  <button class="eu-toggle" type="button" aria-pressed="false">NERVE</button>
</div>`,
    js: `
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-eu="press"] [aria-pressed]');
  if (!button) return;
  const group = button.closest('[data-eu="press"]');
  if (group.hasAttribute('data-eu-single')) {          // at most one pressed in the group
    for (const other of group.querySelectorAll('[aria-pressed]')) other.setAttribute('aria-pressed', String(other === button));
  } else {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  }
});`,
    notes: ['The stylesheet reads `aria-pressed="true"` (or `data-pressed`).'],
  },
  {
    id: 'slider',
    title: 'Slider',
    use: 'A native `<input type="range">` laid invisibly over `.eu-slider-ctrl` drives the fill and thumb: keyboard, touch and screen readers come from the browser, the look from the library.',
    needs: ['slider'],
    html: `
<div class="eu-ctrl-row">
  <span class="eu-ctrl-lbl">A.T. FIELD</span>
  <div class="eu-slider" data-eu="slider">
    <div class="eu-slider-ctrl">
      <div class="eu-slider-track">
        <div class="eu-slider-fill" style="inset-inline-start: 0; width: 74%"></div>
        <div class="eu-slider-thumb" style="inset-inline-start: 74%"></div>
      </div>
      <input class="w-slider-input" type="range" min="0" max="100" step="1" value="74" aria-label="Counter A.T. Field output">
    </div>
  </div>
  <span class="eu-ctrl-val">74%</span>
</div>`,
    css: `
[data-eu="slider"] .eu-slider-ctrl { position: relative; }
[data-eu="slider"] .w-slider-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}`,
    js: `
function setSlider(slider, value) {
  const input = slider.querySelector('input[type="range"]');
  const percent = ((value - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
  input.value = value;
  slider.querySelector('.eu-slider-fill').style.width = percent + '%';
  slider.querySelector('.eu-slider-thumb').style.insetInlineStart = percent + '%';
  const readout = slider.closest('.eu-ctrl-row')?.querySelector('.eu-ctrl-val');
  if (readout) readout.textContent = Math.round(value) + '%';
}

document.addEventListener('input', (event) => {
  const slider = event.target.closest('[data-eu="slider"]');
  if (slider) setSlider(slider, Number(event.target.value));
});`,
    notes: [
      'The library has no rule for the input: the three lines under "your CSS" are part of the recipe.',
      'Upstream positions the thumb with inline insets set by its headless primitive; the stylesheet alone centres it on the track (`transform: translate(-50%, -50%)`), which is what this recipe relies on.',
    ],
  },
  {
    id: 'select',
    title: 'Select (combobox + listbox)',
    use: '`.eu-select-trigger` opens `.eu-select-content`: arrow keys move `data-highlighted`, Enter or click picks the option, Escape and outside clicks close. Emits `eu-change`.',
    needs: ['select'],
    html: `
<div class="w-select" data-eu="select" style="max-width: 340px">
  <button class="eu-select-trigger" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="unit-listbox" id="unit-combo">
    <span class="w-select-value">UNIT KESTREL-04 · ACTIVE</span>
    <span aria-hidden="true">▾</span>
  </button>
  <div class="eu-select-content" role="listbox" id="unit-listbox" aria-labelledby="unit-combo" hidden>
    <div class="eu-select-list">
      <div class="eu-select-item" role="option" data-eu-value="kestrel-04" aria-selected="true">
        <span class="eu-select-ind" aria-hidden="true">▶</span>
        <span class="w-select-text">UNIT KESTREL-04 · ACTIVE</span>
        <span class="eu-select-jp">起動</span>
      </div>
      <div class="eu-select-item" role="option" data-eu-value="kestrel-02" aria-selected="false">
        <span class="w-select-text">UNIT KESTREL-02 · STANDBY</span>
        <span class="eu-select-jp">待機</span>
      </div>
      <div class="eu-select-item" role="option" data-eu-value="test-type-00" aria-selected="false">
        <span class="w-select-text">TEST TYPE-00 · OFFLINE</span>
        <span class="eu-select-jp">離線</span>
      </div>
    </div>
  </div>
</div>`,
    css: `
[data-eu="select"] { position: relative; }
[data-eu="select"] .eu-select-content {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 100%;
}`,
    js: `
const selectParts = (root) => ({
  trigger: root.querySelector('.eu-select-trigger'),
  list: root.querySelector('[role="listbox"]'),
  options: [...root.querySelectorAll('[role="option"]')],
});

function openSelect(root) {
  const { trigger, list, options } = selectParts(root);
  trigger.setAttribute('aria-expanded', 'true');
  list.hidden = false;
  highlightOption(root, list.querySelector('[aria-selected="true"]') || options[0]);
}

function closeSelect(root) {
  const { trigger, list } = selectParts(root);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-activedescendant');
  list.hidden = true;
}

function highlightOption(root, option) {
  const { trigger, list } = selectParts(root);
  for (const other of list.querySelectorAll('[role="option"]')) other.toggleAttribute('data-highlighted', other === option);
  if (option) {
    option.id ||= 'option-' + Math.random().toString(36).slice(2, 8);
    trigger.setAttribute('aria-activedescendant', option.id);
  }
}

function chooseOption(root, option) {
  const { trigger } = selectParts(root);
  for (const other of root.querySelectorAll('[role="option"]')) other.setAttribute('aria-selected', String(other === option));
  const text = option.querySelector('.w-select-text').textContent.trim();
  root.querySelector('.w-select-value').textContent = text;
  closeSelect(root);
  root.dispatchEvent(new CustomEvent('eu-change', { bubbles: true, detail: { value: option.dataset.euValue ?? text } }));
}

document.addEventListener('click', (event) => {
  const root = event.target.closest('[data-eu="select"]');
  for (const other of document.querySelectorAll('[data-eu="select"]')) {
    if (other !== root && other.querySelector('[aria-expanded="true"]')) closeSelect(other);   // click outside closes
  }
  if (!root) return;
  const option = event.target.closest('[role="option"]');
  const { trigger } = selectParts(root);
  if (option) chooseOption(root, option);
  else if (event.target.closest('.eu-select-trigger')) trigger.getAttribute('aria-expanded') === 'true' ? closeSelect(root) : openSelect(root);
});

document.addEventListener('keydown', (event) => {
  const root = event.target.closest('[data-eu="select"]');
  if (!root || !event.target.closest('.eu-select-trigger')) return;
  const { trigger, list, options } = selectParts(root);
  const open = trigger.getAttribute('aria-expanded') === 'true';
  if (event.key === 'Escape' && open) { closeSelect(root); event.preventDefault(); return; }
  if (!open) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) { openSelect(root); event.preventDefault(); }
    return;
  }
  const current = list.querySelector('[data-highlighted]') || list.querySelector('[aria-selected="true"]');
  const index = options.indexOf(current);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const next = options[Math.min(options.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)))];
    highlightOption(root, next);
    event.preventDefault();
  } else if (event.key === 'Home' || event.key === 'End') {
    highlightOption(root, options[event.key === 'Home' ? 0 : options.length - 1]);
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (current) chooseOption(root, current);
    event.preventDefault();
  }
});`,
    notes: [
      'Keep focus on the trigger and move `aria-activedescendant` (the combobox pattern). The stylesheet highlights the option carrying `data-highlighted` and marks the chosen one with `aria-selected="true"` (or `data-selected`).',
      'Every child of `.eu-select-item` is a grid cell: indicator, text, kanji. The text must be wrapped in a span (here `.w-select-text`), otherwise it lands in the indicator column.',
    ],
  },
  {
    id: 'dialog',
    title: 'Dialog and alert dialog',
    use: '`data-eu-open` shows a `.eu-dialog` and its backdrop, moves focus in, traps Tab, and closes on Escape, backdrop, or any `data-eu-close` button. `data-starting-style` / `data-ending-style` play the enter and exit transition.',
    needs: ['dialog', 'alert-dialog'],
    html: `
<button class="eu-btn" data-variant="primary" type="button" data-eu-open="plug-dialog" aria-haspopup="dialog">OPEN PLUG CONFIG</button>
<button class="eu-btn" data-variant="emergency" type="button" data-eu-open="sever-dialog" aria-haspopup="dialog">SEVER UMBILICAL CABLE</button>

<div class="eu-dialog-backdrop" data-eu-backdrop="plug-dialog" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" id="plug-dialog" tabindex="-1" aria-labelledby="plug-title" aria-describedby="plug-desc" hidden>
  <div class="eu-dialog-inner">
    <div class="eu-dialog-jp">挿入管設定</div>
    <h2 class="eu-dialog-title" id="plug-title">ENTRY PLUG CONFIGURATION</h2>
    <p class="eu-dialog-desc" id="plug-desc">Update unit callsign and neural dampening offset before launch confirmation.</p>
    <div class="eu-stack-sm" style="margin-bottom: 18px">
      <label class="eu-field-label" for="plug-unit">UNIT DESIGNATION</label>
      <input class="eu-input" id="plug-unit" value="KESTREL-04">
    </div>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button" data-eu-close>CLOSE</button>
      <button class="eu-btn" data-variant="primary" type="button" data-eu-close>COMMIT</button>
    </div>
  </div>
</div>

<div class="eu-dialog-backdrop" data-eu-backdrop="sever-dialog" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" id="sever-dialog" tabindex="-1" data-variant="emergency" aria-labelledby="sever-title" aria-describedby="sever-desc" hidden>
  <div class="eu-dialog-hazard" aria-hidden="true"></div>
  <div class="eu-dialog-inner">
    <div class="eu-dialog-jp">電源供給切断確認</div>
    <h2 class="eu-dialog-title" id="sever-title">CONFIRM UMBILICAL CABLE SEVERANCE?</h2>
    <p class="eu-dialog-desc" id="sever-desc">Drops unit to 05:00 internal reserve.</p>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button" data-eu-close>ABORT</button>
      <button class="eu-btn" data-variant="emergency" type="button" data-eu-close>SEVER</button>
    </div>
  </div>
</div>`,
    js: `
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function openDialog(dialog, trigger) {
  clearTimeout(dialog._euClose);
  dialog._euTrigger = trigger || null;
  const backdrop = document.querySelector('[data-eu-backdrop="' + dialog.id + '"]');
  if (backdrop) backdrop.hidden = false;
  dialog.hidden = false;
  dialog.setAttribute('data-starting-style', '');              // the enter transition starts here
  requestAnimationFrame(() => requestAnimationFrame(() => dialog.removeAttribute('data-starting-style')));
  (dialog.querySelector(FOCUSABLE) || dialog).focus();
}

function closeDialog(dialog) {
  if (dialog.hidden) return;
  dialog.setAttribute('data-ending-style', '');                // the exit transition
  dialog._euClose = setTimeout(() => {
    dialog.hidden = true;
    dialog.removeAttribute('data-ending-style');
    const backdrop = document.querySelector('[data-eu-backdrop="' + dialog.id + '"]');
    if (backdrop) backdrop.hidden = true;
    dialog._euTrigger?.focus();
  }, 160);                                                     // .eu-dialog transitions in 140ms
}

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-eu-open]');
  if (opener) { openDialog(document.getElementById(opener.dataset.euOpen), opener); return; }
  const closer = event.target.closest('[data-eu-close]');
  if (closer) { closeDialog(closer.closest('.eu-dialog')); return; }
  if (event.target.matches('[data-eu-backdrop]')) closeDialog(document.getElementById(event.target.dataset.euBackdrop));
});

document.addEventListener('keydown', (event) => {
  const dialog = event.target.closest?.('.eu-dialog');
  if (!dialog) return;
  if (event.key === 'Escape') { closeDialog(dialog); event.preventDefault(); return; }
  if (event.key !== 'Tab') return;                             // keep Tab inside the dialog
  const focusable = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && el.offsetParent !== null);
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
  else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
});`,
    notes: [
      'Both elements must be inside the `.eu-shell` (tokens are defined there) — upstream renders dialogs in place for the same reason. Do not portal them to `document.body`.',
      'An alert dialog is the same markup with `data-variant="emergency"` and a `.eu-dialog-hazard` strip on top. For a destructive confirmation, remove the backdrop click handler for that dialog.',
      'The exit timing matches the stylesheet (`transition: … 140ms` on `.eu-dialog`). Under `prefers-reduced-motion` the stylesheet drops the transition; the 160 ms wait is harmless.',
      'A native `<dialog>` works too: put `.eu-dialog` on it, call `showModal()`, and style `::backdrop` like `.eu-dialog-backdrop`.',
    ],
  },
  {
    id: 'popover',
    title: 'Popover',
    use: 'A non-modal panel anchored to its trigger: `.eu-popover` below the button, toggled with `aria-expanded`, closed with Escape (from anywhere) or an outside click.',
    needs: ['popover'],
    html: `
<div class="w-anchor" data-eu="popover">
  <button class="eu-btn" data-variant="secondary" type="button" aria-expanded="false" aria-controls="sector-pop">INSPECT SECTOR K4-05 ▾</button>
  <div class="eu-popover" role="dialog" id="sector-pop" hidden>
    <div class="eu-pop-jp">胸部核隔壁</div>
    <h2 class="eu-pop-title">K4-05 · STERNAL BIO-CORE</h2>
    <p class="eu-pop-desc">Core containment integrity at 41%. Thermal load 138.4°C. Recommend immediate coolant flood.</p>
  </div>
</div>`,
    css: `
[data-eu="popover"] { position: relative; display: inline-block; }
[data-eu="popover"] > .eu-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
}`,
    js: `
function setPopover(root, open) {
  const trigger = root.querySelector('[aria-controls]');
  const popover = root.querySelector('.eu-popover');
  if (open === !popover.hidden) return;
  trigger.setAttribute('aria-expanded', String(open));
  clearTimeout(root._euClose);
  if (open) {
    popover.hidden = false;
    popover.setAttribute('data-starting-style', '');
    requestAnimationFrame(() => requestAnimationFrame(() => popover.removeAttribute('data-starting-style')));
  } else {
    popover.setAttribute('data-ending-style', '');
    root._euClose = setTimeout(() => { popover.hidden = true; popover.removeAttribute('data-ending-style'); }, 160);
  }
}

document.addEventListener('click', (event) => {
  const root = event.target.closest('[data-eu="popover"]');
  for (const other of document.querySelectorAll('[data-eu="popover"]')) {
    if (other !== root) setPopover(other, false);              // click outside closes
  }
  if (root && event.target.closest('[aria-controls]')) setPopover(root, root.querySelector('.eu-popover').hidden);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const root of document.querySelectorAll('[data-eu="popover"]')) {   // Escape closes any open popover
    if (root.querySelector('.eu-popover').hidden) continue;
    setPopover(root, false);
    if (root.contains(document.activeElement)) root.querySelector('[aria-controls]').focus();
  }
});`,
    notes: ['The stylesheet fades and scales `.eu-popover` through `data-starting-style` / `data-ending-style`; it does not position it, so the few lines of positioning CSS are yours.'],
  },
  {
    id: 'tooltip',
    title: 'Tooltip',
    use: 'Shows on hover and on keyboard focus of the trigger, hides on leave and Escape. The trigger carries `aria-describedby`.',
    needs: ['tooltip'],
    html: `
<span class="w-tip" data-eu="tooltip">
  <button class="eu-btn" data-variant="secondary" type="button" aria-describedby="tip-a10">A10 NERVE</button>
  <span class="eu-tooltip" role="tooltip" id="tip-a10" hidden>Mesolimbic neural pathway linking pilot psyche to biomechanical core.</span>
</span>`,
    css: `
[data-eu="tooltip"] { position: relative; display: inline-flex; }
[data-eu="tooltip"] > .eu-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  translate: -50% 0;
}`,
    js: `
function showTip(root) {
  const tip = root.querySelector('.eu-tooltip');
  clearTimeout(root._euClose);
  tip.hidden = false;
  tip.setAttribute('data-starting-style', '');
  requestAnimationFrame(() => requestAnimationFrame(() => tip.removeAttribute('data-starting-style')));
}

function hideTip(root) {
  const tip = root.querySelector('.eu-tooltip');
  if (tip.hidden) return;
  tip.setAttribute('data-ending-style', '');
  root._euClose = setTimeout(() => { tip.hidden = true; tip.removeAttribute('data-ending-style'); }, 160);
}

document.addEventListener('pointerover', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root && !root.contains(event.relatedTarget)) showTip(root);
});
document.addEventListener('pointerout', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root && !root.contains(event.relatedTarget)) hideTip(root);
});
document.addEventListener('focusin', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root) showTip(root);
});
document.addEventListener('focusout', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root) hideTip(root);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && event.target.closest('[data-eu="tooltip"]')) hideTip(event.target.closest('[data-eu="tooltip"]'));
});`,
    notes: [
      'The `translate` property centres the tooltip without touching `transform`, which the stylesheet uses for its scale transition.',
      'Never put information only in a tooltip: it is not readable on touch.',
    ],
  },
  {
    id: 'toast',
    title: 'Toast',
    use: '`toast({ message, variant, timeout })` appends a telop to a `.eu-toast-stack`. The stylesheet animates it in through `@starting-style`; `data-ending-style` animates it out.',
    needs: ['toast'],
    html: `
<div class="eu-toast-stack" data-eu="toasts" aria-live="polite" style="min-height: 60px"></div>`,
    js: `
function toast({ message, variant = 'amber', timeout = 5000 } = {}) {
  const stack = document.querySelector('[data-eu="toasts"]');
  const el = document.createElement('div');
  el.className = 'eu-toast';
  el.dataset.variant = variant;
  el.setAttribute('role', variant === 'emergency' ? 'alert' : 'status');
  el.innerHTML = '<span class="eu-toast-msg"></span><button type="button" class="eu-toast-x" aria-label="Dismiss notification">×</button>';
  el.querySelector('.eu-toast-msg').textContent = message ?? '';
  el.querySelector('.eu-toast-x').addEventListener('click', () => dismissToast(el));
  stack.appendChild(el);                                       // @starting-style does the entry
  if (timeout) setTimeout(() => dismissToast(el), timeout);
  return el;
}

function dismissToast(el) {
  if (el.hasAttribute('data-eu-leaving')) return;
  el.setAttribute('data-eu-leaving', '');
  el.setAttribute('data-ending-style', '');
  setTimeout(() => el.remove(), 220);                          // .eu-toast transitions in 200ms
}`,
    notes: [
      '`data-variant`: `mint` (nominal), `amber` (warning, the default), `emergency`. The stack is the live region: leave `aria-live="polite"` on it, give emergency toasts `role="alert"`.',
      'Toasts are plain boxes: place the stack wherever they should appear (top-right corner of the console, a status column).',
    ],
  },
  {
    id: 'values',
    title: 'Setting values — progress, meter, level bars',
    use: 'Telemetry helpers: `setProgress` fills a `.eu-progress` (or a `.eu-mtr` meter), `setLevel` lights the segments of a level-bar column.',
    needs: ['progress', 'meter', 'level-bars'],
    html: `
<div class="eu-progress eu-mtr" data-tone="mint" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%" data-eu="progress">
  <div class="eu-prog-head">
    <span class="eu-field-label">UPLOAD KESTREL-04</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">62%</span>
  </div>
  <div class="eu-prog-track" data-size="md">
    <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 62%"></div>
  </div>
</div>

<div class="eu-mtr eu-mtr-lb eu-life-box eu-mtr-box" role="group" aria-label="Free space" data-eu="level">
  <div class="eu-life-head" aria-hidden="true">
    <span>KESTREL-04 // FREE SPACE</span>
    <span class="eu-txt-alert">MIN 55%</span>
  </div>
  <div class="eu-mtr-lb-plot">
    <div class="eu-safety-line" style="bottom: 55%" aria-hidden="true"></div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="86" aria-valuetext="86%">
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
    </div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 2" aria-valuemin="0" aria-valuemax="100" aria-valuenow="34" aria-valuetext="34%, below threshold">
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
    </div>
  </div>
  <div class="eu-mtr-lb-labels" aria-hidden="true">
    <span class="eu-life-lbl">DISK 1</span>
    <span class="eu-life-lbl">DISK 2</span>
  </div>
</div>`,
    js: `
// value: 0–100, or null for an indeterminate bar. Works for .eu-progress and a .eu-mtr meter.
function setProgress(bar, value) {
  const fill = bar.querySelector('.eu-prog-fill');
  const track = bar.querySelector('.eu-prog-track');
  const readout = bar.querySelector('.eu-prog-head .eu-ctrl-val');
  for (const el of [bar, track, fill]) el.toggleAttribute('data-indeterminate', value === null);
  if (value === null) {
    bar.removeAttribute('aria-valuenow');
    bar.setAttribute('aria-valuetext', 'in progress');
    if (readout) readout.textContent = '';
    return;
  }
  const percent = Math.max(0, Math.min(100, value));
  fill.style.width = percent + '%';
  bar.setAttribute('aria-valuenow', String(percent));
  bar.setAttribute('aria-valuetext', Math.round(percent) + '%');
  if (readout) readout.textContent = Math.round(percent) + '%';
}

// column: a .eu-life-segs[role="meter"]. min: the level under which the column counts as bad.
function setLevel(column, value, min = 0) {
  const segments = [...column.children];
  const lit = Math.round((Math.max(0, Math.min(100, value)) / 100) * segments.length);
  segments.forEach((segment, index) => {
    segment.setAttribute('data-lit', String(index < lit));
    segment.setAttribute('data-bad', String(value < min));
  });
  column.setAttribute('aria-valuenow', String(value));
  column.setAttribute('aria-valuetext', value + '%' + (value < min ? ', below threshold' : ''));
}`,
    notes: [
      'The fill is an empty element sized with an inline `width`: the stylesheet animates the change (160 ms) for you.',
      '`data-tone` on the bar (`mint`, `amber`, `red`, `grey`) picks the colour; `data-size` on the track (`sm`, `md`, `lg`) the thickness; add `eu-life-box eu-mtr-box` to the bar for the framed box.',
    ],
  },
  {
    id: 'card',
    title: 'Chamber card vote',
    use: '`.eu-chamber-card` cycles `data-vote` on click, Enter and Space.',
    needs: ['card'],
    html: `
<article class="eu-chamber-card" data-vote="approved" role="button" tabindex="0" aria-label="MAGI node CORTEX·2: approved" data-eu="chamber">
  <div class="eu-chamber-code">NODE-02 · CLICK TO CYCLE</div>
  <div class="eu-chamber-name">CORTEX·2</div>
  <div class="eu-chamber-verdict">APPROVED // 可決</div>
</article>`,
    js: `
const VOTES = [['approved', 'APPROVED'], ['rejected', 'REJECTED'], ['deliberating', 'DELIBERATING']];

document.addEventListener('click', (event) => {
  const card = event.target.closest('[data-eu="chamber"]');
  if (!card) return;
  const next = VOTES[(VOTES.findIndex(([vote]) => vote === card.dataset.vote) + 1) % VOTES.length];
  card.dataset.vote = next[0];
  card.querySelector('.eu-chamber-verdict').textContent = next[1];
  card.setAttribute('aria-label', card.querySelector('.eu-chamber-name').textContent + ': ' + next[0]);
});
document.addEventListener('keydown', (event) => {
  const card = event.target.closest('[data-eu="chamber"]');
  if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); card.click(); }
});`,
    notes: [],
  },
  {
    id: 'alert-flash',
    title: 'Alert Flash builder',
    use: '`alertFlash({ … })` builds the full alarm card for the three variants and returns the element. Contained, it fills a `.eu-af-stage` box; full screen, it covers the viewport without taking clicks.',
    needs: ['alert-flash'],
    html: `
<div class="eu-af-stage" id="alarm-box"></div>`,
    js: `
// blink is the flash period: never below 333ms (the design rule is three flashes a second at most).
function alertFlash({ variant = 'emergency', word = 'EMERGENCY', label = 'ALARM', tag = '', blink = 500, scroll = 1818, centre = false, contained = true } = {}) {
  const el = document.createElement('div');
  el.className = 'eu-af';
  el.dataset.variant = variant;
  el.setAttribute('role', 'alert');
  el.setAttribute('aria-label', word + ' ' + label);
  el.style.setProperty('--af-blink', blink + 'ms');
  el.style.setProperty('--af-scroll', scroll + 'ms');
  if (contained) el.setAttribute('data-contained', '');
  if (centre) { el.setAttribute('data-align', 'center'); el.setAttribute('data-still', ''); }   // one word, held

  const plate = '<span class="eu-af-plate">' + label + '</span>';        // the short word on the plates
  const plates = (count) => '<div class="eu-af-plates">' + plate.repeat(count) + '</div>';
  const track = () => centre
    ? '<div class="eu-af-track"><span class="eu-af-word">' + word + '</span></div>'        // one word, held
    : '<div class="eu-af-track">' + ('<span class="eu-af-word">' + word + '</span>').repeat(6) + '</div>';   // a marquee

  if (variant === 'emergency') {
    el.innerHTML =
      '<div class="eu-af-row"><div class="eu-af-chev eu-af-blinker" data-dir="up"></div>' + plates(8) + '</div>' +
      '<div class="eu-af-band">' + track() + '</div>' +
      '<div class="eu-af-row"><div class="eu-af-chev eu-af-blinker" data-dir="down"></div>' + plates(8) + '</div>';
  } else if (variant === 'danger') {
    el.innerHTML =
      '<span class="eu-af-tag eu-af-blinker" data-corner="tl">' + tag + '</span>' +
      '<div class="eu-af-plates eu-af-plates-solo">' + plate + '</div>' +
      '<div class="eu-af-band"><div class="eu-af-blinker">' + track() + '</div></div>' +
      '<div class="eu-af-plates eu-af-plates-solo">' + plate + '</div>' +
      '<span class="eu-af-tag eu-af-blinker" data-corner="br">' + tag + '</span>';
  } else if (variant === 'alert') {
    el.innerHTML =
      '<div class="eu-af-tape"><span class="eu-af-diamond"></span></div>' +
      '<div class="eu-af-band"><div class="eu-af-fader">' + track() + '</div>' +
      '<div class="eu-af-caution" aria-hidden="true"><span class="eu-af-caution-bar"></span><span class="eu-af-caution-tag">' + tag + '</span></div></div>' +
      '<div class="eu-af-tape"><span class="eu-af-diamond"></span></div>';
  } else {
    throw new Error('alertFlash: variant must be emergency, danger or alert');
  }
  return el;
}

// Full screen for three seconds (no container, no data-contained):
// const alarm = alertFlash({ contained: false, word: 'EMERGENCY' });
// document.querySelector('.eu-shell').appendChild(alarm);
// setTimeout(() => alarm.remove(), 3000);`,
    demo: `
const box = document.getElementById('alarm-box');
box.appendChild(alertFlash({ word: 'EMERGENCY' }));                                       // chevrons, plates, marquee
setTimeout(() => box.replaceChildren(alertFlash({ variant: 'danger', word: 'OVERHEAT', label: 'OVERHEAT', tag: 'CORE', blink: 1000 })), 1500);
setTimeout(() => box.replaceChildren(alertFlash({ variant: 'alert', word: 'LOCKDOWN', label: 'LOCKDOWN', tag: 'SECTOR 7', centre: true })), 3000);`,
    notes: [
      '`emergency`: chevron tapes, label plates, scrolling word. `danger`: red field, corner `tag`. `alert`: arrow tapes and a caution plate. `label` is the short word on the plates (9 characters or fewer reads best).',
      '`centre: true` holds one word instead of the marquee; add the `data-still` attribute yourself to stop a marquee for reduced motion.',
      'Everything is sized in container units, so the card is the same drawing at any size. `.eu-af-stage` is a 16:9 box; any positioned parent with `overflow: hidden` works.',
    ],
  },
  {
    id: 'countdown',
    title: 'Countdown digits (seven-segment)',
    use: 'A dependency-free port of the upstream seven-segment digits: `mountCountdown(svg)` builds the polygons once, `setCountdown(svg, "4:53.59")` lights them.',
    needs: ['countdown'],
    html: `
<div class="eu-countdown-chassis" data-power="internal">
  <div class="eu-cd-beam-top" aria-hidden="true"></div>
  <div class="eu-cd-grid">
    <div class="eu-cd-left">
      <div class="eu-cd-head">
        <span class="eu-cd-jp">活動限界まで</span>
        <span class="eu-cd-en">ACTIVE TIME REMAINING</span>
      </div>
      <svg viewBox="0 0 338 104" class="eu-cd-svg" role="img" aria-label="0:00.00" data-eu="countdown" preserveAspectRatio="xMidYMid meet"></svg>
    </div>
  </div>
</div>`,
    js: `
// Port of upstream seven-seg.tsx: which of the 7 segments each character lights (bit 0 = top).
const SEGMENTS_FOR = { '0': 0b0111111, '1': 0b0000110, '2': 0b1011011, '3': 0b1001111, '4': 0b1100110, '5': 0b1101101, '6': 0b1111101, '7': 0b0000111, '8': 0b1111111, '9': 0b1101111, '-': 0b1000000, ' ': 0 };
const SEGMENT_SHAPES = ['8,2 48,2 40,14 16,14', '51,5 54,10 54,46 47,49 41,42 42,16', '47,51 54,54 54,90 51,95 42,84 41,58', '16,86 40,86 48,98 8,98', '9,51 15,58 14,84 5,95 2,90 2,54', '5,5 14,16 15,42 9,49 2,46 2,10', '11,50 18,43 38,43 45,50 38,57 18,57'];
// x, scale and y offset of each cell of "m:ss.cc"
const CELLS = [[6, 1, 0], [66, 1, 0], [86, 1, 0], [150, 1, 0], [212, 0.78, 22], [230, 0.78, 22], [280, 0.78, 22]];
const SVG_NS = 'http://www.w3.org/2000/svg';

function mountCountdown(svg) {
  const root = document.createElementNS(SVG_NS, 'g');
  root.setAttribute('transform', 'translate(8, 2) skewX(-5)');
  svg.append(root);
  svg._digits = [];
  CELLS.forEach(([x, scale, y], index) => {
    const cell = document.createElementNS(SVG_NS, 'g');
    cell.setAttribute('transform', 'translate(' + x + ', ' + y + ') scale(' + scale + ')');
    root.append(cell);
    if (index === 1 || index === 4) {                        // the two colons
      for (const cy of [31, 69]) {
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', 9);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', 5.2);
        dot.setAttribute('class', 'eu-7seg-on');
        cell.append(dot);
      }
      return;
    }
    const segments = SEGMENT_SHAPES.map((points) => {        // seven polygons per digit
      const polygon = document.createElementNS(SVG_NS, 'polygon');
      polygon.setAttribute('points', points);
      cell.append(polygon);
      return polygon;
    });
    svg._digits.push(segments);
  });
  setCountdown(svg, '0:00.00');
  return svg;
}

function setCountdown(svg, text) {              // "m:ss.cc" — one digit for the minutes, as on the show's clock
  const digits = [text[0], text[2], text[3], text[5], text[6]];
  svg.setAttribute('aria-label', text);
  svg._digits.forEach((segments, index) => {
    const mask = SEGMENTS_FOR[digits[index]] ?? 0;
    segments.forEach((polygon, segment) => polygon.setAttribute('class', (mask >> segment) & 1 ? 'eu-7seg-on' : 'eu-7seg-off'));
  });
}

// "m:ss.cc" from a number of centiseconds
function formatCountdown(centiseconds) {
  return Math.floor(centiseconds / 6000) + ':' + String(Math.floor(centiseconds / 100) % 60).padStart(2, '0') + '.' + String(centiseconds % 100).padStart(2, '0');
}

// count down from a time given in centiseconds; msPerTick is the drain tempo (10 = real time, 0 = stopped)
function startCountdown(svg, centiseconds, msPerTick = 10) {
  clearInterval(svg._euTimer);
  let remaining = centiseconds;
  setCountdown(svg, formatCountdown(remaining));
  if (msPerTick > 0) {
    svg._euTimer = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      setCountdown(svg, formatCountdown(remaining));
    }, msPerTick);
  }
}

// mount every countdown on the page and count down from 4:53.59 at real time
for (const svg of document.querySelectorAll('[data-eu="countdown"]')) {
  mountCountdown(svg);
  startCountdown(svg, 4 * 6000 + 53 * 100 + 59);
}`,
    notes: [
      'Ported from the upstream React component (MIT): the polygons are the beveled segment shapes, `eu-7seg-on` / `eu-7seg-off` colour them through the chassis (`--cd-col`).',
      'The chassis is `data-power="internal"` (red) or `"external"` (yellow beam, orange numerals). Add `.eu-cd-right` with `.eu-cd-power-box[data-lit]` switches and `.eu-cd-mid-plate` as in `examples/countdown.html`; the lamps are a `.eu-cd-lamps` radiogroup, driven by the single-choice recipe — map their value to a tempo with `startCountdown(svg, centiseconds, msPerTick)`.',
    ],
  },
];
