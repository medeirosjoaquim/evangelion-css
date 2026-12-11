# 10 · Button

Action buttons.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/button.html`](../examples/button.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-wrap-row">
    <button class="eu-btn" data-variant="primary" type="button">
      EXECUTE DIRECTIVE
    </button>
    <button class="eu-btn" data-variant="secondary" type="button">
      STANDBY MODE
    </button>
    <button class="eu-btn" data-variant="nominal" type="button">
      INVERT A.T. FIELD
    </button>
    <button class="eu-btn" data-variant="emergency" type="button">
      EMERGENCY OVERRIDE
    </button>
    <button class="eu-btn" data-variant="monolith" type="button">
      EPISODE: 01
    </button>
    <button class="eu-btn" data-variant="secondary" type="button" disabled data-disabled="">
      LOCKED
    </button>
  </div>
  <div class="eu-inline-meta">ACTIVATIONS LOGGED:
    <strong>000</strong></div>
</div>
```

### Button variants — Set data-variant to pick one of five treatments, from primary to monolith.

```html
<div class="eu-wrap-row">
  <button class="eu-btn" data-variant="primary" type="button">
    PRIMARY
  </button>
  <button class="eu-btn" data-variant="secondary" type="button">
    SECONDARY
  </button>
  <button class="eu-btn" data-variant="nominal" type="button">
    NOMINAL
  </button>
  <button class="eu-btn" data-variant="emergency" type="button">
    EMERGENCY
  </button>
  <button class="eu-btn" data-variant="monolith" type="button">
    MONOLITH
  </button>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data-variant | "primary" \| "secondary" \| "nominal" \| "emergency" \| "monolith" | "secondary" | Button visual treatment. |
| disabled | boolean | false | Disable interaction. |
| onClick | MouseEventHandler | — | Click handler. |

```tsx
import { Button } from "@ui-sdk/react/button"

<Button className="eu-btn" data-variant="primary">
  EXECUTE DIRECTIVE
</Button>
```

```tsx
import { Button } from "@ui-sdk/react/button"

export function ConsoleButtons() {
  return (
    >
      <Button className="eu-btn" data-variant="primary">EXECUTE DIRECTIVE</Button>
      <Button className="eu-btn" data-variant="nominal">INVERT A.T. FIELD</Button>
      <Button className="eu-btn" data-variant="emergency">EMERGENCY OVERRIDE</Button>
    </>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/button · MIT licensed_
