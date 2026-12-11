# Evangelion CSS — guide for coding agents

You are working in a project that uses **Evangelion CSS**: the stylesheet of
[Evangelion UI](https://www.ff.bio/ui/evangelion) packaged as a plain CSS library — 41
components for alarms, telemetry and control rooms, in three themes. This file is the
manual. Humans have `README.md`; this one is written for you.

Everything in the code blocks below is checked by `node scripts/agents-doc.mjs` against the
built stylesheet: every class, attribute, value and token named here exists in the CSS. So
**copy from this file rather than recalling the library**, and when this file does not cover
something, read the file it points at (`examples/<component>.html`, `css/components/<name>.css`)
instead of guessing a class name.

## Contents

1. [The model](#1-the-model)
2. [Install: what to load](#2-install-what-to-load)
3. [The shell](#3-the-shell)
4. [Rules that keep you out of trouble](#4-rules-that-keep-you-out-of-trouble)
5. [Theming and tokens](#5-theming-and-tokens)
6. [Type and copy](#6-type-and-copy)
7. [Layout: utilities and the dashboard](#7-layout-utilities-and-the-dashboard)
8. [Component reference](#8-component-reference)
9. [Wiring recipes](#9-wiring-recipes)
10. [Drawing the telemetry](#10-drawing-the-telemetry)
11. [Accessibility](#11-accessibility)
12. [Living with other CSS](#12-living-with-other-css)
13. [Checking your work](#13-checking-your-work)
14. [Files and where to look](#14-files-and-where-to-look)
15. [Glossary](#15-glossary)

## 1. The model

Five facts cover the whole library:

1. **It is CSS only.** No JavaScript, no build step, no framework, no Tailwind, no shadcn.
   The `dist/` bundles are the finished stylesheets.
2. **Everything lives inside one element**, `<div class="eu-shell">`. The theme's tokens —
   colours, fonts, glows — are custom properties defined on `.eu-shell`. A component outside
   a shell renders uncoloured.
3. **Classes name parts, attributes name state.** `.eu-btn` is the button;
   `data-variant="emergency"` is which button it is; `aria-pressed="true"` is that a toggle is
   on. The stylesheet reads attributes, never classes, for state — so any code that flips an
   attribute drives the component.
4. **A theme is three attributes on the shell.** The same markup is Original, Modern or Mono.
5. **Nothing here decides behaviour.** Tabs, dialogs, toasts and the telemetry plots are
   yours to wire. Section 9 has recipes for all of them; section 10 says what you must draw.

A component is a small tree of elements whose classes follow `eu-<component>-<part>`:

```html
<div class="eu-shell" data-theme="amber">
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

## 2. Install: what to load

| you want | load |
|---|---|
| everything, one file | `dist/fonts.css` + `dist/evangelion.min.css` (143 KB) |
| controls, dashboard layout and themes, no telemetry blocks | `dist/fonts.css` + `dist/evangelion-core.min.css` (51 KB) |
| the telemetry blocks on top of core | `dist/evangelion-blocks.min.css` (92 KB) |
| only a few components, from source | `css/reset.css`, `css/tokens.css`, `css/base.css`, `css/utilities.css`, then the `css/components/*.css` you need, `css/layouts/dashboard.css` if you use the dashboard, `css/themes.css` for Modern / Mono, and last the `css/blocks/*.css` you need — in that order |

`dist/fonts.css` refers to `../fonts/*.woff2`: keep the `fonts/` folder next to `dist/`, or
load the same families from Google Fonts (2.4).

### 2.1 Minimal page

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>NERV · Sector 7 console</title>
  <link rel="stylesheet" href="evangelion-css/dist/fonts.css">
  <link rel="stylesheet" href="evangelion-css/dist/evangelion.min.css">
</head>
<body>
  <div class="eu-shell" data-theme="amber">
    <main class="eu-dash">
      <div class="eu-dash-bar">
        <span class="eu-dash-jp">TACTICAL BOARD</span>
        <span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span>
      </div>
      <div class="eu-dash-card">
        <div class="eu-dash-card-head"><span class="eu-dash-card-title">DIRECTIVES</span></div>
        <div class="eu-dash-card-body eu-stack-md">
          <button class="eu-btn" data-variant="primary" type="button">EXECUTE DIRECTIVE</button>
          <span class="eu-badge" data-variant="blue">PATTERN: BLUE</span>
        </div>
      </div>
    </main>
  </div>
</body>
</html>
```

### 2.2 Import only what you need

```css
/* app.css — order is the cascade: never reorder these lines */
@import "evangelion-css/css/reset.css";
@import "evangelion-css/css/tokens.css";
@import "evangelion-css/css/base.css";
@import "evangelion-css/css/utilities.css";
@import "evangelion-css/css/components/button.css";
@import "evangelion-css/css/components/alert.css";
@import "evangelion-css/css/components/tabs.css";
@import "evangelion-css/css/themes.css"; /* only needed for Modern / Mono */
```

The base layer (first four files) is never optional. Each component section in [8](#8-component-reference)
lists the extra files it needs. `css/index.css` and `css/core.css` import everything in the
right order for you.

### 2.3 With a bundler or a framework

Any of these is fine; they all end in two stylesheets on the page.

```js
// app.entry.js (Vite, Next, Astro, SvelteKit, Remix, Rails with esbuild …)
import "evangelion-css/dist/fonts.css";
import "evangelion-css/dist/evangelion.min.css";
```

- **Next.js / React, Vue, Svelte:** import the two CSS files in the root layout. There is
  nothing to install from a component library — you write the markup in section 8.
- **Server-rendered HTML (Rails, Django, Phoenix, PHP, static):** the two `<link>` tags.
- **HTMX, Turbo, Livewire:** partials that swap in markup with the classes in section 8 pick
  up their styles with no extra work. Wire behaviours with the delegated listeners in
  section 9: they listen on `document`, so swapped-in content works at once.
- **Tailwind projects:** read [12](#12-living-with-other-css) first.

### 2.4 Fonts

The stylesheet reads nine font variables and `css/tokens.css` maps them to family names.
Load the families either way:

- **Self-hosted (default):** `dist/fonts.css` declares the 12 woff2 files shipped in
  `fonts/` (basic-latin slices, 425 KB, offline, no third-party request) with the
  metric-matched fallbacks the upstream site uses.
- **Google Fonts:** one `<link>`, the same families served by Google. The self-hosted Shippori
  Mincho file carries basic Latin plus only the Japanese the upstream docs use; use this link
  if you ever write Japanese.

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..700&family=Barlow+Condensed:wght@500;700&family=Courier+Prime:wght@400;700&family=Geist+Mono:wght@400..700&family=Geist:wght@400..700&family=League+Gothic&family=Newsreader:wght@600;700&family=Share+Tech+Mono&family=Shippori+Mincho+B1:wght@800&display=swap">
  ```

- **Your own fonts:** override the variables on `.eu-shell` ([6](#6-type-and-copy)).

### 2.5 Browser support

Evergreen browsers: the CSS uses `:has()`, `color-mix()`, CSS nesting, `@starting-style`,
container query units and `@property` — Chrome and Edge 120+, Safari 17.5+, Firefox 129+.
Outside that range nothing degrades gracefully; do not promise otherwise.

## 3. The shell

```html
<div class="eu-shell" data-theme="amber">…</div>
```

| attribute | values | meaning |
|---|---|---|
| `data-theme` | `amber` (or absent) | **Original**: the 1995 broadcast look. Amber live values, vermilion alarms, cel-mint nominal, halation glow |
| | `red` · `episode-bw` · `sound-only` | extra Original palettes: emergency red, episode title card monochrome, SOUND ONLY obsidian |
| | `modern` | **Modern**: Geist on zinc, square cards, yellow-gold data, red alarm, blue second series — needs `data-fui` |
| | `mono` | **Mono**: Modern without hue or glow — needs `data-fui`, and `data-halation="off"` |
| `data-fui` | present | switches on every Modern / Mono rule in `css/themes.css` |
| `data-halation` | `on` (default) · `off` | `off` sets the two glow tokens to `none` |

- **`.eu-shell` is a page.** It has `min-height: 100dvh`, the theme background and colour,
  and lays its children out in a column. For a panel that should only be as tall as its
  content, add the class `eu-embed` (`min-height: 0`).
- **Theme islands are fine.** A second `.eu-shell eu-embed` with its own `data-theme` inside
  the page shell recolours everything within it — a Mono panel on an Original page, for
  example. Do not put a component directly in two shells.
- **`.eva-root` is optional.** Wrapping the page in `<div class="eva-root">` around the shell
  only adds full-page rules for `body` (background, selection colour). Skip it for embedded
  panels.
- **Tokens are inherited.** Anything set on an ancestor inside the shell — a section with
  `style="--eu-accent: #7fd1ff"` — recolours the components below it that use that token.
  That is the cheapest way to recolour one part of a page ([5.6](#56-one-off-overrides)).

The complete theme switch is three lines of code — see the first recipe in [9](#wiring-recipes).

## 4. Rules that keep you out of trouble

| always | never |
|---|---|
| Put every component inside a `.eu-shell` with a `data-theme` | Use a component class outside the shell (it renders uncoloured: tokens unresolved) |
| Take class names from section 8 or `examples/` | Invent a class, or guess one from the naming pattern |
| Express state with the attributes section 8 lists (`aria-selected`, `aria-checked`, `aria-pressed`, `aria-expanded`, `data-variant`, `data-tone`, `disabled`, `hidden`) | Toggle modifier classes you made up, or set `style` for something a state attribute already covers |
| Keep the element structure shown (`<button role="tab">` inside `[role="tablist"]`, the three spans of a select option…) | Put a component class on a different kind of element and expect the same result |
| Render dialogs, popovers, selects and toasts inside the shell | Portal them to `document.body` (upstream renders them in place for this reason) |
| Toggle the `hidden` attribute to show and hide | Toggle `display` by hand or add a `.hidden` class |
| Type labels in capitals; a second, shorter word goes in the `…-jp` slot if a component has one — or the slot is left out, as every example here does | Rely on CSS to uppercase — only Button, Badge, Field label, Accordion trigger, Chart title and Waveform title do |
| Give each instance unique `id`s and wire `aria-controls`, `aria-labelledby`, `aria-describedby` | Reuse the ids of an example verbatim in two instances |
| Use `var(--eu-ease-out)` and `var(--eu-beat)` for anything you animate | Add flashes faster than three per second, or easing curves of your own |
| Add your own classes and hooks (`data-eu="…"` is the convention in section 9) for your code | Define CSS rules for `.eu-*` classes yourself, or edit the library's files |
| Combine only the classes documented as combined (`eu-progress eu-mtr`, `eu-sync-ro eu-sync-part`, `eu-ac eu-bc`, `eu-btn eu-emg-ack`) | Stack other component classes on one element |

Two more that are easy to miss:

- **The stylesheet is not scoped by selector.** Rules are single-class selectors such as
  `.eu-btn { … }`; what confines them to the shell is that the tokens resolve only there.
  Never write your own `.eu-*` rules: they would apply globally.
- **The base layer comes first, always.** `reset.css`, `tokens.css`, `base.css`,
  `utilities.css` — then components, dashboard, themes, blocks. A component file loaded
  before `base.css` loses the focus ring and the press feedback; `themes.css` loaded before
  the components loses to them.

## 5. Theming and tokens

### 5.1 Shell tokens (`css/tokens.css`)

Every colour a component draws is one of these, all defined on `.eu-shell`. Original values:

```css
.eu-shell {
  --eu-bg: #060405;               /* page */
  --eu-surface: #0b0607;          /* panels, cards */
  --eu-surface-2: #12090a;        /* head strips, tab list */
  --eu-accent: #f08724;           /* amber: frames, live values, primary buttons */
  --eu-accent-ink: #060405;       /* text on an accent fill */
  --eu-border: rgba(240, 135, 36, 0.5);
  --eu-border-soft: rgba(240, 135, 36, 0.24);
  --eu-ink: #f4e8dc;              /* text */
  --eu-muted: rgba(244, 232, 220, 0.62);
  --eu-mint: #5ee39b;             /* nominal */
  --eu-alert: #e31c18;            /* vermilion: alarms */
  --eu-alert-lift: #4a0700;       /* text on an alert fill */
  --eu-blue: #4c96ff;             /* second series */
  --eu-glow: 0 0 12px rgba(240, 135, 36, 0.42);
  --eu-alert-glow: 0 0 14px rgba(227, 28, 24, 0.55);
  --eu-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --eu-beat: 500ms;               /* the alarm beat: blinks run on it or on two of them */
}
```

Modern and Mono redefine the `--eu-*` names from a smaller set — `--fx-ink`, `--fx-white`,
`--fx-grey`, `--fx-grey-mid`, `--fx-grey-dim`, `--fx-yellow`, `--fx-yellow-mid`,
`--fx-yellow-dim`, `--fx-red`, `--fx-red-fill`, `--fx-blue`, `--fx-blue-lit`, `--fx-card`,
`--fx-card-2`, `--fx-card-border`, `--fx-line`, `--fx-line-2`, `--fx-overlay`, `--fx-radius`,
`--fx-radius-card`, `--fx-shadow` — in `css/themes.css`. Override those, not the `--eu-*`
names, when you adjust Modern or Mono.

### 5.2 Component tokens

The telemetry carries its own tokens, defined on the component's root and listed in its
section: the chart card (`--ac-*`), connectors (`--cb-*`), countdown (`--cd-col`, `--cd-dim`,
`--cd-beam`), meters (`--mtr-*`), the synchronization family (`--sy-*`), the system map
(`--sm-*`), the alert flash (`--af-*`), emergency tiles (`--hex-*`), waveform (`--wf-*`),
logic flow (`--eu-flow-*`), the dashboard grid (`--dash-gap`). Set them on the element for one
instrument, on `.eu-shell[data-theme="…"]` for a theme.

### 5.3 A new theme

A theme only restyles, so it is a block of tokens. Scope it to a new `data-theme` value:

```css
.eu-shell[data-theme="night"] {
  --eu-bg: #05070a;
  --eu-surface: #0a0e14;
  --eu-surface-2: #10161f;
  --eu-accent: #7fd1ff;
  --eu-accent-ink: #05070a;
  --eu-border: rgba(127, 209, 255, 0.5);
  --eu-border-soft: rgba(127, 209, 255, 0.24);
  --eu-ink: #e6eef5;
  --eu-muted: rgba(230, 238, 245, 0.62);
  --eu-glow: 0 0 12px rgba(127, 209, 255, 0.4);
}
```

Check every place that uses `--eu-alert` (alarm banners, emergency buttons, hazard stripes)
with your accent, and set `--eu-glow` and `--eu-alert-glow` to `none` for a flat look.
Load your theme file **after** `themes.css`.

### 5.4 Halation

`--eu-glow` and `--eu-alert-glow` are the halation (the soft glow around lit parts). Turn
them off with `data-halation="off"` on the shell, or per element with
`style="--eu-glow: none"`. A parent with `overflow: hidden` clips the glow of what is
inside it.

### 5.5 Dark only

There is no light theme. All six palettes are dark; do not try to derive a light one from
the tokens — the components assume a dark ground (hazard stripes, glows, outlined numerals).

### 5.6 One-off overrides

In order of preference:

1. A state attribute or variant (section 8).
2. A token on the element or an ancestor: `style="--ac-amber: #ff0"`.
3. Your own class, in your own stylesheet, on an element you added around or inside the
   component — never a rule that targets a `.eu-*` selector.
4. Last resort: copy the component's markup into your project under your own class names.

Never `!important`, never a more specific selector against a library rule: the next update
of the library will not know about it.

## 6. Type and copy

### 6.1 Fonts

| variable | family | used for |
|---|---|---|
| `--eva-telop` | Barlow Condensed | labels, buttons, titles, the body text of the shell |
| `--eva-mono` | Share Tech Mono | descriptions, values, tables, anything read out |
| `--eva-mincho` | Shippori Mincho B1 | the display serif: `…-jp` label slots, the episode title, alarm plates (upstream's Japanese face; here its Latin glyphs), always weight 800 |
| `--eva-display` | League Gothic | large outlined numerals |
| `--eva-serif` | Newsreader | the monolith button, episode kickers |
| `--eva-wide` | Archivo | small wide labels in Modern / Mono |
| `--eva-type` | Courier Prime | the logic-flow listings |
| `--eva-geist`, `--eva-geist-mono` | Geist, Geist Mono | everything in Modern / Mono (the theme remaps the variables above to these) |

### 6.2 What the shell does to text

The shell sets the base type context every component inherits: 14 px / 20 px Barlow
Condensed, weight 460 (the 500 face), a hair of negative tracking, and `-webkit-font-smoothing:
antialiased`. The scoped reset also means, inside the shell:

- **There is no heading scale.** `h1`–`h6` inherit the body size and weight. Size headings
  yourself, or use the components that were made for it: `.eu-kpi-val`, `.eu-mono-num`,
  `.eu-sync-ro-v`, `.eu-dialog-title`, `.eu-panel-head`.
- **Margins and paddings are zero** (`p`, `ul`, `figure`…). Space things with the stack
  utilities, not with default margins.
- **Links inherit the text colour and have no underline.** For a link that is an action,
  put `.eu-btn` on the `<a>`; otherwise style links in your own CSS.
- **Lists have no bullets**, **images, SVG and canvas are block-level**, **buttons have no
  platform chrome**, **`::selection` is amber**.
- **Placeholders** are dimmed to 50 % of the text colour.

### 6.3 Writing in the voice

The copy is part of the look. The upstream components follow a few conventions; match them:

- **An English label in capitals, often with a second, shorter word beside it.** That second
  word belongs in the `…-jp` slot (`span.eu-alert-jp`, `span.eu-cd-jp`, `span.eu-check-jp`…) when
  the component has one. This package is English-only: upstream filled those slots with kanji,
  every example here leaves them out, and so should you unless the design calls for it.
- **Telemetry in monospace with units in a `<small>` or after a space**: `73.4%`,
  `+134.0 ms`, `−17.6`. Use the minus sign `−` and the middle dot `·` as the upstream does.
- **State words are fixed**: `NOMINAL`, `STANDBY`, `WARNING`, `CRITICAL`, `EMERGENCY`,
  `PATTERN: BLUE`, `BERSERK 400%`, `SOUND ONLY`, `IN PHASE`, `OUT OF PHASE`, `LOCKED`,
  `DRIFTING`, `LOST`.
- **The alarm beat.** Anything that blinks runs on `var(--eu-beat)` (500 ms) or two beats,
  never faster than three flashes a second.

The vocabulary is in [15](#15-glossary).

## 7. Layout: utilities and the dashboard

### 7.1 Utilities (`css/utilities.css`)

| class | effect |
|---|---|
| `.eu-stack-xs` · `.eu-stack-sm` · `.eu-stack-md` | a column with a 6 / 10 / 16 px gap — the spacing primitive |
| `.eu-center` | `align-items: center` for a stack |
| `.eu-wrap-row` | a wrapping centred row with a 10 px gap |
| `.eu-inline-meta` | a small monospace note; a `<strong>` inside is amber — `SEATED <strong>62/95</strong>` |
| `.eu-txt-alert` · `.eu-txt-mint` | vermilion / mint text |
| `.eu-ctrl-row` · `.eu-ctrl-lbl` · `.eu-ctrl-val` | a label – control – value row (the Slider sits in one) |
| `.eu-harmonics-frame` | a 210 px bordered frame for a bare waveform plot |
| `.eu-shell.eu-embed` | the shell as a panel (`min-height: 0`) |

Components have no outer margin. Their width is the container's (most are `width: 100%`)
or a max-width of their own (Accordion 540 px, Checkbox and Radio 460 px, Collapsible
460 px, Countdown 680 px). Constrain them with a wrapper:

```html
<div class="eu-stack-md" style="max-width: 480px">
  <div class="eu-alert" data-variant="nominal" role="status">
    <div class="eu-alert-rail" aria-hidden="true"></div>
    <div class="eu-alert-body">
      <div class="eu-alert-head">
        <span class="eu-alert-title">UMBILICAL NOMINAL</span>
      </div>
      <p class="eu-alert-desc">External power grid synchronized.</p>
    </div>
  </div>
</div>
```

### 7.2 The dashboard composites (`css/layouts/dashboard.css`)

The showcase board is built from these. Optional, but they are how the components are meant
to be arranged.

| class | role |
|---|---|
| `.eu-dash` | the board: a 12-column grid with `--dash-gap` (14 px) between cells. Children span all 12 columns unless they carry `data-span="6"` |
| `.eu-dash-bar` · `.eu-dash-bar-left` · `.eu-dash-bar-right` · `.eu-dash-jp` · `.eu-dash-unit` | the title bar of a console, its two sides, the large serif title and the unit caption |
| `.eu-dash-card` · `.eu-dash-card-head` · `.eu-dash-card-title` · `.eu-dash-card-body` · `.eu-dash-controls` · `.eu-dash-switch-bar` | a framed card: a head strip with the title (and a `.eu-crumb-btn` or `.eu-copy-btn` on the right), a body, an optional controls block and a switch bar |
| `.eu-dash-stack` | a cell that stacks cards; the last card takes the remaining height |
| `.eu-dash-chart` | a cell that stretches a plot to the cell's height |
| `.eu-kpi-grid` · `.eu-kpi-card` · `.eu-kpi-top` · `.eu-kpi-jp` · `.eu-kpi-val` · `.eu-kpi-sub` | KPI tiles: four per row on a sub-grid; `.eu-kpi-val[data-tone="mint" | "amber" | "alert" | "blue"]` colours the number |
| `.eu-panel` · `.eu-panel-head` | a simple panel with a head strip |
| `.eu-showcase-frame` · `.eu-showcase-chrome` · `.eu-showcase-chrome-left` · `.eu-showcase-chrome-right` · `.eu-showcase-dot` | a framed console with a status bar |
| `.eu-triad-mini` | a small MAGI verdict plate |
| `.eu-kbd` · `.eu-copy-btn` · `.eu-crumb-btn` | a key cap, a small copy button, a small header action button |

```html
<div class="eu-dash">
  <div class="eu-dash-bar">
    <div class="eu-dash-bar-left">
      <span class="eu-dash-jp">TACTICAL BOARD</span>
      <span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span>
    </div>
    <div class="eu-dash-bar-right">
      <div class="eu-seg" role="radiogroup" aria-label="Combat alert level">
        <button class="eu-seg-item" role="radio" type="button" aria-checked="true">STANDBY</button>
        <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">CRITICAL</button>
      </div>
      <button class="eu-btn" data-variant="emergency" type="button">EMERGENCY</button>
    </div>
  </div>
  <div class="eu-kpi-grid">
    <div class="eu-kpi-card">
      <div class="eu-kpi-top"><span>SYNCHRO RATIO</span></div>
      <div class="eu-kpi-val" data-tone="mint">73.4%</div>
      <div class="eu-kpi-sub">A10 TRIM +12</div>
    </div>
  </div>
  <div class="eu-dash-card" data-span="6">
    <div class="eu-dash-card-head">
      <span class="eu-dash-card-title">SECTOR TELEMETRY</span>
      <button class="eu-crumb-btn" type="button">DETAILS ↗</button>
    </div>
    <div class="eu-dash-card-body eu-stack-md">
      <div class="eu-table-wrap">
        <table class="eu-table">
          <thead><tr><th>CODE</th><th>SECTOR</th><th>STATUS</th></tr></thead>
          <tbody><tr><td class="eu-td-mono">K4-01</td><td>CRANIAL / A10 LINK</td><td><span class="eu-badge" data-variant="mint">NOMINAL</span></td></tr></tbody>
        </table>
      </div>
    </div>
  </div>
</div>
```

`data-span` collapses to the full width below 1120 px; the KPI grid goes to two, then one
column. Modern and Mono restyle all of it through `themes.css`.

## 8. Component reference

{{STATS:components}} components, {{STATS:classes}} classes. Each section gives the files a
component needs, its classes and what each is for, the states its CSS reads, the tokens it
exposes, and a skeleton. Every skeleton is complete markup: paste it inside a shell and it
renders. The full set of examples for a component is in `examples/<name>.html`; the longer
per-component notes are in `docs/components/<name>.md`.

Two families:

- **Controls** — static markup; state is an attribute. Wire them with the recipes in
  section 9.
- **Telemetry** — SVG or canvas drawings the upstream React components compute. The chrome
  (card, head, legend, readout) is static markup; the drawing is yours (section 10). The
  skeletons show the structure with a few real shapes so you can see how the classes attach.

{{COMPONENTS}}

## 9. Wiring recipes

The stylesheet never changes an attribute, so a component changes state when your code does.
These recipes are the whole job for every control. They are plain JavaScript, need no
framework, and are exercised on one page: `examples/wiring.html` (serve the repository and
open it; every recipe has a card there). `tools/wiring-test.js` drives all of them in a
browser — 85 checks — so the code below is known to work, not just plausible.
`examples/kitchen-sink.html` puts the same recipes to work across every component, with a
theme switch; its glue is in `scripts/kitchen-sink/page.js` if you want to see the recipes
combined with the canvas drawings (Hex Field, Waveform) and the emergency takeover.

Conventions all recipes share:

- **One delegated listener per behaviour on `document`**, keyed by a `data-eu="…"` hook on
  the root. Nothing to initialise per instance, so content swapped in later works at once.
- **`w-` classes are yours** (`w-select`, `w-anchor`, `w-tip`, `w-slider-input`): hooks for
  the recipes' few lines of CSS. The library has no rule for them.
- **Only attributes are written**: `aria-*`, `data-*`, `hidden`. Where upstream's React also
  sets a `data-*` twin (`data-selected`, `data-checked`, `data-pressed`), the stylesheet
  accepts either; the recipes use the ARIA attribute alone.
- **`eu-change`** is a `CustomEvent` the choice recipes dispatch on the component, with
  `detail.value` (single choice, select) or `detail.checked` (checkbox, switch).

| recipe | for |
|---|---|
| {{RECIPE_INDEX}}

{{RECIPES}}

## 10. Drawing the telemetry

You draw; the library frames. For each instrument the split is:

| component | static (in the markup) | you supply |
|---|---|---|
| Area, Bar, Line Chart | the card: `.eu-ac` head, ranges, legend, foot, tooltip; the SVG classes for grid, ticks, series, bars, axes | the SVG geometry: `viewBox`, grid lines, tick labels, series paths, columns — from your data |
| Hex Field | `.eu-atf` frame, bands, callout plate, tags, alarm | the canvas: the hexagonal field (upstream: `hex-field.tsx`, colours per theme in `theme.tsx`) |
| Waveform | `.eu-wf` card, readout, legend; `.eu-wf-plot` | the canvas: the wave |
| Connectors | the wall frame and every class | the placement: `left` / `top` / `transform` of 95 bars and 400 traces (a static snapshot is in `examples/connectors.html`) |
| Phase Plot, Scope, Offset Strips, Sync Block | `.eu-sync` head, tiles, plates, scroll; every SVG class | the SVG geometry from channel offsets (`sync/model.ts` is the reference) |
| System Map | every SVG class | the layout of slabs, bars, core, file block (`system-map.tsx`) |
| Alert Flash | everything | the words and the timers — the recipe builds it |
| Countdown | the chassis, switches, lamps | the digits — the recipe draws them |
| Emergency Hex, Emergency | everything | the wall layout and the ignition timing (`emergency.tsx`) |
| Logic Flow | the restyling | React Flow itself |

The upstream React components in `upstream/src/components/evangelion/` are MIT and short;
read them for the geometry rather than reinventing it. For a static report, the surest
route is to take the recorded markup of `examples/<name>.html` and change the values in it.

**Canvases.** `.eu-wf-canvas` and `.eu-atf-canvas` are `position: absolute; inset: 0;
width: 100%; height: 100%` inside their plot. Size the bitmap to the element in device
pixels before drawing, repaint on `ResizeObserver`, and set `role="img"` with an
`aria-label` that says what the data shows. Stop the loop when the element leaves the
viewport or the document is hidden, and when `matchMedia('(prefers-reduced-motion: reduce)`
matches, draw one still frame.

**Values change; structure does not.** Once an instrument is drawn, update values in place:
`setProgress`, `setLevel` (recipe "Setting values"), the text of `.eu-sync-ro-v b`, the
`data-state` of a `.eu-sync-row`, the `aria-pressed` of a `.eu-cb-bar`. Do not re-render
the whole SVG on every tick.

## 11. Accessibility

The markup in section 8 already carries the ARIA the stylesheet expects. Keep it intact:

- **Roles:** `tablist` / `tab` / `tabpanel`; `radiogroup` / `radio` for segmented controls,
  radio groups and lamps; `checkbox`; `switch`; `dialog` with `aria-modal="true"`;
  `combobox` + `listbox` + `option`; `progressbar` and `meter` with `aria-valuemin`,
  `aria-valuemax`, `aria-valuenow`, `aria-valuetext`; `img` on every SVG and canvas, with
  an `aria-label`.
- **Roving tab stops** in tab lists and radio groups: one item at `tabindex="0"`, the rest
  `-1`, arrow keys move both focus and selection (the recipes do it).
- **Dialogs:** focus moves in on open, Tab stays inside, Escape closes, focus returns to
  the trigger. The backdrop is `aria-hidden`.
- **Live regions:** `role="status"` with `aria-live="polite"` for telemetry and toasts;
  `role="alert"` only for emergencies (it is assertive and the components pair it with a
  flash).
- **Never colour alone.** Every toned state also has a word (`NOMINAL`, `OUT OF PHASE`) —
  keep it that way; the Mono theme has no hue to tell mint from red.
- **Secondary labels:** `aria-hidden="true"` on a `…-jp` element that only repeats the English
  label beside it; keep it readable where it is the only label.
- **Motion and flashes:** the stylesheet handles `prefers-reduced-motion` for its own
  animations; your canvas loops must check it too. Nothing may flash more than three times
  a second (`--eu-beat` is 500 ms).
- **Focus ring:** `base.css` draws a 2 px outline on every focusable element in the shell.
  Do not remove outlines.

## 12. Living with other CSS

- **The library is unlayered on purpose** (as upstream is). In Tailwind v4, utilities sit
  in `@layer utilities`, so this stylesheet beats them: a utility on the same element as a
  component class (`class="eu-btn p-4"`) will not apply. Put utilities on a wrapper, or
  wrap the import in a layer yourself if you want utilities to win:

  ```css
  @layer evangelion {
    @import "evangelion-css/dist/evangelion.min.css";
  }
  ```

  With Tailwind v3 (no cascade layers) equal-specificity rules are decided by load order:
  load Tailwind after this library if its utilities should win.
- **The scoped reset** (`css/reset.css`) reproduces Tailwind v4's preflight for the shell's
  subtree only, at a specificity of (0, 1, 0), so it beats bare element styles from a host
  stylesheet and loses to every class-based rule that follows it. Keep it, even next to
  Tailwind: it is what makes buttons bare and SVG block-level inside the shell.
- **Specificity of the library's rules:** one class, plus an attribute for state
  (`.eu-btn[data-variant="primary"]`), plus the shell for themes
  (`.eu-shell[data-fui] .eu-btn`). Your own single-class rules loaded after the library win
  over base styles and lose to state styles — the intended balance.
- **Other component libraries** (MUI, Bootstrap, Radix themes…) do not conflict as long as
  their styles stay outside the shell and nothing of yours targets `.eu-*`.
- **CSS modules, scoped styles, CSS-in-JS:** they cannot reach into the library's elements
  by class unless you target `.eu-*` — don't. Use the tokens ([5.6](#56-one-off-overrides))
  or your own wrapper classes.

## 13. Checking your work

**Visually.** Serve the repository and open `demo/index.html`: every component, every
example, with a theme switch. Your rendering should be indistinguishable from the same
markup there. `examples/wiring.html` shows every recipe working, and
`examples/kitchen-sink.html` shows every component wired — the one to compare against when
your page is interactive.

**Against the source.** For a component that looks wrong, compare your markup element by
element with `examples/<name>.html`: the class on each element, the element type, the
attributes.

**Symptom → cause → fix**

| symptom | cause | fix |
|---|---|---|
| Component transparent, inherited colours, no frames | It is outside a `.eu-shell` (tokens unresolved) | Wrap it; or the portal that moved it out — render popups inside the shell |
| Everything works but looks plain: no Modern / Mono styling | `data-fui` missing on the shell, or `themes.css` not loaded / loaded before the components | `data-theme="modern" data-fui` (and `data-halation="off"` for mono); load `themes.css` after `components/*` |
| Buttons keep platform styling, headings are huge, paragraphs have margins | `reset.css` missing or loaded after the components | Load the base layer first, in order |
| Wrong typeface | `fonts.css` not loaded, or `fonts/` not next to `dist/` | Load it; or the Google Fonts link (2.4) |
| A heading is the size of body text | By design: no heading scale | Size it, or use a display component (6.2) |
| Dialog, popover, select or toast is in the DOM but invisible | Still `hidden`, or carrying a `popover` attribute from copied upstream markup (the Popover API hides it until `showPopover()`) | Remove `hidden`; drop the `popover` attribute (the examples already have) |
| Toast appears without its slide-in | Inserted with `display: none` then shown | Insert it visible; `@starting-style` animates insertion only |
| Tailwind utilities ignored on a component element | The unlayered library wins | Utilities on a wrapper, or layer the import (12) |
| Tooltip, popover or select list renders in the wrong place | The library does not position these | The recipes' few lines of positioning CSS (9) |
| Segmented control: last item has no right border | Intended (`.eu-seg-item:last-child`) | Nothing — on the upstream site a hidden input defeats that rule |
| Canvas plot blank | Nothing draws it | Draw it (10); `examples/` keep recorded frames only in the demo |
| Glow cut off at a card's edge | An ancestor with `overflow: hidden` | Remove the clipping, or accept it; or `data-halation="off"` |
| Chart or connectors squeezed on small screens | Fixed `viewBox` with `width="100%"` works; pixel `width` attributes from copied markup do not | Use `style="width: 100%; height: auto"` (8) |
| Flashing too fast | A timer of your own | `--eu-beat` / `--af-blink` ≥ 333 ms (6.3) |

**Numbers.** The library is verified against the live upstream site: the computed style of
29,558 elements across all components and the three themes matches exactly. If a component
of yours differs from `demo/`, the cause is in the markup or the environment, not in the
stylesheet.

**Tools in this repository** (`node scripts/…`, see `tools/README.md`): `build.mjs`
regenerates `css/` and `dist/` from `upstream/`; `generate.mjs` regenerates `examples/`,
`demo/` and `docs/`; `agents-doc.mjs` regenerates and lints this file; `verify.mjs` re-runs
the comparison against the recorded reference in `tools/crawl/`; `kitchen-sink.mjs`
regenerates `examples/kitchen-sink.html`; `tools/wiring-test.js` and `tools/kitchen-sink-test.js`
(in Chrome) exercise every recipe, and every wired component on the kitchen-sink page.

## 14. Files and where to look

```
{{FILE_TREE}}
```

| need | open |
|---|---|
| the exact markup of a component, all its examples | `examples/<name>.html` |
| a longer per-component note, with the upstream React API for reference | `docs/components/<name>.md` |
| what a rule really does | `css/components/<name>.css`, `css/blocks/<name>.css`, `css/themes.css` |
| the tokens | `css/tokens.css`, then the component's root rule |
| how a telemetry drawing is computed | `upstream/src/components/evangelion/<name>.tsx` (React, MIT, reference only) |
| how the upstream docs explain a component | https://www.ff.bio/ui/evangelion/components/<name> |
| a working page of every recipe | `examples/wiring.html` |
| every component with a theme switch | `demo/index.html` |
| every component wired, with every example, themes and canvases | `examples/kitchen-sink.html` |

Update path: `css/` and `dist/` are generated from `upstream/` by `scripts/build.mjs`. To
take a newer upstream, replace `upstream/`, run the build, then `node scripts/agents-doc.mjs`
— it fails if a class named in this file disappeared.

## 15. Glossary

The components borrow the vocabulary of *Neon Genesis Evangelion*'s screens — the upstream
site pairs every label with a Japanese sub-label; this package is English-only. Use the terms
for copy that fits.

| term | in the library |
|---|---|
| **A.T. Field** (Absolute Terror) | the hexagonal shield monitor (Hex Field) and its neutralization percentage |
| **Pattern: Blue** | a hostile target (Angel) detected; a blue badge |
| **Berserk 400%** | a sync ratio far past the limit; an alert-segmented item |
| **LCL** | the fluid the entry plug is flooded with; "LCL pressurized", "LCL purity" |
| **Entry plug** | the cockpit; "plug depth" is its insertion depth (negative is deep) |
| **Umbilical cable** | external power; "umbilical severed" switches to internal battery |
| **Active time remaining** | the countdown clock |
| **Synchro ratio** | synchronisation; the Sync family plots it |
| **MAGI** (MELCHIOR · BALTASAR · CASPER) | the three-computer decision system: chamber cards, the triad system map, the PASS / FAIL verdict plates |
| **SOUND ONLY** | the black monolith card and the obsidian palette; "monolith" button |
| **Telop** | a caption or notice on screen — the toast |
| **Halation** | the glow around lit parts (`--eu-glow`) |
| **NERV**, **GeoFront**, **N²**, **S² engine**, **dummy plug**, **A10 nerve** | set dressing for labels; no component of their own |
