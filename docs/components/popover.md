# 25 · Popover

Anchored floating panel.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/popover-tooltip.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-ending-style` | present / absent | `.eu-popover` |
| `data-starting-style` | present / absent | `.eu-popover` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/popover.html`](../examples/popover.html).

### Default

```html
<button class="eu-btn" data-variant="secondary" id="popover-hero-1" aria-haspopup="dialog" aria-expanded="false" data-closed="" type="button">
  INSPECT SECTOR K4-05 ▾
</button>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-popover" role="dialog" id="popover-open-1" tabindex="-1" data-open="" aria-labelledby="popover-open-2" data-side="bottom" data-align="center" aria-describedby="popover-open-3" >
  <h2 class="eu-pop-title" id="popover-open-2">K4-05 · STERNAL BIO-CORE</h2>
  <p class="eu-pop-desc" id="popover-open-3">Core containment integrity at 41%. Thermal load 138.4°C. Recommend immediate coolant flood.</p>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| open | boolean | — | Controlled open state. |
| onOpenChange | (open: boolean) => void | — | Called when open state changes. |
| sideOffset | number | 8 | Distance in px from trigger. |

```tsx
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from "@ui-sdk/react/popover"

<Popover>
  <PopoverTrigger className="eu-btn">INSPECT</PopoverTrigger>
  <PopoverContent className="eu-popover" sideOffset={8}>
    <PopoverTitle className="eu-pop-title">K4-05</PopoverTitle>
  </PopoverContent>
</Popover>
```

```tsx
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@ui-sdk/react/popover"

export function SectorPopover() {
  return (
    <Popover>
      <PopoverTrigger className="eu-btn">INSPECT SECTOR K4-05</PopoverTrigger>
      <PopoverContent className="eu-popover" sideOffset={8}>
        <PopoverTitle>K4-05 · STERNAL BIO-CORE</PopoverTitle>
        <PopoverDescription>Core integrity 41% · 138.4°C.</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/popover · MIT licensed_
