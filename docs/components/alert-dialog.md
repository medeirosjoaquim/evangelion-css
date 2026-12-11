# 03 · Alert Dialog

Confirmation modal for destructive actions.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/dialog.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-ending-style` | present / absent | `.eu-dialog` |
| `data-starting-style` | present / absent | `.eu-dialog` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` `.eu-dialog` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/alert-dialog.html`](../examples/alert-dialog.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-inline-meta">CABLE STATE:
    <strong class="eu-txt-mint">EXTERNAL UMBILICAL LINKED</strong></div>
  <button class="eu-btn" data-variant="emergency" id="alert-dialog-hero-1" aria-haspopup="dialog" data-closed="" type="button">
    SEVER UMBILICAL CABLE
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
| data-variant | "default" \| "emergency" | "default" | Border and hazard stripe styling. |

```tsx
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
} from "@ui-sdk/react/alert-dialog"

<AlertDialog>
  <AlertDialogTrigger className="eu-btn" data-variant="emergency">
    SEVER CABLE
  </AlertDialogTrigger>
  <AlertDialogBackdrop className="eu-dialog-backdrop" />
  <AlertDialogContent className="eu-dialog" data-variant="emergency">
    <AlertDialogTitle>Confirm action?</AlertDialogTitle>
    <AlertDialogDescription>Drops unit to 05:00 reserve.</AlertDialogDescription>
    <AlertDialogClose className="eu-btn">ABORT</AlertDialogClose>
  </AlertDialogContent>
</AlertDialog>
```

```tsx
import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog"

export function SeverUmbilicalDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger className="eu-btn" data-variant="emergency">
        SEVER UMBILICAL CABLE
      </AlertDialogTrigger>
      <AlertDialogBackdrop className="eu-dialog-backdrop" />
      <AlertDialogContent className="eu-dialog" data-variant="emergency">
        
        <AlertDialogTitle>CONFIRM UMBILICAL CABLE SEVERANCE?</AlertDialogTitle>
        <AlertDialogDescription>Drops unit to 05:00 internal reserve.</AlertDialogDescription>
        <AlertDialogClose className="eu-btn">ABORT</AlertDialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/alert-dialog · MIT licensed_
