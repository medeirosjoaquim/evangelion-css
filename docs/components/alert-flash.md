# 04 · Alert Flash

A full-screen alarm card: a huge word scrolls through a band while chevron tapes, kanji plates and tags blink. Three looks: emergency, danger and alert.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`, `components/segmented-control.css`, `blocks/alert-flash.css`, `blocks/connectors.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `aria-checked` | `aria-checked="true"` / `aria-checked="false"` | `.eu-seg-item` |
| `data-contained` | present / absent | `.eu-af` |
| `data-corner` | one of `tl` · `br` | `.eu-af-tag` |
| `data-dir` | one of `down` | `.eu-af-chev` |
| `data-disabled` | present / absent | `.eu-seg-item` `.eu-crumb-btn` `.eu-cd-power-box` `.eu-cd-lamp` |
| `data-selected` | present / absent | `.eu-seg-item` |
| `data-tone` | one of `mint` · `alert` | `.eu-seg-item` |
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` · `danger` · `alert` | `.eu-btn` `.eu-af` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:before` (`eu-af-tape`) · `:after` (`eu-af-tape`) · `:has` (`eu-seg`) · `:nth-of-type` (`eu-seg`) · `:active` (`eu-seg-item`) · `:last-child` (`eu-seg-item`) · `:hover` (`eu-btn`) · `:first-of-type` (`eu-af-plates-solo`) · `:last-of-type` (`eu-af-plates-solo`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/alert-flash.html`](../examples/alert-flash.html).

### Default

```html
<div class="eu-stack-md" style="width:100%">
  <div class="eu-wrap-row" style="justify-content:space-between;gap:10px">
    <div aria-label="Alert flash look" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">EMERGENCY</button>
      <button class="eu-seg-item" data-tone="alert" role="radio" type="button" aria-checked="false" tabindex="-1">DANGER</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">ALERT</button>
    </div>
    <div aria-label="Word layout" class="eu-seg" role="radiogroup" aria-orientation="horizontal">
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" tabindex="0" data-checked="">CENTER</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1">MARQUEE</button>
    </div>
    <button class="eu-btn" data-variant="emergency" type="button">
      FIRE FULL SCREEN · 3 S
    </button>
  </div>
  <div class="eu-af-stage">
    <div class="eu-af" data-variant="emergency" data-contained="" data-still="" data-align="center" role="alert" aria-label="EMERGENCY" style="--af-blink:0.500s;--af-scroll:1.818s">
      <div class="eu-af-row eu-af-row-top">
        <div class="eu-af-chev eu-af-blinker" data-dir="up"></div>
        <div class="eu-af-plates eu-af-drift-r">
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
        </div>
      </div>
      <div class="eu-af-band">
        <div class="eu-af-track">
          <span class="eu-af-word">EMERGENCY</span>
        </div>
      </div>
      <div class="eu-af-row eu-af-row-bot">
        <div class="eu-af-chev eu-af-blinker" data-dir="down"></div>
        <div class="eu-af-plates eu-af-drift-r">
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
          <span class="eu-af-plate">ALARM</span>
        </div>
      </div>
    </div>
  </div>
</div>
```

### Danger with a tag — The danger variant takes a custom word, kanji and corner tag, drawn inside its parent.

```html
<div style="position:relative;width:100%;height:220px;overflow:hidden">
  <div class="eu-af" data-variant="danger" data-contained="" role="alert" aria-label="OVERHEAT" style="--af-blink:0.500s;--af-scroll:5.556s">
    <span class="eu-af-tag eu-af-blinker" data-corner="tl">CORE</span>
    <div class="eu-af-plates eu-af-plates-solo">
      <span class="eu-af-plate">OVERHEAT</span>
    </div>
    <div class="eu-af-band">
      <div class="eu-af-blinker">
        <div class="eu-af-track">
          <span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span>
        </div>
      </div>
    </div>
    <div class="eu-af-plates eu-af-plates-solo">
      <span class="eu-af-plate">OVERHEAT</span>
    </div>
    <span class="eu-af-tag eu-af-blinker" data-corner="br">CORE</span>
  </div>
</div>
```

### Alert, slow and centred — The alert variant with align="center" sets the word once, with a slow blink rate.

```html
<div style="position:relative;width:100%;height:220px;overflow:hidden">
  <div class="eu-af" data-variant="alert" data-contained="" data-still="" data-align="center" role="alert" aria-label="LOCKDOWN" style="--af-blink:1.000s;--af-scroll:3.333s">
    <div class="eu-af-tape" data-dir="in">
      <span class="eu-af-diamond"></span>
    </div>
    <div class="eu-af-band">
      <div class="eu-af-fader">
        <div class="eu-af-track">
          <span class="eu-af-word">LOCKDOWN</span>
        </div>
      </div>
      <div class="eu-af-caution" aria-hidden="true">
        <span class="eu-af-caution-bar"></span>
        <span class="eu-af-caution-tag">SECTOR 7</span>
      </div>
    </div>
    <div class="eu-af-tape" data-dir="in">
      <span class="eu-af-diamond"></span>
    </div>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| variant | "emergency" \| "danger" \| "alert" | "emergency" | emergency: black field, red chevron tapes that blink, kanji plates, an orange word band scrolling left. danger: flat red field, a black band with the word in red, kanji plates above and below, outlined corner tags that blink with the word. alert: orange-red field, black arrow tapes running inward, a black word that fades out while a caution bar takes its place. |
| open | boolean | true | Shown or not. |
| word | string | — | The big word. Defaults to the variant name in capitals. |
| jp | string | — | Kanji on the plates. Defaults:,, . |
| tag | string | — | Small label: the danger corner tags and the alert caution bar. |
| speed | number | — | Word band scroll speed in word lengths per second; 0 holds it still. Defaults 0.55, 0.18, 0.3. |
| align | "marquee" \| "center" | "marquee" | marquee repeats the word across the band; center sets it once, centred and still, between the kanji plates. It still blinks at rate. |
| rate | number | — | Blinks per second, clamped to 3 (photosensitivity guidance). Defaults 2, 2 and 1: the site's alarm beat (two per second) or every other beat. |
| duration | number | — | Milliseconds before onDone fires. Omit to stay up until open is false. |
| onDone | () => void | — | Called after duration, or when Escape dismisses a full-screen flash early. |
| contained | boolean | false | Draw inside the nearest positioned parent instead of over the whole screen. |

```tsx
import { EvaAlertFlash } from "@/components/evangelion/alert-flash"

// full screen, closes itself; a change of open to true restarts it
<EvaAlertFlash variant="emergency" open={tripped} duration={2400} onDone={() => setTripped(false)} />

// your own words; danger corners and the alert caution bar use tag
<EvaAlertFlash variant="danger" word="OVERHEAT" jp="" tag="CORE" />

// one centred word instead of the marquee
<EvaAlertFlash variant="danger" align="center" />
<EvaAlertFlash variant="alert" word="LOCKDOWN" tag="SECTOR 7" speed={0.2} rate={1} />
```

```tsx
import { useState } from "react"
import { EvaAlertFlash } from "@/components/evangelion/alert-flash"

export function ReactorScram() {
  const [on, setOn] = useState(false)
  return (
    >
      <button className="eu-btn" data-variant="emergency" onClick={() => setOn(true)}>SCRAM</button>
      {/* closes itself after 2.4 s; blink is capped at 3 per second */}
      <EvaAlertFlash
        variant="emergency"         // "emergency" | "danger" | "alert"
        word="EMERGENCY"
        jp=""
        speed={0.55}                // word lengths per second
        rate={2.4}                  // blinks per second, at most 3
        open={on}
        duration={2400}
        onDone={() => setOn(false)}
      />
    </>
  )
}

// inside a box instead of over the whole screen
<div style={{ position: "relative", aspectRatio: "16 / 9" }}>
  <EvaAlertFlash variant="danger" word="DANGER" jp="" tag="ALERT" contained />
</div>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/alert-flash · MIT licensed_
