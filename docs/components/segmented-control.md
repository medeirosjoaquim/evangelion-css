# 27 · Segmented Control

Segmented mode switch.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/input.css`, `components/segmented-control.css`, `blocks/connectors.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `mint` · `alert` | `.eu-seg-item` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:disabled` (`eu-seg-item`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/segmented-control.html`](../examples/segmented-control.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-stack-xs eu-center">
    <span class="eu-field-label">ALERT CONDITION</span>
    <div aria-label="Alert condition" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" data-tone="mint" role="radio" type="button" aria-checked="false" tabindex="-1">STANDBY</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">PATTERN BLUE</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">CRITICAL</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">BERSERK 400%</button>
    </div>
  </div>
  <div class="eu-stack-xs eu-center">
    <span class="eu-field-label">TRIAD CONSENSUS ORDER</span>
    <div aria-label="Triad consensus order" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">LOCK</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">RELEASE</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">PURGE</button>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string | — | Controlled active segment value. |
| defaultValue | string | — | Initial active segment. |
| onValueChange | (value: string \| null) => void | — | Called when active segment changes. |
| data-tone | "default" \| "mint" \| "alert" | "default" | Active fill color on SegmentedControlItem. |

```tsx
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"

<SegmentedControl value={state} onValueChange={setState} className="eu-seg">
  <SegmentedControlItem value="standby" className="eu-seg-item">STANDBY</SegmentedControlItem>
  <SegmentedControlItem value="critical" className="eu-seg-item" data-tone="alert">CRITICAL</SegmentedControlItem>
</SegmentedControl>
```

```tsx
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"

export function AlertConditionControl() {
  return (
    <SegmentedControl defaultValue="critical" className="eu-seg">
      <SegmentedControlItem value="standby" className="eu-seg-item">STANDBY</SegmentedControlItem>
      <SegmentedControlItem value="contact" className="eu-seg-item">PATTERN BLUE</SegmentedControlItem>
      <SegmentedControlItem value="critical" className="eu-seg-item">CRITICAL</SegmentedControlItem>
    </SegmentedControl>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/segmented-control · MIT licensed_
