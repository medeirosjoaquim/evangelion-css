/* scripts/agents-components.mjs — the hand-written half of the component reference in AGENTS.md:
 * what each class is for, a minimal skeleton, and the things an agent needs to know.
 * scripts/agents-doc.mjs adds the generated half (stylesheets, attributes, values, tokens)
 * from css/ and refuses to build if a class, attribute or value named here is not in the CSS.
 *
 * Every skeleton is valid inside <div class="eu-shell"> and goes through scripts/labels.mjs
 * like the recorded examples, so it is English-only. Labels are typed in capitals: only
 * Button, Badge, Field label, Accordion trigger, Chart title and Waveform title uppercase
 * themselves (and Modern / Mono uppercase many more). The `…-jp` slots are where upstream put
 * a kanji sub-label: they are optional, and the skeletons leave them out.
 */

/** classes that appear in upstream markup but have no rule: hooks for its React code */
export const HOOK_CLASSES = new Set([
  'eu-acc-title', 'eu-ac-titles', 'eu-af-drift-r', 'eu-af-row-top', 'eu-af-row-bot', 'eu-bc-caps', 'eu-lc-ruler-tick',
  'eu-select-text', 'eu-sm-group', 'eu-sm-title', 'eu-sync-strips', 'eu-sync-title-en',
]);

export const components = {
  /* ───────────────────────── controls ───────────────────────── */
  accordion: {
    root: 'eu-accordion',
    summary: 'Stacked sections; each item opens its own panel. The open state is `aria-expanded="true"` on the trigger, which also turns the header amber and rotates the chevron.',
    classes: [
      ['.eu-accordion', '`<div>`', 'the stack (540 px max)'],
      ['.eu-acc-item', '`<div>`', 'one section, separated by a soft rule'],
      ['.eu-acc-header', '`<h3>`', 'wraps the trigger so the heading structure survives'],
      ['.eu-acc-trigger', '`<button>`', 'the full-width row: four cells — number, title, kanji, chevron'],
      ['.eu-acc-num', '`<span>`', 'the index, "01"'],
      ['.eu-acc-title', '`<span>`', 'the label (unstyled; inherits the trigger font)'],
      ['.eu-acc-jp', '`<span>`', 'optional sub-label slot between title and chevron (upstream: kanji); left out here'],
      ['.eu-acc-chevron', '`<span>`', '"▸"; rotates 90° while expanded'],
      ['.eu-acc-panel', '`<div role="region">`', 'the content; its left padding lines up with the title'],
    ],
    skeleton: `
<div class="eu-accordion">
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" aria-expanded="true" aria-controls="acc-panel-1" id="acc-1">
        <span class="eu-acc-num">01</span>
        <span>A.T. FIELD NEUTRALIZATION</span>
        <span class="eu-acc-jp">絶対恐怖領域</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-1" aria-labelledby="acc-1">Deploy opposing phase barrier.</div>
  </div>
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" aria-expanded="false" aria-controls="acc-panel-2" id="acc-2">
        <span class="eu-acc-num">02</span>
        <span>ENTRY PLUG DEPTH</span>
        <span class="eu-acc-jp">プラグ深度</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-2" aria-labelledby="acc-2" hidden>Plug depth −17.6.</div>
  </div>
</div>`,
    notes: ['Wire it with the "Expand / collapse" recipe: toggle `aria-expanded` and `hidden`.'],
  },
  alert: {
    root: 'eu-alert',
    summary: 'A status banner: a coloured rail (or a hazard stripe) beside a title and one line of description.',
    classes: [
      ['.eu-alert', '`<div>`', 'the banner; a two-column grid, rail + body'],
      ['.eu-alert-rail', '`<div aria-hidden>`', 'the first cell: a solid bar in the variant colour'],
      ['.eu-alert-hazard', '`<div aria-hidden>`', 'the first cell of the emergency variant: diagonal red/black stripes'],
      ['.eu-alert-body', '`<div>`', 'the second cell'],
      ['.eu-alert-head', '`<div>`', 'one line: kanji + title'],
      ['.eu-alert-jp', '`<span>`', 'optional sub-label before the title (upstream: kanji)'],
      ['.eu-alert-title', '`<span>`', 'the head line (type it in capitals)'],
      ['.eu-alert-desc', '`<p>`', 'the description, monospace'],
    ],
    skeleton: `
<div class="eu-alert" data-variant="nominal" role="status">
  <div class="eu-alert-rail" aria-hidden="true"></div>
  <div class="eu-alert-body">
    <div class="eu-alert-head">
      <span class="eu-alert-jp">通常待機</span>
      <span class="eu-alert-title">EXTERNAL UMBILICAL NOMINAL</span>
    </div>
    <p class="eu-alert-desc">Main energy supply grid synchronized at 99.998% LCL purity.</p>
  </div>
</div>
<div class="eu-alert" data-variant="emergency" role="alert">
  <div class="eu-alert-hazard" aria-hidden="true"></div>
  <div class="eu-alert-body">
    <div class="eu-alert-head">
      <span class="eu-alert-jp">非常事態</span>
      <span class="eu-alert-title">EMERGENCY · INTERNAL BATTERY ONLY</span>
    </div>
    <p class="eu-alert-desc">Umbilical conduit severed. Active operational limit 04:58 remaining.</p>
  </div>
</div>`,
    notes: [
      '`data-variant`: `nominal` (mint), `warning` or absent (amber), `emergency` (red, glowing). Use `role="status"` for information and `role="alert"` only for the emergency variant.',
      'It has no width of its own: in a column it stretches, so give it a `max-width` when it stands alone.',
    ],
  },
  'alert-dialog': {
    root: 'eu-dialog',
    summary: 'A Dialog with `data-variant="emergency"` and a hazard strip on top, for destructive confirmations. No stylesheet of its own.',
    classes: [
      ['.eu-dialog', '`<div role="dialog">`', 'with `data-variant="emergency"`: red frame and glow'],
      ['.eu-dialog-hazard', '`<div aria-hidden>`', 'the diagonal stripe strip, first child'],
      ['.eu-dialog-inner', '`<div>`', 'padding wrapper'],
      ['.eu-dialog-jp', '`<div>`', 'optional sub-label above the title, red (upstream: kanji)'],
      ['.eu-dialog-title', '`<h2>`', 'the question'],
      ['.eu-dialog-desc', '`<p>`', 'the consequence'],
      ['.eu-dialog-actions', '`<div>`', 'buttons, right-aligned: ABORT first, the destructive `data-variant="emergency"` button last'],
    ],
    skeleton: `
<div class="eu-dialog" role="dialog" aria-modal="true" data-variant="emergency" tabindex="-1" aria-labelledby="sever-title" aria-describedby="sever-desc" hidden>
  <div class="eu-dialog-hazard" aria-hidden="true"></div>
  <div class="eu-dialog-inner">
    <div class="eu-dialog-jp">電源供給切断確認</div>
    <h2 class="eu-dialog-title" id="sever-title">CONFIRM UMBILICAL CABLE SEVERANCE?</h2>
    <p class="eu-dialog-desc" id="sever-desc">Drops unit to 05:00 internal reserve.</p>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button">ABORT</button>
      <button class="eu-btn" data-variant="emergency" type="button">SEVER</button>
    </div>
  </div>
</div>`,
    notes: ['Same recipe as Dialog, minus the backdrop-click close.'],
  },
  badge: {
    root: 'eu-badge',
    summary: 'A small uppercase label. One class, six variants.',
    classes: [['.eu-badge', '`<span>`', 'the badge']],
    skeleton: `
<span class="eu-badge" data-variant="amber">PRIORITY: AAA</span>
<span class="eu-badge" data-variant="blue">PATTERN: BLUE</span>
<span class="eu-badge" data-variant="mint">SYNC 74.2% · NOMINAL</span>
<span class="eu-badge" data-variant="emergency">APPROACHING LIMITS</span>
<span class="eu-badge" data-variant="red-plate">REFUSED</span>
<span class="eu-badge" data-variant="monolith">SOUND ONLY</span>`,
    notes: ['Text is uppercased by the stylesheet. In tables, drop a badge in the status cell (see Table).'],
  },
  button: {
    root: 'eu-btn',
    summary: 'The action button. Works on `<button>` and `<a>`.',
    classes: [['.eu-btn', '`<button>` or `<a>`', 'the button; uppercase, 2 px frame, glowing fills']],
    skeleton: `
<button class="eu-btn" data-variant="primary" type="button">EXECUTE DIRECTIVE</button>
<button class="eu-btn" type="button">STANDBY MODE</button>
<button class="eu-btn" data-variant="nominal" type="button">INVERT A.T. FIELD</button>
<button class="eu-btn" data-variant="emergency" type="button">EMERGENCY OVERRIDE</button>
<button class="eu-btn" data-variant="monolith" type="button">EPISODE: 01</button>
<button class="eu-btn" type="button" disabled>LOCKED</button>
<a class="eu-btn" data-variant="primary" href="#report">OPEN REPORT</a>`,
    notes: [
      '`data-variant`: `primary` (amber fill, default for the main action), absent or `secondary` (outline), `nominal` (mint outline), `emergency` (red fill), `monolith` (white on black, serif).',
      'Press feedback, the fine-pointer hover and the focus ring come from `base.css`; `disabled` dims to 36 % and blocks the press.',
    ],
  },
  card: {
    root: 'eu-card-grid',
    summary: 'Three archetypes side by side in a three-column grid: the episode title card, the SOUND ONLY monolith, and a MAGI chamber plate whose verdict you set.',
    classes: [
      ['.eu-card-grid', '`<div>`', 'three columns; one column under 1024 px'],
      ['.eu-episode-card', '`<article>`', 'white on black title card'],
      ['.eu-ep-kicker', '`<div>`', 'the small serif kicker, "EPISODE: 01"'],
      ['.eu-ep-jp', '`<div>`', 'stacked `<span>`s, one line of the title each, very large'],
      ['.eu-ep-sub', '`<div>`', 'the rule and the subtitle at the bottom'],
      ['.eu-monolith-card', '`<article>`', 'the obsidian slab, centred'],
      ['.eu-mono-top', '`<div>`', 'small top line'],
      ['.eu-mono-num', '`<div aria-hidden>`', 'the outlined numeral, League Gothic'],
      ['.eu-mono-label', '`<div>`', 'bottom label over a red rule'],
      ['.eu-chamber-card', '`<article role="button">`', 'the notched MAGI plate; green, red or blue by `data-vote`'],
      ['.eu-chamber-code', '`<div>`', 'small code line'],
      ['.eu-chamber-name', '`<div>`', 'the node name, large'],
      ['.eu-chamber-verdict', '`<div>`', 'verdict line'],
    ],
    skeleton: `
<div class="eu-card-grid">
  <article class="eu-episode-card">
    <div class="eu-ep-kicker">EPISODE: 01</div>
    <div class="eu-ep-jp">
      <span>使</span>
      <span>徒、襲来</span>
    </div>
    <div class="eu-ep-sub">ANGEL ATTACK // MATISSE EB 800</div>
  </article>
  <article class="eu-monolith-card">
    <div class="eu-mono-top">COUNCIL // 01</div>
    <div class="eu-mono-num" aria-hidden="true">01</div>
    <div class="eu-mono-label">SOUND ONLY</div>
  </article>
  <article class="eu-chamber-card" data-vote="approved" role="button" tabindex="0">
    <div class="eu-chamber-code">NODE-02</div>
    <div class="eu-chamber-name">CORTEX·2</div>
    <div class="eu-chamber-verdict">APPROVED // 可決</div>
  </article>
</div>`,
    notes: ['`data-vote`: `approved` (green), `rejected` (red), `deliberating` (blue). Make it a `role="button"` only if it does something (the "Chamber card vote" recipe cycles it).'],
  },
  checkbox: {
    root: 'eu-check-group',
    summary: 'A vertical list of checkbox rows. Each control is a `<button role="checkbox">` inside a `<label>`, with the label and a kanji sub-label beside it.',
    classes: [
      ['.eu-check-group', '`<div role="group">`', 'the list (460 px max)'],
      ['.eu-check-row', '`<label>`', 'one row, three cells: box, label, kanji'],
      ['.eu-check-box', '`<button role="checkbox">`', 'the 18 px box; mint "■" inside while checked'],
      ['.eu-check-ind', '`<span aria-hidden>`', 'the "■" indicator — present only while checked'],
      ['.eu-check-label', '`<span>`', 'the label'],
      ['.eu-check-jp', '`<span>`', 'optional sub-label, right-aligned (upstream: kanji)'],
    ],
    skeleton: `
<div class="eu-check-group" role="group" aria-label="Launch sequence pre-flight checks">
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
</div>`,
    notes: ['The "Checkboxes and switches" recipe flips `aria-checked` and adds or removes the indicator. Native `<input type="checkbox">` is not styled.'],
  },
  collapsible: {
    root: 'eu-collapsible',
    summary: 'A headed box that reveals a panel of key/value rows.',
    classes: [
      ['.eu-collapsible', '`<div>`', 'the box (460 px max)'],
      ['.eu-coll-head', '`<div>`', 'header row: titles on the left, the trigger on the right'],
      ['.eu-coll-jp', '`<div>`', 'small line above the title'],
      ['.eu-coll-title', '`<div>`', 'the title'],
      ['.eu-coll-panel', '`<div>`', 'the content, over a soft rule'],
      ['.eu-kv-row', '`<div>`', 'a key/value line: `<span>` key, `<strong>` value'],
    ],
    skeleton: `
<div class="eu-collapsible">
  <div class="eu-coll-head">
    <div>
      <div class="eu-coll-jp">機密記録 · FILE 4088</div>
      <div class="eu-coll-title">ENTRY PLUG BIO-METRICS</div>
    </div>
    <button class="eu-btn" data-variant="secondary" type="button" aria-expanded="true" aria-controls="bio-panel">CONCEAL</button>
  </div>
  <div class="eu-coll-panel" id="bio-panel">
    <div class="eu-kv-row"><span>PLUG DEPTH</span><strong class="eu-txt-alert">−14.6 (NEGATIVE)</strong></div>
    <div class="eu-kv-row"><span>LCL OXYGENATION</span><strong class="eu-txt-mint">99.9984%</strong></div>
  </div>
</div>`,
    notes: ['The trigger is a plain `.eu-btn`; toggle `aria-expanded` and `hidden` with the "Expand / collapse" recipe.'],
  },
  dialog: {
    root: 'eu-dialog',
    summary: 'A centred modal box over a dark backdrop: kanji, title, description, your fields, and a row of actions.',
    classes: [
      ['.eu-dialog', '`<div role="dialog">`', 'fixed, centred, 480 px wide, amber frame and glow'],
      ['.eu-dialog-backdrop', '`<div aria-hidden>`', 'fixed full-screen dim, z-index 90 (the dialog is 100)'],
      ['.eu-dialog-inner', '`<div>`', 'padding wrapper'],
      ['.eu-dialog-jp', '`<div>`', 'optional sub-label above the title, red (upstream: kanji)'],
      ['.eu-dialog-hazard', '`<div aria-hidden>`', 'optional diagonal stripe strip, first child (the alert dialog)'],
      ['.eu-dialog-title', '`<h2>`', 'the title'],
      ['.eu-dialog-desc', '`<p>`', 'the description'],
      ['.eu-dialog-actions', '`<div>`', 'buttons, right-aligned'],
    ],
    skeleton: `
<div class="eu-dialog-backdrop" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="plug-title" aria-describedby="plug-desc" hidden>
  <div class="eu-dialog-inner">
    <div class="eu-dialog-jp">挿入管設定</div>
    <h2 class="eu-dialog-title" id="plug-title">ENTRY PLUG CONFIGURATION</h2>
    <p class="eu-dialog-desc" id="plug-desc">Update unit callsign before launch confirmation.</p>
    <div class="eu-stack-sm" style="margin-bottom: 18px">
      <label class="eu-field-label" for="plug-unit">UNIT DESIGNATION</label>
      <input class="eu-input" id="plug-unit" value="KESTREL-04">
    </div>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button">CLOSE</button>
      <button class="eu-btn" data-variant="primary" type="button">COMMIT</button>
    </div>
  </div>
</div>`,
    notes: [
      'Spacing inside the dialog is yours: the description has a bottom margin, anything else needs a stack utility or a margin.',
      'Set `data-starting-style` while it is hidden, show it, then remove the attribute on the next frame to play the entry transition; `data-ending-style` plays the exit (the "Dialog" recipe does both).',
    ],
  },
  input: {
    root: 'eu-field',
    summary: 'Labelled text fields. Group an input with a button (clear, submit) in an input group; textareas stand alone.',
    classes: [
      ['.eu-field', '`<div>`', 'label + control, 6 px apart, full width'],
      ['.eu-field-label', '`<label for>`', 'the uppercase amber label'],
      ['.eu-input-group', '`<div>`', 'a flex row with one frame around input + button'],
      ['.eu-input', '`<input>`', 'monospace field, 1.5 px frame'],
      ['.eu-textarea', '`<textarea>`', 'the same, resizable vertically'],
      ['.eu-input-clear', '`<button>`', 'the trailing button of a group'],
    ],
    skeleton: `
<div class="eu-stack-md" style="max-width: 440px">
  <div class="eu-field">
    <label class="eu-field-label" for="code-in">DIRECTIVE ACCESS CODE</label>
    <div class="eu-input-group">
      <input class="eu-input" id="code-in" placeholder="ENTER CODE..." value="CODE: 418-AAA">
      <button class="eu-input-clear" type="button">CLR</button>
    </div>
  </div>
  <div class="eu-field">
    <label class="eu-field-label" for="report">BRIDGE OPERATOR LOG</label>
    <textarea class="eu-textarea" id="report" rows="3">Pattern Blue detected at 380m. Counter-field standing by.</textarea>
  </div>
</div>`,
    notes: ['Placeholders are dimmed to 50 % by the scoped reset. The `::selection` colour is set on the shell.'],
  },
  popover: {
    root: 'eu-popover',
    summary: 'A small anchored panel with a title and a description.',
    classes: [
      ['.eu-popover', '`<div role="dialog">`', 'the panel: amber frame, glow, 280 px max'],
      ['.eu-pop-jp', '`<div>`', 'optional sub-label above the title, red (upstream: kanji)'],
      ['.eu-pop-title', '`<h2>` / `<h3>`', 'the title'],
      ['.eu-pop-desc', '`<p>`', 'the text'],
    ],
    skeleton: `
<button class="eu-btn" data-variant="secondary" type="button" aria-expanded="false" aria-controls="sector-pop">INSPECT SECTOR K4-05 ▾</button>
<div class="eu-popover" role="dialog" id="sector-pop" hidden>
  <div class="eu-pop-jp">胸部核隔壁</div>
  <h2 class="eu-pop-title">K4-05 · STERNAL BIO-CORE</h2>
  <p class="eu-pop-desc">Core containment integrity at 41%. Thermal load 138.4°C.</p>
</div>`,
    notes: ['Not positioned by the stylesheet; the "Popover" recipe places it under its trigger and fades it with `data-starting-style` / `data-ending-style`.'],
  },
  radio: {
    root: 'eu-radio-group',
    summary: 'A vertical list of single-choice rows, laid out like the checkbox rows with a dot instead of the ■.',
    classes: [
      ['.eu-radio-group', '`<div role="radiogroup">`', 'the list'],
      ['.eu-radio-row', '`<label>`', 'one row'],
      ['.eu-radio-btn', '`<button role="radio">`', 'the box'],
      ['.eu-radio-dot', '`<span>`', 'the amber dot — present only on the checked one'],
      ['.eu-check-label', '`.eu-check-jp`', 'label and kanji sub-label, shared with Checkbox'],
    ],
    skeleton: `
<div class="eu-radio-group" role="radiogroup" aria-label="Main energy supply mode">
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="true"><span class="eu-radio-dot"></span></button>
    <span class="eu-check-label">EXTERNAL UMBILICAL CABLE</span>
    <span class="eu-check-jp">外部電源</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1"></button>
    <span class="eu-check-label">INTERNAL BATTERY · 05:00</span>
    <span class="eu-check-jp">内部通常</span>
  </label>
</div>`,
    notes: ['The "Single-choice group" recipe moves `aria-checked`, the tab stop and the dot.'],
  },
  'segmented-control': {
    root: 'eu-seg',
    summary: 'A row of joined buttons where one is selected: mode switches, ranges, scenarios.',
    classes: [
      ['.eu-seg', '`<div role="radiogroup">`', 'the group; items are separated by soft rules'],
      ['.eu-seg-item', '`<button role="radio">`', 'one segment; amber fill while checked'],
    ],
    skeleton: `
<div class="eu-seg" role="radiogroup" aria-label="Combat alert level">
  <button class="eu-seg-item" role="radio" type="button" aria-checked="true">STANDBY</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">CRITICAL</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">BERSERK 400%</button>
</div>`,
    notes: [
      '`data-tone="mint"` or `"alert"` on an item recolours its selected state (mint fill / red fill).',
      'It is an `inline-flex` row: wrap it or give the parent a width; the items wrap with `flex-wrap`.',
    ],
  },
  select: {
    root: 'eu-select-trigger',
    summary: 'A combobox trigger and a listbox of options: text, optional indicator (▶ on the selected one) and kanji.',
    classes: [
      ['.eu-select-trigger', '`<button role="combobox">`', 'full-width row: value left, ▾ right'],
      ['.eu-select-content', '`<div role="listbox">`', 'the popup frame (z-index 85); set `--anchor-width` or a width to match the trigger'],
      ['.eu-select-list', '`<div>`', '4 px padding around the options'],
      ['.eu-select-item', '`<div role="option">`', 'grid: indicator | text | kanji; highlighted or selected states'],
      ['.eu-select-ind', '`<span>`', 'the "▶" of the selected option, first column'],
      ['.eu-select-jp', '`<span>`', 'optional sub-label, third column (upstream: kanji)'],
    ],
    skeleton: `
<button class="eu-select-trigger" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="unit-listbox">
  <span>UNIT KESTREL-04 · ACTIVE</span>
  <span aria-hidden="true">▾</span>
</button>
<div class="eu-select-content" role="listbox" id="unit-listbox" hidden>
  <div class="eu-select-list">
    <div class="eu-select-item" role="option" data-selected>
      <span class="eu-select-ind" aria-hidden="true">▶</span>
      <span>UNIT KESTREL-04 · ACTIVE</span>
      <span class="eu-select-jp">起動</span>
    </div>
    <div class="eu-select-item" role="option">
      <span>UNIT KESTREL-02 · STANDBY</span>
      <span class="eu-select-jp">待機</span>
    </div>
  </div>
</div>`,
    notes: [
      'Every child of an option is a grid cell, so wrap the text in a span. The stylesheet reads `aria-selected="true"` (or `data-selected`) and `data-highlighted`.',
      'Not positioned by the stylesheet; the "Select" recipe does the positioning, the keyboard and the events.',
    ],
  },
  slider: {
    root: 'eu-slider',
    summary: 'A hairline track, a glowing run and a tall narrow thumb. Pure CSS parts: the value is wherever you put the thumb.',
    classes: [
      ['.eu-slider', '`<div>`', 'flex item: takes the remaining width of a `.eu-ctrl-row`'],
      ['.eu-slider-ctrl', '`<div>`', 'the hit area around the track (8 px above and below)'],
      ['.eu-slider-track', '`<div>`', '5 px track; `position: relative` is set inline by upstream — set it yourself'],
      ['.eu-slider-fill', '`<div>`', 'the lit run from the start to the value: `inset-inline-start: 0; width: NN%`'],
      ['.eu-slider-thumb', '`<div>`', '11 × 18 px thumb at `inset-inline-start: NN%`; centred on the track by its transform'],
    ],
    skeleton: `
<div class="eu-ctrl-row">
  <span class="eu-ctrl-lbl">A.T. FIELD</span>
  <div class="eu-slider">
    <div class="eu-slider-ctrl">
      <div class="eu-slider-track" style="position: relative">
        <div class="eu-slider-fill" style="inset-inline-start: 0; width: 74%"></div>
        <div class="eu-slider-thumb" style="inset-inline-start: 74%"></div>
      </div>
    </div>
  </div>
  <span class="eu-ctrl-val">74%</span>
</div>`,
    notes: ['The "Slider" recipe lays a native range input over the control and keeps fill and thumb in step.'],
  },
  switch: {
    root: 'eu-switch',
    summary: 'A row with a label and a two-state switch that slides its thumb and turns mint when on.',
    classes: [
      ['.eu-switch-row', '`<label>`', 'the row: text block left, switch right'],
      ['.eu-switch', '`<button role="switch">`', '44 × 22 px track; mint when `aria-checked="true"`'],
      ['.eu-switch-thumb', '`<span>`', 'the 16 px thumb; slides 21 px when on'],
    ],
    skeleton: `
<div class="eu-stack-sm" style="max-width: 440px">
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">DUMMY PLUG OVERRIDE</div>
      <div class="eu-check-jp">ダミープラグ</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="false"><span class="eu-switch-thumb"></span></button>
  </label>
</div>`,
    notes: ['The label block reuses `.eu-check-label` (and `.eu-check-jp` for an optional sub-label).'],
  },
  tabs: {
    root: 'eu-tabs',
    summary: 'A framed tab list over one visible panel. The selected tab is an amber block.',
    classes: [
      ['.eu-tabs', '`<div>`', 'the frame'],
      ['.eu-tablist', '`<div role="tablist">`', 'the strip of tabs on a darker ground'],
      ['.eu-tab', '`<button role="tab">`', 'one tab; amber while `aria-selected="true"`'],
      ['.eu-tabpanel', '`<div role="tabpanel">`', 'the visible panel: padding, monospace text'],
    ],
    skeleton: `
<div class="eu-tabs" style="max-width: 540px">
  <div class="eu-tablist" role="tablist" aria-label="Monitor feed">
    <button class="eu-tab" role="tab" type="button" aria-selected="true">01 ANATOMY</button>
    <button class="eu-tab" role="tab" type="button" aria-selected="false" tabindex="-1">02 HARMONICS</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel" tabindex="0">Port shoulder pylon integrity 34%.</div>
</div>`,
    notes: ['Only the visible panel is in the markup upstream; render one, or hide the others. The "Tabs" recipe does both.'],
  },
  table: {
    root: 'eu-table',
    summary: 'A tactical table: amber uppercase headers, monospace cells, badges in the status column.',
    classes: [
      ['.eu-table-wrap', '`<div>`', 'the frame; scrolls sideways when needed'],
      ['.eu-table', '`<table>`', 'collapses borders, monospace 12.5 px'],
      ['.eu-td-mono', '`<td>`', 'tabular (fixed-width) numerals for values that change'],
    ],
    skeleton: `
<div class="eu-table-wrap">
  <table class="eu-table">
    <thead>
      <tr><th>CODE</th><th>SECTOR</th><th>TEMP</th><th>STATUS</th></tr>
    </thead>
    <tbody>
      <tr>
        <td class="eu-td-mono">K4-01</td>
        <td>CRANIAL / A10 LINK</td>
        <td class="eu-td-mono">46.2°C</td>
        <td><span class="eu-badge" data-variant="mint">NOMINAL</span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-03</td>
        <td>PORT RESTRAINT PYLON</td>
        <td class="eu-td-mono">118.4°C</td>
        <td><span class="eu-badge" data-variant="emergency">CRITICAL</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
    notes: ['Headers are not uppercased by the stylesheet: type them in capitals.'],
  },
  toast: {
    root: 'eu-toast',
    summary: 'A dismissible telop: kanji, message, ×. New ones slide into the top of the stack.',
    classes: [
      ['.eu-toast-stack', '`<div aria-live>`', 'the live region the toasts go into'],
      ['.eu-toast', '`<div role="status">`', 'one toast, three cells; `data-variant`: `mint`, `amber` (default), `emergency`'],
      ['.eu-toast-jp', '`<span>`', 'optional sub-label in the first cell, coloured by the variant (upstream: kanji)'],
      ['.eu-toast-msg', '`<span>`', 'the message, monospace'],
      ['.eu-toast-x', '`<button aria-label>`', 'the × button'],
    ],
    skeleton: `
<div class="eu-toast-stack" aria-live="polite">
  <div class="eu-toast" role="status" data-variant="amber">
    <span class="eu-toast-jp">使徒識別</span>
    <span class="eu-toast-msg">BLOOD TYPE CONFIRMED: PATTERN BLUE</span>
    <button class="eu-toast-x" type="button" aria-label="Dismiss notification">×</button>
  </div>
</div>`,
    notes: ['Insertion is animated by the stylesheet (`@starting-style`); the "Toast" recipe adds the exit and the dismissal.'],
  },
  'toggle-group': {
    root: 'eu-toggle-group',
    summary: 'A row of small pressable toggles. Pressed ones fill mint.',
    classes: [
      ['.eu-toggle-group', '`<div role="group">`', 'the row, centred, 6 px apart'],
      ['.eu-toggle', '`<button aria-pressed>`', 'one toggle; mint while `aria-pressed="true"`'],
    ],
    skeleton: `
<div class="eu-toggle-group" role="group" aria-label="Active cortical nerve channels">
  <button class="eu-toggle" type="button" aria-pressed="true">01 AMYGDALA</button>
  <button class="eu-toggle" type="button" aria-pressed="false">02 HIPPOCAMPUS</button>
  <button class="eu-toggle" type="button" aria-pressed="false">03 PARIETAL</button>
</div>`,
    notes: ['Any number pressed, or one at a time — the "Pressable toggles" recipe does both.'],
  },
  tooltip: {
    root: 'eu-tooltip',
    summary: 'A short note that appears above its trigger on hover and keyboard focus.',
    classes: [['.eu-tooltip', '`<div role="tooltip">`', 'the note: amber frame, glow, monospace, 280 px max']],
    skeleton: `
<button class="eu-btn" data-variant="secondary" type="button" aria-describedby="tip-a10">A10 NERVE</button>
<div class="eu-tooltip" role="tooltip" id="tip-a10" hidden>Mesolimbic neural pathway linking pilot psyche to biomechanical core.</div>`,
    notes: ['Hidden until you show it, never positioned by the stylesheet: the "Tooltip" recipe wraps trigger and note in a relative span.'],
  },

  /* ───────────────────────── telemetry ───────────────────────── */
  progress: {
    root: 'eu-mtr',
    summary: 'A determinate or indeterminate bar: optional head (label + value) over a framed track. Drawn with the base progress classes plus the meter tones.',
    classes: [
      ['.eu-progress', '`<div role="progressbar">`', 'the bar; add `eu-mtr` for tones and sizes'],
      ['.eu-prog-head', '`<div>`', 'label left, value right'],
      ['.eu-prog-track', '`<div>`', 'the track; `data-size="sm" | "md" | "lg"`'],
      ['.eu-prog-fill', '`<div>`', 'the lit run: inline `inset-inline-start: 0; width: NN%` (animated by the stylesheet)'],
      ['.eu-mtr-fill', 'with `.eu-prog-fill`', 'the meter\'s fill: takes its colour from `data-tone`'],
      ['.eu-prog-mint', '`.eu-prog-alert`', 'fill colour without a meter: mint or vermilion'],
      ['.eu-mtr-val', '`.eu-ctrl-val`', 'the value readout in the head'],
      ['.eu-life-box', '`.eu-mtr-box`', 'add both for the framed box'],
    ],
    skeleton: `
<div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="mint" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%">
  <div class="eu-prog-head">
    <span class="eu-field-label">UPLOAD KESTREL-04</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">62%</span>
  </div>
  <div class="eu-prog-track" data-size="md">
    <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 62%"></div>
  </div>
</div>`,
    notes: [
      'Needs `progress.css`, `life-columns.css` and `meter.css`. `data-tone` on the bar: `mint` (default), `amber`, `red`, `grey`.',
      'Indeterminate: `data-indeterminate` on bar, track and fill — a short block sweeps the track. The "Setting values" recipe sets all of it.',
    ],
  },
  meter: {
    root: 'eu-mtr',
    summary: 'A progress bar with threshold marks and a tick scale, or as segmented cells. Same classes as Progress plus a few.',
    classes: [
      ['.eu-mtr-rail', '`<div>`', 'wraps track and threshold marks'],
      ['.eu-mtr-mark', '`<span aria-hidden>`', 'a threshold line at `inset-inline-start: NN%`'],
      ['.eu-mtr-ticks', '`<div aria-hidden>`', 'the scale under the rail'],
      ['.eu-mtr-tick', '`<span>`', 'one tick at `inset-inline-start: NN%`; `data-major` for a taller one'],
      ['.eu-mtr-cells', '`<div>`', 'the segmented alternative to the track; `data-size="sm" | "md" | "lg"`'],
      ['.eu-mtr-cell', '`<span>`', 'one cell; `data-lit` while filled'],
    ],
    skeleton: `
<div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="amber" role="meter" aria-label="CPU load" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%">
  <div class="eu-prog-head">
    <span class="eu-field-label">CPU LOAD</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">64%</span>
  </div>
  <div class="eu-mtr-rail">
    <div class="eu-prog-track" data-size="md">
      <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 64%"></div>
    </div>
    <span class="eu-mtr-mark" style="inset-inline-start: 60%" aria-hidden="true"></span>
    <span class="eu-mtr-mark" style="inset-inline-start: 85%" aria-hidden="true"></span>
  </div>
  <div class="eu-mtr-ticks" aria-hidden="true">
    <span class="eu-mtr-tick" data-major style="inset-inline-start: 0%"></span>
    <span class="eu-mtr-tick" style="inset-inline-start: 50%"></span>
    <span class="eu-mtr-tick" data-major style="inset-inline-start: 100%"></span>
  </div>
</div>`,
    notes: ['Use `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`. Upstream also sets a `--meter-value` custom property; nothing in the stylesheet reads it.'],
  },
  'level-bars': {
    root: 'eu-mtr-lb',
    summary: 'Vertical columns of stacked segments (the LIFE columns of the show), with a safety line and a label under each column.',
    classes: [
      ['.eu-mtr-lb', '`<div role="group">`', 'the block; add `eu-mtr`, and `eu-life-box eu-mtr-box` for the frame'],
      ['.eu-life-head', '`<div>`', 'caption left, threshold note right'],
      ['.eu-mtr-lb-plot', '`<div>`', 'the columns, one grid track each'],
      ['.eu-safety-line', '`<div aria-hidden>`', 'the red threshold line at `bottom: NN%`'],
      ['.eu-life-segs', '`<div role="meter">`', 'one column: a stack of `.eu-life-seg`'],
      ['.eu-life-seg', '`<span>`', 'one cell; `data-lit="true"` fills it, `data-bad="true"` turns a lit cell red'],
      ['.eu-mtr-lb-labels', '`<div aria-hidden>`', 'one `.eu-life-lbl` per column'],
      ['.eu-life-lbl', '`<span>`', 'the column label; `data-bad="true"` turns it red'],
      ['.eu-life-cols', '`.eu-life-col`', 'the plain five-column layout the segments were made for; Level Bars uses `.eu-mtr-lb-plot` instead'],
    ],
    skeleton: `
<div class="eu-mtr eu-mtr-lb eu-life-box eu-mtr-box" role="group" aria-label="Free space">
  <div class="eu-life-head" aria-hidden="true">
    <span>KESTREL-04 // FREE SPACE</span>
    <span class="eu-txt-alert">MIN 55%</span>
  </div>
  <div class="eu-mtr-lb-plot">
    <div class="eu-safety-line" style="bottom: 55%" aria-hidden="true"></div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="86" aria-valuetext="86%">
      <span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="false"></span>
    </div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 2" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25" aria-valuetext="25%">
      <span class="eu-life-seg" data-lit="true" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span>
    </div>
  </div>
  <div class="eu-mtr-lb-labels" aria-hidden="true">
    <span class="eu-life-lbl">DISK 1</span>
    <span class="eu-life-lbl" data-bad="true">DISK 2</span>
  </div>
</div>`,
    notes: ['Any number of cells per column. The "Setting values" recipe lights the right number from a value.'],
  },
  countdown: {
    root: 'eu-countdown-chassis',
    summary: 'The active-time-remaining clock: a beam on top, seven-segment digits on the left, power switches and a nameplate on the right.',
    classes: [
      ['.eu-countdown-chassis', '`<div>`', 'the chassis; `data-power="external"` switches from red to the yellow/orange beam'],
      ['.eu-cd-beam-top', '`<div aria-hidden>`', 'the beam strip'],
      ['.eu-cd-grid', '`.eu-cd-left`, `.eu-cd-right`', 'two columns: clock, switches'],
      ['.eu-cd-head', '`<div>`', 'the caption row'],
      ['.eu-cd-jp', '`.eu-cd-en`', '`.eu-cd-en` is the caption; `.eu-cd-jp` an optional sub-label before it (upstream: kanji)'],
      ['.eu-cd-svg', '`<svg viewBox="0 0 338 104" role="img">`', 'the digits; each segment is a polygon'],
      ['.eu-7seg-on', '`.eu-7seg-off`', 'a lit / unlit segment'],
      ['.eu-cd-lamps', '`<div role="radiogroup">`', 'the row of drain-tempo lamps'],
      ['.eu-cd-lamp', '`<button role="radio">`', 'one lamp: word over a bar; lit while `aria-checked="true"`'],
      ['.eu-cd-lamp-bar', '`<i aria-hidden>`', 'the bar under the lamp word'],
      ['.eu-cd-power-box', '`<button>`', 'a switch plate; lit while `data-lit="true"`'],
      ['.eu-cd-stripes', '`<i aria-hidden>`', 'the hazard stripes of a lit switch'],
      ['.eu-cd-mid-plate', '`<div>`', 'the nameplate between the switches'],
    ],
    skeleton: `
<div class="eu-countdown-chassis" data-power="internal" style="max-width: 420px">
  <div class="eu-cd-beam-top" aria-hidden="true"></div>
  <div class="eu-cd-grid">
    <div class="eu-cd-left">
      <div class="eu-cd-head">
        <span class="eu-cd-jp">活動限界まで</span>
        <span class="eu-cd-en">ACTIVE TIME REMAINING</span>
      </div>
      <svg viewBox="0 0 338 104" class="eu-cd-svg" role="img" aria-label="0:00.00" preserveAspectRatio="xMidYMid meet"></svg>
    </div>
    <div class="eu-cd-right">
      <button class="eu-cd-power-box" type="button" data-lit="true">
        <span><strong>内部</strong><small>INTERNAL</small></span>
        <i class="eu-cd-stripes" aria-hidden="true"></i>
      </button>
      <div class="eu-cd-mid-plate"><strong>主電源供給システム</strong><small>MAIN ENERGY SUPPLY SYSTEM</small></div>
      <button class="eu-cd-power-box" type="button" data-lit="false">
        <span><strong>外部</strong><small>EXTERNAL</small></span>
        <i class="eu-cd-stripes" aria-hidden="true"></i>
      </button>
    </div>
  </div>
</div>`,
    notes: ['The digits are SVG the upstream component generates; the "Countdown digits" recipe is a dependency-free port that fills the `<svg class="eu-cd-svg">`. Colours come from `--cd-col`, `--cd-dim` and `--cd-beam` on the chassis.'],
  },
  'stat-tile': {
    root: 'eu-sync-part',
    summary: 'A KPI readout from the synchronization family: a key line, a big number with a unit, a caption. Toned by `data-tone`.',
    classes: [
      ['.eu-sync-ro', '`.eu-sync-part`', 'the tile; put both classes on it. `data-tone`: `default` (absent), `ok`, `warn`, `alert`'],
      ['.eu-sync-ro-k', '`<span>`', 'the key (an optional `<i>` inside adds a second word)'],
      ['.eu-sync-ro-v', '`<span>`', 'the value: `<b>` number, `<small>` unit'],
      ['.eu-sync-ro-sub', '`<span>`', 'the caption'],
    ],
    skeleton: `
<div class="eu-wrap-row">
  <div class="eu-sync-ro eu-sync-part" data-tone="ok">
    <span class="eu-sync-ro-k">UPTIME</span>
    <span class="eu-sync-ro-v"><b>99.98</b><small>%</small></span>
    <span class="eu-sync-ro-sub">SINCE LAUNCH</span>
  </div>
  <div class="eu-sync-ro eu-sync-part" data-tone="alert">
    <span class="eu-sync-ro-k">ERROR RATE <i>逸脱</i></span>
    <span class="eu-sync-ro-v"><b>2.4</b><small>%</small></span>
    <span class="eu-sync-ro-sub">LIMIT 1.0 %</span>
  </div>
</div>`,
    notes: ['Everything it draws is a `--sy-*` token defined on `.eu-sync` and `.eu-sync-part`, so a tile works on its own and recolours with the sync block.'],
  },
  'status-plate': {
    root: 'eu-sync-plate',
    summary: 'An outlined status word. With a `role="status"` live region it announces state changes politely.',
    classes: [
      ['.eu-sync-plate', '`.eu-sync-part`', 'the plate; `data-tone`: `neutral`, `ok`, `warn`, `alert` (filled)'],
      ['', '`<i>` inside the plate', 'an optional second word after the status (no class of its own)'],
    ],
    skeleton: `
<div class="eu-wrap-row">
  <div class="eu-sync-plate eu-sync-part" data-tone="neutral">STANDBY</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="ok">NOMINAL</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="warn">WARNING</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="alert">REPLICA BEHIND <i>遅延</i></div>
</div>
<div class="eu-sync-plate eu-sync-part" data-tone="ok" role="status" aria-live="polite">IN PHASE <i>同期</i></div>`,
    notes: [],
  },
  'area-chart': {
    root: 'eu-ac',
    summary: 'A chart card: title with kanji and description, optional range buttons, an SVG plot, a legend and a footnote. The drawing is yours; the card, the axes and the series styling are the library\'s.',
    classes: [
      ['.eu-ac', '`<div>`', 'the card; carries the `--ac-*` tokens'],
      ['.eu-ac-head', '`.eu-ac-titles`', 'header row, and the title block'],
      ['.eu-ac-title', '`<div>`', 'uppercase title (an optional `span.eu-ac-jp` inside adds a sub-label)'],
      ['.eu-ac-jp', '`.eu-ac-desc`', 'optional sub-label in the title, and the description under it'],
      ['.eu-ac-ranges', '`<div role="group">`', 'the range switch'],
      ['.eu-ac-range', '`<button aria-pressed>`', 'a range button; filled while pressed'],
      ['.eu-ac-plot', '`<div>`', 'the plot area (`position: relative`)'],
      ['.eu-ac-grid', '`.eu-ac-tick`', 'SVG: a dashed grid line, an axis label'],
      ['.eu-ac-series', '`<g data-tone>`', 'one series: `data-tone` amber · red · blue · mint · grey sets `--tone`'],
      ['.eu-ac-area', '`.eu-ac-line`', 'SVG paths: the fill (34 % opacity), the stroked line'],
      ['.eu-ac-cursor', '`<g>`', 'SVG: the hover cursor line and dots'],
      ['.eu-ac-tip', '`<div>`', 'HTML tooltip over the plot: `.eu-ac-tip-x` heading, `.eu-ac-tip-row` rows (swatch `i`, text, `b` value)'],
      ['.eu-ac-legend', '`<div>`', 'rows of `span` > `i` swatch + text'],
      ['.eu-ac-foot', '`.eu-ac-foot-main`, `.eu-ac-foot-note`', 'footnote block'],
      ['.eu-ac-gallery', '`.eu-ac-wide`', 'a two-column grid of cards; a wide card spans both'],
    ],
    skeleton: `
<div class="eu-ac" style="max-width: 560px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">CORE OUTPUT <span class="eu-ac-jp">出力観測</span></div>
      <div class="eu-ac-desc">Shift 3 · core draw by hour</div>
    </div>
    <div class="eu-ac-ranges" role="group" aria-label="Range">
      <button class="eu-ac-range" type="button" aria-pressed="true">6 H</button>
      <button class="eu-ac-range" type="button" aria-pressed="false">12 H</button>
    </div>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Core output by hour">
      <line class="eu-ac-grid" x1="40" x2="526" y1="194" y2="194"></line>
      <line class="eu-ac-grid" x1="40" x2="526" y1="102" y2="102"></line>
      <text class="eu-ac-tick" x="32" y="194" text-anchor="end" dominant-baseline="central">0</text>
      <text class="eu-ac-tick" x="32" y="102" text-anchor="end" dominant-baseline="central">500</text>
      <text class="eu-ac-tick" x="40" y="212" text-anchor="start">H-06</text>
      <text class="eu-ac-tick" x="526" y="212" text-anchor="end">NOW</text>
      <g class="eu-ac-series" data-tone="amber">
        <path class="eu-ac-area" d="M40,150 L150,120 L260,160 L370,90 L480,130 L526,110 L526,194 L40,194 Z"></path>
        <path class="eu-ac-line" d="M40,150 L150,120 L260,160 L370,90 L480,130 L526,110"></path>
      </g>
      <g class="eu-ac-series" data-tone="blue">
        <path class="eu-ac-area" d="M40,170 L150,165 L260,175 L370,150 L480,168 L526,160 L526,194 L40,194 Z"></path>
        <path class="eu-ac-line" d="M40,170 L150,165 L260,175 L370,150 L480,168 L526,160"></path>
      </g>
    </svg>
  </div>
  <div class="eu-ac-legend">
    <span><i style="--tone: var(--ac-amber)"></i>CORE</span>
    <span><i style="--tone: var(--ac-blue)"></i>AUXILIARY</span>
  </div>
  <div class="eu-ac-foot">
    <div class="eu-ac-foot-main">PEAK 742 kW AT 14:00</div>
    <div class="eu-ac-foot-note">Shift 3 · 12 samples per hour</div>
  </div>
</div>`,
    notes: [
      'Upstream measures the plot and writes pixel `width` / `height` on the SVG; `style="width: 100%; height: auto"` with the `viewBox` does the same job in static markup.',
      'The swatch of a legend row is an `<i>` coloured by `--tone`: set it inline, as above, or put the row inside its `.eu-ac-series`.',
    ],
  },
  'bar-chart': {
    root: 'eu-bc',
    summary: 'Rising columns in the same card as the Area Chart, with a step histogram per column, caps, a ceiling line, and status and tag lists on the right.',
    classes: [
      ['.eu-bc', 'with `.eu-ac`', 'the card of a bar chart: `<div class="eu-ac eu-bc">`'],
      ['.eu-chart-status', '`<ul aria-label>`', 'the status list: `li[data-tone="red" | "mint"]` outlined plates'],
      ['.eu-chart-tags', '`<ul>`', 'the tag list: outlined amber plates'],
      ['.eu-bc-bars', '`<g>`', 'SVG: the columns'],
      ['.eu-bc-bar', '`<g data-tone data-level>`', 'one column; `data-tone` as the area chart, `data-level="warn" | "alert"`'],
      ['.eu-bc-rise', '`.eu-bc-step`', 'SVG: the rise group, and its steps (`rect[data-level="alert"]`)'],
      ['.eu-bc-cap', '`<rect>` inside `.eu-bc-caps`', 'the flat cap on each column'],
      ['.eu-bc-ceiling', '`<line>`', 'the red ceiling hairline; `data-hit` while a column touches it'],
      ['.eu-bc-impact', '`<rect>`', 'the white frame where a column hits the ceiling'],
      ['.eu-bc-hover', '`<rect>`', 'the column highlight under the pointer'],
      ['.eu-bc-axis', '`<g>`', 'the axis group: `.eu-bc-axis-line`, `.eu-bc-axis-line2`, `.eu-bc-axis-tick[data-major]`, `text.eu-bc-xlabel`'],
      ['.eu-bc-guides', '`.eu-bc-ruler`, `.eu-bc-plate`', 'SVG groups upstream draws behind the columns: guides, the ruler, the energy plate'],
      ['.eu-bc-stop-top', '`.eu-bc-stop-low`', 'SVG gradient stops of a column (lime to teal)'],
    ],
    skeleton: `
<div class="eu-ac eu-bc" style="max-width: 720px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">SECTOR LOAD <span class="eu-ac-jp">負荷</span></div>
      <div class="eu-ac-desc">Peak load per sector, last shift</div>
    </div>
    <ul class="eu-chart-status" aria-label="Status">
      <li data-tone="mint"><span>PEAK</span>712 kW</li>
      <li data-tone="red"><span>OVER</span>2 SECTORS</li>
    </ul>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Peak load per sector">
      <g class="eu-bc-bars">
        <g class="eu-bc-bar" data-tone="amber">
          <g class="eu-bc-rise"><rect class="eu-bc-step" x="60" y="150" width="40" height="44"></rect></g>
          <g class="eu-bc-caps"><rect class="eu-bc-cap" x="60" y="150" width="40"></rect></g>
        </g>
        <g class="eu-bc-bar" data-tone="red" data-level="alert">
          <g class="eu-bc-rise"><rect class="eu-bc-step" data-level="alert" x="200" y="70" width="40" height="124"></rect></g>
          <g class="eu-bc-caps"><rect class="eu-bc-cap" x="200" y="70" width="40"></rect></g>
        </g>
      </g>
      <g class="eu-bc-axis">
        <line class="eu-bc-axis-line" x1="40" x2="526" y1="194" y2="194"></line>
        <line class="eu-bc-axis-tick" data-major x1="80" x2="80" y1="194" y2="200"></line>
        <text class="eu-bc-xlabel" x="80" y="212" text-anchor="middle">S1</text>
        <text class="eu-bc-xlabel" x="220" y="212" text-anchor="middle">S2</text>
      </g>
    </svg>
  </div>
  <ul class="eu-chart-tags"><li>SHIFT 3</li><li>THRESHOLD 600 kW</li></ul>
</div>`,
    notes: ['The full drawing (94 columns, gradient stops, ruler) is in `examples/bar-chart.html`; the upstream React component computes it. `data-spike` on `.eu-bc` shows the ceiling line and animates alerts.'],
  },
  'line-chart': {
    root: 'eu-lc',
    summary: 'Rows of traces in the shared chart card: a limit line, dots per sample and alarm boxes.',
    classes: [
      ['.eu-lc', 'with `.eu-ac`', 'the card: `<div class="eu-ac eu-lc">`'],
      ['.eu-lc-cols', '`.eu-lc-cross`, `.eu-lc-ruler` (with its `.eu-lc-ruler-spine`), `.eu-lc-floor`', 'SVG guides, hidden in Modern / Mono'],
      ['.eu-lc-row', '`<line>`', 'one channel row'],
      ['.eu-lc-line', '`<path>` inside `.eu-ac-series`', 'the trace; tone by `data-tone`'],
      ['.eu-lc-dot', '`<circle>`', 'a sample'],
      ['.eu-lc-limit', '`<line>`', 'the dashed red limit'],
      ['.eu-lc-alarm', '`<div aria-live>`', 'alarm plates over the plot: `span` children'],
      ['text.eu-lc-xlabel', 'text.eu-lc-ylabel', 'axis labels'],
    ],
    skeleton: `
<div class="eu-ac eu-lc" style="max-width: 720px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">HARMONICS <span class="eu-ac-jp">同調</span></div>
      <div class="eu-ac-desc">Three channels against the limit</div>
    </div>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Harmonics, three channels">
      <line class="eu-lc-row" x1="40" x2="526" y1="70" y2="70"></line>
      <line class="eu-lc-row" x1="40" x2="526" y1="130" y2="130"></line>
      <line class="eu-lc-limit" x1="40" x2="526" y1="46" y2="46"></line>
      <g class="eu-ac-series" data-tone="mint">
        <path class="eu-lc-line" d="M40,70 L150,66 L260,74 L370,69 L480,71 L526,70"></path>
        <circle class="eu-lc-dot" cx="150" cy="66" r="3"></circle>
      </g>
      <g class="eu-ac-series" data-tone="red">
        <path class="eu-lc-line" d="M40,130 L150,128 L260,134 L370,131 L480,129 L526,130"></path>
      </g>
      <text class="eu-lc-xlabel" x="40" y="212" text-anchor="start">−12 s</text>
    </svg>
    <div class="eu-lc-alarm" aria-live="polite"><span>OUT OF PHASE</span><span>LINK 03</span></div>
  </div>
  <div class="eu-ac-legend">
    <span><i style="--tone: var(--ac-mint)"></i>MAIN</span>
    <span><i style="--tone: var(--ac-red)"></i>DUMMY PLUG</span>
  </div>
</div>`,
    notes: [],
  },
  'hex-field': {
    root: 'eu-atf',
    summary: 'The A.T. field monitor: striped bands with a nameplate, a canvas you paint, and callout plates over it.',
    classes: [
      ['.eu-atf', '`<div>`', 'the monitor frame; `data-frame="none"` for no frame'],
      ['.eu-atf-band', '`.eu-atf-band-top`, `.eu-atf-band-bot`', 'the diagonal orange bands'],
      ['.eu-atf-nameplate', '`<div>`', 'the dark plate in the top band; its `<span>` is the field\'s name'],
      ['.eu-atf-stage', '`<div>`', 'the 447:371 stage the canvas and callouts sit on'],
      ['.eu-atf-canvas', '`<canvas>`', 'the plot; absolute, fills the stage'],
      ['.eu-atf-plate-outer', '`.eu-atf-plate-inner`', 'the double-framed callout plate at the bottom'],
      ['.eu-atf-unit', '`.eu-atf-headline`, `.eu-atf-subline`, `.eu-atf-rule`', 'its lines: unit, headline, rule, subline'],
      ['.eu-atf-spread', '`<div aria-hidden>`', 'the overlay for tags and the alarm plate'],
      ['.eu-atf-tags', '`.eu-atf-tag`, `.eu-atf-tag-code`, `.eu-atf-tag-label`', 'the tags at the top left'],
      ['.eu-atf-alarm', '`.eu-atf-alarm-line`, `.eu-atf-alarm-word`', 'the alarm plate at the top right'],
    ],
    skeleton: `
<div class="eu-atf" style="max-width: 448px">
  <div class="eu-atf-band eu-atf-band-top" aria-hidden="true">
    <div class="eu-atf-nameplate"><span>防壁</span></div>
  </div>
  <div class="eu-atf-stage">
    <canvas class="eu-atf-canvas" role="img" aria-label="Hex field, operation, 74%"></canvas>
    <div class="eu-atf-plate-outer" aria-live="polite">
      <div class="eu-atf-plate-inner">
        <div class="eu-atf-unit">KESTREL-04</div>
        <div class="eu-atf-headline">SHIELD HOLDING</div>
        <div class="eu-atf-rule" aria-hidden="true"></div>
        <div class="eu-atf-subline">LOAD AT 74% OF LIMIT</div>
      </div>
    </div>
  </div>
  <div class="eu-atf-band eu-atf-band-bot" aria-hidden="true"></div>
</div>`,
    notes: [
      'You draw the hexagonal field: size the canvas to the stage (device pixels included) and repaint on resize. Upstream reads its colours from a JS skin per theme; the stylesheet only frames it.',
      'The frame colours are fixed hex values, not tokens: in Modern / Mono `themes.css` redraws the frame thin.',
    ],
  },
  connectors: {
    root: 'eu-cb',
    summary: 'The nerve-connector wall: one drawing, sized in container units, that scrolls sideways. Each connector is a skewed slab button; seated ones are mint, severed ones red.',
    classes: [
      ['.eu-cb-wrap', '`<div role="group" tabindex="0">`', 'the scrolling viewport; `--cb-min` (default 720 px) is the narrowest the wall gets'],
      ['.eu-cb-track', '`<div>`', 'the wall\'s full width'],
      ['.eu-cb', '`<div>`', 'the 1000 × 520 unit drawing (a size container); `data-variant="coupling"`, `data-phase="sweep" | "done"`'],
      ['.eu-cb-wall', '`<div>`', 'holds the wiring, the text and the bars'],
      ['.eu-cb-wiring', '`<svg viewBox="0 0 1060 520">`', 'the traces: `path.eu-cb-trace[data-tone="red"]`'],
      ['.eu-cb-tx', '`<span aria-hidden>`', 'a label at `left`/`top` in cqw; `data-kind="num" | "code" | "cap" | "note" | "vert"`, `data-align="r" | "c"`'],
      ['.eu-cb-bar', '`<button aria-pressed>`', 'one connector slab; `data-engaged="true"` and `aria-pressed="true"` = seated, `data-flip` mirrors it, `--cb-delay` staggers the sweep'],
      ['.eu-cb-tab', '`.eu-cb-half`, `.eu-cb-latch`, `.eu-cb-hz`', 'the slab\'s parts (coupling variant)'],
      ['.eu-cb-node', '`<rect>`', 'a joint in the wiring'],
      ['.eu-cb-plate', '`<div aria-hidden>`', 'the red "BORDER-LINE" plate; `span` text between two `.eu-cb-hz` stripes'],
      ['.eu-dash-cb-body', '`<div>`', 'the dashboard cell that holds a wall; sets `--cb-min` (860 px)'],
      ['.eu-dash-harmonics', '`.eu-dash-harmonics-card`', 'dashboard cells for the harmonics plot'],
    ],
    skeleton: `
<div class="eu-cb-wrap" role="group" aria-label="Connector wall" tabindex="0" style="--cb-min: 480px">
  <div class="eu-cb-track">
    <div class="eu-cb" data-variant="slab" data-phase="done">
      <div class="eu-cb-wall">
        <svg class="eu-cb-wiring" viewBox="0 0 1060 520" aria-hidden="true">
          <path class="eu-cb-trace" d="M62 -10 V530"></path>
          <rect class="eu-cb-node" x="58" y="60" width="8" height="8"></rect>
        </svg>
        <button class="eu-cb-bar" type="button" data-engaged="true" aria-pressed="true" aria-label="R-0301 seated" style="left: -0.6cqw; top: -3.4cqw; transform: skewY(17.77deg); --cb-delay: 0ms"><i class="eu-cb-tab"></i></button>
        <button class="eu-cb-bar" type="button" data-engaged="true" aria-pressed="true" aria-label="R-0302 seated" style="left: -0.6cqw; top: 1cqw; transform: skewY(17.77deg); --cb-delay: 16ms"><i class="eu-cb-tab"></i></button>
        <button class="eu-cb-bar" type="button" data-engaged="false" aria-pressed="false" aria-label="R-0303 severed" style="left: -0.6cqw; top: 5.4cqw; transform: skewY(17.77deg); --cb-delay: 32ms"><i class="eu-cb-tab"></i></button>
        <span class="eu-cb-tx" data-kind="code" data-align="r" style="left: 12.1cqw; top: 2.5cqw" aria-hidden="true">E13</span>
      </div>
    </div>
  </div>
</div>`,
    notes: [
      'A real wall has 95 connectors and 414 traces, all placed with inline `left` / `top` / `transform` by the upstream component. Start from `examples/connectors.html` and keep the classes; the tokens are `--cb-on`, `--cb-off`, `--cb-tab`, `--cb-trace`, `--cb-text`, `--cb-plate` on `.eu-cb`, and `--cb-fill`, `--cb-edge`, `--cb-core` on a bar.',
      'Flip `data-engaged` and `aria-pressed` together on a bar to seat or sever it (the "Pressable toggles" recipe flips `aria-pressed`; add the data attribute in the same handler).',
    ],
  },
  waveform: {
    root: 'eu-wf',
    summary: 'A live waveform: a canvas plot with an optional card chrome — titles, a numeric readout and a legend.',
    classes: [
      ['.eu-wf', '`<div>`', 'the plot; add `data-chrome` to make it a card with padding, frame and background'],
      ['.eu-wf-head', '`<div>`', 'titles left, readout right'],
      ['.eu-wf-titles', '`.eu-wf-title`, `.eu-wf-sub`', 'the title block'],
      ['.eu-wf-readout', '`<div>`', 'the boxed value: `.eu-wf-readout-lbl`, `.eu-wf-readout-val` (with a `<small>` unit)'],
      ['.eu-wf-plot', '`<div>`', 'the plot area'],
      ['.eu-wf-canvas', '`<canvas>`', 'absolute, fills the plot'],
      ['.eu-wf-legend', '`<div>`', 'rows of `span` > `i` swatch + text'],
    ],
    skeleton: `
<div class="eu-wf" data-chrome style="max-width: 620px">
  <div class="eu-wf-head">
    <div class="eu-wf-titles">
      <div class="eu-wf-title">PHASE HARMONICS <span class="eu-wf-sub">Live dual-phase waveform</span></div>
    </div>
    <div class="eu-wf-readout">
      <span class="eu-wf-readout-lbl">SYNCHRO RATIO</span>
      <span class="eu-wf-readout-val">88.5<small>%</small></span>
    </div>
  </div>
  <div class="eu-wf-plot">
    <canvas class="eu-wf-canvas" role="img" aria-label="Live dual-phase waveform"></canvas>
  </div>
  <div class="eu-wf-legend">
    <span><i style="background: #4c7cff"></i>MAIN</span>
    <span><i style="background: #d84eb4"></i>DUMMY PLUG</span>
  </div>
</div>`,
    notes: ['`data-alert` on `.eu-wf` turns the readout red. The canvas colours (`--wf-bg`, `--wf-main-1` …) are read by the upstream component from a per-theme skin; draw your own and read `--wf-accent`, `--wf-alert` if you want the readout and the plot to agree.'],
  },
  'alert-flash': {
    root: 'eu-af',
    summary: 'The full-screen alarm card: a huge word in a band between chevron tapes, label plates and corner tags. Everything is sized in container units, so the same markup is a thumbnail or a takeover.',
    classes: [
      ['.eu-af', '`<div role="alert">`', 'the card. `data-variant="emergency" | "danger" | "alert"`; `data-contained` makes it fill a positioned parent instead of the viewport'],
      ['.eu-af-row', '`<div>`', 'emergency: a chevron tape and a row of plates'],
      ['.eu-af-chev', '`<div data-dir="up" | "down">`', 'the chevron tape'],
      ['.eu-af-plates', '`.eu-af-plates-solo`', 'a row of kanji plates (solo: the single plate of the danger variant)'],
      ['.eu-af-plate', '`<span>`', 'one short-label plate (upstream: a kanji word)'],
      ['.eu-af-band', '`<div>`', 'the band the word runs in'],
      ['.eu-af-track', '`<div>`', 'the marquee track; `.eu-af-word` repeated six times'],
      ['.eu-af-blinker', '`.eu-af-fader`', 'wrappers that blink / fade their content on `--af-blink`'],
      ['.eu-af-tag', '`<span data-corner="tl" | "br">`', 'a corner tag (danger)'],
      ['.eu-af-tape', '`.eu-af-diamond`, `.eu-af-caution`, `.eu-af-caution-bar`, `.eu-af-caution-tag`', 'the alert variant\'s arrow tapes and caution plate'],
    ],
    skeleton: `
<div class="eu-af-stage" style="max-width: 560px">
  <div class="eu-af" data-variant="danger" data-contained role="alert" aria-label="OVERHEAT 過熱" style="--af-blink: 0.5s; --af-scroll: 5.556s">
    <span class="eu-af-tag eu-af-blinker" data-corner="tl">CORE</span>
    <div class="eu-af-plates eu-af-plates-solo"><span class="eu-af-plate">過熱</span></div>
    <div class="eu-af-band">
      <div class="eu-af-blinker">
        <div class="eu-af-track">
          <span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span>
        </div>
      </div>
    </div>
    <div class="eu-af-plates eu-af-plates-solo"><span class="eu-af-plate">過熱</span></div>
    <span class="eu-af-tag eu-af-blinker" data-corner="br">CORE</span>
  </div>
</div>`,
    notes: [
      '`--af-blink` is the flash period (never under 333 ms: three flashes a second is the design ceiling), `--af-scroll` the time of one marquee loop. `data-align="center"` holds one word instead, `data-still` stops any marquee.',
      'Full screen it is `position: fixed` above everything and ignores the pointer. The "Alert Flash builder" recipe writes the three variants for you.',
    ],
  },
  'emergency-hex': {
    root: 'eu-hex',
    summary: 'One emergency tile: a flat-top hexagon with an up mark, the word, a down mark, and an optional film-grain texture. The building block of the Emergency takeover.',
    classes: [
      ['.eu-hex', '`<svg viewBox="0 0 200 173.2" role="img">`', 'the tile; `width`/`height` set its size. `data-tone="red"` (default), `"amber"`, `"grey"`'],
      ['.eu-hex-plate', '`<polygon>`', 'the fill'],
      ['.eu-hex-mark', '`<polygon>`', '▲ and ▼'],
      ['.eu-hex-word', '`<text>`', 'the word across the middle (`textLength="164"` squeezes it)'],
      ['.eu-hex-grain', '`<polygon>`', 'the noise texture; `--hex-grain` its strength'],
      ['.eu-hex-row', '`.eu-hex-cluster`', 'a row of tiles, a honeycomb cluster'],
    ],
    skeleton: `
<svg class="eu-hex" data-tone="red" width="120" height="103.9" viewBox="0 0 200 173.2" role="img" aria-label="EMERGENCY">
  <polygon class="eu-hex-plate" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6"></polygon>
  <polygon class="eu-hex-mark" points="100,17.3 130,65.8 70,65.8"></polygon>
  <polygon class="eu-hex-mark" points="70,107.4 130,107.4 100,155.9"></polygon>
  <text class="eu-hex-word" x="100" y="86.6" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">EMERGENCY</text>
</svg>`,
    notes: ['`data-lit` fills the plate (what Modern / Mono do for every tile); `data-ignite` plays the one-off "pop" when it comes on. The grain is a `<pattern>` holding an SVG noise data URI — copy the `<defs>` from `examples/emergency-hex.html`, or leave it out.'],
  },
  emergency: {
    root: 'eu-emg',
    summary: 'The full-screen takeover: a wall of Emergency Hex tiles ignites in a sweep, then strobes, breathes or blinks, with a dock at the bottom carrying the title, code, message and ACKNOWLEDGE.',
    classes: [
      ['.eu-emg', '`<div role="dialog">`', 'fixed, covers everything (z-index 2 147 483 000)'],
      ['.eu-emg-wall', '`<div>`', 'the honeycomb; `data-ignite` while filling, `data-settled` after, `data-pulse="strobe" | "breathe" | "blink"`'],
      ['.eu-emg-tile', '`<div>`', 'one positioned `.eu-hex` (positioned by the component with inline `left` / `top`)'],
      ['.eu-emg-crt', '`<div>`', 'scan lines and vignette overlay'],
      ['.eu-emg-dock', '`<div>`', 'the bottom dock'],
      ['.eu-emg-head', '`<div>`', '`.eu-emg-jp`, `.eu-emg-title`, `.eu-emg-code` on one line'],
      ['.eu-emg-msg', '`<p>`', 'the operator message'],
      ['.eu-emg-ack', 'with `.eu-btn`', 'the acknowledge button'],
    ],
    skeleton: `
<div class="eu-emg" role="dialog" aria-modal="true" aria-label="EMERGENCY 非常事態">
  <div class="eu-emg-wall" data-settled data-pulse="strobe" aria-hidden="true"></div>
  <div class="eu-emg-crt" aria-hidden="true"></div>
  <div class="eu-emg-dock">
    <div class="eu-emg-head">
      <span class="eu-emg-jp">非常事態</span>
      <h2 class="eu-emg-title">EMERGENCY</h2>
      <span class="eu-emg-code">K4-ALM-0712</span>
    </div>
    <p class="eu-emg-msg">Containment pressure lost in the lower cage.</p>
    <button class="eu-btn eu-emg-ack" data-variant="primary" type="button">ACKNOWLEDGE</button>
  </div>
</div>`,
    notes: [
      'This is the one component whose behaviour is most of the work: laying out the honeycomb, the ignition sweep (each `.eu-hex` tile carries `data-ignite` until it is lit; the wall takes `data-settled` after the first sweep), the pulse. The upstream React component (`upstream/src/components/evangelion/emergency.tsx`, MIT) is the reference; its 838-element markup of a full wall is not reproduced here.',
      'Set `data-ending-style` on `.eu-emg` to play the exit, then remove it. Respect `prefers-reduced-motion`: the stylesheet already freezes the infinite animations there.',
    ],
  },
  flow: {
    root: 'eu-flow',
    summary: 'React Flow restyled as the show\'s program-logic screen. The third-party exception: it needs `@xyflow/react` (and its base stylesheet, vendored as `vendor-xyflow.css`).',
    classes: [
      ['.eu-flow', '`<div>`', 'the React Flow canvas; carries the `--eu-flow-*` tokens'],
      ['.eu-flow-stack', '`<div>`', 'a register-stack node; `data-size="lg"`, `data-hot="all" | "none"`, `data-state="breach"`'],
      ['.eu-flow-gutter', '`.eu-flow-tag`, `.eu-flow-name`, `.eu-flow-label`, `.eu-flow-label-anchor`', 'parts of a stack'],
      ['.eu-flow-column', '`.eu-flow-row`, `.eu-flow-row-gutter`, `.eu-flow-cell`', 'the rows and cells of a stack'],
      ['.eu-flow-listing', '`.eu-flow-listing-box`, `.eu-flow-listing-title`, `.eu-flow-listing-main`, `.eu-flow-listing-side`, `.eu-flow-section`, `.eu-flow-section-label`, `.eu-flow-section-row`', 'the pseudo-assembly listing node'],
      ['.eu-flow-edge', '`.eu-flow-line`, `.eu-flow-packet`, `.eu-flow-port`, `.eu-flow-handle`', 'links: `data-weight="2" | "3"`, `data-state="breach"`, `data-dir="rev"`'],
      ['.eu-flow-banner', '`.eu-flow-banner-word`, `.eu-flow-banner-sub`', 'the red takeover banner'],
      ['.eu-flow-body', '`.eu-flow-rows`', 'the canvas body and its row groups'],
      ['.eu-flow-line', '`.eu-flow-lines`, `.eu-flow-lines-roll`', 'a connection line and its scrolling breach texture'],
      ['.eu-flow-controls', '', 'the zoom controls, restyled'],
      ['.eu-flow-demo', '`.eu-flow-demo-meta`', 'the upstream demo frame and its caption'],
    ],
    skeleton: `
<!-- Logic Flow is drawn by React Flow: the node and edge classes above are applied to its
     custom node/edge components. Load css/blocks/vendor-xyflow.css with css/blocks/flow.css. -->
<div class="eu-flow" style="height: 300px"></div>`,
    notes: ['Without React Flow the classes have nothing to attach to. A static snapshot of a rendered graph is in `examples/flow.html`.'],
  },
  'phase-plot': {
    root: 'eu-sync-part',
    summary: 'The phase-convergence plot of the synchronization family: one fan per channel from a label to a point on a shared limit band.',
    classes: [
      ['.eu-sync-svg', '`.eu-sync-part`, `.eu-sync-phase`', 'the `<svg>`: all three classes, plus `viewBox`, `role="img"` and `aria-label`'],
      ['.eu-sync-cap', '`<text>`', 'the caption (an optional `tspan.eu-sync-cap-jp` follows it)'],
      ['.eu-sync-band', '`.eu-sync-limit`, `.eu-sync-edge`, `.eu-sync-zero`, `.eu-sync-now`', 'the limit band, its limits, the zero and now lines'],
      ['.eu-sync-fan-row', '`<g data-state="lock" | "drift" | "out">`', 'one channel: `text.eu-sync-lbl`, `path.eu-sync-fan`, `rect.eu-sync-end`'],
      ['.eu-sync-num', '`.eu-sync-unit`, `.eu-sync-lbl`', 'scale numbers, unit and labels'],
      ['.eu-sync-axis', '`.eu-sync-tick`', 'the scale axis and its ticks'],
    ],
    skeleton: `
<svg class="eu-sync-svg eu-sync-part eu-sync-phase" viewBox="0 0 470 266" role="img" aria-label="PHASE CONVERGENCE: 3 channels, limit ±30 degrees">
  <text class="eu-sync-cap" x="0" y="12">PHASE CONVERGENCE <tspan class="eu-sync-cap-jp">位相収束</tspan></text>
  <rect class="eu-sync-band" x="167" y="216" width="151" height="10"></rect>
  <line class="eu-sync-limit" x1="167" x2="167" y1="216" y2="226"></line>
  <line class="eu-sync-limit" x1="318" x2="318" y1="216" y2="226"></line>
  <line class="eu-sync-zero" x1="242" x2="242" y1="216" y2="226"></line>
  <g class="eu-sync-fan-row" data-state="lock">
    <text class="eu-sync-lbl" x="0" y="42">LINK 01</text>
    <path class="eu-sync-fan" d="M84 38H150L236 221"></path>
    <rect class="eu-sync-end" x="232.5" y="217.5" width="7" height="7"></rect>
  </g>
  <g class="eu-sync-fan-row" data-state="out">
    <text class="eu-sync-lbl" x="0" y="66">LINK 02</text>
    <path class="eu-sync-fan" d="M84 62H156L352 221"></path>
    <rect class="eu-sync-end" x="348.5" y="217.5" width="7" height="7"></rect>
  </g>
</svg>`,
    notes: ['Upstream computes the geometry from the channel offsets in `upstream/src/components/evangelion/sync/phase-plot.tsx`; a static version with real values is in `examples/phase-plot.html`. The stylesheet only colours by `data-state`.'],
  },
  scope: {
    root: 'eu-sync-part',
    summary: 'The reference scope: channels drawn against a reference wave over a phase scale, with an alarm plate when one is out.',
    classes: [
      ['.eu-sync-scope', 'with `.eu-sync-svg.eu-sync-part`', 'the `<svg>`; `data-state="out"` shows the alarm'],
      ['.eu-sync-scope-bg', '`.eu-sync-scope-frame`', 'the plot background and its frame'],
      ['.eu-sync-grid', '`.eu-sync-ref`', 'the grid lines, the reference wave'],
      ['.eu-sync-trace', '`<path data-state="lock" | "drift" | "out">`', 'a channel'],
      ['.eu-sync-alarm', '`<g>`', 'the alarm plate: `rect`, `text`, `tspan.eu-sync-alarm-jp`'],
    ],
    skeleton: `
<svg class="eu-sync-svg eu-sync-part eu-sync-scope" viewBox="0 0 480 266" data-state="out" role="img" aria-label="REFERENCE SCOPE: 2 channels against a reference">
  <text class="eu-sync-cap" x="0" y="12">REFERENCE SCOPE <tspan class="eu-sync-cap-jp">基準波形</tspan></text>
  <rect class="eu-sync-scope-bg" x="0" y="30" width="480" height="196"></rect>
  <line class="eu-sync-grid" x1="240" x2="240" y1="30" y2="226"></line>
  <path class="eu-sync-ref" d="M0 128 Q60 48 120 128 T240 128 T360 128 T480 128"></path>
  <path class="eu-sync-trace" data-state="lock" d="M0 128 Q60 52 120 128 T240 128 T360 128 T480 128"></path>
  <path class="eu-sync-trace" data-state="out" d="M0 160 Q60 90 120 160 T240 160 T360 160 T480 160"></path>
  <text class="eu-sync-num" data-zero x="240" y="248" text-anchor="middle">±0</text>
  <text class="eu-sync-unit" x="480" y="12" text-anchor="end">REF PHASE °</text>
  <g class="eu-sync-alarm" transform="translate(12 42)"><rect width="182" height="50"></rect><text x="12" y="24">OUT OF PHASE</text></g>
</svg>`,
    notes: [],
  },
  'offset-strips': {
    root: 'eu-sync-part',
    summary: 'Offset history: each channel a strip with a tolerance band, a zero line, a value and a status tag.',
    classes: [
      ['.eu-sync-strips', 'with `.eu-sync-svg.eu-sync-part`', 'the `<svg>`'],
      ['.eu-sync-row', '`<g data-state="lock" | "drift" | "out">`', 'one channel row'],
      ['.eu-sync-strip', '`.eu-sync-band`, `.eu-sync-zero`, `.eu-sync-hist`', 'the strip, the tolerance band, the zero line, the history trace (`data-out` past the limit)'],
      ['.eu-sync-val', '`.eu-sync-tag`', 'the value at the right, the status tag (`rect` + `text`; an optional `tspan.eu-sync-tag-jp` follows the word)'],
    ],
    skeleton: `
<svg class="eu-sync-svg eu-sync-part eu-sync-strips" viewBox="0 0 1000 94" role="img" aria-label="OFFSET HISTORY: 2 channels, limit ±30 degrees">
  <text class="eu-sync-cap" x="0" y="12">OFFSET HISTORY <tspan class="eu-sync-cap-jp">位相偏差履歴</tspan></text>
  <g class="eu-sync-row" data-state="lock">
    <text class="eu-sync-lbl" x="0" y="46">LINK 01</text>
    <rect class="eu-sync-strip" x="98" y="24" width="638" height="36"></rect>
    <rect class="eu-sync-band" x="98" y="36" width="638" height="12"></rect>
    <line class="eu-sync-zero" x1="98" x2="736" y1="42" y2="42"></line>
    <path class="eu-sync-hist" d="M98 42 L200 40 L300 44 L400 41 L500 43 L600 42 L736 42"></path>
    <text class="eu-sync-val" x="812" y="47" text-anchor="end">+9.3°</text>
    <g class="eu-sync-tag"><rect x="826" y="25" width="173" height="34"></rect><text x="836" y="46">LOCK <tspan class="eu-sync-tag-jp">同期</tspan></text></g>
  </g>
</svg>`,
    notes: [],
  },
  'sync-block': {
    root: 'eu-sync-part',
    summary: 'The synchronization dashboard that assembles the family: a head with title, source, a status plate, a row of stat tiles and the plots in a sideways scroll.',
    classes: [
      ['.eu-sync', '`<div data-state="lock">`', 'the block; every part carries `.eu-sync-part` so it works on its own'],
      ['.eu-sync-head', '`<div>`', 'the head: `.eu-sync-title` (`span.eu-sync-title-en`, an optional `span.eu-sync-title-jp`), `.eu-sync-source` (`span` + `span.eu-sync-meta`), a `.eu-sync-plate`'],
      ['.eu-sync-readouts', '`<div>`', 'the row of Stat Tiles'],
      ['.eu-sync-plots', '`.eu-sync-plots-wide`', 'the plot parts (`.eu-sync-svg` each); `data-plot` and `data-scope` select the layout, `-wide` stretches them'],
      ['.eu-sync-scroll', '`<div>`', 'the sideways scrolling viewport for the plots'],
    ],
    skeleton: `
<div class="eu-sync" style="max-width: 900px">
  <div class="eu-sync-head">
    <div class="eu-sync-title">
      <span class="eu-sync-title-en">SYNCHRONIZATION</span>
      <span class="eu-sync-title-jp">同期</span>
    </div>
    <div class="eu-sync-source">
      <span>KESTREL-04 · PHASE MONITOR</span>
      <span class="eu-sync-meta">6 CH · REF 1.00 Hz · LIMIT ±30°</span>
    </div>
    <div class="eu-sync-plate eu-sync-part" data-tone="ok" role="status" aria-live="polite">IN PHASE <i>同期</i></div>
  </div>
  <div class="eu-sync-readouts">
    <div class="eu-sync-ro eu-sync-part" data-tone="default">
      <span class="eu-sync-ro-k">SYNC RATIO <i>同期率</i></span>
      <span class="eu-sync-ro-v"><b>100.0</b><small>%</small></span>
      <span class="eu-sync-ro-sub">MEAN COS Δφ</span>
    </div>
  </div>
  <div class="eu-sync-plots">
    <!-- the Phase Plot, Scope and Offset Strips parts, each an svg.eu-sync-svg.eu-sync-part -->
  </div>
</div>`,
    notes: ['The complete block with six channels is in `examples/sync-block.html`. The model behind it (offsets, drift, limits) is in `upstream/src/components/evangelion/sync/model.ts`. Upstream also sets `data-state` on the `.eu-sync` root; no rule reads it — the stylesheet colours the rows, traces and scope through their own `data-state`.'],
  },
  'system-map': {
    root: 'eu-sysmap',
    summary: 'The extendable system diagram: slabs with a status, link bars between them, a core, a file block, and verdict plates — one SVG.',
    classes: [
      ['.eu-sysmap', '`<div data-layout="triad">`', 'the wrapper; `triad` is the MAGI three-computer decision layout'],
      ['.eu-sysmap-svg', '`<svg viewBox="0 0 720 400" role="group">`', 'the drawing'],
      ['.eu-sm-slab', '`<g data-status="ok" | "warn" | "fail" | "idle" | "offline" role="button" tabindex="0" aria-pressed>`', 'a system slab: `polygon.eu-sm-slab-shape`, `text.eu-sm-slab-label`, `text.eu-sm-slab-value`; `data-selected` highlights it'],
      ['.eu-sm-verdict', '`<g data-verdict="approve" | "reject" | "pending">`', 'the verdict plate on a slab (`rect` + one `text`: PASS / FAIL / HOLD)'],
      ['.eu-sm-core', '`<g data-status>`', 'the centre plate: `rect.eu-sm-core-shape`, `text.eu-sm-core-label`'],
      ['.eu-sm-bar', '`<polygon data-state="ok" | "warn" | "severed">`', 'a link between slabs'],
      ['.eu-sm-packet', '', 'a packet travelling a link'],
      ['.eu-sm-trace', '`.eu-sm-breach`', 'the wiring, and the breach overlay (`data-status="fail"`)'],
      ['.eu-sm-group-frame', '`.eu-sm-group-label`, `.eu-sm-link-label`', 'a dashed group frame, its label, a link caption'],
      ['.eu-sm-verdict-mark', '', 'the mark inside a verdict plate'],
      ['.eu-sysmap-demo', '`.eu-sysmap-demo-meta`, `.eu-dash-sysmap`', 'the upstream demo frame, its caption, the dashboard cell'],
      ['.eu-sm-file', '`<g>`', 'the file block: `text` lines, `data-strong` on the first'],
      ['.eu-sm-result', '`<g data-tone="ok" | "warn" | "fail">`', 'the decision result plate'],
      ['text.eu-sm-title-jp', '', 'the kanji title'],
    ],
    skeleton: `
<div class="eu-sysmap" data-layout="triad">
  <svg class="eu-sysmap-svg" viewBox="0 0 720 400" role="group" aria-label="System map 決議" style="width: 100%; height: auto">
    <text class="eu-sm-title-jp" x="706" y="50" text-anchor="end" style="--fs: 42">決議</text>
    <g class="eu-sm-file">
      <text x="14" y="24" data-strong style="--fs: 16.675">CODE : 204</text>
      <text x="14" y="43.8" style="--fs: 11.5">FILE : TRIAD_SYS</text>
    </g>
    <polygon class="eu-sm-bar" data-state="ok" points="576.7,292.2 364.3,214.2 355.7,237.8 568.1,315.8"></polygon>
    <g class="eu-sm-core" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="TRIAD, nominal">
      <rect class="eu-sm-core-shape" x="298.8" y="207" width="122.4" height="38"></rect>
      <text class="eu-sm-core-label" x="360" y="233.6" text-anchor="middle" style="--fs: 21">TRIAD</text>
    </g>
    <g class="eu-sm-slab" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="THALAMUS·1, nominal">
      <polygon class="eu-sm-slab-shape" points="471.6,293.1 528.7,236 673.2,236 673.2,372 471.6,372"></polygon>
      <text class="eu-sm-slab-label" x="572.4" y="314.7" text-anchor="middle" style="--fs: 24">THALAMUS·1</text>
      <text class="eu-sm-slab-value" x="572.4" y="330.9" text-anchor="middle" style="--fs: 12">LOAD 48%</text>
      <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="681.2" y="236" width="30" height="66"></rect><text x="696.2" y="263.7" text-anchor="middle" style="--fs: 20">可</text><text x="696.2" y="285.3" text-anchor="middle" style="--fs: 20">決</text></g>
    </g>
    <g class="eu-sm-result" data-tone="ok"><rect x="629.2" y="66" width="76.8" height="24.7"></rect><text x="667.6" y="82.8" text-anchor="middle" style="--fs: 13">可決 3/3</text></g>
  </svg>
</div>`,
    notes: [
      'Font sizes in the SVG come from a `--fs` custom property on each `text` (inline, as above). Slabs are focusable `role="button"`s upstream: selection flips `aria-pressed` and `data-selected`.',
      'The three layouts (`triad`, `cluster`, `fleet`) are computed by `upstream/src/components/evangelion/system-map.tsx`; `examples/system-map.html` has all three as static snapshots.',
    ],
  },
};
