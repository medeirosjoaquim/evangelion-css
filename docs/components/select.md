# 28 · Select

Dropdown option selector.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/select.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-highlighted` | present / absent | `.eu-select-item` |
| `data-selected` | present / absent | `.eu-select-item` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-select-trigger`) · `:active` (`eu-select-trigger`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/select.html`](../examples/select.html).

### Default

```html
<div style="width:100%;max-width:340px">
  <button class="eu-select-trigger" aria-label="Assigned unit" role="combobox" id="select-hero-1" type="button" aria-haspopup="listbox" aria-expanded="false" data-closed="">
    <span id="select-hero-2">UNIT KESTREL-04 · ACTIVE</span>
    <span aria-hidden="true">▾</span>
  </button>
  <textarea id="select-hero-3" aria-hidden="true" tabindex="-1" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none">kestrel-04</textarea>
</div>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-select-content" id="select-open-1" tabindex="-1" data-open="" data-side="bottom" data-align="start" >
  <div class="eu-select-list" role="listbox" id="select-open-2" aria-label="Assigned unit">
    <div class="eu-select-item" role="option" id="select-open-3" tabindex="-1" aria-selected="true" data-selected="" data-highlighted="">
      <span class="eu-select-ind" aria-hidden="true" data-selected="">▶</span>
      <span class="eu-select-text">UNIT KESTREL-04 · ACTIVE</span>
    </div>
    <div class="eu-select-item" role="option" id="select-open-4" tabindex="-1" aria-selected="false">
      <span class="eu-select-text">UNIT OSPREY-02 · STANDBY</span>
    </div>
    <div class="eu-select-item" role="option" id="select-open-5" tabindex="-1" aria-selected="false">
      <span class="eu-select-text">UNIT HARRIER-00 · PROTOTYPE</span>
    </div>
    <div class="eu-select-item" role="option" id="select-open-6" tabindex="-1" aria-selected="false">
      <span class="eu-select-text">DUMMY SYSTEM · SYNTHETIC</span>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string | — | Controlled selected value. |
| defaultValue | string | — | Initial selected value. |
| onValueChange | (value: string \| null) => void | — | Called when selection changes. |

```tsx
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectList,
  SelectItem,
  SelectItemText,
} from "@ui-sdk/react/select"

<Select value={unit} onValueChange={setUnit}>
  <SelectTrigger className="eu-select-trigger">
    <SelectValue>{label}</SelectValue>
  </SelectTrigger>
  <SelectContent className="eu-select-content">
    <SelectList className="eu-select-list">
      <SelectItem value="kestrel-04" className="eu-select-item">
        <SelectItemText>UNIT KESTREL-04</SelectItemText>
      </SelectItem>
    </SelectList>
  </SelectContent>
</Select>
```

```tsx
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectList, SelectTrigger, SelectValue } from "@ui-sdk/react/select"

export function UnitSelect() {
  return (
    <Select defaultValue="kestrel-04">
      <SelectTrigger className="eu-select-trigger" aria-label="Assigned unit">
        <SelectValue placeholder="SELECT UNIT..." />
      </SelectTrigger>
      <SelectContent className="eu-select-content">
        <SelectList>
          <SelectItem value="kestrel-04">
            <SelectItemIndicator>▶</SelectItemIndicator>
            <SelectItemText>UNIT KESTREL-04 · ACTIVE</SelectItemText>
          </SelectItem>
        </SelectList>
      </SelectContent>
    </Select>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/select · MIT licensed_
