# 22 · Progress

How far a task has come: an upload, a migration, a build. Determinate or indeterminate, in four tones. Label, value and box are all optional.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/input.css`, `components/life-columns.css`, `components/progress.css`, `components/segmented-control.css`, `components/slider.css`, `components/toggle-group.css`, `blocks/connectors.css`, `blocks/meter.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-indeterminate` | present / absent | `.eu-prog-track` `.eu-mtr-fill` |
| `data-pressed` | present / absent | `.eu-toggle` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-size` | one of `sm` · `lg` | `.eu-prog-track` |
| `data-tone` | one of `amber` · `red` · `grey` · `mint` · `alert` | `.eu-mtr` `.eu-seg-item` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/progress.html`](../examples/progress.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:480px">
  <div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="mint" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%" aria-labelledby="progress-hero-1">
    <div class="eu-prog-head">
      <span class="eu-field-label" id="progress-hero-1">UPLOAD</span>
      <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">62%</span>
    </div>
    <div class="eu-prog-track" data-size="md">
      <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start:0;width:62%"></div>
    </div>
  </div>
  <div class="eu-ctrl-row">
    <div aria-label="Progress value" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:62%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(62% - 50%) calc(50% - 62%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">62</span>
  </div>
  <div class="eu-wrap-row">
    <div aria-label="Tone" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">MINT</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">AMBER</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">RED</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">GREY</button>
    </div>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">LABEL</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">VALUE</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">BOX</button>
    <button class="eu-toggle" type="button" aria-pressed="false">INDETERMINATE</button>
  </div>
</div>
```

### Bare — A determinate progress bar needs only a value and an accessible name.

```html
<div style="width:100%;max-width:360px">
  <div aria-label="Upload" class="eu-progress eu-mtr" data-tone="mint" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" aria-valuetext="40%">
    <div class="eu-prog-track" data-size="md">
      <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start:0;width:40%"></div>
    </div>
  </div>
</div>
```

### Indeterminate, small — indeterminate sweeps a bar of unknown length, and the sm size shrinks it.

```html
<div style="width:100%;max-width:360px">
  <div class="eu-progress eu-mtr" data-tone="mint" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-labelledby="progress-ex1-1" data-indeterminate="">
    <div class="eu-prog-head">
      <span class="eu-field-label" id="progress-ex1-1" data-indeterminate="">SYNCING</span>
    </div>
    <div class="eu-prog-track" data-size="sm" data-indeterminate="">
      <div class="eu-prog-fill eu-mtr-fill" data-indeterminate=""></div>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | number \| null | null | How far the task has come. null is indeterminate. |
| min | number | 0 | Start of the scale. |
| max | number | 100 | End of the scale. |
| label | ReactNode | — | Text above the bar, left. Omit and nothing is reserved for it. |
| showValue | boolean | false | Show the formatted value above the bar, right. |
| formatValue | (value, { min, max, percent }) => ReactNode | — | Replace the default "62%" readout. A string result is also what screen readers hear. |
| tone | "mint" \| "amber" \| "red" \| "grey" | "mint" | Fill colour. Mono maps tones to greys. |
| indeterminate | boolean | false | Sweep an unknown-length bar. Static under reduced motion. |
| size | "sm" \| "md" \| "lg" | "md" | Track thickness. |
| box | boolean | false | Draw the framed box around it. |
| className | string | — | Extra classes on the root. |
| aria-label | string | — | Accessible name when there is no text label. |

```tsx
import { EvaProgress } from "@/components/evangelion/progress"

<EvaProgress value={62} label="UPLOAD" showValue />
```

```tsx
import { EvaProgress } from "@/components/evangelion/progress"

<EvaProgress value={62} label="UPLOAD" showValue box />

<EvaProgress value={62} aria-label="Upload" />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/progress · MIT licensed_
