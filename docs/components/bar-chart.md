# 06 · Bar Chart

Original: a leaning green energy plate with amber capsule columns and tick rulers. Modern and Mono: a shadcn bar chart card.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `blocks/area-chart.css`, `blocks/charts.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-ac-range` |
| `data-hit` | present / absent | `.eu-bc-ceiling` |
| `data-level` | one of `alert` · `warn` | `.eu-bc-step` `.eu-bc-bar` |
| `data-major` | present / absent | `.eu-bc-axis-tick` |
| `data-tone` | one of `amber` · `red` · `blue` · `mint` · `grey` | `.eu-bc-bar` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`) · `:focus-visible` (`eu-ac-range`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/bar-chart.html`](../examples/bar-chart.html).

### Default

_(39 KB of markup — in examples/bar-chart.html)_

### Highlighted columns

_(18 KB of markup — in examples/bar-chart.html)_

### Warn and alert thresholds

_(22 KB of markup — in examples/bar-chart.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data | Record<string, number \| string>[] | — | One row per column, left to right. |
| xKey | string | — | The field holding the column label. |
| series | AreaSeries[] | — | { key, label, tone? }, stacked bottom to top. Tones map to each theme's palette; in Original mint is the lime-to-teal plate. |
| highlight | number[] | — | Column indices drawn as amber capsule stacks (Original) or amber bars (Modern, Mono). |
| warn / alert | number | — | Column totals at or past warn turn amber, at or past alert red (Mono: brighter greys, white at alert). |
| spike | boolean | — | true slams the columns up left to right in about 300 ms, each rising in a straight line to 94% to 106% of the plot (past the ceiling is clipped) with a white strike where it hits; the readouts count up with them; then the columns jitter a few percent every 2 to 3 frames like live data while the alert columns flash twice a second. Pass false before the spike so the scale already has room for it. Reduced motion jumps to the landed state. |
| spikeScale | number | 2.8 | Headroom for the spike: the tallest resting column sits at 1/spikeScale of the plot. |
| status | { label, value, tone? }[] | — | Status lines in the header: outlined boxes that come up one by one (Original), badges (Modern, Mono). Tones: amber, red, mint. |
| tags | string[] | — | Outlined tags under the plot. |
| axes / legend | boolean | false | Y ticks and series swatches. |
| ranges | { label, points }[] | — | A range toggle in the header; each keeps the last points rows. |
| height | number | 240 | Plot height in px. |
| title / titleJp / description / footer / footerNote | string \| ReactNode | — | Card header and footer text. |
| formatX / formatY | (v) => string | — | Tick and tooltip formatting. |

```tsx
import { EvaBarChart } from "@/components/evangelion/bar-chart"

<EvaBarChart data={rows} xKey="hour"
  series={[{ key: "core", label: "CORE", tone: "mint" }]}
  highlight={[3, 10]}
  status={[{ label: "RADIATION", value: "NEGATIVE" }]} />
```

```tsx
import { EvaBarChart } from "@/components/evangelion/bar-chart"

<EvaBarChart
  title="Energy output"
  titleJp=""
  data={rows}                                   // [{ hour: "00", core: 62 }, ...]
  xKey="hour"
  series={[{ key: "core", label: "CORE", tone: "mint" }]}
  highlight={[3, 10]}                           // capsule columns
  warn={150}                                    // amber at or past 150
  alert={190}                                   // red at or past 190
  spike={surging}                               // false keeps headroom; true surges every column
  status={[
    { label: "SOURCE", value: "ANALYZING" },
    { label: "RADIATION", value: "NEGATIVE" },
  ]}
  tags={["SECTOR 9", "KESTREL-04"]}
/>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/bar-chart · MIT licensed_
