# 24 · Level Bars

Several levels side by side as segmented columns, with an optional threshold line. Columns below the threshold turn red.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/life-columns.css`, `components/slider.css`, `components/toggle-group.css`, `blocks/meter.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-bad` | one of `true` | `.eu-life-seg` `.eu-life-lbl` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-lit` | one of `true` | `.eu-life-seg` |
| `data-pressed` | present / absent | `.eu-toggle` |
| `data-tone` | one of `amber` · `red` · `grey` · `mint` | `.eu-mtr` `.eu-life-seg` `.eu-life-lbl` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:nth-child` (`eu-life-seg`) · `:disabled` (`eu-toggle`) · `:active` (`eu-toggle`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/level-bars.html`](../examples/level-bars.html).

### Default

_(6 KB of markup — in examples/level-bars.html)_

### Bare — Four columns with only values and an accessible name.

```html
<div style="width:100%;max-width:240px">
  <div role="group" aria-label="Queue depth" class="eu-mtr eu-mtr-lb">
    <div class="eu-mtr-lb-plot">
      <div role="meter" aria-label="q1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="70" aria-valuetext="70%" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
      </div>
      <div role="meter" aria-label="q2" aria-valuemin="0" aria-valuemax="100" aria-valuenow="45" aria-valuetext="45%" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
      </div>
      <div role="meter" aria-label="q3" aria-valuemin="0" aria-valuemax="100" aria-valuenow="90" aria-valuetext="90%" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
      </div>
      <div role="meter" aria-label="q4" aria-valuemin="0" aria-valuemax="100" aria-valuenow="20" aria-valuetext="20%" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
      </div>
    </div>
  </div>
</div>
```

### Threshold without the line, custom tones — threshold turns low columns red without a line, and tone overrides a single column.

```html
<div style="width:100%;max-width:320px">
  <div role="group" class="eu-mtr eu-mtr-lb">
    <div class="eu-mtr-lb-plot">
      <div role="meter" aria-label="NORTH" aria-valuemin="0" aria-valuemax="100" aria-valuenow="80" aria-valuetext="80%" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false"></span>
      </div>
      <div role="meter" aria-label="EAST" aria-valuemin="0" aria-valuemax="100" aria-valuenow="52" aria-valuetext="52%" class="eu-life-segs" data-tone="amber">
        <span class="eu-life-seg" data-lit="false" data-bad="false" data-tone="amber"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false" data-tone="amber"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false" data-tone="amber"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="amber"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="amber"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="amber"></span>
      </div>
      <div role="meter" aria-label="SOUTH" aria-valuemin="0" aria-valuemax="100" aria-valuenow="30" aria-valuetext="30%, below threshold" class="eu-life-segs">
        <span class="eu-life-seg" data-lit="false" data-bad="true"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="true"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="true"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="true"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="true"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="true"></span>
      </div>
      <div role="meter" aria-label="WEST" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%" class="eu-life-segs" data-tone="grey">
        <span class="eu-life-seg" data-lit="false" data-bad="false" data-tone="grey"></span>
        <span class="eu-life-seg" data-lit="false" data-bad="false" data-tone="grey"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="grey"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="grey"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="grey"></span>
        <span class="eu-life-seg" data-lit="true" data-bad="false" data-tone="grey"></span>
      </div>
    </div>
    <div class="eu-mtr-lb-labels" aria-hidden="true">
      <span class="eu-life-lbl" data-bad="false">NORTH</span>
      <span class="eu-life-lbl" data-bad="false" data-tone="amber">EAST</span>
      <span class="eu-life-lbl" data-bad="true">SOUTH</span>
      <span class="eu-life-lbl" data-bad="false" data-tone="grey">WEST</span>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| columns | { key: string; label?: ReactNode; value: number; max?: number; tone?: EvaGaugeTone }[] | — | One column each. A string label is also the column's accessible name (else the key). |
| segments | number | 8 | Cells per column. |
| max | number | 100 | Scale for columns without their own max. |
| threshold | number | — | Level in max units. Columns below it turn red and a line marks it. |
| thresholdLine | boolean | true | Draw the threshold line. false keeps the red columns only. |
| thresholdLabel | ReactNode | — | Text at the right of the heading row. |
| label | ReactNode | — | Heading at the top left. Omit and nothing is reserved. |
| labels | boolean | true | Show the column labels row (only if any column has a label). |
| box | boolean | false | Draw the framed box. |
| className | string | — | Extra classes on the root. |
| aria-label | string | — | Group name when there is no text label. Each column is a role=meter. |

```tsx
import { EvaLevelBars } from "@/components/evangelion/level-bars"

<EvaLevelBars
  threshold={55}
  columns={[
    { key: "a", label: "A", value: 86 },
    { key: "b", label: "B", value: 34 },
  ]}
/>
```

```tsx
import { EvaLevelBars } from "@/components/evangelion/level-bars"

<EvaLevelBars
  label="FREE SPACE"
  threshold={55}
  thresholdLabel="MIN 55%"
  columns={[
    { key: "d1", label: "DISK 1", value: 86 },
    { key: "d2", label: "DISK 2", value: 34 },
    { key: "d3", label: "DISK 3", value: 72 },
  ]}
/>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/level-bars · MIT licensed_
