# 15 · Countdown

7-segment timer with power and tempo controls.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/countdown.css`, `layouts/dashboard.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-cd-lamp` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-lit` | one of `true` | `.eu-cd-power-box` |
| `data-power` | one of `external` | `.eu-countdown-chassis` |
| `data-selected` | present / absent | `.eu-cd-lamp` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-cd-lamp`) · `:active` (`eu-cd-lamp`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/countdown.html`](../examples/countdown.html).

### Default

_(5 KB of markup — in examples/countdown.html)_

### Internal reserve — Pass mins, secs and centis as strings; the internal chassis is crimson.

```html
<div class="eu-countdown-chassis" data-power="internal" style="width:100%;max-width:420px">
  <svg viewBox="0 0 338 104" class="eu-cd-svg" aria-label="4:54.08" role="img" preserveAspectRatio="xMidYMid meet"><g transform="translate(8, 2) skewX(-5)"><g transform="translate(6, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-off" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-off" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(66, 0) scale(1)"><circle cx="9" cy="31" r="5.2" class="eu-7seg-on" /><circle cx="9" cy="69" r="5.2" class="eu-7seg-on" /></g><g transform="translate(86, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-off" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(150, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-off" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-off" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(212, 22) scale(0.78)"><circle cx="9" cy="31" r="5.2" class="eu-7seg-on" /><circle cx="9" cy="69" r="5.2" class="eu-7seg-on" /></g><g transform="translate(230, 22) scale(0.78)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-on" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-off" /></g><g transform="translate(280, 22) scale(0.78)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-on" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g></g></svg>
</div>
```

### External power — Setting data-power to external shifts the chassis to acid yellow and green.

```html
<div class="eu-countdown-chassis" data-power="external" style="width:100%;max-width:420px">
  <svg viewBox="0 0 338 104" class="eu-cd-svg" aria-label="4:54.08" role="img" preserveAspectRatio="xMidYMid meet"><g transform="translate(8, 2) skewX(-5)"><g transform="translate(6, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-off" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-off" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(66, 0) scale(1)"><circle cx="9" cy="31" r="5.2" class="eu-7seg-on" /><circle cx="9" cy="69" r="5.2" class="eu-7seg-on" /></g><g transform="translate(86, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-off" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(150, 0) scale(1)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-off" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-off" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-off" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g><g transform="translate(212, 22) scale(0.78)"><circle cx="9" cy="31" r="5.2" class="eu-7seg-on" /><circle cx="9" cy="69" r="5.2" class="eu-7seg-on" /></g><g transform="translate(230, 22) scale(0.78)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-on" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-off" /></g><g transform="translate(280, 22) scale(0.78)"><polygon points="8,2 48,2 40,14 16,14" class="eu-7seg-on" /><polygon points="51,5 54,10 54,46 47,49 41,42 42,16" class="eu-7seg-on" /><polygon points="47,51 54,54 54,90 51,95 42,84 41,58" class="eu-7seg-on" /><polygon points="16,86 40,86 48,98 8,98" class="eu-7seg-on" /><polygon points="9,51 15,58 14,84 5,95 2,90 2,54" class="eu-7seg-on" /><polygon points="5,5 14,16 15,42 9,49 2,46 2,10" class="eu-7seg-on" /><polygon points="11,50 18,43 38,43 45,50 38,57 18,57" class="eu-7seg-on" /></g></g></svg>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| mins | string | — | Single-digit minutes string. |
| secs | string | — | Two-digit zero-padded seconds. |
| centis | string | — | Two-digit zero-padded centiseconds. |
| data-power | "internal" \| "external" | "internal" | Chassis color shift (crimson vs acid yellow/green). |

```tsx
import { EvaCountdownDigits } from "@/components/evangelion/seven-seg"

<div className="eu-countdown-chassis" data-power="internal">
  <EvaCountdownDigits mins="4" secs="54" centis="08" className="eu-cd-svg" />
</div>
```

```tsx
import { EvaCountdownDigits } from "@/components/evangelion/seven-seg"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"

const [tempo, setTempo] = useState("racing")

<EvaCountdownDigits mins="4" secs="54" centis="08" className="eu-cd-svg" />
<SegmentedControl value={tempo} onValueChange={setTempo} className="eu-cd-lamps">
  <SegmentedControlItem value="stop" className="eu-cd-lamp">STOP</SegmentedControlItem>
  <SegmentedControlItem value="racing" className="eu-cd-lamp">RACING</SegmentedControlItem>
  <SegmentedControlItem value="danger" className="eu-cd-lamp">DANGER</SegmentedControlItem>
</SegmentedControl>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/countdown · MIT licensed_
