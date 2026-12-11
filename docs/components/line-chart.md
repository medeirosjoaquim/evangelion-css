# 07 · Line Chart

Original: a monitor trace on a signed amber ruler and mint rules, with red alarm boxes at the limit. Modern and Mono: a shadcn line chart card.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `blocks/area-chart.css`, `blocks/charts.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-tone` | one of `amber` · `red` · `blue` · `mint` · `grey` | `.eu-ac-series` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/line-chart.html`](../examples/line-chart.html).

### Default

_(30 KB of markup — in examples/line-chart.html)_

### Limit and alarm

_(16 KB of markup — in examples/line-chart.html)_

### Two series with dots

_(11 KB of markup — in examples/line-chart.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data | Record<string, number \| string>[] | — | One row per x, left to right. |
| xKey | string | — | The field holding the x label. |
| series | AreaSeries[] | — | { key, label, tone? }. Each line draws itself in on mount. |
| curve | "natural" \| "linear" \| "step" | "natural" | natural is a monotone curve that never overshoots. |
| limit | number | — | A dashed value line. While any value reaches it the alarm boxes show (announced politely to screen readers). |
| alarm | string[] | ["NEAR LIMIT", "DANGER"] | Alarm box words. Original blinks them once a second. |
| status | { label, value, tone? }[] | — | Status lines in the header. |
| ticks | number | 6 | Labelled y marks; Original adds four minor ruler ticks between each. |
| max | number | — | Fixed y maximum; otherwise a round number over the data. |
| dots / legend | boolean | false | Point markers and series swatches. |
| height | number | 260 | Plot height in px. |
| formatX / formatY | (v) => string | — | Tick and tooltip formatting. |

```tsx
import { EvaLineChart } from "@/components/evangelion/line-chart"

<EvaLineChart data={rows} xKey="t"
  series={[{ key: "link", label: "LINK A", tone: "amber" }]}
  curve="linear" max={12} ticks={12} limit={10.5}
  alarm={["NEAR LIMIT", "DANGER"]} />
```

```tsx
import { EvaLineChart } from "@/components/evangelion/line-chart"

<EvaLineChart
  title="Link monitor"
  titleJp=""
  description="Phase 4 · link A"
  data={rows}                                   // [{ t: "T+00", link: 0.3 }, ...]
  xKey="t"
  series={[{ key: "link", label: "LINK A", tone: "amber" }]}
  curve="linear"                                // "natural" | "linear" | "step"
  max={12}
  ticks={12}
  limit={10.5}                                  // reaching it shows the alarm boxes
  alarm={["NEAR LIMIT", "DANGER"]}
  formatY={(v) => `+${String(Math.round(v)).padStart(2, "0")}`}
  status={[{ label: "UNIT", value: "KESTREL-04" }]}
/>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/line-chart · MIT licensed_
