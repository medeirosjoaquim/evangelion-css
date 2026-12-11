# 30 · Switch

Binary toggle switch.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/checkbox-radio.css`, `components/switch.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-switch` |
| `data-checked` | present / absent | `.eu-switch` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-switch`) · `:active` (`eu-switch`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/switch.html`](../examples/switch.html).

### Default

```html
<div class="eu-stack-sm" style="width:100%;max-width:440px">
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">DUMMY PLUG OVERRIDE</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="false" tabindex="0">
      <span class="eu-switch-thumb"></span>
    </button>
  </label>
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">RESTRAINT PYLON LOCKS</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="true" tabindex="0" data-checked="">
      <span class="eu-switch-thumb" data-checked=""></span>
    </button>
  </label>
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">TERMINAL BULKHEAD SEAL</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="true" tabindex="0" data-checked="">
      <span class="eu-switch-thumb" data-checked=""></span>
    </button>
  </label>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| checked | boolean | — | Controlled on/off state. |
| defaultChecked | boolean | false | Initial on/off state. |
| onCheckedChange | (checked: boolean) => void | — | Called when toggled. |

```tsx
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

<Switch checked={on} onCheckedChange={setOn} className="eu-switch">
  <SwitchThumb className="eu-switch-thumb" />
</Switch>
```

```tsx
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

export function DummySystemSwitch() {
  return (
    <Switch defaultChecked className="eu-switch">
      <SwitchThumb className="eu-switch-thumb" />
    </Switch>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/switch · MIT licensed_
