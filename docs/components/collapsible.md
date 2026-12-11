# 13 · Collapsible

Toggleable content panel.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/collapsible.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/collapsible.html`](../examples/collapsible.html).

### Default

```html
<div class="eu-collapsible" data-open="">
  <div class="eu-coll-head">
    <div>
      <div class="eu-coll-jp">CLASSIFIED · FILE 4088</div>
      <div class="eu-coll-title">ENTRY PLUG BIO-METRICS</div>
    </div>
    <button class="eu-btn" data-variant="secondary" id="collapsible-hero-1" type="button" aria-expanded="true" aria-controls="collapsible-hero-2" data-open="">
      CONCEAL
    </button>
  </div>
  <div class="eu-coll-panel" id="collapsible-hero-2" data-open="">
    <div class="eu-kv-row">
      <span>PLUG DEPTH</span>
      <strong class="eu-txt-alert">−14.6 (NEGATIVE)</strong>
    </div>
    <div class="eu-kv-row">
      <span>LCL OXYGENATION</span>
      <strong class="eu-txt-mint">99.9984%</strong>
    </div>
    <div class="eu-kv-row">
      <span>EGO BOUNDARY</span>
      <strong>STABLE · MONITOR A10</strong>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| open | boolean | — | Controlled open state. |
| defaultOpen | boolean | false | Initial open state. |
| onOpenChange | (open: boolean) => void | — | Called when open state changes. |

```tsx
import { Collapsible, CollapsibleTrigger, CollapsiblePanel } from "@ui-sdk/react/collapsible"

<Collapsible defaultOpen className="eu-collapsible">
  <CollapsibleTrigger className="eu-btn">TOGGLE</CollapsibleTrigger>
  <CollapsiblePanel className="eu-coll-panel">Details</CollapsiblePanel>
</Collapsible>
```

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"

export function DossierCollapsible() {
  return (
    <Collapsible defaultOpen className="eu-collapsible">
      <CollapsibleTrigger className="eu-btn">DECLASSIFY</CollapsibleTrigger>
      <CollapsiblePanel className="eu-coll-panel">
        PLUG DEPTH: −14.6 · LCL PURITY: 99.9984%
      </CollapsiblePanel>
    </Collapsible>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/collapsible · MIT licensed_
