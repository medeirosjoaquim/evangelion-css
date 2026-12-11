# 12 · Checkbox

Multi-select checklist switches.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/checkbox-radio.css`, `layouts/dashboard.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-check-box`) · `:active` (`eu-check-box`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/checkbox.html`](../examples/checkbox.html).

### Default

```html
<div class="eu-stack-sm" style="width:100%;max-width:440px">
  <div class="eu-check-group" aria-label="Launch sequence pre-flight checks" role="group">
    <label class="eu-check-row">
      <button class="eu-check-box" role="checkbox" type="button" aria-checked="true" tabindex="0" data-checked="" id="checkbox-hero-1">
        <span class="eu-check-ind" data-checked="">■</span>
      </button>
      <span class="eu-check-label">LCL Pressurization (99.998%)</span>
    </label>
    <label class="eu-check-row">
      <button class="eu-check-box" role="checkbox" type="button" aria-checked="true" tabindex="0" data-checked="" id="checkbox-hero-2">
        <span class="eu-check-ind" data-checked="">■</span>
      </button>
      <span class="eu-check-label">A10 Nerve Synapse Bridge</span>
    </label>
    <label class="eu-check-row">
      <button class="eu-check-box" role="checkbox" type="button" aria-checked="false" tabindex="0" id="checkbox-hero-3"></button>
      <span class="eu-check-label">External Umbilical Cable Lock</span>
    </label>
    <label class="eu-check-row">
      <button class="eu-check-box" role="checkbox" type="button" aria-checked="false" tabindex="0" id="checkbox-hero-4"></button>
      <span class="eu-check-label">Release Shoulder Restraint Bolts</span>
    </label>
  </div>
  <div class="eu-inline-meta">VERIFIED STAGES:
    <strong>2 / 4</strong></div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string[] | — | Controlled checked values on CheckboxGroup. |
| defaultValue | string[] | [] | Initial checked values. |
| onValueChange | (value: string[]) => void | — | Called when selection changes. |
| disabled | boolean | false | Disable checkbox or group. |

```tsx
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@ui-sdk/react/checkbox"

<CheckboxGroup value={checked} onValueChange={setChecked} className="eu-check-group">
  <label className="eu-check-row">
    <Checkbox value="lcl" className="eu-check-box">
      <CheckboxIndicator className="eu-check-ind">■</CheckboxIndicator>
    </Checkbox>
    <span className="eu-check-label">LCL Pressurized</span>
  </label>
</CheckboxGroup>
```

```tsx
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@ui-sdk/react/checkbox"

export function LaunchChecklist() {
  return (
    <CheckboxGroup defaultValue={["lcl", "a10"]} className="eu-check-group">
      <label className="eu-check-row">
        <Checkbox value="lcl" className="eu-check-box">
          <CheckboxIndicator className="eu-check-ind">■</CheckboxIndicator>
        </Checkbox>
        <span>LCL Pressurization (99.998%)</span>
      </label>
    </CheckboxGroup>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/checkbox · MIT licensed_
