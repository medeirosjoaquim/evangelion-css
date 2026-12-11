# 09 · Badge

Status labels.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/badge.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `blue` · `mint` · `emergency` · `red-plate` · `monolith` | `.eu-badge` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/badge.html`](../examples/badge.html).

### Default

```html
<div class="eu-wrap-row">
  <span class="eu-badge" data-variant="amber">
    PRIORITY: AAA
  </span>
  <span class="eu-badge" data-variant="blue">
    PATTERN: BLUE
  </span>
  <span class="eu-badge" data-variant="mint">
    SYNC 74.2% · NOMINAL
  </span>
  <span class="eu-badge" data-variant="emergency">
    APPROACHING LIMITS
  </span>
  <span class="eu-badge" data-variant="red-plate">
    REFUSED
  </span>
  <span class="eu-badge" data-variant="monolith">
    SOUND ONLY
  </span>
</div>
```

### Status variants — Five data-variant values cover priority, pattern, nominal, critical and refused states.

```html
<div class="eu-wrap-row">
  <span class="eu-badge" data-variant="amber">
    PRIORITY: AAA
  </span>
  <span class="eu-badge" data-variant="blue">
    PATTERN: BLUE
  </span>
  <span class="eu-badge" data-variant="mint">
    NOMINAL
  </span>
  <span class="eu-badge" data-variant="emergency">
    CRITICAL
  </span>
  <span class="eu-badge" data-variant="red-plate">
    REFUSED
  </span>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data-variant | "amber" \| "blue" \| "mint" \| "emergency" \| "red-plate" \| "monolith" | "amber" | Visual status variant. |

```tsx
<span className="eu-badge" data-variant="blue">PATTERN: BLUE</span>
```

```tsx
<span className="eu-badge" data-variant="blue">PATTERN: BLUE</span>
<span className="eu-badge" data-variant="mint">SYNC 74.2% · NOMINAL</span>
<span className="eu-badge" data-variant="emergency">APPROACHING LIMITS</span>
<span className="eu-badge" data-variant="monolith">SOUND ONLY</span>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/badge · MIT licensed_
