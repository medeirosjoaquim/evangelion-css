# 34 · Scope

A reference scope, triggered on the reference: a channel that keeps phase stands still on top of it, a drifting one slides sideways, a lost one tangles. An alarm plate shows while any channel is past the limit.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `blocks/connectors.css`, `blocks/sync.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-state` | one of `drift` · `out` | `.eu-sync-trace` |
| `data-tone` | one of `mint` · `alert` | `.eu-seg-item` |
| `data-zero` | present / absent | `.eu-sync-grid` `.eu-sync-num` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/scope.html`](../examples/scope.html).

### Default

_(13 KB of markup — in examples/scope.html)_

### Bare: traces only

_(11 KB of markup — in examples/scope.html)_

### Lost, with the alarm

_(13 KB of markup — in examples/scope.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| model | SyncModel | — | A model from useSyncModel, shared with other parts. When set, channels and the model options below are ignored. |
| channels | SyncChannel[] | — | Without a model the part runs its own: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }. |
| scenario / duration / offsets / threshold / range / frequency / history / paused / onStateChange | SyncModelOptions | — | Options for the part's own model; see useSyncModel under Sync Block. |
| caption / captionJp | string \| null | "REFERENCE SCOPE" / "" | Caption at the top left. null hides it. |
| unit | string \| null | "REF PHASE °" | Unit at the top right. null hides it. |
| showReference | boolean | true | The still reference trace under the channels. |
| showGrid | boolean | true | The 8 × 4 division grid. |
| showScale | boolean | true | Reference phase numbers under the screen. |
| alarm / alarmJp | string \| null | "OUT OF PHASE" / "" | Plate shown, blinking in steps, while any channel is past the limit. null hides it. |
| ariaLabel | string | — | Accessible name. |

```tsx
import { EvaScope } from "@/components/evangelion/sync/scope"

<EvaScope channels={channels} scenario="drifting" threshold={30} />
```

```tsx
import { EvaScope } from "@/components/evangelion/sync/scope"

<EvaScope channels={channels} scenario="drifting" threshold={30} />

// trace only
<EvaScope channels={channels} caption={null} unit={null} showScale={false} alarm={null} />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/scope · MIT licensed_
