# 05 · Area Chart

Area charts in the manner of shadcn/ui's: curves, stacking, axes, legend, tooltip and a range toggle, recoloured by theme.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `blocks/area-chart.css`, `blocks/charts.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-ac-range` |
| `data-tone` | one of `amber` · `red` · `blue` · `mint` · `grey` | `.eu-ac-series` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:focus-visible` (`eu-ac-range`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/area-chart.html`](../examples/area-chart.html).

### Default

_(29 KB of markup — in examples/area-chart.html)_

### Stacked

_(8 KB of markup — in examples/area-chart.html)_

### Expanded

_(8 KB of markup — in examples/area-chart.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data | Record<string, number \| string>[] | — | One row per x, left to right. |
| xKey | string | — | The field holding the x label. |
| series | AreaSeries[] | — | { key, label, tone? }. Tones: amber, red, blue, mint, grey; each theme maps them to its own palette. |
| curve | "natural" \| "linear" \| "step" | "natural" | natural is a monotone curve that never overshoots the data. |
| stacked | boolean | false | Areas sit on top of each other. |
| expanded | boolean | false | Stacked and scaled to 100% at every x. |
| axes | boolean | false | Y axis ticks; x labels always show. |
| legend | boolean | false | Series swatches under the plot. |
| ranges | { label, points }[] | — | A range toggle in the header; each keeps the last points rows. |
| title / titleJp / description / footer / footerNote | string \| ReactNode | — | Card header and footer text. |
| formatX / formatY | (v) => string | — | Tick and tooltip formatting. |
| height | number | 220 | Plot height in px. |
| className | string | — | Added to the card. |

```tsx
import { EvaAreaChart, type AreaSeries } from "@/components/evangelion/area-chart"

const series: AreaSeries[] = [
  { key: "external", label: "EXTERNAL", tone: "blue" },
  { key: "internal", label: "INTERNAL", tone: "amber" },
]

<EvaAreaChart data={rows} xKey="day" series={series} stacked axes legend
  ranges={[{ label: "90 D", points: 90 }, { label: "7 D", points: 7 }]} />
```

```tsx
import { EvaAreaChart } from "@/components/evangelion/area-chart"

const data = [
  { month: "JAN", sync: 186, field: 80 },
  { month: "FEB", sync: 305, field: 200 },
  { month: "MAR", sync: 237, field: 120 },
]

<EvaAreaChart
  title="Field output"
  titleJp=""
  description="January to March"
  data={data}
  xKey="month"
  series={[
    { key: "field", label: "FIELD", tone: "red" },    // tones: amber | red | blue | mint | grey
    { key: "sync", label: "SYNC", tone: "amber" },
  ]}
  curve="natural"                                     // "natural" | "linear" | "step"
  stacked                                             // or expanded for 100%
  axes
  legend
  ranges={[{ label: "90 D", points: 90 }, { label: "30 D", points: 30 }]}
  footer="Up 5.2% this month"
/>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/area-chart · MIT licensed_
