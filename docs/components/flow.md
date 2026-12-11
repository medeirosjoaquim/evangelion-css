# 19 · Logic Flow

Pannable register-stack graph whose cells fall to a stepped red intrusion.

**Kind**: third-party — Restyles React Flow. Needs `@xyflow/react` (or `css/blocks/vendor-xyflow.css`) plus your own graph.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `blocks/flow.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-hot` | present / absent | `.eu-flow-demo-meta` |
| `data-state` | one of `breach` | `.eu-flow-edge` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |
| `data-weight` | one of `2` · `3` | `.eu-flow-edge` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:after` (`eu-flow-lines`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`) · `:first-child` (`eu-flow-name`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/flow.html`](../examples/flow.html).

### Default

_(117 KB of markup — in examples/flow.html)_

### Two stacks, one line taken

_(19 KB of markup — in examples/flow.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| graph | EvaFlowGraph | — | Declarative nodes ({ type: "stack" \| "listing" }) and links. A new graph object resets node positions. |
| breached | string[] | — | Controlled breached cell / port ids. Edges touching one turn red and heavy; a listing with a breached port turns red. |
| defaultBreached | string[] | [] | Initial breached ids when uncontrolled. |
| onBreachedChange | (ids: string[]) => void | — | When set (and interactive), clicking a cell flips it and reports the new list. |
| interactive | boolean | true | Pan, zoom, drag nodes, select. false renders a still picture. |
| edgeBreach | "both" \| "either" \| "source" | "both" | When a line turns red: once both ends fall (as on the show's screen), as soon as either does, or when its source does. |
| controls | boolean | interactive | Show the zoom / fit buttons, restyled as the page's square buttons. |
| height | number \| string | 560 | Frame height. React Flow needs one. |
| phoneFit | boolean | true | At 600 px wide or less, the first view frames the leftmost stack so its labels stay readable; pan or use the fit control for the rest. |
| fitView / fitViewOptions | boolean / FitViewOptions | true / { padding: 0.06 } | Passed to React Flow; pass { nodes: [...] } to frame a subset and crop the rest, as the sample does. |
| ...ReactFlowProps | ReactFlowProps | — | Everything else goes to <ReactFlow> (onInit, onNodeClick, minZoom, panOnScroll …). |
| stack node | { name, namePosition, size: "md" \| "lg", tags, cells: { id, label?, state? }[], banner?: { text, sub } } | — | A register stack: boxed tags in the gutter, filled cells, mnemonic labels, slab name. Lines leave from the end of a cell's label. |
| listing node | { title, lines, seed, width, sideWidth, sections, ports: { id, at }[], state? } | — | Outlined box of generated pseudo-assembly (seeded), underlined section labels on its left, ports on its left edge. |
| link | { id, from, to, fromSide?, toSide?, double?, weight?: 1 \| 2 \| 3 } | — | Straight line between two cells; double draws a pair. |
| useEvaFlowIntrusion(graph, opts) | { seed, origin, protect, interval = 66, extent = 0.9 } | — | Returns { breached, start, stop, purge, complete, running, done, step, total }. Deterministic per seed. Each hit node falls in a cascade outward from where it was hit (interval = ms per flip); each fallen cell sends a packet down its links, and the far cell falls as the packet lands (150 to 250 ms per link). The sample graph is overrun in about 1.1 s. Reduced motion jumps to the end. |

```tsx
import { EvaFlow, useEvaFlowIntrusion, type EvaFlowGraph } from "@/components/evangelion/flow"

// Stacks hold cells; every cell id is unique in the graph and names its handles.
// Links go "nodeId.cellId" -> "nodeId.cellId" and are drawn as straight lines.
const graph: EvaFlowGraph = {
  nodes: [
    { id: "a", type: "stack", position: { x: 0, y: 0 }, name: "IOQsys",
      tags: [{ at: 0, label: "A-1" }],
      cells: [{ id: "a0", label: "ldwrd" }, { id: "a1" }, { id: "a2", label: "close" }] },
    { id: "b", type: "stack", position: { x: 260, y: 40 }, name: "RXsys",
      cells: [{ id: "b0", label: "popq" }, { id: "b1", label: "rts" }] },
  ],
  links: [{ id: "a-b", from: "a.a2", to: "b.b0", weight: 2 }],
}

const intrusion = useEvaFlowIntrusion(graph, { origin: "b", seed: 4 })
<EvaFlow graph={graph} breached={intrusion.breached} height={360} />

// Wheel scrolls the page; Ctrl/Cmd + wheel or a pinch zooms; drag pans.
// Every other <ReactFlow> prop passes straight through (onInit, minZoom, panOnScroll …).
```

```tsx
import { EvaFlow, EVA_FLOW_SAMPLE, useEvaFlowIntrusion } from "@/components/evangelion/flow"

export function LogicBoard() {
  const intrusion = useEvaFlowIntrusion(EVA_FLOW_SAMPLE, {
    origin: "kr",       // the stack that falls first
    protect: ["main"],  // the main stack holds
    seed: 4,
  })
  return (
    >
      <button className="eu-btn" data-variant="emergency" onClick={intrusion.start}>INTRUDE</button>
      <button className="eu-btn" data-variant="nominal" onClick={intrusion.purge}>PURGE</button>
      <EvaFlow graph={EVA_FLOW_SAMPLE} breached={intrusion.breached} height={560} />
    </>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/flow · MIT licensed_
