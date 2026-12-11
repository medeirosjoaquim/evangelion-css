# Evangelion CSS

**A CSS-only version of [Evangelion UI](https://www.ff.bio/ui/evangelion), the shadcn
component library — all credits go to the original.** This package only repackages its
stylesheet as plain CSS: 41 components for alarms, telemetry and control rooms, in three
themes, with self-hosted fonts. No shadcn, no registry, no Tailwind, no React, no build step.

| Original | Modern | Mono |
|---|---|---|
| ![Original](docs/theme-original.jpg) | ![Modern](docs/theme-modern.jpg) | ![Mono](docs/theme-mono.jpg) |

- **One stylesheet.** `dist/evangelion.min.css` (143 KB) is everything: tokens, reset, controls, dashboard layout, themes, telemetry blocks. `dist/evangelion-core.min.css` (51 KB) is the same without the blocks.
- **Scoped.** Every rule lives under `.eu-shell`. Nothing outside the shell is touched. The shell is a full page by default (`min-height: 100dvh`); add `eu-embed` for a panel that is only as tall as its content.
- **Themes are attributes.** `data-theme="amber" | "modern" | "mono"` (plus three extra Original palettes). Same markup in all of them.
- **States are attributes.** `data-variant`, `data-tone`, `aria-selected`, `aria-expanded`, `aria-checked`, `disabled`… Wire them with anything: vanilla JS, Vue, Svelte, Solid, htmx, server-rendered HTML.
- **Faithful.** Checked against the live site: the computed style of 29,558 elements across all three themes matches exactly (see [Verification](#verification)).
- **English-only.** The upstream site pairs many labels with a Japanese sub-label. This package leaves those slots out — or fills the few that would be empty with English — and the stylesheet keeps working with or without them.
- **Documented for coding agents.** [`AGENTS.md`](AGENTS.md) is the complete manual: rules, tokens, every class and state, and wiring recipes that are exercised on a page.

## Screenshots

Everything below is [`examples/kitchen-sink.html`](examples/kitchen-sink.html) — every component,
wired, in the browser:

| | |
|---|---|
| ![Kitchen sink](docs/screenshots/kitchen-sink.jpg) | ![Dashboard](docs/screenshots/dashboard.jpg) |
| The kitchen-sink page: live tokens, every component, every example | The dashboard composites: bar, KPI tiles, cards, table, panel |
| ![A.T. field](docs/screenshots/hex-field.jpg) | ![Connectors](docs/screenshots/connectors.jpg) |
| The Hex Field, drawn live by the page's own code | The connector wall, seating and severing on click |
| ![Sync block](docs/screenshots/sync-block.jpg) | ![Countdown, Modern](docs/screenshots/countdown-modern.jpg) |
| The Sync Block: plate, readouts, offset strips, scope | The Countdown in Modern, with its tempo lamps and power switches |
| ![System map, Mono](docs/screenshots/system-map-mono.jpg) | ![Emergency](docs/screenshots/emergency.jpg) |
| The System Map in Mono: the triad decision layout | The Emergency takeover, replayed from the recorded markup |

## Quick start

### Plain HTML

```html
<link rel="stylesheet" href="evangelion-css/dist/fonts.css">
<link rel="stylesheet" href="evangelion-css/dist/evangelion.min.css">

<div class="eu-shell eu-embed" data-theme="amber" style="padding: 24px">
  <button class="eu-btn" data-variant="primary">EXECUTE DIRECTIVE</button>
  <span class="eu-badge" data-variant="blue">PATTERN: BLUE</span>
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

### With a bundler (Vite, Next, Astro, SvelteKit, Rails, Laravel…)

```js
// app.entry.js — or @import both at the top of your main CSS file
import "evangelion-css/dist/fonts.css";
import "evangelion-css/dist/evangelion.min.css";
```

```css
/* Or pick only what you need, in this order: */
@import "evangelion-css/css/reset.css";
@import "evangelion-css/css/tokens.css";
@import "evangelion-css/css/base.css";
@import "evangelion-css/css/utilities.css";
@import "evangelion-css/css/components/button.css";
@import "evangelion-css/css/components/alert.css";
@import "evangelion-css/css/themes.css";            /* only for Modern / Mono */
```

### From a CDN

Once the package is on npm, any CDN that mirrors npm works; the font files are
referenced relative to the stylesheet, so two links are enough:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/evangelion-css/dist/fonts.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/evangelion-css/dist/evangelion.min.css">
```

### Look at it

```sh
python3 -m http.server 8080     # any static server, from the repository root
# → http://localhost:8080/demo/            the static gallery
# → http://localhost:8080/examples/kitchen-sink.html   everything, wired
```

The demo is one static page with every component and a theme switch; it is built
from the same markup as [`examples/`](examples/).

The **kitchen sink** is the same idea, live: every component with every recorded
example on one page, a theme and halation switch, and the behaviour wired with the
recipes from [`AGENTS.md`](AGENTS.md) — tabs, accordions, dialogs, popovers,
selects, tooltips, toasts, sliders, switches, radio groups, the countdown, the
alert flash, the emergency takeover, and two canvases (Hex Field, Waveform) drawn
by the page. It is the page to keep open while reading the reference.

## Theming

Set the look on the shell. That is the whole contract.

| look | `data-theme` | `data-fui` | `data-halation` | what it is |
|---|---|---|---|---|
| **Original** (default) | `amber` (or omit) | — | `on` (or omit) | the 1995 broadcast look: amber live values, vermilion alarms, cel-mint nominal, halation glow |
| Emergency Red | `red` | — | — | `#ff2218` on `#050203` |
| Episode title card | `episode-bw` | — | — | stark monochrome |
| SOUND ONLY | `sound-only` | — | — | obsidian, outlined numerals |
| **Modern** | `modern` | present | `on` | Geist on zinc, square cards, yellow-gold data, red alarm, blue second series |
| **Mono** | `mono` | present | `off` | Modern without hue or glow |

```html
<div class="eu-shell" data-theme="modern" data-fui>…</div>
<div class="eu-shell" data-theme="mono" data-fui data-halation="off">…</div>
```

`themes.css` holds the Modern/Mono overrides; each telemetry block carries its
own. Switching theme at runtime is changing those attributes — nothing else.

### Tokens

Every colour a component draws is a custom property on `.eu-shell`
(`css/tokens.css`). Original values:

```css
.eu-shell {
  --eu-bg: #060405;               /* page */
  --eu-surface: #0b0607;          /* panels */
  --eu-surface-2: #12090a;        /* head strips */
  --eu-accent: #f08724;           /* amber: live values, frames */
  --eu-accent-ink: #060405;       /* text on an accent fill */
  --eu-border: rgba(240,135,36,.5);
  --eu-border-soft: rgba(240,135,36,.24);
  --eu-ink: #f4e8dc;              /* text */
  --eu-muted: rgba(244,232,220,.62);
  --eu-mint: #5ee39b;             /* nominal */
  --eu-alert: #e31c18;            /* vermilion */
  --eu-alert-lift: #4a0700;       /* text on an alert fill */
  --eu-blue: #4c96ff;             /* second series */
  --eu-glow: 0 0 12px rgba(240,135,36,.42);
  --eu-alert-glow: 0 0 14px rgba(227,28,24,.55);
  --eu-ease-out: cubic-bezier(.23, 1, .32, 1);
  --eu-beat: 500ms;               /* every blink runs on this beat, never past 3 flashes a second */
}
```

Modern and Mono redefine the `--eu-*` names from a smaller `--fx-*` set
(`--fx-ink`, `--fx-white`, `--fx-grey`, `--fx-yellow`, `--fx-red`, `--fx-blue`,
`--fx-card`, `--fx-line`…), see `css/themes.css`.

### Your own theme

A theme only restyles, so it is a block of tokens:

```css
.eu-shell[data-theme="night"] {
  --eu-bg: #05070a;
  --eu-surface: #0a0e14;
  --eu-surface-2: #10161f;
  --eu-accent: #7fd1ff;
  --eu-accent-ink: #05070a;
  --eu-border: rgba(127,209,255,.5);
  --eu-border-soft: rgba(127,209,255,.24);
  --eu-ink: #e6eef5;
  --eu-muted: rgba(230,238,245,.62);
  --eu-glow: 0 0 12px rgba(127,209,255,.4);
}
```

Check every piece that uses `--eu-alert`, and set the two glow tokens to `none`
for a flat look. Telemetry with its own tokens (`.eu-ac`, `.eu-wf`, `.eu-mtr`,
`.eu-sync`, `.eu-cb`, `.eu-sm`, `.eu-emg`, `.eu-af`) exposes them on the
component root, so a theme can recolour one instrument without touching the rest.

## Fonts

The components read nine font variables: `--eva-telop` (Barlow Condensed),
`--eva-mincho` (Shippori Mincho B1, the display serif of the label slots), `--eva-mono` (Share Tech Mono),
`--eva-display` (League Gothic), `--eva-serif` (Newsreader), `--eva-wide`
(Archivo), `--eva-type` (Courier Prime), and `--eva-geist` / `--eva-geist-mono`
for Modern and Mono. `css/tokens.css` maps them; load the files either way:

- **Self-hosted (default):** `dist/fonts.css` declares the 12 woff2 files in
  `fonts/` (425 KB, basic-latin slices) with metric-matched fallbacks, exactly as
  the upstream site does. Works offline, no third-party request.
- **Google Fonts:** one `<link>`, the same families from Google (the self-hosted Mincho file
  carries basic Latin plus only the Japanese the upstream docs use):

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..700&family=Barlow+Condensed:wght@500;700&family=Courier+Prime:wght@400;700&family=Geist+Mono:wght@400..700&family=Geist:wght@400..700&family=League+Gothic&family=Newsreader:wght@600;700&family=Share+Tech+Mono&family=Shippori+Mincho+B1:wght@800&display=swap">
  ```

- **Your own fonts:** override the `--eva-*` variables on `.eu-shell`.

## Using the components without React

The upstream components are React; their styles are not. Each one is a handful
of classes plus state attributes, and the CSS reads only the attributes. Every
preview of the upstream docs was captured as static, framework-neutral markup:

- [`examples/`](examples/) — one HTML file per component: every example, ready to paste;
  [`examples/kitchen-sink.html`](examples/kitchen-sink.html) — all of them on one page, wired.
- [`docs/README.md`](docs/README.md) — the component index: the stylesheets each
  needs, the attributes its CSS reads, its markup, and the upstream React API for reference.
- [`demo/`](demo/) — all of it on one page with a theme switch, static.

```html
<div class="eu-tabs">
  <div class="eu-tablist" role="tablist">
    <button class="eu-tab" role="tab" aria-selected="true">01 ANATOMY</button>
    <button class="eu-tab" role="tab" aria-selected="false">02 HARMONICS</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel">…</div>
</div>
```

To switch tab, set `aria-selected="true"` on the tab and show its panel. That is
the pattern for everything: **the CSS never decides state; it styles it.**

A few things worth knowing:

- **Popups stay inside the shell.** Tokens are defined on `.eu-shell`, so render
  dialogs, popovers, selects and toasts inside it (as upstream does — "rendered
  in place"). If your library portals to `document.body`, point its container at
  an element inside the shell.
- **The Popover API is optional.** Upstream's headless primitives open popups
  with `popover="manual"`. The stylesheet never reads it; the examples drop it.
- **Interactive controls are buttons.** Upstream renders checkboxes, radios,
  switches, tabs and toggles as `<button role="…">` with ARIA state, not native
  inputs. The examples keep that markup; native `<input type="checkbox">` is not styled.
- **Telemetry is drawn by you.** The charts, sync plots, connectors and system
  map are inline SVG; Hex Field and Waveform are a `<canvas>` with CSS chrome.
  The examples carry static snapshots of the structure with the upstream classes —
  keep the classes and supply your own values.
- **Logic Flow restyles React Flow.** It needs `@xyflow/react` and its base
  stylesheet (vendored as `css/blocks/vendor-xyflow.css`).
- **In a Tailwind project**, import the stylesheet unlayered, as upstream does:
  unlayered styles win over Tailwind's layered utilities, so a utility on the
  same element (say `p-4` on an `.eu-btn`) will not apply. Wrap the import in
  `@layer evangelion { … }` if you want utilities to win. The scoped reset in
  `css/reset.css` can be dropped if your project already ships an equivalent preflight.

## What's inside

```
dist/                      single-file builds
  evangelion.css           everything, readable (223 KB)      evangelion.min.css (143 KB)
  evangelion-core.css      without the telemetry blocks (91 KB)   .min.css (51 KB)
  evangelion-blocks.css    the telemetry blocks only (133 KB)      .min.css (92 KB)
  fonts.css                the @font-face declarations
css/                       modular source — import only what you need
  index.css                @imports everything in the right order
  core.css · blocks.css    the two halves
  reset.css                a preflight scoped to .eu-shell (hand-written)
  tokens.css               theme tokens, font variables, base type
  base.css                 the shell, focus ring, press and hover micro-interactions
  utilities.css            stacks, rows, meta text, control rows, .eu-embed
  components/              21 files: accordion, alert, badge, button, card, checkbox-radio,
                           collapsible, countdown, dialog, input, life-columns, popover-tooltip,
                           progress, segmented-control, select, slider, switch, table, tabs,
                           toast, toggle-group
  layouts/dashboard.css    the showcase composites: 12-column board, KPI tiles, cards, panels
  themes.css               Modern and Mono overrides
  blocks/                  alert-flash, area-chart, charts, connectors, emergency, flow, hex-field,
                           meter, sync, system-map, waveform (+ vendor-xyflow.css)
  fonts.css                self-hosted @font-face declarations
fonts/                     12 woff2 files + licences (SIL OFL 1.1)
examples/                  42 copy-paste HTML files + kitchen-sink.html (everything, wired)
demo/                      the static gallery
docs/                      component reference + this guide's screenshots
scripts/ · tools/          the reproducible build and the verification (see below)
upstream/                  the untouched upstream files everything is generated from
```

## Dashboard layout

The showcase dashboard is built from composites that upstream only ever shipped
inside its documentation site. They are rescued in `css/layouts/dashboard.css`:

`.eu-dash` (a 12-column board; children span all 12 unless `data-span="6"`),
`.eu-dash-bar`, `.eu-kpi-grid` / `.eu-kpi-card` / `.eu-kpi-val[data-tone]`,
`.eu-dash-card` with `-head` / `-title` / `-body` / `-controls`,
`.eu-panel` / `.eu-panel-head`, `.eu-showcase-frame` / `.eu-showcase-chrome`,
`.eu-triad-mini`, `.eu-kbd`, `.eu-copy-btn`, `.eu-crumb-btn`.

```html
<div class="eu-dash">
  <div class="eu-dash-bar">
    <span class="eu-dash-jp">TACTICAL BOARD</span>
    <span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span>
  </div>
  <div class="eu-kpi-grid">
    <div class="eu-kpi-card"><div class="eu-kpi-top">SYNCHRO RATIO</div><div class="eu-kpi-val">73.4%</div></div>
  </div>
  <div class="eu-dash-card">
    <div class="eu-dash-card-head"><span class="eu-dash-card-title">SECTOR TELEMETRY</span></div>
    <div class="eu-dash-card-body">…</div>
  </div>
</div>
```

## Verification

The library is not a re-interpretation: it is checked against the live site.

1. Every preview of the upstream docs (111 stages, all 41 components, the Sync
   Block and the homepage dashboard) was recorded in Chrome: its markup and the
   computed style of **every element** — 29,558 elements in the three themes.
2. The same markup is rendered with nothing but `dist/evangelion.css` and
   `dist/fonts.css` (no Tailwind, no docs stylesheet) and compared property by
   property: **0 differences** (≈ 4.4 million values), for the readable and the
   minified build alike. The only deltas are px values that follow from two
   documented markup differences (see `NOTICE.md`).
3. The registry source the library is built from and the deployed bundle are the
   same CSS: 1,343 selector alternatives compared through the browser's CSS
   engine, 0 differences in meaning.
4. The build itself checks that re-organising the upstream files lost or
   invented no rule.
5. The behaviour that the reference documents is tested, not assumed: the recipes
   of `AGENTS.md` (85 checks) and the kitchen-sink page (57 checks: theme switch,
   every wired control, the live canvases, the takeover) are driven in Chrome by
   `tools/wiring-test.js` and `tools/kitchen-sink-test.js`.

To re-run it: `node scripts/verify.mjs` after `tools/gallery.mjs` and
`tools/snapshot.js` (see `tools/README.md`); the recorded reference lives in
`tools/crawl/`.

## Not included

- **Behaviour.** No JavaScript ships. Tabs, accordions, dialogs, toasts, sliders
  and the telemetry animations are yours to wire; the upstream React components
  (`upstream/src/`) show how, and every state is a plain attribute.
- **The WebGPU post-processing layer** (film grain and bloom in Modern/Mono) and
  the synthesised sound effects of the docs site.
- **The documentation site's own chrome** (navigation, search, typography).

## Project layout and scripts

```sh
node scripts/build.mjs      # upstream/ → css/ (modular) → dist/ (bundles); prints what it dropped
node scripts/generate.mjs   # tools/crawl/ → examples/, demo/, docs/
node scripts/agents-doc.mjs # css/ + the recipes → AGENTS.md, docs/RECIPES.md, examples/wiring.html (lints every class it names)
node scripts/kitchen-sink.mjs # → examples/kitchen-sink.html (lints every class and attribute it uses)
python3 tools/fetch_fonts.py # re-download the font files and regenerate css/fonts.css
node tools/drift.mjs prep   # registry vs deployed bundle (then tools/drift-browser.js in Chrome, then `report`)
```

`upstream/` is never edited. `css/reset.css` is the only hand-written stylesheet;
everything else under `css/` and `dist/` is generated. The kitchen-sink page's
own chrome and glue live in `scripts/kitchen-sink/` (`page.css`, `page.js`); they
are not part of the library.

## Browser support

An evergreen browser: the CSS uses `:has()`, `color-mix()`, CSS nesting,
`@starting-style`, container query units and `@property` — Chrome/Edge 120+,
Safari 17.5+, Firefox 129+. Nothing degrades silently outside that range.

## Licence and provenance

Evangelion UI is MIT licensed, by [@spaces_sc](https://x.com/spaces_sc) at
[ff.bio](https://www.ff.bio/ui/evangelion). This packaging keeps that licence
(`LICENSE`). The fonts are under the SIL Open Font License 1.1 (one text per
family in `fonts/LICENSES/`); `css/blocks/vendor-xyflow.css` is React Flow's
MIT-licensed stylesheet. What was changed from upstream, and why, is written up
in [`NOTICE.md`](NOTICE.md).
