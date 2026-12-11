# 16 · Dialog

Modal dialog window.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/dialog.css`, `components/input.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-ending-style` | present / absent | `.eu-dialog` |
| `data-starting-style` | present / absent | `.eu-dialog` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` `.eu-dialog` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/dialog.html`](../examples/dialog.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-inline-meta">ACTIVE DESIGNATION:
    <strong>KESTREL-04</strong></div>
  <button class="eu-btn" data-variant="primary" id="dialog-hero-1" aria-haspopup="dialog" data-closed="" type="button">
    OPEN PLUG CONFIG
  </button>
</div>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-dialog-backdrop" role="presentation" data-open=""></div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| open | boolean | — | Controlled open state. |
| defaultOpen | boolean | false | Initial open state. |
| onOpenChange | (open: boolean) => void | — | Called when open state changes. |

```tsx
import {
  Dialog,
  DialogTrigger,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@ui-sdk/react/dialog"

<Dialog>
  <DialogTrigger className="eu-btn" data-variant="primary">OPEN</DialogTrigger>
  <DialogBackdrop className="eu-dialog-backdrop" />
  <DialogContent className="eu-dialog">
    <DialogTitle className="eu-dialog-title">Configuration</DialogTitle>
    <DialogClose className="eu-btn">CLOSE</DialogClose>
  </DialogContent>
</Dialog>
```

```tsx
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"

export function PlugConfigDialog() {
  return (
    <Dialog>
      <DialogTrigger className="eu-btn">OPEN PLUG CONFIG</DialogTrigger>
      <DialogBackdrop className="eu-dialog-backdrop" />
      <DialogContent className="eu-dialog">
        <DialogTitle>ENTRY PLUG CONFIGURATION</DialogTitle>
        <DialogClose className="eu-btn">CLOSE</DialogClose>
      </DialogContent>
    </Dialog>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/dialog · MIT licensed_
