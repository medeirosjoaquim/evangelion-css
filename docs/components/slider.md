# 29 · Slider

Range slider control.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/slider.css`.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/slider.html`](../examples/slider.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:460px">
  <div class="eu-ctrl-row">
    <span class="eu-ctrl-lbl">A.T. FIELD</span>
    <div aria-label="Counter A.T. Field output" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:74%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(74% - 50%) calc(50% - 74%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">74%</span>
  </div>
  <div class="eu-ctrl-row">
    <span class="eu-ctrl-lbl">COOLANT</span>
    <div aria-label="Bio-core coolant pressure" class="eu-slider" role="group">
      <div class="eu-slider-ctrl" style="touch-action:none">
        <div class="eu-slider-track" style="position:relative">
          <div class="eu-slider-fill" style="position:absolute;inset-inline-start:0%;width:48%;top:0;bottom:0"></div>
          <div class="eu-slider-thumb" style="position:absolute;inset-inline:calc(48% - 50%) calc(50% - 48%);margin-inline:auto;justify-self:center;top:50%;translate:0 -50%"></div>
        </div>
      </div>
    </div>
    <span class="eu-ctrl-val">48%</span>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| value | number \| number[] | — | Controlled slider value. |
| min | number | 0 | Minimum value. |
| max | number | 100 | Maximum value. |
| step | number | 1 | Step increment. |
| onValueChange | (value: number \| number[]) => void | — | Called continuously while dragging. |

```tsx
import { Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb } from "@ui-sdk/react/slider"

<Slider value={val} min={0} max={100} onValueChange={setVal} className="eu-slider">
  <SliderControl className="eu-slider-ctrl">
    <SliderTrack className="eu-slider-track">
      <SliderIndicator className="eu-slider-fill" />
      <SliderThumb className="eu-slider-thumb" />
    </SliderTrack>
  </SliderControl>
</Slider>
```

```tsx
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"

export function AtFieldSlider() {
  return (
    <Slider defaultValue={74} min={0} max={100} className="eu-slider">
      <SliderControl className="eu-slider-ctrl">
        <SliderTrack className="eu-slider-track">
          <SliderIndicator className="eu-slider-fill" />
          <SliderThumb className="eu-slider-thumb" />
        </SliderTrack>
      </SliderControl>
    </Slider>
  )
}
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/slider · MIT licensed_
