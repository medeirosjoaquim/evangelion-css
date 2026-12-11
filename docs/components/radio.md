# 26 · Radio Group

Single-choice option list.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/checkbox-radio.css`.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/radio.html`](../examples/radio.html).

### Default

```html
<div class="eu-radio-group" aria-label="Main energy supply mode" role="radiogroup">
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1"></button>
    <span class="eu-check-label">External Umbilical Cable · Unlimited</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">
      <span class="eu-radio-dot" data-checked=""></span>
    </button>
    <span class="eu-check-label">Internal Battery · 05:00 Standard Output</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1"></button>
    <span class="eu-check-label">Internal Battery · 01:00 Maximum Combat Draw</span>
  </label>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string | — | Controlled selected value. |
| defaultValue | string | — | Initial selected value. |
| onValueChange | (value: string \| null) => void | — | Called when selection changes. |

```tsx
import { RadioGroup, Radio, RadioIndicator } from "@ui-sdk/react/radio"

<RadioGroup value={mode} onValueChange={setMode} className="eu-radio-group">
  <label className="eu-radio-row">
    <Radio value="internal" className="eu-radio-btn">
      <RadioIndicator className="eu-radio-dot" />
    </Radio>
    <span className="eu-check-label">Internal Battery</span>
  </label>
</RadioGroup>
```

```tsx
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"

export function PowerModeRadio() {
  return (
    <RadioGroup defaultValue="internal-std" className="eu-radio-group">
      <label className="eu-radio-row">
        <Radio value="internal-std" className="eu-radio-btn">
          <RadioIndicator className="eu-radio-dot" />
        </Radio>
        <span>Internal Battery · 05:00 Standard Output</span>
      </label>
    </RadioGroup>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/radio · MIT licensed_
