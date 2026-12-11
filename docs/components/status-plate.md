# 32 · Status Plate

A state badge: an outlined plate whose colour follows its tone, filled on alert. It announces changes politely, so it can sit in a header and say what the system is doing.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/segmented-control.css`, `blocks/connectors.css`, `blocks/sync.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `neutral` · `ok` · `warn` · `alert` · `mint` | `.eu-sync-plate` `.eu-seg-item` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/status-plate.html`](../examples/status-plate.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-wrap-row">
    <div class="eu-sync-plate eu-sync-part" data-tone="neutral">STANDBY</div>
    <div class="eu-sync-plate eu-sync-part" data-tone="ok">NOMINAL</div>
    <div class="eu-sync-plate eu-sync-part" data-tone="warn">WARNING</div>
    <div class="eu-sync-plate eu-sync-part" data-tone="alert">ALERT</div>
  </div>
  <div class="eu-wrap-row">
    <div aria-label="Plate tone" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">NEUTRAL</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">OK</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">WARN</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">ALERT</button>
    </div>
    <div role="status" aria-live="polite" class="eu-sync-plate eu-sync-part" data-tone="ok">IN STEP</div>
  </div>
</div>
```

### Bare: tone only — A plate with just a tone shows its default wording; live off keeps it still.

```html
<div class="eu-sync-plate eu-sync-part" data-tone="ok">NOMINAL</div>
```

### With secondary text — label and labelJp add the main and secondary wording to a plate.

```html
<div class="eu-sync-plate eu-sync-part" data-tone="alert">REPLICA BEHIND</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| tone | "neutral" \| "ok" \| "warn" \| "alert" | "neutral" | Colour; alert fills the plate. |
| label | ReactNode | "STANDBY" / "NOMINAL" / "WARNING" / "ALERT" | Main text; defaults to a word for the tone. null hides it. |
| labelJp | ReactNode | — | Secondary text after the label. |
| live | boolean | true | role="status" and aria-live="polite", so a change is announced. false for a static badge. |
| ...rest | HTMLAttributes<HTMLDivElement> | — | Passed to the root div. |

```tsx
import { EvaStatusPlate } from "@/components/evangelion/sync/status-plate"

<EvaStatusPlate tone="warn" label="LAGGING" />
```

```tsx
import { EvaStatusPlate } from "@/components/evangelion/sync/status-plate"

<EvaStatusPlate tone="ok" label="IN STEP" />
<EvaStatusPlate tone="warn" label="LAGGING" />
<EvaStatusPlate tone="alert" label="REPLICA BEHIND" labelJp="" />
<EvaStatusPlate tone="neutral" />  // "STANDBY"
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/status-plate · MIT licensed_
