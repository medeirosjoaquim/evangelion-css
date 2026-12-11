# 41 · Tooltip

Hover and focus label.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/popover-tooltip.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-ending-style` | present / absent | `.eu-tooltip` |
| `data-starting-style` | present / absent | `.eu-tooltip` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/tooltip.html`](../examples/tooltip.html).

### Default

```html
<div class="eu-wrap-row">
  <button class="eu-btn" data-variant="secondary" type="button" aria-describedby="tooltip-hero-1">
    A10 NERVE
  </button>
  <div class="eu-tooltip" role="tooltip" id="tooltip-hero-1" hidden data-closed="">Mesolimbic neural pathway linking pilot psyche to biomechanical core.</div>
  <button class="eu-btn" data-variant="nominal" type="button" aria-describedby="tooltip-hero-2">
    A.T. FIELD
  </button>
  <div class="eu-tooltip" role="tooltip" id="tooltip-hero-2" hidden data-closed="">Absolute Terror Field — octagonal phase barrier neutralizing hostile force.</div>
  <button class="eu-btn" data-variant="emergency" type="button" aria-describedby="tooltip-hero-3">
    S² ENGINE
  </button>
  <div class="eu-tooltip" role="tooltip" id="tooltip-hero-3" hidden data-closed="">Super Solenoid perpetual organ removing the 05:00 internal battery limit.</div>
</div>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-tooltip" role="tooltip" id="tooltip-open-1" data-side="top" data-align="center" data-open="" >Mesolimbic neural pathway linking pilot psyche to biomechanical core.</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| sideOffset | number | 8 | Distance in px from trigger. |
| delay | number | 300 | Hover open delay in ms. |

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@ui-sdk/react/tooltip"

<Tooltip>
  <TooltipTrigger className="eu-btn">A.T. FIELD</TooltipTrigger>
  <TooltipContent className="eu-tooltip" sideOffset={8}>
    Octagonal phase barrier.
  </TooltipContent>
</Tooltip>
```

```tsx
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"

export function TelemetryTooltip() {
  return (
    <Tooltip>
      <TooltipTrigger className="eu-btn">A.T. FIELD</TooltipTrigger>
      <TooltipContent className="eu-tooltip" sideOffset={8}>
        Absolute Terror Field — octagonal phase barrier.
      </TooltipContent>
    </Tooltip>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/tooltip · MIT licensed_
