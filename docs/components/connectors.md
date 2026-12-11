# 14 · Connectors

A wall of chevron connectors that seat and sever in order, and scrolls sideways.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/segmented-control.css`, `blocks/connectors.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-align` | one of `r` · `c` | `.eu-cb-tx` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-dragging` | present / absent | `.eu-cb-wrap` |
| `data-engaged` | one of `true` · `false` | `.eu-cb-bar` |
| `data-flip` | present / absent | `.eu-cb-bar` |
| `data-kind` | one of `num` · `note` · `cap` · `vert` | `.eu-cb-tx` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-side` | one of `plug` · `socket` | `.eu-cb-half` |
| `data-tone` | one of `mint` · `alert` · `red` | `.eu-seg-item` `.eu-cb-trace` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` · `coupling` | `.eu-btn` `.eu-cb` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:before` (`eu-cb-bar`) · `:after` (`eu-cb-bar`) · `:focus-visible` (`eu-cb-bar`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/connectors.html`](../examples/connectors.html).

### Default

_(39 KB of markup — in examples/connectors.html)_

### Default

_(39 KB of markup — in examples/connectors.html)_

### No border lines

_(38 KB of markup — in examples/connectors.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string[] | — | Controlled ids of the seated connectors. Every other connector is severed (red). |
| defaultValue | string[] | connectorsPreset("critical") | Seated ids when uncontrolled. |
| onValueChange | (ids: string[]) => void | — | Called when a connector is clicked in or out. |
| sweepKey | string \| number | 0 | Change it to replay the sweep: every connector starts severed and the columns seat left to right (about 2.9 s), ending in value. Skipped under prefers-reduced-motion. |
| sweepOnMount | boolean | false | Also play the sweep once when the wall mounts. |
| interactive | boolean | true | Let a click seat or sever one connector, with a short stepped flicker. |
| variant | "slab" \| "coupling" | "slab" | slab: one bar that changes colour. coupling: a plug and a socket; severed they stand apart, seating slides them together (240 ms, a small overshoot) and latches with a tick on the joint. |
| traces | boolean | true | The amber wiring behind the wall: buses, crossovers and their nodes. |
| borderLine | boolean | true | The BORDER-LINE plate across column c. Its slot stays empty when off. |
| absoluteLines | boolean | true | The red ABSOLUTE-LINE leads and feeder, with their captions. |
| labels | "all" \| "codes" \| "none" | "all" | all: every label. codes: only row numbers and connector codes (no notes or captions). none: no text. |
| className | string | — | Added to the scroll wrapper. The wall never moves by itself: it scales with its container down to --cb-min (720px by default) and scrolls sideways below that, by scroll, shift + wheel or a mouse drag. |
| useConnectorsAutoplay(target, options?) | (target: string[], options?: { running?: boolean; stepMs?: number; holdMs?: number; severedHoldMs?: number }) => string[] | — | Plays the wall hands-free. From target (the ids seated at rest) it severs the connectors one by one in wall order, rests, seats them again in the same order, rests, and loops. Returns the ids seated right now, for value. Waits while the tab is hidden; does not run under prefers-reduced-motion. |
| connectorsPreset(level) | (level: "standby" \| "contact" \| "critical" \| "berserk") => string[] | — | Seated ids for an alert level: all seated, a few severed, the hostile banks severed, mostly severed. |
| CONNECTORS_TOTAL | number | — | How many connectors the wall has. |
| CONNECTORS_ORDER | readonly string[] | — | Every connector id in wall order: column by column from the left, top to bottom inside a column. |

```tsx
import { EvaConnectors, connectorsPreset } from "@/components/evangelion/connectors"

const [seated, setSeated] = useState(() => connectorsPreset("critical"))
const [sweep, setSweep] = useState(0)

<EvaConnectors
  value={seated}
  onValueChange={setSeated}
  sweepKey={sweep}
/>
```

```tsx
import { useState } from "react"
import { EvaConnectors, connectorsPreset, useConnectorsAutoplay } from "@/components/evangelion/connectors"

export function NerveConnectors({ level }: { level: "standby" | "contact" | "critical" | "berserk" }) {
  const [seated, setSeated] = useState(() => connectorsPreset(level))
  const [sweep, setSweep] = useState(0)
  // on a level change: setSeated(connectorsPreset(next)); setSweep((n) => n + 1)
  return (
    <EvaConnectors
      value={seated}
      onValueChange={setSeated}
      sweepKey={sweep}
    />
  )
}

// hands-free: sever in order, seat in order, loop
export function NerveConnectorsAutoplay() {
  const live = useConnectorsAutoplay(connectorsPreset("critical"))
  return <EvaConnectors value={live} interactive={false} />
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/connectors · MIT licensed_
