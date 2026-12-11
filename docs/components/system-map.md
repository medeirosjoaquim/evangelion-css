# 36 · System Map

Nodes, links and groups as slabs and bars, from the triad decision screen to a whole cluster or fleet.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/segmented-control.css`, `blocks/connectors.css`, `blocks/system-map.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-state` | one of `warn` · `ok` | `.eu-sm-bar` `.eu-sm-packet` |
| `data-tone` | one of `mint` · `alert` · `fail` | `.eu-seg-item` `.eu-sm-verdict` `.eu-sm-result` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |
| `data-verdict` | one of `reject` | `.eu-sm-verdict` `.eu-sm-result` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/system-map.html`](../examples/system-map.html).

### Default

```html
<div class="eu-sysmap-demo">
  <div class="eu-wrap-row" style="justify-content:space-between;gap:10px">
    <div aria-label="Sample system" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">TRIAD</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">CLUSTER</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">FLEET</button>
    </div>
    <div class="eu-wrap-row" style="gap:10px;align-items:center">
      <span class="eu-sysmap-demo-meta">FAILED
        <strong>00</strong></span>
      <button class="eu-btn" data-variant="emergency" type="button">
        FAIL MEDULLA·3
      </button>
    </div>
  </div>
  <div class="eu-sysmap" data-layout="triad">
    <svg class="eu-sysmap-svg" viewBox="0 0 720 400" role="group" aria-label="System map" style="min-width:446px"><polygon class="eu-sm-bar" data-state="ok" points="576.7,292.2 364.3,214.2 355.7,237.8 568.1,315.8" /><polygon class="eu-sm-bar" data-state="ok" points="347.4,98 347.4,226 372.6,226 372.6,98" /><polygon class="eu-sm-bar" data-state="ok" points="151.9,315.8 364.3,237.8 355.7,214.2 143.3,292.2" /><rect class="eu-sm-packet" data-state="ok" x="452.7" y="255.7" width="13.9" height="13.9" /><rect class="eu-sm-packet" data-state="ok" x="353.1" y="189.6" width="13.9" height="13.9" /><g class="eu-sm-slab" data-status="ok" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="THALAMUS·1, nominal, approve, LOAD 48%"><polygon class="eu-sm-slab-shape" points="471.6,293.1 528.7,236 673.2,236 673.2,372 471.6,372" />
        <text class="eu-sm-slab-label" x="572.4" y="314.7" text-anchor="middle" style="--fs:24">THALAMUS·1</text>
        <text class="eu-sm-slab-value" x="572.4" y="330.9" text-anchor="middle" style="--fs:12">LOAD 48%</text>
        <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="681.2" y="236" width="30" height="66" /><text x="696.2" y="263.7" text-anchor="middle" style="--fs:10">PASS</text></g></g><g class="eu-sm-slab" data-status="ok" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="CORTEX·2, nominal, approve, LOAD 41%"><polygon class="eu-sm-slab-shape" points="241.2,24 478.8,24 478.8,109.8 416.6,172 303.4,172 241.2,109.8" />
        <text class="eu-sm-slab-label" x="360" y="95.1" text-anchor="middle" style="--fs:24">CORTEX·2</text>
        <text class="eu-sm-slab-value" x="360" y="111.3" text-anchor="middle" style="--fs:12">LOAD 41%</text>
        <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="486.8" y="24" width="30" height="66" /><text x="501.8" y="51.7" text-anchor="middle" style="--fs:10">PASS</text></g></g><g class="eu-sm-slab" data-status="ok" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="MEDULLA·3, nominal, approve, LOAD 57%"><polygon class="eu-sm-slab-shape" points="46.8,236 191.3,236 248.4,293.1 248.4,372 46.8,372" />
        <text class="eu-sm-slab-label" x="147.6" y="314.7" text-anchor="middle" style="--fs:24">MEDULLA·3</text>
        <text class="eu-sm-slab-value" x="147.6" y="330.9" text-anchor="middle" style="--fs:12">LOAD 57%</text>
        <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="8.8" y="236" width="30" height="66" /><text x="23.8" y="263.7" text-anchor="middle" style="--fs:10">PASS</text></g></g><g class="eu-sm-core" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="TRIAD, nominal"><rect class="eu-sm-core-shape" x="298.8" y="207" width="122.4" height="38" />
        <text class="eu-sm-core-label" x="360" y="233.6" text-anchor="middle" style="--fs:21">TRIAD</text>
      </g><g class="eu-sm-file">
        <text x="14" y="24" data-strong="" style="--fs:16.675">CODE : 204</text>
        <text x="14" y="43.8" style="--fs:11.5">FILE : TRIAD_SYS</text>
        <text x="14" y="57.8" style="--fs:11.5">EXTENSION : 4004</text>
        <text x="14" y="71.8" style="--fs:11.5">EX_MODE : OFF</text>
        <text x="14" y="85.9" style="--fs:11.5">PRIORITY : AAA</text>
      </g><g class="eu-sm-title">
        <text class="eu-sm-title-jp" x="706" y="50" text-anchor="end" style="--fs:42">DECISION</text>
        <g class="eu-sm-result" data-tone="ok"><rect x="629.2" y="66" width="76.8" height="24.7" />
          <text x="667.6" y="82.8" text-anchor="middle" style="--fs:13">PASSED 3/3</text>
        </g></g></svg>
  </div>
</div>
```

### Triad, berserk: the third chamber rejects — The triad preset at berserk fails the third node, and its verdict plate flips to reject.

```html
<div style="width:100%;max-width:720px">
  <div class="eu-sysmap" data-layout="triad">
    <svg class="eu-sysmap-svg" viewBox="0 0 720 400" role="group" aria-label="System map" style="min-width:446px"><polygon class="eu-sm-bar" data-state="ok" points="576.7,292.2 364.3,214.2 355.7,237.8 568.1,315.8" /><polygon class="eu-sm-bar" data-state="ok" points="347.4,98 347.4,226 372.6,226 372.6,98" /><g class="eu-sm-bar" data-state="severed"><polygon points="151.9,315.8 252.3,279 260.2,249.2 143.3,292.2" /><polygon points="314,259.5 365.4,240.6 356.7,217 288.8,241.9" /></g><g class="eu-sm-slab" data-status="ok" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="THALAMUS·1, nominal, approve, LOAD 94%"><polygon class="eu-sm-slab-shape" points="471.6,293.1 528.7,236 673.2,236 673.2,372 471.6,372" />
        <text class="eu-sm-slab-label" x="572.4" y="314.7" text-anchor="middle" style="--fs:24">THALAMUS·1</text>
        <text class="eu-sm-slab-value" x="572.4" y="330.9" text-anchor="middle" style="--fs:12">LOAD 94%</text>
        <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="681.2" y="236" width="30" height="66" /><text x="696.2" y="263.7" text-anchor="middle" style="--fs:10">PASS</text></g></g><g class="eu-sm-slab" data-status="ok" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="CORTEX·2, nominal, approve, LOAD 97%"><polygon class="eu-sm-slab-shape" points="241.2,24 478.8,24 478.8,109.8 416.6,172 303.4,172 241.2,109.8" />
        <text class="eu-sm-slab-label" x="360" y="95.1" text-anchor="middle" style="--fs:24">CORTEX·2</text>
        <text class="eu-sm-slab-value" x="360" y="111.3" text-anchor="middle" style="--fs:12">LOAD 97%</text>
        <g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="486.8" y="24" width="30" height="66" /><text x="501.8" y="51.7" text-anchor="middle" style="--fs:10">PASS</text></g></g><g class="eu-sm-slab" data-status="fail" data-kind="chamber" role="button" tabindex="0" aria-pressed="false" aria-label="MEDULLA·3, failed, reject, NO CARRIER"><polygon class="eu-sm-slab-shape" points="46.8,236 191.3,236 248.4,293.1 248.4,372 46.8,372" /><g class="eu-sm-breach" aria-hidden="true"><rect x="204.5" y="255.8" width="9" height="7" /><rect x="50.5" y="350.5" width="27" height="7" /><rect x="87.1" y="258.7" width="21" height="7" /><rect x="126.3" y="353.1" width="15" height="7" /><rect x="167.8" y="261.5" width="9" height="7" /><rect x="191.7" y="355.7" width="27" height="7" /><rect x="52.8" y="264.4" width="21" height="7" /><rect x="90.7" y="358.3" width="15" height="7" /><rect x="85.3" y="244.3" width="9" height="7" /></g>
        <text class="eu-sm-slab-label" x="147.6" y="314.7" text-anchor="middle" style="--fs:24">MEDULLA·3</text>
        <text class="eu-sm-slab-value" x="147.6" y="330.9" text-anchor="middle" style="--fs:12">NO CARRIER</text>
        <g class="eu-sm-verdict" data-verdict="reject" aria-hidden="true"><rect x="8.8" y="236" width="30" height="66" /><text x="23.8" y="263.7" text-anchor="middle" style="--fs:10">FAIL</text></g></g><g class="eu-sm-core" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="TRIAD, nominal"><rect class="eu-sm-core-shape" x="298.8" y="207" width="122.4" height="38" />
        <text class="eu-sm-core-label" x="360" y="233.6" text-anchor="middle" style="--fs:21">TRIAD</text>
      </g><g class="eu-sm-file">
        <text x="14" y="24" data-strong="" style="--fs:16.675">CODE : 204</text>
        <text x="14" y="43.8" style="--fs:11.5">FILE : TRIAD_SYS</text>
        <text x="14" y="57.8" style="--fs:11.5">EXTENSION : 4004</text>
        <text x="14" y="71.8" style="--fs:11.5">EX_MODE : ON</text>
        <text x="14" y="85.9" style="--fs:11.5">PRIORITY : AAA</text>
      </g><g class="eu-sm-title">
        <text class="eu-sm-title-jp" x="706" y="50" text-anchor="end" style="--fs:42">DECISION</text>
        <g class="eu-sm-result" data-tone="fail"><rect x="629.2" y="66" width="76.8" height="24.7" />
          <text x="667.6" y="82.8" text-anchor="middle" style="--fs:13">REJECTED 1/3</text>
        </g></g></svg>
  </div>
</div>
```

### Kubernetes: a worker node down

_(16 KB of markup — in examples/system-map.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| nodes | SystemMapNode[] | — | { id, label, code?, kind?, status?, verdict?, group?, hub?, value?, meta? }. A slab reads label·code; value prints under it when the slab is tall enough; kind, value and meta read out in the file block when the node is selected. |
| links | SystemMapLink[] | [] | { from, to, status?, label?, weight?: 1 \| 2 \| 3 }. Thick bars. A link with status "fail", or one that touches a failed node, snaps: two red stubs with slanted ends and a gap. "offline" (or an offline end) leaves only a dashed trace; "warn" turns the bar amber. |
| groups | SystemMapGroup[] | — | { id, label, code? }. Clusters, regions, namespaces: a dashed frame with a tab label round each group. Undeclared group ids still cluster. |
| center | string | — | Id of the node drawn as the centre plate the bars run into. |
| layout | "auto" \| "triad" \| "clusters" \| "ring" | "auto" | triad: three slabs round the centre plate, slots counter-clockwise from the lower right, each with a vertical verdict plate. clusters: each group round its own hub, the groups round the centre. ring: one ring. auto picks triad for three ungrouped nodes, clusters when any node has a group, else ring. |
| plate | { code?, lines?, title?, result?: { label, tone? } } | — | The file block in the corner (CODE : …, then lines) and the kanji title with its boxed result in the opposite corner. |
| status | "ok" \| "warn" \| "fail" \| "offline" \| "idle" | "ok" | Per node and per link. ok is mint, warn amber, fail red with breach blocks, offline a dashed outline, idle blue. A change flickers between the old and new fill for a few steps. |
| verdict | "approve" \| "reject" \| "pending" | — | Per node: PASSED / REJECTED / PENDING. A vertical plate beside the slab in the triad, a small mark above it elsewhere. |
| selected / defaultSelected | string \| null | — | Controlled or initial selected node id. The selected slab takes a light frame and the file block reads it out. |
| onSelect | (node: SystemMapNode \| null) => void | — | Click, Enter or Space on a slab. Selecting the selected node again clears it (null). |
| compact | boolean | false | Shorter frame and file block, for a dashboard card. |
| animate | boolean | true | Packets step along the live bars (from → to) and status changes flicker. Stepped, never eased; requestAnimationFrame + performance.now(); paused offscreen and in a hidden tab; off under prefers-reduced-motion. |
| minScale | number | 0.62 | Below this many CSS px per drawing unit the map scrolls sideways instead of shrinking, so large graphs stay legible on narrow screens. |
| systemMapTriad(alert, failed?) | (alert: "standby" \| "contact" \| "critical" \| "berserk", failed?: string[]) => EvaSystemMapData | — | THALAMUS·1, CORTEX·2, MEDULLA·3 round the TRIAD plate. Critical runs CORTEX·2 amber; berserk fails MEDULLA·3, which rejects. The result plate counts the votes. |
| systemMapKubernetes(failed?) | (failed?: string[] = ["node-c"]) => EvaSystemMapData | — | Control plane, four worker nodes, 17 pods, one replication link. A failed worker severs its bars and its pods go offline. |
| systemMapFleet(failed?, size?) | (failed?: string[], size?: { regions?: number; units?: number }) => EvaSystemMapData | — | Ground hub, four regional relays, 20 vehicles; degraded and lost radio links. With size, a generated all-healthy fleet instead: regions 2 to 8 (default 6), units shared among them (default 40). |
| useSystemMapCascade(data, opts) | { origin?, duration = 2500, stage = 300 } | — | A failure that spreads link by link from origin (default: the first relay) until everything is down: each node goes amber as the wave arrives, red stage ms later, and its links sever. Returns { data, start, reset, running, done }; pass data to EvaSystemMap. Stepped; reduced motion jumps to the end. |
| systemMapFail(data, ids) | (data: EvaSystemMapData, ids: string[]) => EvaSystemMapData | — | Fails nodes: status "fail", a verdict turns "reject", and a failed group hub takes the rest of its group offline. |

```tsx
import { EvaSystemMap, type EvaSystemMapData } from "@/components/evangelion/system-map" // Nodes, links, optional groups. A group is a cluster round its hub // (hub: true, else its first node); the groups sit round the centre plate. const system: EvaSystemMapData = { center: "gw", nodes: [ { id: "gw", label: "GATEWAY" }, { id: "db", label: "DB", code: "1", group: "data", hub: true, value: "PRIMARY" }, { id: "db2", label: "DB", code: "2", group: "data", value: "REPLICA" }, { id: "api", label: "API", code: "1", group: "app", status: "warn", value: "P99 480MS" }, { id: "api2", label: "API", code: "2", group: "app", status: "fail" }, ], links: [ { from: "gw", to: "db", weight: 3 }, { from: "gw", to: "api", weight: 3 }, { from: "db", to: "db2", label: "REPL" }, { from: "api", to: "api2" }, ], groups: [{ id: "data", label: "DATA" }, { id: "app", label: "APP" }], plate: { code: "SYS-01", lines: ["ENV: PROD"], title: "" }, }

<EvaSystemMap {...system} onSelect={(node) => console.log(node?.id)} />
```

```tsx
import { useState } from "react"
import { EvaSystemMap, systemMapTriad, systemMapKubernetes, type SystemMapNode } from "@/components/evangelion/system-map"

// the three-chamber decision screen; berserk fails and rejects the third
export function TriadConsensus({ alert }: { alert: "standby" | "contact" | "critical" | "berserk" }) {
  return <EvaSystemMap {...systemMapTriad(alert)} compact />
}

// any graph: nodes, links, groups; a failed node turns red and its bars snap
export function ClusterMap() {
  const [failed, setFailed] = useState<string[]>(["node-c"])
  const [picked, setPicked] = useState<SystemMapNode | null>(null)
  const id = picked?.id
  return (
    >
      <button
        className="eu-btn"
        disabled={!id}
        onClick={() => id && setFailed((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))}
      >
        FAIL / RESTORE
      </button>
      <EvaSystemMap
        {...systemMapKubernetes(failed)}
        onSelect={setPicked}
        selected={id ?? null}
      />
    </>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/system-map · MIT licensed_
