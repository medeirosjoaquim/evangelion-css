# 39 · Toast

Dismissible notification banners.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/toast.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` · `mint` | `.eu-btn` `.eu-toast` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`) · `:nth-child` (`eu-toast-msg`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/toast.html`](../examples/toast.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:500px">
  <div class="eu-wrap-row">
    <button class="eu-btn" data-variant="nominal" type="button">
      NOMINAL TELOP
    </button>
    <button class="eu-btn" data-variant="primary" type="button">
      WARNING TELOP
    </button>
    <button class="eu-btn" data-variant="emergency" type="button">
      EMERGENCY TELOP
    </button>
  </div>
  <div class="eu-toast-stack" aria-live="polite" style="min-height:172px">
    <div class="eu-toast" data-variant="amber">
      <span class="eu-toast-msg">BLOOD TYPE CONFIRMED: PATTERN BLUE</span>
      <button type="button" class="eu-toast-x" aria-label="Dismiss notification">×</button>
    </div>
  </div>
</div>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-toast" data-variant="mint">
  <span class="eu-toast-msg">COOLANT FLOOD COMPLETE (96%)</span>
  <button type="button" class="eu-toast-x" aria-label="Dismiss notification">×</button>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data-variant | "amber" \| "mint" \| "emergency" | "amber" | Border and kanji highlight tone. |
| role | "status" \| "alert" | "status" | ARIA live announcement role. |

```tsx
<div className="eu-toast" data-variant="emergency" role="status">
  
  <span className="eu-toast-msg">SYNC EXCEEDS 400%</span>
</div>
```

```tsx
<div className="eu-toast" data-variant="emergency" role="status">
  
  <span className="eu-toast-msg">SYNC EXCEEDS 400% · BERSERK</span>
</div>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/toast · MIT licensed_
