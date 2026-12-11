# 17 · Emergency Hex

One emergency tile: a flat-top hexagon with ▲, the word level across the middle, and ▼. The Emergency wall is built from it.

**Kind**: svg — Drawn as inline SVG by the upstream React component. The markup here is a static snapshot — reuse the classes and supply your own values.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `blocks/emergency.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-tone` | one of `amber` · `grey` | `.eu-hex` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/emergency-hex.html`](../examples/emergency-hex.html).

### Default

_(12 KB of markup — in examples/emergency-hex.html)_

### Default — With no props the tile reads EMERGENCY in red at 200 px wide.

```html
<svg class="eu-hex" data-tone="red" width="200" height="173.2" viewBox="0 0 200 173.2" role="img" aria-label="EMERGENCY"><defs><pattern id="_R_bmianpfiv75ubrjb_-grain" patternUnits="userSpaceOnUse" width="90" height="90"><image href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22160%22%20height%3D%22160%22%3E%3Cfilter%20id%3D%22n%22%20x%3D%220%22%20y%3D%220%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.9%22%20numOctaves%3D%222%22%20seed%3D%227%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20type%3D%22matrix%22%20values%3D%220.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200%200%200%200%201%22%2F%3E%3CfeComponentTransfer%3E%3CfeFuncR%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncG%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncB%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3C%2FfeComponentTransfer%3E%3C%2Ffilter%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E" width="90" height="90" preserveAspectRatio="none" /></pattern></defs><polygon class="eu-hex-plate" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" /><polygon class="eu-hex-mark" points="100,17.3 130,65.8 70,65.8" /><polygon class="eu-hex-mark" points="70,107.4 130,107.4 100,155.9" />
  <text class="eu-hex-word" x="100" y="86.60254037844386" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">EMERGENCY</text>
  <polygon class="eu-hex-grain" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" fill="url(#_R_bmianpfiv75ubrjb_-grain)" style="--hex-grain:0.26" /></svg>
```

### Custom word, size and tone — word sets the text across the tile, size sets its width, and tone picks amber or grey.

```html
<div class="eu-wrap-row">
  <svg class="eu-hex" data-tone="amber" width="140" height="121.2" viewBox="0 0 200 173.2" role="img" aria-label="LOCKDOWN"><defs><pattern id="_R_rqianpfiv75ubrjb_-grain" patternUnits="userSpaceOnUse" width="90" height="90"><image href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22160%22%20height%3D%22160%22%3E%3Cfilter%20id%3D%22n%22%20x%3D%220%22%20y%3D%220%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.9%22%20numOctaves%3D%222%22%20seed%3D%227%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20type%3D%22matrix%22%20values%3D%220.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200%200%200%200%201%22%2F%3E%3CfeComponentTransfer%3E%3CfeFuncR%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncG%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncB%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3C%2FfeComponentTransfer%3E%3C%2Ffilter%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E" width="90" height="90" preserveAspectRatio="none" /></pattern></defs><polygon class="eu-hex-plate" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" /><polygon class="eu-hex-mark" points="100,17.3 130,65.8 70,65.8" /><polygon class="eu-hex-mark" points="70,107.4 130,107.4 100,155.9" />
    <text class="eu-hex-word" x="100" y="86.60254037844386" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">LOCKDOWN</text>
    <polygon class="eu-hex-grain" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" fill="url(#_R_rqianpfiv75ubrjb_-grain)" style="--hex-grain:0.26" /></svg>
  <svg class="eu-hex" data-tone="grey" width="140" height="121.2" viewBox="0 0 200 173.2" role="img" aria-label="STANDBY"><defs><pattern id="_R_1bqianpfiv75ubrjb_-grain" patternUnits="userSpaceOnUse" width="90" height="90"><image href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22160%22%20height%3D%22160%22%3E%3Cfilter%20id%3D%22n%22%20x%3D%220%22%20y%3D%220%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.9%22%20numOctaves%3D%222%22%20seed%3D%227%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20type%3D%22matrix%22%20values%3D%220.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200.33%200.33%200.33%200%200%200%200%200%200%201%22%2F%3E%3CfeComponentTransfer%3E%3CfeFuncR%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncG%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3CfeFuncB%20type%3D%22linear%22%20slope%3D%222.4%22%20intercept%3D%22-0.7%22%2F%3E%3C%2FfeComponentTransfer%3E%3C%2Ffilter%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E" width="90" height="90" preserveAspectRatio="none" /></pattern></defs><polygon class="eu-hex-plate" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" /><polygon class="eu-hex-mark" points="100,17.3 130,65.8 70,65.8" /><polygon class="eu-hex-mark" points="70,107.4 130,107.4 100,155.9" />
    <text class="eu-hex-word" x="100" y="86.60254037844386" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">STANDBY</text>
    <polygon class="eu-hex-grain" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6" fill="url(#_R_1bqianpfiv75ubrjb_-grain)" style="--hex-grain:0.26" /></svg>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| word | string | "EMERGENCY" | Runs level across the middle, fitted between the side points; also the tile's accessible name. |
| size | number | 200 | Width in px; the height is sqrt(3)/2 of it (a regular hexagon). |
| tone | "red" \| "amber" \| "grey" | "red" | Plate colour in Original. Modern and Mono draw every tone from their own palette. |
| lit | boolean | false | Modern and Mono fill the tile instead of drawing it in outline. |
| ignite | boolean | false | Strike once on mount: the plate pops near-white and settles to its fill in about 220ms. Waits for --emg-d if set. |
| grain | boolean \| number | true | Film grain over the plate and ink: a shared grey fractal-noise texture in hard-light blend, on the plate and the ink. true is 0.26; pass 0 to 1 for the amount, or false for none. Mono stays grey. |
| decorative | boolean | false | aria-hidden; use for walls and patterns. Otherwise the tile is role img labelled by its word. |
| className / style | string / CSSProperties | — | Placement. |

```tsx
import { EvaEmergencyHex } from "@/components/evangelion/emergency-hex"

<EvaEmergencyHex word="EMERGENCY" size={160} />
```

```tsx
import { EvaEmergencyHex } from "@/components/evangelion/emergency-hex"

<EvaEmergencyHex />                                   // EMERGENCY, red, 200px wide
<EvaEmergencyHex word="EVACUATE" tone="amber" size={96} />
<EvaEmergencyHex lit />                               // Modern / Mono: filled instead of outlined
<EvaEmergencyHex decorative />                        // aria-hidden, for walls of them
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/emergency-hex · MIT licensed_
