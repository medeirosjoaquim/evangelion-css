# 33 · Phase Plot

Phase convergence: one lead per channel bending down to its offset on a signed scale. In step, every line meets at ±0; out of step, they fan out past the limit band.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `blocks/connectors.css`, `blocks/sync.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `mint` · `alert` · `neutral` · `ok` · `warn` | `.eu-seg-item` `.eu-sync-plate` |
| `data-zero` | present / absent | `.eu-sync-tick` `.eu-sync-num` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:nth-child` (`eu-sync-ro`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/phase-plot.html`](../examples/phase-plot.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:560px">
  <div aria-label="Sync scenario" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
    <button class="eu-seg-item" data-tone="mint" role="radio" type="button" aria-checked="false" tabindex="-1">LOCKED</button>
    <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">DRIFTING</button>
    <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">LOST</button>
  </div>
  <svg class="eu-sync-svg eu-sync-part eu-sync-phase" viewBox="0 0 470 266" data-state="out" role="img" aria-label="PHASE CONVERGENCE: 6 channels, limit ±30 degrees">
    <text class="eu-sync-cap" x="0" y="12">PHASE CONVERGENCE</text>
    <rect class="eu-sync-band" x="167.33333333333334" y="216" width="151.3333333333333" height="10" /><line class="eu-sync-limit" x1="167.33333333333334" x2="167.33333333333334" y1="216" y2="232" /><line class="eu-sync-limit" x1="318.66666666666663" x2="318.66666666666663" y1="216" y2="232" /><g class="eu-sync-fan-row" data-state="lock">
      <text class="eu-sync-lbl" x="0" y="42">LINK 01</text>
      <path class="eu-sync-fan" d="M84 38.0H150L266.7 226" /><rect class="eu-sync-end" x="263.2" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="drift">
      <text class="eu-sync-lbl" x="0" y="66">LINK 02</text>
      <path class="eu-sync-fan" d="M84 62.0H156L198.2 226" /><rect class="eu-sync-end" x="194.7" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="out">
      <text class="eu-sync-lbl" x="0" y="90">LINK 03</text>
      <path class="eu-sync-fan" d="M84 86.0H162L362.6 226" /><rect class="eu-sync-end" x="359.1" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="drift">
      <text class="eu-sync-lbl" x="0" y="114">LINK 04</text>
      <path class="eu-sync-fan" d="M84 110.0H168L181.9 226" /><rect class="eu-sync-end" x="178.4" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="out">
      <text class="eu-sync-lbl" x="0" y="138">LINK 05</text>
      <path class="eu-sync-fan" d="M84 134.0H174L334.6 226" /><rect class="eu-sync-end" x="331.1" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="lock">
      <text class="eu-sync-lbl" x="0" y="162">LINK 06</text>
      <path class="eu-sync-fan" d="M84 158.0H180L277.3 226" /><rect class="eu-sync-end" x="273.8" y="222.5" width="7" height="7" /></g><line class="eu-sync-axis" x1="16" x2="470" y1="226" y2="226" /><g><line class="eu-sync-tick" data-major="" x1="16" x2="16" y1="226" y2="233" />
      <text class="eu-sync-num" x="16" y="248" text-anchor="middle">−90</text>
    </g><g><line class="eu-sync-tick" x1="53.833333333333314" x2="53.833333333333314" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="91.66666666666669" x2="91.66666666666669" y1="226" y2="233" />
      <text class="eu-sync-num" x="91.66666666666669" y="248" text-anchor="middle">−60</text>
    </g><g><line class="eu-sync-tick" x1="129.5" x2="129.5" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="167.33333333333334" x2="167.33333333333334" y1="226" y2="233" />
      <text class="eu-sync-num" x="167.33333333333334" y="248" text-anchor="middle">−30</text>
    </g><g><line class="eu-sync-tick" x1="205.16666666666669" x2="205.16666666666669" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" data-zero="" x1="243" x2="243" y1="226" y2="236" />
      <text class="eu-sync-num" data-zero="" x="243" y="248" text-anchor="middle">±0</text>
    </g><g><line class="eu-sync-tick" x1="280.8333333333333" x2="280.8333333333333" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="318.66666666666663" x2="318.66666666666663" y1="226" y2="233" />
      <text class="eu-sync-num" x="318.66666666666663" y="248" text-anchor="middle">+30</text>
    </g><g><line class="eu-sync-tick" x1="356.5" x2="356.5" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="394.3333333333333" x2="394.3333333333333" y1="226" y2="233" />
      <text class="eu-sync-num" x="394.3333333333333" y="248" text-anchor="middle">+60</text>
    </g><g><line class="eu-sync-tick" x1="432.1666666666667" x2="432.1666666666667" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="470" x2="470" y1="226" y2="233" />
      <text class="eu-sync-num" x="470" y="248" text-anchor="middle">+90</text>
    </g>
    <text class="eu-sync-unit" x="470" y="12" text-anchor="end">OFFSET Δφ °</text>
  </svg>
</div>
```

### Bare: leads and axis only — Caption, unit, scale and labels are off, leaving the leads on the offset axis.

```html
<div style="width:100%;max-width:420px">
  <svg class="eu-sync-svg eu-sync-part eu-sync-phase" viewBox="0 0 470 266" data-state="out" role="img" aria-label="Phase convergence: 6 channels, limit ±30 degrees"><rect class="eu-sync-band" x="167.33333333333334" y="216" width="151.3333333333333" height="10" /><line class="eu-sync-limit" x1="167.33333333333334" x2="167.33333333333334" y1="216" y2="232" /><line class="eu-sync-limit" x1="318.66666666666663" x2="318.66666666666663" y1="216" y2="232" /><g class="eu-sync-fan-row" data-state="lock"><path class="eu-sync-fan" d="M16 38.0H150L267.1 226" /><rect class="eu-sync-end" x="263.6" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="drift"><path class="eu-sync-fan" d="M16 62.0H156L199.0 226" /><rect class="eu-sync-end" x="195.5" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="out"><path class="eu-sync-fan" d="M16 86.0H162L364.6 226" /><rect class="eu-sync-end" x="361.1" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="drift"><path class="eu-sync-fan" d="M16 110.0H168L180.4 226" /><rect class="eu-sync-end" x="176.9" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="out"><path class="eu-sync-fan" d="M16 134.0H174L335.0 226" /><rect class="eu-sync-end" x="331.5" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="lock"><path class="eu-sync-fan" d="M16 158.0H180L276.7 226" /><rect class="eu-sync-end" x="273.2" y="222.5" width="7" height="7" /></g><line class="eu-sync-axis" x1="16" x2="470" y1="226" y2="226" /></svg>
</div>
```

### Shared model with a tile and a plate — One useSyncModel clock drives a tile, a plate and a plot from the same reading.

```html
<div class="eu-stack-md" style="width:100%;max-width:560px">
  <div class="eu-wrap-row" style="gap:28px">
    <div class="eu-sync-ro eu-sync-part" data-tone="alert">
      <span class="eu-sync-ro-k">WORST</span>
      <span class="eu-sync-ro-v">
        <b>+48.2</b>
        <small>°</small>
      </span>
      <span class="eu-sync-ro-sub">LINK 03</span>
    </div>
    <div role="status" aria-live="polite" class="eu-sync-plate eu-sync-part" data-tone="alert">OUT</div>
  </div>
  <svg class="eu-sync-svg eu-sync-part eu-sync-phase" viewBox="0 0 470 266" data-state="out" role="img" aria-label="PHASE CONVERGENCE: 3 channels, limit ±30 degrees">
    <text class="eu-sync-cap" x="0" y="12">PHASE CONVERGENCE</text>
    <rect class="eu-sync-band" x="167.33333333333334" y="216" width="151.3333333333333" height="10" /><line class="eu-sync-limit" x1="167.33333333333334" x2="167.33333333333334" y1="216" y2="232" /><line class="eu-sync-limit" x1="318.66666666666663" x2="318.66666666666663" y1="216" y2="232" /><g class="eu-sync-fan-row" data-state="lock">
      <text class="eu-sync-lbl" x="0" y="42">LINK 01</text>
      <path class="eu-sync-fan" d="M84 38.0H150L267.1 226" /><rect class="eu-sync-end" x="263.6" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="drift">
      <text class="eu-sync-lbl" x="0" y="66">LINK 02</text>
      <path class="eu-sync-fan" d="M84 62.0H156L199.0 226" /><rect class="eu-sync-end" x="195.5" y="222.5" width="7" height="7" /></g><g class="eu-sync-fan-row" data-state="out">
      <text class="eu-sync-lbl" x="0" y="90">LINK 03</text>
      <path class="eu-sync-fan" d="M84 86.0H162L364.6 226" /><rect class="eu-sync-end" x="361.1" y="222.5" width="7" height="7" /></g><line class="eu-sync-axis" x1="16" x2="470" y1="226" y2="226" /><g><line class="eu-sync-tick" data-major="" x1="16" x2="16" y1="226" y2="233" />
      <text class="eu-sync-num" x="16" y="248" text-anchor="middle">−90</text>
    </g><g><line class="eu-sync-tick" x1="53.833333333333314" x2="53.833333333333314" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="91.66666666666669" x2="91.66666666666669" y1="226" y2="233" />
      <text class="eu-sync-num" x="91.66666666666669" y="248" text-anchor="middle">−60</text>
    </g><g><line class="eu-sync-tick" x1="129.5" x2="129.5" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="167.33333333333334" x2="167.33333333333334" y1="226" y2="233" />
      <text class="eu-sync-num" x="167.33333333333334" y="248" text-anchor="middle">−30</text>
    </g><g><line class="eu-sync-tick" x1="205.16666666666669" x2="205.16666666666669" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" data-zero="" x1="243" x2="243" y1="226" y2="236" />
      <text class="eu-sync-num" data-zero="" x="243" y="248" text-anchor="middle">±0</text>
    </g><g><line class="eu-sync-tick" x1="280.8333333333333" x2="280.8333333333333" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="318.66666666666663" x2="318.66666666666663" y1="226" y2="233" />
      <text class="eu-sync-num" x="318.66666666666663" y="248" text-anchor="middle">+30</text>
    </g><g><line class="eu-sync-tick" x1="356.5" x2="356.5" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="394.3333333333333" x2="394.3333333333333" y1="226" y2="233" />
      <text class="eu-sync-num" x="394.3333333333333" y="248" text-anchor="middle">+60</text>
    </g><g><line class="eu-sync-tick" x1="432.1666666666667" x2="432.1666666666667" y1="226" y2="230" /></g><g><line class="eu-sync-tick" data-major="" x1="470" x2="470" y1="226" y2="233" />
      <text class="eu-sync-num" x="470" y="248" text-anchor="middle">+90</text>
    </g>
    <text class="eu-sync-unit" x="470" y="12" text-anchor="end">OFFSET Δφ °</text>
  </svg>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| model | SyncModel | — | A model from useSyncModel, shared with other parts. When set, channels and the model options below are ignored. |
| channels | SyncChannel[] | — | Without a model the part runs its own: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }. |
| scenario / duration / offsets / threshold / range / frequency / history / paused / onStateChange | SyncModelOptions | — | Options for the part's own model; see useSyncModel under Sync Block. |
| caption / captionJp | string \| null | "PHASE CONVERGENCE" / "" | Caption at the top left. null or an empty string hides it. |
| unit | string \| null | "OFFSET Δφ °" | Unit at the top right. null hides it. |
| showLabels | boolean | true | Channel labels at the left of each lead. |
| showScale | boolean | true | Ticks and numbers under the axis. |
| showLimit | boolean | true | The limit band and its edges. |
| ariaLabel | string | — | Accessible name; defaults to a sentence from the caption and limit. |

```tsx
import { EvaPhasePlot } from "@/components/evangelion/sync/phase-plot"
import { useSyncModel } from "@/components/evangelion/sync/model"

// alone: the plot runs its own clock
<EvaPhasePlot channels={channels} scenario="drifting" threshold={30} />

// shared: one model drives several parts
const model = useSyncModel(channels, { scenario })
<EvaPhasePlot model={model} />
```

```tsx
import { EvaPhasePlot } from "@/components/evangelion/sync/phase-plot"
import { syncPreset } from "@/components/evangelion/sync/model"

const { channels } = syncPreset("critical")

// runs its own clock
<EvaPhasePlot channels={channels} scenario="drifting" threshold={30} />

// or draws from a model shared with other parts
<EvaPhasePlot model={model} />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/phase-plot · MIT licensed_
