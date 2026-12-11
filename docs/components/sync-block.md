# 42 · Sync Block

A synchronization dashboard: whether several repeating or streaming signals stay in step with a reference, and when one drifts past the limit. Replicas against a primary, clocks across a fleet, audio against video, workers in a training run. Built from the parts above on one clock.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `blocks/connectors.css`, `blocks/sync.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-out` | present / absent | `.eu-sync-hist` |
| `data-plot` | present / absent | `.eu-sync-plots` |
| `data-scope` | present / absent | `.eu-sync-plots` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-state` | one of `drift` · `out` | `.eu-sync-trace` |
| `data-tone` | one of `mint` · `alert` · `neutral` · `ok` · `warn` | `.eu-seg-item` `.eu-sync-plate` |
| `data-zero` | present / absent | `.eu-sync-tick` `.eu-sync-num` `.eu-sync-grid` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:nth-child` (`eu-sync-ro`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/sync-block.html`](../examples/sync-block.html).

### Default

_(69 KB of markup — in examples/sync-block.html)_

### Minimal: plate and strips

_(21 KB of markup — in examples/sync-block.html)_

### Controlled: replication lag as phase

_(48 KB of markup — in examples/sync-block.html)_

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| channels | SyncChannel[] | — | One row per channel: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }. frequency (Hz, defaults to the reference) shapes the scope trace and the ms readout; amplitude 0..1; phase is a fixed offset in degrees; noise is jitter in degrees (1.2); target is the offset the channel eases to when drifting or lost; drift is its slip rate in °/s once lost. |
| scenario | "locked" \| "drifting" \| "lost" | "locked" | Where the channels are heading. Locked: back to phase. Drifting: out to target. Lost: target, then slipping at drift °/s with 4× noise and a tangled scope. A change eases from the current state. |
| duration | number | 6000 | How long a scenario change takes, in ms. Under prefers-reduced-motion it is 0. |
| offsets | Record<string, number> | — | Controlled mode: the exact offset of each channel in degrees (wrapped to ±180). Overrides scenario and noise; the history still scrolls. |
| threshold | number | 30 | The limit in degrees. Past it a channel is out; past half of it, drifting. States change in steps with a small hysteresis so noise cannot make them chatter. |
| range | number | 90 | The ± scale of the plot axis and the strips, in degrees. Offsets beyond it pin to the edge. |
| frequency | number | 1 | Reference frequency in Hz, for converting degrees to ms. |
| history | number | 12 | Seconds of offset history in each strip (sampled every 50 ms). |
| paused | boolean | false | Hold the current frame. |
| title / titleJp / source / meta | string \| null | "SYNCHRONIZATION" / "" / "KESTREL-04· PHASE MONITOR" / "{n} CH· REF {f} Hz· LIMIT ±{t}°" | The head. null hides each one. |
| showHeader / showReadouts / showPlot / showScope / showStrips | boolean | true | Drop whole sections. With only one of plot and scope, it takes the full width. |
| showStatus | boolean | true | The IN PHASE / PHASE DRIFT / OUT OF PHASE plate in the header. false keeps the title and source without it. |
| scopeAlarm / scopeAlarmJp | string \| null | "OUT OF PHASE" / "" | The scope's alarm plate, drawn over its top left while a channel is past the limit. null hides it. |
| spread | number | 1 | Scales how far the channels fan apart when drifting or lost (their targets and slip). Around 2.5 the scope traces separate into distinct waves instead of a braid. Read live. |
| onStateChange | (reading: SyncReading) => void | — | Called when any channel's stepped state or the aggregate changes, with { ratio, worst: { id, label, offset, ms }, drift, fastest, out, state, states, offsets }. |
| useSyncModel(channels, options) | (SyncChannel[], SyncModelOptions) => SyncModel | — | The clock behind every part. Returns { channels, threshold, range, frequency, history, controlled, reading, subscribe, observe }. reading is React state, refreshed about 8 times a second and at once on a state change; subscribe(fn) gets every frame for drawing. Time comes from requestAnimationFrame and performance.now(); nothing runs offscreen or in a hidden tab. |
| syncPreset(level) | (level: "standby" \| "contact" \| "critical" \| "berserk") => { channels, scenario, threshold, duration } | — | Six links and a scenario per level: locked; drifting, all inside the limit; drifting, two links past it; berserk, every link past it. Spread it into the block. |
| readouts | — | — | SYNC RATIO is the mean of max(0, cos offset): 100% in phase, 87% at the 30° limit, 0% at 90° or worse. WORST OFFSET is the channel furthest from the reference, in degrees and ms. DRIFT RATE is the fastest offset change over the last second. |
| EvaSyncChart | deprecated | — | The old name; an alias of EvaSyncBlock with the same props. |

```tsx
import { EvaSyncBlock } from "@/components/evangelion/sync/sync-block"
import { syncPreset, useSyncModel, type SyncChannel } from "@/components/evangelion/sync/model"

// what it is for: several signals that should move in step with a reference.
// Each channel's offset is drawn three ways: where it lands on the ± scale
// (EvaPhasePlot), how its wave sits on the reference (EvaScope), and its
// history against the limit (EvaOffsetStrips), with EvaStatTile readouts and
// an EvaStatusPlate, all on one useSyncModel clock.
const channels: SyncChannel[] = [
  { id: "a", label: "LINK 01", target: 9, drift: 8 },
  { id: "b", label: "LINK 02", target: -17, drift: -12, noise: 2 },
  { id: "c", label: "LINK 03", target: 47, drift: 18 },
]

// scripted: every scenario change eases from where the channels are now
<EvaSyncBlock channels={channels} scenario="drifting" duration={6000} threshold={30} />

// by alert level
<EvaSyncBlock {...syncPreset("critical")} />

// controlled: exact offsets in degrees
<EvaSyncBlock channels={channels} offsets={{ a: 2, b: -4, c: 36 }} />

// your own layout from the parts: see the block's source in the code tab
const model = useSyncModel(channels, { scenario: "drifting" })
```

```tsx
"use client" import { EvaOffsetStrips } from "@/components/evangelion/sync/offset-strips" import { EvaPhasePlot } from "@/components/evangelion/sync/phase-plot" import { EvaScope } from "@/components/evangelion/sync/scope" import { EvaStatTile } from "@/components/evangelion/sync/stat-tile" import { EvaStatusPlate } from "@/components/evangelion/sync/status-plate" import { useSyncModel, type SyncChannel, type SyncScenario } from "@/components/evangelion/sync/model" const PLATE = { lock: { tone: "ok", label: "IN PHASE", jp: "" }, drift: { tone: "warn", label: "PHASE DRIFT", jp: "" }, out: { tone: "alert", label: "OUT OF PHASE", jp: "" }, } as const const fmt = (v: number) => (v > 0 ? "+": v < 0 ? "−" : "") + Math.abs(v).toFixed(1)

export function SyncBlock({ channels, scenario }: { channels: SyncChannel[]; scenario: SyncScenario }) {
  // one clock for every part
  const model = useSyncModel(channels, { scenario, threshold: 30, duration: 6000 })
  const r = model.reading
  const plate = PLATE[r.state]

  return (
    <div className="eu-sync" data-state={r.state}>
      <div className="eu-sync-head">
        <div className="eu-sync-title">SYNCHRONIZATION</div>
        <div className="eu-sync-source">KESTREL-04 · PHASE MONITOR</div>
        <EvaStatusPlate tone={plate.tone} label={plate.label} labelJp={plate.jp} />
      </div>

      <div className="eu-sync-readouts">
        <EvaStatTile label="SYNC RATIO" value={r.ratio.toFixed(1)} unit="%" caption="MEAN COS Δφ" />
        <EvaStatTile
          label="WORST OFFSET"
          value={fmt(r.worst.offset)}
          unit="°"
          caption={`${fmt(r.worst.ms)} ms · ${r.worst.label}`}
          tone={r.state === "out" ? "alert" : r.state === "drift" ? "warn" : "default"}
        />
        <EvaStatTile label="DRIFT RATE" value={fmt(r.drift)} unit="°/s" caption={r.fastest.label} />
        <EvaStatTile
          label="OUT OF PHASE"
          value={`${r.out.length}/${channels.length}`}
          caption="LIMIT ±30°"
          tone={r.state === "out" ? "alert" : "default"}
        />
      </div>

      <div className="eu-sync-scroll">
        <div className="eu-sync-plots" data-plot="" data-scope="">
          <EvaPhasePlot model={model} />
          <EvaScope model={model} />
          <EvaOffsetStrips model={model} className="eu-sync-plots-wide" />
        </div>
      </div>
    </div>
  )
}

// or the packaged block: the same layout, every section switchable
// <EvaSyncBlock channels={channels} scenario={scenario} threshold={30} showScope={false} />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/sync-block · MIT licensed_
