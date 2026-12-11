# 23 · Meter

A scalar reading in a known range, like load, disk or battery. low / high / optimum colour it the way an HTML meter does; ticks and segments are optional.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/input.css`, `components/life-columns.css`, `components/progress.css`, `components/slider.css`, `components/toggle-group.css`, `blocks/meter.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-indeterminate` | present / absent | `.eu-prog-track` `.eu-mtr-fill` |
| `data-lit` | present / absent | `.eu-mtr-cell` |
| `data-major` | present / absent | `.eu-mtr-tick` |
| `data-pressed` | present / absent | `.eu-toggle` |
| `data-size` | one of `sm` · `lg` | `.eu-prog-track` `.eu-mtr-cells` |
| `data-tone` | one of `amber` · `red` · `grey` · `mint` | `.eu-mtr` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:last-child` (`eu-mtr-tick`) · `:disabled` (`eu-toggle`) · `:active` (`eu-toggle`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/meter.html`](../examples/meter.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:480px">
  <div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="amber" data-level="suboptimal" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%" aria-labelledby="meter-hero-1" style="--meter-value:64%">
    <div class="eu-prog-head">
      <span class="eu-field-label" id="meter-hero-1">CPU LOAD</span>
      <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">64%</span>
    </div>
    <div class="eu-mtr-rail">
      <div class="eu-prog-track" data-size="md">
        <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start:0;width:64%"></div>
      </div>
      <span class="eu-mtr-mark" style="inset-inline-start:60.000%" aria-hidden="true"></span>
      <span class="eu-mtr-mark" style="inset-inline-start:85.000%" aria-hidden="true"></span>
    </div>
    <div class="eu-mtr-ticks" aria-hidden="true">
      <span class="eu-mtr-tick" data-major="" style="inset-inline-start:0.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:10.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:20.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:30.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:40.000%"></span>
      <span class="eu-mtr-tick" data-major="" style="inset-inline-start:50.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:60.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:70.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:80.000%"></span>
      <span class="eu-mtr-tick" style="inset-inline-start:90.000%"></span>
      <span class="eu-mtr-tick" data-major="" style="inset-inline-start:100.000%"></span>
    </div>
  </div>
  <div class="eu-ctrl-row">
    <div aria-label="Meter value" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:64%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(64% - 50%) calc(50% - 64%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">64</span>
  </div>
  <div class="eu-wrap-row">
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">LABEL</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">TICKS</button>
    <button class="eu-toggle" type="button" aria-pressed="false">SEGMENTS</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">BOX</button>
  </div>
</div>
```

### Bare — A meter with a value and an accessible name, using the default thresholds.

```html
<div style="width:100%;max-width:360px">
  <div aria-label="Battery" class="eu-progress eu-mtr" data-tone="mint" data-level="optimum" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="48" aria-valuetext="48%" style="--meter-value:48%">
    <div class="eu-mtr-rail">
      <div class="eu-prog-track" data-size="md">
        <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start:0;width:48%"></div>
      </div>
    </div>
  </div>
</div>
```

### Segmented, high is good — segments draws cells, and optimum above high makes a low reading read as bad.

```html
<div style="width:100%;max-width:360px">
  <div class="eu-progress eu-mtr" data-tone="amber" data-level="suboptimal" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="28" aria-valuetext="28%" aria-labelledby="meter-ex1-1" style="--meter-value:28%">
    <div class="eu-prog-head">
      <span class="eu-field-label" id="meter-ex1-1">BATTERY</span>
      <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">28%</span>
    </div>
    <div class="eu-mtr-rail">
      <div class="eu-mtr-cells" data-size="md">
        <span class="eu-mtr-cell" data-lit=""></span>
        <span class="eu-mtr-cell" data-lit=""></span>
        <span class="eu-mtr-cell" data-lit=""></span>
        <span class="eu-mtr-cell" data-lit=""></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <span class="eu-mtr-cell"></span>
        <div hidden style="inset-inline-start:0;width:28%"></div>
      </div>
      <span class="eu-mtr-mark" style="inset-inline-start:20.000%" aria-hidden="true"></span>
      <span class="eu-mtr-mark" style="inset-inline-start:50.000%" aria-hidden="true"></span>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | number | — | The reading. The fill is clamped to min..max. |
| min | number | 0 | Start of the scale. |
| max | number | 100 | End of the scale. |
| low | number | — | Upper bound of the low region. |
| high | number | — | Lower bound of the high region. |
| optimum | number | (min + max) / 2 | Preferred value. Its region reads mint, the next amber, the far one red (HTML meter rules). |
| label | ReactNode | — | Text above the bar, left. Omit and nothing is reserved for it. |
| showValue | boolean | false | Show the formatted value above the bar, right. |
| formatValue | (value, { min, max, percent }) => ReactNode | — | Replace the default "62%" readout. A string result is also what screen readers hear. |
| ticks | boolean \| number | false | Tick marks under the gauge: true for 10 intervals, or the interval count. |
| segments | number | — | Draw as this many cells instead of a continuous bar. |
| tone | "mint" \| "amber" \| "red" \| "grey" | — | Fixed colour, overriding low / high / optimum. |
| marks | boolean | low or high given | Mark low and high on the track. |
| size | "sm" \| "md" \| "lg" | "md" | Track thickness. |
| box | boolean | false | Draw the framed box around it. |
| className | string | — | Extra classes on the root. |
| aria-label | string | — | Accessible name when there is no text label. |

```tsx
import { EvaMeter } from "@/components/evangelion/meter"

<EvaMeter value={64} low={60} high={85} optimum={20} label="CPU LOAD" showValue />
```

```tsx
import { EvaMeter } from "@/components/evangelion/meter"

<EvaMeter
  value={64}
  low={60}
  high={85}
  optimum={20}
  label="CPU LOAD"
  showValue
  ticks
/>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/meter · MIT licensed_
