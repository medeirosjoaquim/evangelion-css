# 38 · Table

Tabular telemetry data.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/badge.css`, `components/table.css`, `blocks/connectors.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-variant` | one of `blue` · `mint` · `emergency` · `red-plate` · `monolith` | `.eu-badge` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/table.html`](../examples/table.html).

### Default

```html
<div class="eu-table-wrap">
  <table class="eu-table">
    <thead>
      <tr>
        <th>CODE</th>
        <th>SECTOR</th>
        <th>TEMP</th>
        <th>INT</th>
        <th>STATUS</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="eu-td-mono">K4-01</td>
        <td>CRANIAL / A10 LINK</td>
        <td class="eu-td-mono">46.2°C</td>
        <td class="eu-td-mono">86%</td>
        <td><span class="eu-badge" data-variant="mint">
            NOMINAL
          </span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-03</td>
        <td>PORT RESTRAINT PYLON</td>
        <td class="eu-td-mono">118.4°C</td>
        <td class="eu-td-mono">34%</td>
        <td><span class="eu-badge" data-variant="emergency">
            CRITICAL
          </span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-05</td>
        <td>STERNAL BIO-CORE</td>
        <td class="eu-td-mono">139.6°C</td>
        <td class="eu-td-mono">41%</td>
        <td><span class="eu-badge" data-variant="emergency">
            CRITICAL
          </span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-06</td>
        <td>THORACIC LCL DUCT</td>
        <td class="eu-td-mono">74.1°C</td>
        <td class="eu-td-mono">68%</td>
        <td><span class="eu-badge" data-variant="amber">
            ALERT
          </span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-08</td>
        <td>PELVIC GIMBAL SERVO</td>
        <td class="eu-td-mono">42.0°C</td>
        <td class="eu-td-mono">90%</td>
        <td><span class="eu-badge" data-variant="mint">
            NOMINAL
          </span></td>
      </tr>
    </tbody>
  </table>
</div>
```

## Upstream React API (reference)

| CODE | SECTOR | TEMP | INT | STATUS |
|---|---|---|---|---|
| K4-01 | CRANIAL / A10 LINK | 46.2°C | 86% | NOMINAL |
| K4-03 | PORT RESTRAINT PYLON | 118.4°C | 34% | CRITICAL |
| K4-05 | STERNAL BIO-CORE | 139.6°C | 41% | CRITICAL |
| K4-06 | THORACIC LCL DUCT | 74.1°C | 68% | ALERT |
| K4-08 | PELVIC GIMBAL SERVO | 42.0°C | 90% | NOMINAL |
| PROP | TYPE | DEFAULT | DESCRIPTION |  |
| className | "eu-table" | — | Hairline grid with tabular monospace numbers. |  |
| eu-td-mono | class | — | Locks numeric cells to tabular-nums. |  |

```tsx
<div className="eu-table-wrap">
  <table className="eu-table">
    <thead>
      <tr><th>CODE</th><th>SECTOR</th><th>STATUS</th></tr>
    </thead>
    <tbody>
      <tr>
        <td className="eu-td-mono">K4-05</td>
        <td>STERNAL BIO-CORE</td>
        <td><span className="eu-badge" data-variant="emergency">CRITICAL</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

```tsx
<table className="eu-table">
  <thead>
    <tr><th>CODE</th><th>SECTOR</th><th>TEMP</th><th>STATUS</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>K4-05</td>
      <td>STERNAL BIO-CORE</td>
      <td>139.6°C</td>
      <td><span className="eu-badge" data-variant="emergency">CRITICAL</span></td>
    </tr>
  </tbody>
</table>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/table · MIT licensed_
