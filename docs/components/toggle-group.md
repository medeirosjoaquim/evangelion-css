# 40 · Toggle Group

Multi-select toggle buttons.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/toggle-group.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-pressed` | `aria-pressed="true"` / `aria-pressed="false"` | `.eu-toggle` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-pressed` | present / absent | `.eu-toggle` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-toggle`) · `:active` (`eu-toggle`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/toggle-group.html`](../examples/toggle-group.html).

### Default

```html
<div class="eu-stack-sm eu-center">
  <div class="eu-toggle-group" aria-label="Active cortical nerve channels" role="group">
    <button class="eu-toggle" type="button" tabindex="0" aria-pressed="true" data-pressed="">01 AMYGDALA</button>
    <button class="eu-toggle" type="button" tabindex="-1" aria-pressed="true" data-pressed="">02 HIPPOCAMPUS</button>
    <button class="eu-toggle" type="button" tabindex="-1" aria-pressed="false">03 PARIETAL</button>
    <button class="eu-toggle" type="button" tabindex="-1" aria-pressed="false">04 MOTOR</button>
    <button class="eu-toggle" type="button" tabindex="-1" aria-pressed="true" data-pressed="">05 A10 SYNAPSE</button>
  </div>
  <div class="eu-inline-meta">ACTIVE CHANNELS:
    <strong>01 · 02 · 05</strong></div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| multiple | boolean | false | Allow multiple active toggles. |
| value | string[] | — | Controlled pressed values. |
| onValueChange | (value: string[]) => void | — | Called when pressed set changes. |

```tsx
import { ToggleGroup, Toggle } from "@ui-sdk/react/toggle"

<ToggleGroup multiple value={channels} onValueChange={setChannels} className="eu-toggle-group">
  <Toggle value="01" className="eu-toggle">01 AMYGDALA</Toggle>
  <Toggle value="05" className="eu-toggle">05 A10 SYNAPSE</Toggle>
</ToggleGroup>
```

```tsx
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"

export function CorticalChannels() {
  return (
    <ToggleGroup multiple defaultValue={["01", "05"]} className="eu-toggle-group">
      <Toggle value="01" className="eu-toggle">01 AMYGDALA</Toggle>
      <Toggle value="05" className="eu-toggle">05 A10 SYNAPSE</Toggle>
    </ToggleGroup>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/toggle-group · MIT licensed_
