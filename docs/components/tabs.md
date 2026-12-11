# 37 · Tabs

Tabbed view switcher.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/tabs.css`, `blocks/connectors.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-selected` | `aria-selected="true"` / `aria-selected="false"` | `.eu-tab` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-tab` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:has` (`eu-tablist`) · `:nth-of-type` (`eu-tablist`) · `:disabled` (`eu-tab`) · `:active` (`eu-tab`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/tabs.html`](../examples/tabs.html).

### Default

```html
<div class="eu-tabs" style="width:100%;max-width:540px">
  <div class="eu-tablist" aria-label="Monitor feed tabs" role="tablist">
    <button class="eu-tab" role="tab" id="tabs-hero-1" type="button" tabindex="0" aria-selected="true" data-selected="" aria-controls="tabs-hero-2">01 ANATOMY</button>
    <button class="eu-tab" role="tab" id="tabs-hero-3" type="button" tabindex="-1" aria-selected="false">02 HARMONICS</button>
    <button class="eu-tab" role="tab" id="tabs-hero-4" type="button" tabindex="-1" aria-selected="false">03 CORE HEX</button>
    <button class="eu-tab" role="tab" id="tabs-hero-5" type="button" tabindex="-1" aria-selected="false">04 TRIAD</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel" id="tabs-hero-2" aria-labelledby="tabs-hero-1" data-selected="" tabindex="0"><strong>UNIT KESTREL-04:</strong>
    Port shoulder pylon integrity 34%. Sternal bio-core temperature 139.6°C. Hard-cut transition with zero crossfade.</div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | string | — | Controlled active tab value. |
| defaultValue | string | — | Initial active tab. |
| onValueChange | (value: string) => void | — | Called when active tab changes. |

```tsx
import { Tabs, TabsList, TabsTab, TabsPanel } from "@ui-sdk/react/tabs"

<Tabs defaultValue="tab-1" className="eu-tabs">
  <TabsList className="eu-tablist">
    <TabsTab value="tab-1" className="eu-tab">01 FEED</TabsTab>
  </TabsList>
  <TabsPanel value="tab-1" className="eu-tabpanel">Panel</TabsPanel>
</Tabs>
```

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"

export function MonitorTabs() {
  return (
    <Tabs defaultValue="anatomy" className="eu-tabs">
      <TabsList className="eu-tablist">
        <TabsTab value="anatomy" className="eu-tab">01 ANATOMY</TabsTab>
        <TabsTab value="harmonics" className="eu-tab">02 HARMONICS</TabsTab>
      </TabsList>
      <TabsPanel value="anatomy" className="eu-tabpanel">...</TabsPanel>
      <TabsPanel value="harmonics" className="eu-tabpanel">...</TabsPanel>
    </Tabs>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/tabs · MIT licensed_
