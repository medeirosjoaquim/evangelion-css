# 31 · Stat Tile

One labelled readout: a key, a large value with its unit and a caption under it. The tone colours the value. Every piece is optional, and it is not tied to any model.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `blocks/sync.css`.

## States & variants (what the CSS reads)

CSS states, no attribute needed: `:nth-child` (`eu-sync-ro`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/stat-tile.html`](../examples/stat-tile.html).

### Default

```html
<div class="eu-wrap-row" style="gap:28px">
  <div class="eu-sync-ro eu-sync-part" data-tone="default">
    <span class="eu-sync-ro-k">QUEUE DEPTH</span>
    <span class="eu-sync-ro-v">
      <b>1,284</b>
      <small>jobs</small>
    </span>
    <span class="eu-sync-ro-sub">KESTREL-04 · INGEST</span>
  </div>
  <div class="eu-sync-ro eu-sync-part" data-tone="warn">
    <span class="eu-sync-ro-k">P99 LATENCY</span>
    <span class="eu-sync-ro-v">
      <b>482</b>
      <small>ms</small>
    </span>
    <span class="eu-sync-ro-sub">BUDGET 400 ms</span>
  </div>
  <div class="eu-sync-ro eu-sync-part" data-tone="alert">
    <span class="eu-sync-ro-k">ERROR RATE</span>
    <span class="eu-sync-ro-v">
      <b>2.4</b>
      <small>%</small>
    </span>
    <span class="eu-sync-ro-sub">LIMIT 1.0 %</span>
  </div>
  <div class="eu-sync-ro eu-sync-part" data-tone="ok">
    <span class="eu-sync-ro-k">UPTIME</span>
    <span class="eu-sync-ro-v">
      <b>99.98</b>
      <small>%</small>
    </span>
  </div>
</div>
```

### Bare: value only — A tile with only a value and a unit, no key line or caption.

```html
<div class="eu-sync-ro eu-sync-part" data-tone="default">
  <span class="eu-sync-ro-v">
    <b>99.98</b>
    <small>%</small>
  </span>
</div>
```

### Key and value — label adds the key line above the value.

```html
<div class="eu-sync-ro eu-sync-part" data-tone="default">
  <span class="eu-sync-ro-k">REPLICAS</span>
  <span class="eu-sync-ro-v">
    <b>4/4</b>
  </span>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| label | ReactNode | — | Key line. Omit to drop it. |
| labelJp | ReactNode | — | Secondary key text after the label, smaller and muted. |
| value | ReactNode | — | The value, already formatted. Set in the display face with tabular figures. |
| unit | ReactNode | — | Unit after the value. |
| caption | ReactNode | — | Small line under the value. Omit to drop it; "" keeps its height with no text, so a row of tiles stays aligned. |
| tone | "default" \| "ok" \| "warn" \| "alert" | "default" | Colours the value. |
| ...rest | HTMLAttributes<HTMLDivElement> | — | Passed to the root div. |

```tsx
import { EvaStatTile } from "@/components/evangelion/sync/stat-tile"

<EvaStatTile label="P99 LATENCY" value="482" unit="ms" caption="BUDGET 400 ms" tone="warn" />
```

```tsx
import { EvaStatTile } from "@/components/evangelion/sync/stat-tile"

<EvaStatTile label="QUEUE DEPTH" labelJp="" value="1,284" unit="jobs" caption="KESTREL-04 · INGEST" />
<EvaStatTile label="P99 LATENCY" value="482" unit="ms" caption="BUDGET 400 ms" tone="warn" />
<EvaStatTile label="ERROR RATE" value="2.4" unit="%" tone="alert" />
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/stat-tile · MIT licensed_
