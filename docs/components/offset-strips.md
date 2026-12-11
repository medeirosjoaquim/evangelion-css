# 35 · Offset Strips

Offset history: one strip per channel, its offset over the last seconds against the limit band, the current value and a stepped state tag. Ink past the limit turns to the alarm colour.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `blocks/connectors.css`, `blocks/sync.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-out` | present / absent | `.eu-sync-hist` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `mint` · `alert` | `.eu-seg-item` |
| `data-zero` | present / absent | `.eu-sync-tick` `.eu-sync-num` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/offset-strips.html`](../examples/offset-strips.html).

### Default

_(21 KB of markup — in examples/offset-strips.html)_

### Bare: sparkline rows

_(19 KB of markup — in examples/offset-strips.html)_

### Controlled, custom tags

_(27 KB of markup — in examples/offset-strips.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| model | SyncModel | — | A model from useSyncModel, shared with other parts. When set, channels and the model options below are ignored. |
| channels | SyncChannel[] | — | Without a model the part runs its own: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }. |
| scenario / duration / offsets / threshold / range / frequency / history / paused / onStateChange | SyncModelOptions | — | Options for the part's own model; see useSyncModel under Sync Block. |
| caption / captionJp | string \| null | "OFFSET HISTORY" / "" | Caption at the top left. null hides it. |
| unit | string \| null | "±{range}° · LAST {history} s" | Scale note at the top right. null hides it. |
| showLabels | boolean | true | Channel labels at the left; off, the strips start at the left edge. |
| showValues | boolean | true | The current offset at the right of each strip. |
| showTags | boolean | true | The stepped state tag at the far right; off, the strips run to the edge. |
| showTimeAxis | boolean | true | Seconds under the last strip. |
| tags | Partial<Record<SyncState, { label: string; jp?: string }>> | LOCK / DRIFT / OUT OF PHASE | Tag wording per state. |
| ariaLabel | string | — | Accessible name. |

```tsx
import { EvaOffsetStrips } from "@/components/evangelion/sync/offset-strips"

<EvaOffsetStrips channels={channels} scenario="drifting" threshold={30} history={12} />
```

```tsx
import { EvaOffsetStrips } from "@/components/evangelion/sync/offset-strips"

<EvaOffsetStrips channels={channels} scenario="drifting" threshold={30} history={12} />

// sparkline rows
<EvaOffsetStrips channels={channels} caption={null} unit={null} showTags={false} showTimeAxis={false} />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/offset-strips · MIT licensed_
