# 08 · Hex Field

A live hexagonal field for anything that holds, breaks or spreads: a shield or quota holding, a zone breached, an incident spreading across a fleet. Every piece of chrome is optional.

**Kind**: canvas — Chrome only (frame, header, legend, readout). The plot is a `<canvas>` the upstream component draws in JS; bring your own drawing.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `components/slider.css`, `components/toggle-group.css`, `layouts/dashboard.css`, `blocks/connectors.css`, `blocks/hex-field.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-frame` | one of `none` | `.eu-atf` |
| `data-pressed` | present / absent | `.eu-toggle` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `mint` · `alert` | `.eu-seg-item` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:empty` (`eu-atf-band-top`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/hex-field.html`](../examples/hex-field.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:448px">
  <div class="eu-atf">
    <div class="eu-atf-band eu-atf-band-top">
      <div class="eu-atf-nameplate">
        <span>A.T. FIELD</span>
      </div>
    </div>
    <div class="eu-atf-stage">
      <!-- canvas: drawn by your own code -->
<canvas class="eu-atf-canvas" role="img" aria-label="Hex field, operation, 74%" width="890" height="738"></canvas>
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
  </div>
  <div class="eu-ctrl-row">
    <div aria-label="Field mode" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">OPERATION</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">BREACH</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">SPREAD</button>
    </div>
    <div aria-label="Field intensity" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:67.5%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(67.5% - 50%) calc(50% - 67.5%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">74%</span>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">LABEL</button>
    <button class="eu-toggle" type="button" aria-pressed="true" data-pressed="">BANDS</button>
  </div>
</div>
```

### Bare — Turn off the label, bands, frame and pointer to get only the hex pattern.

```html
<div style="width:100%;max-width:320px">
  <div class="eu-atf" data-frame="none">
    <div class="eu-atf-stage">
      <!-- canvas: drawn by your own code -->
<canvas class="eu-atf-canvas" role="img" aria-label="Hex field, operation, 74%" width="640" height="560"></canvas>
    </div>
  </div>
</div>
```

### Title only, plain bands — A title and an intensity give a labelled field between the default caution bands.

```html
<div style="width:100%;max-width:320px">
  <div class="eu-atf">
    <div class="eu-atf-band eu-atf-band-top" aria-hidden="true"></div>
    <div class="eu-atf-stage">
      <!-- canvas: drawn by your own code -->
<canvas class="eu-atf-canvas" role="img" aria-label="Hex field, operation, 58%" width="634" height="560"></canvas>
      <div class="eu-atf-plate-outer" aria-live="polite">
        <div class="eu-atf-plate-inner">
          <div class="eu-atf-headline">QUOTA HOLDING</div>
        </div>
      </div>
    </div>
    <div class="eu-atf-band eu-atf-band-bot" aria-hidden="true"></div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| mode | "operation" \| "breach" \| "spread" | "operation" | A calm cluster, a fixed breached body, or a front that grows from a seed until it covers a dense mesh. |
| intensity | number | 74 | Field strength, 0 to 100, in operation and breach. Also read out in the default aria label. |
| label | boolean | true | Show the labels in any mode: the plate, tags and alarm. false removes all of them. |
| eyebrow | ReactNode | — | Small line above the title. Omit to drop it. |
| title | ReactNode | "FIELD ACTIVE" | The plate's main line. Pass null to drop it. |
| subtitle | ReactNode | — | Line under the rule. The rule only shows when there is a title and a subtitle. |
| nameplate | ReactNode | — | Plate in the middle of the top band. Omit for a plain band. |
| bands | boolean \| "top" \| "bottom" | true | Caution bands above and below the field. |
| frame | boolean | true | The outer frame line. |
| tags | { code: string; label: string }[] | [] | Callout tags at the top left, in any mode. |
| alarm | { line?: ReactNode; word: ReactNode } \| null | null | Alarm plate at the top right, in any mode. |
| spreadDuration | number | 8 | Spread mode: seconds for the front to cover the whole field. Changing it mid-run keeps the front where it is. |
| spreadCurve | "linear" \| "exponential" \| "logistic" \| "ease-out" \| (t: number) => number | "linear" | Spread mode: how the front advances. A function maps time (0 to 1) to reach (0 to 1). |
| spreadLoop | boolean | false | Spread mode: once covered, hold briefly and start again from the seed. Off, the field stays covered. |
| spreadProgress | number | — | Spread mode: drive the front yourself, 0 (seed) to 1 (covered), for example from a real incident count. Overrides the clock. |
| interactive | boolean | true | Pointer glow and click ripples. |
| ariaLabel | string | "Hex field, {mode}, {intensity}%" | Accessible name of the canvas. |

```tsx
import { EvaHexField } from "@/components/evangelion/hex-field"

<EvaHexField mode="operation" intensity={74} title="SHIELD HOLDING" />
```

```tsx
import { EvaHexField } from "@/components/evangelion/hex-field"

// fully dressed
<EvaHexField
  mode="operation"
  intensity={74}
  eyebrow="KESTREL-04"
  title="SHIELD HOLDING"
  subtitle="LOAD AT 74% OF LIMIT"
  nameplate=""
/>

// just the field
<EvaHexField label={false} bands={false} frame={false} />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/hex-field · MIT licensed_
