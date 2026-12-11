# 02 · Alert

Status and emergency banners.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/alert.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `nominal` · `emergency` | `.eu-alert` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/alert.html`](../examples/alert.html).

### Default

```html
<div class="eu-stack-md" style="width:100%;max-width:560px">
  <div class="eu-alert" data-variant="nominal" role="status">
    <div class="eu-alert-rail" aria-hidden="true"></div>
    <div class="eu-alert-body">
      <div class="eu-alert-head">
        <span class="eu-alert-title">EXTERNAL UMBILICAL NOMINAL</span>
      </div>
      <p class="eu-alert-desc">Main energy supply grid synchronized at 99.998% LCL purity. All restraint pylons locked.</p>
    </div>
  </div>
  <div class="eu-alert" data-variant="warning" role="alert">
    <div class="eu-alert-rail" aria-hidden="true"></div>
    <div class="eu-alert-body">
      <div class="eu-alert-head">
        <span class="eu-alert-title">BLOOD TYPE: PATTERN BLUE DETECTED</span>
      </div>
      <p class="eu-alert-desc">Unidentified airborne entity approaching Sector 07. Elevate A.T. Field phase scanners.</p>
    </div>
  </div>
  <div class="eu-alert" data-variant="emergency" role="alert">
    <div class="eu-alert-hazard" aria-hidden="true"></div>
    <div class="eu-alert-body">
      <div class="eu-alert-head">
        <span class="eu-alert-title">EMERGENCY · INTERNAL BATTERY ONLY</span>
      </div>
      <p class="eu-alert-desc">Umbilical conduit severed. Active operational limit 04:58 remaining.</p>
    </div>
  </div>
</div>
```

### Nominal — The nominal variant with role="status" reports a healthy condition without interrupting.

```html
<div class="eu-alert" data-variant="nominal" role="status" style="width:100%;max-width:460px">
  <div class="eu-alert-rail" aria-hidden="true"></div>
  <div class="eu-alert-body">
    <div class="eu-alert-head">
      <span class="eu-alert-title">UMBILICAL NOMINAL</span>
    </div>
    <p class="eu-alert-desc">External power grid synchronized.</p>
  </div>
</div>
```

### Emergency — The emergency variant swaps the rail for a hazard stripe and announces itself as an alert.

```html
<div class="eu-alert" data-variant="emergency" role="alert" style="width:100%;max-width:460px">
  <div class="eu-alert-hazard" aria-hidden="true"></div>
  <div class="eu-alert-body">
    <div class="eu-alert-head">
      <span class="eu-alert-title">INTERNAL BATTERY ONLY</span>
    </div>
    <p class="eu-alert-desc">Active limit 04:58 remaining.</p>
  </div>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| data-variant | "nominal" \| "warning" \| "emergency" | "warning" | Color and hazard rail treatment. |
| role | "status" \| "alert" | "alert" | ARIA live region role. |

```tsx
<div className="eu-alert" data-variant="warning" role="alert">
  <div className="eu-alert-rail" aria-hidden />
  <div className="eu-alert-body">
    <div className="eu-alert-head">
      
      <span className="eu-alert-title">PATTERN BLUE DETECTED</span>
    </div>
    <p className="eu-alert-desc">Airborne target approaching Sector 07.</p>
  </div>
</div>
```

```tsx
<div className="eu-alert" data-variant="emergency" role="alert">
  <div className="eu-alert-hazard" aria-hidden />
  <div className="eu-alert-body">
    <div className="eu-alert-head">
      
      <span className="eu-alert-title">EMERGENCY · INTERNAL BATTERY ONLY</span>
    </div>
    <p className="eu-alert-desc">Umbilical conduit severed. Active limit 04:58.</p>
  </div>
</div>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/alert · MIT licensed_
