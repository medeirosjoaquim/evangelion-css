# 01 · Accordion

Expandable stacked sections.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/accordion.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-expanded` | `aria-expanded="true"` / `aria-expanded="false"` | `.eu-acc-trigger` |
| `data-disabled` | present / absent | `.eu-acc-trigger` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:last-child` (`eu-acc-item`) · `:disabled` (`eu-acc-trigger`) · `:active` (`eu-acc-trigger`) · `:nth-child` (`eu-acc-chevron`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/accordion.html`](../examples/accordion.html).

### Default

```html
<div class="eu-accordion">
  <div class="eu-acc-item" data-open="">
    <h3 class="eu-acc-header" data-open="">
      <button class="eu-acc-trigger" id="accordion-hero-1" type="button" aria-expanded="true" data-open="" aria-controls="accordion-hero-2">
        <span class="eu-acc-num">01</span>
        <span class="eu-acc-title">A.T. Field Neutralization</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="accordion-hero-2" aria-labelledby="accordion-hero-1" data-open="">Deploy opposing phase barrier to erode hostile Pattern Blue field. Maintain harmonics within ±12 trim to prevent phase backlash.</div>
  </div>
  <div class="eu-acc-item" data-closed="">
    <h3 class="eu-acc-header" data-closed="">
      <button class="eu-acc-trigger" id="accordion-hero-3" type="button" aria-expanded="false" data-closed="">
        <span class="eu-acc-num">02</span>
        <span class="eu-acc-title">Entry Plug Depth &amp; LCL Purity</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
  </div>
  <div class="eu-acc-item" data-closed="">
    <h3 class="eu-acc-header" data-closed="">
      <button class="eu-acc-trigger" id="accordion-hero-4" type="button" aria-expanded="false" data-closed="">
        <span class="eu-acc-num">03</span>
        <span class="eu-acc-title">Internal Reserve Countdown</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
  </div>
</div>
```

### Open state (static)

Upstream renders popups in place so they stay inside `.eu-shell` and keep the tokens; do the same (no `document.body` portal), or give your portal container the shell attributes. Its primitives toggle them with the Popover API (`popover="manual"`, removed here) — the CSS does not read it.

```html
<div class="eu-acc-panel" role="region" id="accordion-open-1" aria-labelledby="accordion-open-2" data-open="">Nominal insertion holds at +14.0. Negative depth below −20.0 risks ego-boundary dissolution and requires immediate neural dampening.</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string[] | — | Controlled open item values. |
| defaultValue | string[] | [] | Initial open item values. |
| multiple | boolean | false | Allow multiple panels open at once. |
| onValueChange | (value: string[]) => void | — | Called when open items change. |

```tsx
import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionPanel,
} from "@ui-sdk/react/accordion"

<Accordion defaultValue={["item-1"]} className="eu-accordion">
  <AccordionItem value="item-1" className="eu-acc-item">
    <AccordionHeader className="eu-acc-header">
      <AccordionTrigger className="eu-acc-trigger">Title</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel className="eu-acc-panel">Content</AccordionPanel>
  </AccordionItem>
</Accordion>
```

```tsx
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"

export function DossierAccordion() {
  return (
    <Accordion defaultValue={["at-field"]} className="eu-accordion">
      <AccordionItem value="at-field" className="eu-acc-item">
        <AccordionHeader className="eu-acc-header">
          <AccordionTrigger className="eu-acc-trigger">
            <span>01</span>
            <span>A.T. Field Neutralization</span>
            
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel className="eu-acc-panel">
          Deploy opposing phase barrier to erode hostile Pattern Blue field.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/accordion · MIT licensed_
