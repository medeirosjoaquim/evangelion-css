# 21 · Input & Textarea

Text input with clear button and textarea.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/input.css`.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/input.html`](../examples/input.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:440px">
  <div class="eu-field">
    <label class="eu-field-label" for="eva-code-in">DIRECTIVE ACCESS CODE</label>
    <div class="eu-input-group">
      <input id="eva-code-in" placeholder="ENTER CODE..." class="eu-input" value="CODE: 418-AAA">
      <button class="eu-input-clear" type="button">CLR</button>
    </div>
  </div>
  <div class="eu-field">
    <label class="eu-field-label" for="eva-report-ta">BRIDGE OPERATOR LOG</label>
    <textarea id="eva-report-ta" rows="3" class="eu-textarea">Pattern Blue detected at 380m. Counter-field standing by.</textarea>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string | — | Controlled input value. |
| onValueChange | (value: string) => void | — | Called on text input. |
| placeholder | string | — | Placeholder text. |
| disabled | boolean | false | Disable field. |

```tsx
import { Input, InputGroup, InputClear } from "@ui-sdk/react/input"
import { Textarea } from "@ui-sdk/react/textarea"

<InputGroup className="eu-input-group">
  <Input value={val} onValueChange={setVal} className="eu-input" />
  <InputClear className="eu-input-clear">CLR</InputClear>
</InputGroup>
```

```tsx
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import { Textarea } from "@ui-sdk/react/textarea"

export function DirectiveFields() {
  return (
    <InputGroup className="eu-input-group">
      <Input placeholder="ENTER ACCESS CODE..." className="eu-input" />
      <InputClear className="eu-input-clear">CLR</InputClear>
    </InputGroup>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/input · MIT licensed_
