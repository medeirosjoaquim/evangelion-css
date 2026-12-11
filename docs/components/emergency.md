# 18 · Emergency

Full-screen alarm takeover: a flat honeycomb of Emergency Hex tiles pops on in a sweep until the screen is wall.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/button.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `primary` · `nominal` · `emergency` · `monolith` | `.eu-btn` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:disabled` (`eu-btn`) · `:active` (`eu-btn`) · `:hover` (`eu-btn`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/emergency.html`](../examples/emergency.html).

### Default

```html
<div class="eu-stack-md eu-center">
  <div class="eu-inline-meta">ALARM STATE:
    <strong class="eu-txt-mint">CLEAR</strong></div>
  <div class="eu-ctrl-row">
    <button class="eu-btn" data-variant="emergency" type="button">
      RAISE EMERGENCY
    </button>
    <button class="eu-btn" data-variant="secondary" type="button">
      RAISE WITH MESSAGE
    </button>
  </div>
</div>
```

### Trigger button — EvaEmergencyTrigger renders a button that raises the takeover with default wording.

```html
<button class="eu-btn" data-variant="emergency" type="button">
  RAISE EMERGENCY
</button>
```

### Custom label, message and code — Pass an emergency object to set the label, code and message, and to choose the sweep and pulse.

```html
<button class="eu-btn" type="button">
  RAISE EVACUATION
</button>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| open | boolean | — | Whether the takeover is showing (controlled). |
| onOpenChange | (open: boolean) => void | — | Called on Escape or ACKNOWLEDGE (only when dismissible). |
| label | string | "EMERGENCY" | Word on every EvaEmergencyHex tile; also the dialog's accessible title. |
| message | ReactNode | — | Short operator message in the bottom dock; the dialog's description. |
| code | string | — | Incident code shown beside the title. |
| dismissible | boolean | true | Escape and ACKNOWLEDGE close it. When false only the parent can close it. |
| onAcknowledge | () => void | — | Called when ACKNOWLEDGE is pressed, before closing. |
| sound | boolean | true | Play the alarm cue on open (only when page sound is on). |
| seed | number | 1995 | Seed for the jitter in the ignition sweep. |
| from | "scatter" \| "right" \| "left" \| "center" | "scatter" | scatter starts nearly blank and flashes tiles into place in clusters across the screen (one overexposed pop each, then they stay lit); the others sweep from a side or the centre. |
| igniteMs | number | 2800 | How long the wall takes to fill, ms; around 800 fills it in under a second. Reduced motion shows the full wall at once. |
| pulse | "strobe" \| "steady" \| "breathe" \| "blink" | "strobe" | What the full wall does. strobe cuts the whole wall between lit and dark-with-edges twice a second, with no white anywhere (its tiles arrive straight to lit; the other pulses arrive with a white pop); blink runs at 1.25 per second. Both stay under the three-flash limit; reduced motion holds the wall steady. |

```tsx
import { EvaEmergency, EvaEmergencyTrigger, useEvaEmergency } from "@/components/evangelion/emergency"

// controlled
<EvaEmergency open={open} onOpenChange={setOpen} code="K4-ALM-0712" />

// or a self-contained trigger button
<EvaEmergencyTrigger className="eu-btn" data-variant="emergency" />

// or raise it from any handler
const alarm = useEvaEmergency()
<button onClick={() => alarm.raise({ message: "Cage pressure lost." })}>RAISE</button>
<EvaEmergency {...alarm.props} />
```

```tsx
import { useState } from "react"
import { EvaEmergency } from "@/components/evangelion/emergency"

export function ContainmentAlarm() {
  const [open, setOpen] = useState(false)
  return (
    >
      <button className="eu-btn" data-variant="emergency" onClick={() => setOpen(true)}>
        RAISE EMERGENCY
      </button>
      <EvaEmergency
        open={open}
        onOpenChange={setOpen}
        code="K4-ALM-0712"
        message="Containment pressure lost in the lower cage."
      />
    </>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/emergency · MIT licensed_
