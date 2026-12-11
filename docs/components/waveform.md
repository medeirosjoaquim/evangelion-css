# 20 · Waveform

Live dual-phase waveform with optional axis, header, readout and legend.

**Kind**: canvas — Chrome only (frame, header, legend, readout). The plot is a `<canvas>` the upstream component draws in JS; bring your own drawing.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/slider.css`, `components/toggle-group.css`, `blocks/waveform.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-chrome` | present / absent | `.eu-wf` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-pressed` | present / absent | `.eu-toggle` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-toggle`) · `:active` (`eu-toggle`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/waveform.html`](../examples/waveform.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:620px">
  <div class="eu-harmonics-frame">
    <div class="eu-wf">
      <div class="eu-wf-plot">
        <!-- canvas: drawn by your own code -->
<canvas class="eu-wf-canvas" role="img" aria-label="KESTREL-04 phase waveform" width="1138" height="412"></canvas>
      </div>
    </div>
  </div>
  <div class="eu-ctrl-row">
    <span class="eu-ctrl-lbl">PHASE</span>
    <div aria-label="Phase offset" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:64%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(64% - 50%) calc(50% - 64%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">+14</span>
    <button class="eu-toggle" type="button" aria-pressed="false">REFERENCE</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">AXIS</button>
  </div>
</div>
```

### Bare — With no header and axis and grid off, the plot fills its parent.

```html
<div style="width:100%;max-width:520px">
  <div class="eu-wf">
    <div class="eu-wf-plot" style="height:140px;flex:none">
      <!-- canvas: drawn by your own code -->
<canvas class="eu-wf-canvas" role="img" aria-label="Live dual-phase waveform" width="1040" height="280"></canvas>
    </div>
  </div>
</div>
```

### Header, readout and legend — A title, subtitle, offset readout and legend turn the plot into a labelled card.

```html
<div style="width:100%;max-width:560px">
  <div class="eu-wf" data-chrome="true" data-alert="true">
    <div class="eu-wf-head">
      <div class="eu-wf-titles">
        <div class="eu-wf-title">KESTREL-04</div>
        <div class="eu-wf-sub">Phase alignment · out of tolerance</div>
      </div>
      <div class="eu-wf-readout" aria-live="polite">
        <span class="eu-wf-readout-lbl">OFFSET</span>
        <span class="eu-wf-readout-val">+31<small>°</small></span>
      </div>
    </div>
    <div class="eu-wf-plot">
      <!-- canvas: drawn by your own code -->
<canvas class="eu-wf-canvas" role="img" aria-label="KESTREL-04: live waveform" width="1050" height="400"></canvas>
    </div>
    <div class="eu-wf-legend">
      <span>
        <i style="background:var(--wf-main-2, rgba(216, 78, 180, 0.9))" aria-hidden="true"></i>
        SIGNAL
      </span>
      <span>
        <i style="background:var(--wf-offset-alert, rgba(227, 28, 24, 0.92))" aria-hidden="true"></i>
        OFFSET
      </span>
      <span>
        <i style="background:var(--wf-back, rgba(175, 22, 16, 0.42))" aria-hidden="true"></i>
        CARRIER
      </span>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| phase | number | 12 | Offset of the second tube from the signal, −50 to +50. |
| tolerance | number | 22 | \|phase\| above this paints the offset tube, and the readout, in the alert colour. |
| reference | boolean | false | Show one steady reference tube instead of signal + offset. |
| amplitude | number | 0.36 | Wave height as a share of the plot (0–0.5). |
| speed | number | 1 | Animation speed multiplier; 0 holds the frame. |
| cycles | number | 1.25 | Wave periods across the width. |
| paused | boolean | false | Stop the animation. It also stops offscreen, in hidden tabs and under reduced motion. |
| axis | boolean | true | Tick marks and numbers along the bottom. |
| ticks | { min?, max?, step?, format? } | { min: -5, max: 5, step: 1 } | Axis range, step and label formatter (default signed: −5 … +5). |
| grid | boolean | true | Crosshair marks over the plot. |
| rails | boolean | true | Top and bottom rails. |
| title | ReactNode | — | Header title. Any of title, subtitle or readout turns on the header and card chrome. |
| subtitle | ReactNode | — | Line under the title. |
| readout | boolean \| { label?, value?, unit? } | — | Value box in the header. true shows PHASE and the signed phase; value defaults to the phase. |
| legend | boolean \| { label, tone?, color? }[] | none | Swatches under the plot. true lists the visible tubes; tone is signal \| offset \| carrier \| reference. |
| header | boolean | true | Set false to hide the header box even when title/readout are given. |
| colors | EvaWaveformColors | — | background, grid, carrier, signal (1 or 3), offset (1 or [ok, alert]), reference (1 or 2), rail, scale. Also settable as CSS variables: --wf-bg, --wf-grid, --wf-back, --wf-main-1/2/3, --wf-offset, --wf-offset-alert, --wf-ref-1/2, --wf-rail, --wf-scale, --wf-font. |
| height | number \| string | — | Plot height. Bare, the plot fills its parent; as a card it is 200px. |
| ariaLabel | string | — | Label for the canvas. Defaults to the title, else "Live dual-phase waveform". |
| className | string | — | Class on the root. Card chrome tokens: --wf-card, --wf-border, --wf-ink, --wf-muted, --wf-accent, --wf-alert. |
| style | CSSProperties | — | Inline style on the root; a place to set --wf-* variables. |

```tsx
import { EvaWaveform } from "@/components/evangelion/waveform"

// bare: fills its parent, no chrome
<div style={{ height: 210 }}>
  <EvaWaveform phase={12} />
</div>

// as a card
<EvaWaveform
  phase={phase}
  title="KESTREL-04"
  subtitle="Phase alignment, live"
  readout={{ label: "OFFSET", unit: "°" }}
  legend
/>
```

```tsx
import { EvaWaveform } from "@/components/evangelion/waveform"

<div style={{ height: 210 }}>
  <EvaWaveform phase={phase} reference={reference} axis={axis} />
</div>
<Slider value={phase} min={-50} max={50} onValueChange={setPhase}>
  <SliderControl><SliderTrack><SliderIndicator /><SliderThumb /></SliderTrack></SliderControl>
</Slider>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/waveform · MIT licensed_
