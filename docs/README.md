# EVA-UI CSS · component reference

Every component, the stylesheets it needs, the attributes its CSS reads, copy-paste markup and the upstream React API for reference.
All of it lives under `<div class="eu-shell" data-theme="…">`. See the [README](../README.md) for installation and theming.

| # | component | kind | extra stylesheets (beyond the base layer) |
|---|---|---|---|
| 01 | [Accordion](components/accordion.md) | markup | `accordion.css` |
| 02 | [Alert](components/alert.md) | markup | `alert.css` |
| 03 | [Alert Dialog](components/alert-dialog.md) | markup | `button.css`, `dialog.css` |
| 04 | [Alert Flash](components/alert-flash.md) | markup | `button.css`, `segmented-control.css`, `alert-flash.css`, `connectors.css` |
| 05 | [Area Chart](components/area-chart.md) | svg | `area-chart.css`, `charts.css` |
| 06 | [Bar Chart](components/bar-chart.md) | svg | `button.css`, `area-chart.css`, `charts.css` |
| 07 | [Line Chart](components/line-chart.md) | svg | `area-chart.css`, `charts.css` |
| 08 | [Hex Field](components/hex-field.md) | canvas | `segmented-control.css`, `slider.css`, `toggle-group.css`, `layouts/dashboard.css`, `connectors.css`, `hex-field.css` |
| 09 | [Badge](components/badge.md) | markup | `badge.css` |
| 10 | [Button](components/button.md) | markup | `button.css` |
| 11 | [Card](components/card.md) | markup | `card.css`, `layouts/dashboard.css` |
| 12 | [Checkbox](components/checkbox.md) | markup | `checkbox-radio.css`, `layouts/dashboard.css` |
| 13 | [Collapsible](components/collapsible.md) | markup | `button.css`, `collapsible.css` |
| 14 | [Connectors](components/connectors.md) | svg | `button.css`, `segmented-control.css`, `connectors.css` |
| 15 | [Countdown](components/countdown.md) | svg | `countdown.css`, `layouts/dashboard.css` |
| 16 | [Dialog](components/dialog.md) | markup | `button.css`, `dialog.css`, `input.css` |
| 17 | [Emergency Hex](components/emergency-hex.md) | svg | `emergency.css` |
| 18 | [Emergency](components/emergency.md) | markup | `button.css` |
| 19 | [Logic Flow](components/flow.md) | third-party | `button.css`, `flow.css` |
| 20 | [Waveform](components/waveform.md) | canvas | `slider.css`, `toggle-group.css`, `waveform.css` |
| 21 | [Input & Textarea](components/input.md) | markup | `input.css` |
| 22 | [Progress](components/progress.md) | markup | `input.css`, `life-columns.css`, `progress.css`, `segmented-control.css`, `slider.css`, `toggle-group.css`, `connectors.css`, `meter.css` |
| 23 | [Meter](components/meter.md) | markup | `input.css`, `life-columns.css`, `progress.css`, `slider.css`, `toggle-group.css`, `meter.css` |
| 24 | [Level Bars](components/level-bars.md) | markup | `life-columns.css`, `slider.css`, `toggle-group.css`, `meter.css` |
| 25 | [Popover](components/popover.md) | markup | `button.css`, `popover-tooltip.css` |
| 26 | [Radio Group](components/radio.md) | markup | `checkbox-radio.css` |
| 27 | [Segmented Control](components/segmented-control.md) | markup | `input.css`, `segmented-control.css`, `connectors.css` |
| 28 | [Select](components/select.md) | markup | `select.css` |
| 29 | [Slider](components/slider.md) | markup | `slider.css` |
| 30 | [Switch](components/switch.md) | markup | `checkbox-radio.css`, `switch.css` |
| 31 | [Stat Tile](components/stat-tile.md) | svg | `sync.css` |
| 32 | [Status Plate](components/status-plate.md) | svg | `segmented-control.css`, `connectors.css`, `sync.css` |
| 33 | [Phase Plot](components/phase-plot.md) | svg | `segmented-control.css`, `connectors.css`, `sync.css` |
| 34 | [Scope](components/scope.md) | svg | `segmented-control.css`, `connectors.css`, `sync.css` |
| 35 | [Offset Strips](components/offset-strips.md) | svg | `segmented-control.css`, `connectors.css`, `sync.css` |
| 36 | [System Map](components/system-map.md) | svg | `button.css`, `segmented-control.css`, `connectors.css`, `system-map.css` |
| 37 | [Tabs](components/tabs.md) | markup | `tabs.css`, `connectors.css` |
| 38 | [Table](components/table.md) | markup | `badge.css`, `table.css`, `connectors.css` |
| 39 | [Toast](components/toast.md) | markup | `button.css`, `toast.css` |
| 40 | [Toggle Group](components/toggle-group.md) | markup | `toggle-group.css` |
| 41 | [Tooltip](components/tooltip.md) | markup | `button.css`, `popover-tooltip.css` |
| 42 | [Sync Block](components/sync-block.md) | svg | `segmented-control.css`, `connectors.css`, `sync.css` |

**Kind** — `markup`: static markup, states are attributes · `svg`: drawn as inline SVG (snapshot here; reuse the classes) · `canvas`: chrome only, you draw the plot · `third-party`: restyles React Flow.
