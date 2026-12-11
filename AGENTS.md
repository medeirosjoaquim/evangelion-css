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

42 components, 436 classes. Each section gives the files a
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


### 01 · Accordion

**Needs:** `accordion.css` · **Full markup:** `examples/accordion.html`

Stacked sections; each item opens its own panel. The open state is `aria-expanded="true"` on the trigger, which also turns the header amber and rotates the chevron.

| class | put it on | what it is |
|---|---|---|
| `.eu-accordion` | `<div>` | the stack (540 px max) |
| `.eu-acc-item` | `<div>` | one section, separated by a soft rule |
| `.eu-acc-header` | `<h3>` | wraps the trigger so the heading structure survives |
| `.eu-acc-trigger` | `<button>` | the full-width row: four cells — number, title, kanji, chevron |
| `.eu-acc-num` | `<span>` | the index, "01" |
| `.eu-acc-title` | `<span>` | the label (unstyled; inherits the trigger font) |
| `.eu-acc-jp` | `<span>` | optional sub-label slot between title and chevron (upstream: kanji); left out here |
| `.eu-acc-chevron` | `<span>` | "▸"; rotates 90° while expanded |
| `.eu-acc-panel` | `<div role="region">` | the content; its left padding lines up with the title |

**States:**
- `aria-expanded="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-acc-trigger`
- `data-disabled` — present / absent — `.eu-acc-trigger`

**CSS states (no attribute needed):** `:active` `:disabled` `:last-child` `:nth-child`


```html
<div class="eu-accordion">
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" aria-expanded="true" aria-controls="acc-panel-1" id="acc-1">
        <span class="eu-acc-num">01</span>
        <span>A.T. FIELD NEUTRALIZATION</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-1" aria-labelledby="acc-1">Deploy opposing phase barrier.</div>
  </div>
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" aria-expanded="false" aria-controls="acc-panel-2" id="acc-2">
        <span class="eu-acc-num">02</span>
        <span>ENTRY PLUG DEPTH</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-2" aria-labelledby="acc-2" hidden>Plug depth −17.6.</div>
  </div>
</div>
```

- Wire it with the "Expand / collapse" recipe: toggle `aria-expanded` and `hidden`.



### 02 · Alert

**Needs:** `alert.css` · **Full markup:** `examples/alert.html`

A status banner: a coloured rail (or a hazard stripe) beside a title and one line of description.

| class | put it on | what it is |
|---|---|---|
| `.eu-alert` | `<div>` | the banner; a two-column grid, rail + body |
| `.eu-alert-rail` | `<div aria-hidden>` | the first cell: a solid bar in the variant colour |
| `.eu-alert-hazard` | `<div aria-hidden>` | the first cell of the emergency variant: diagonal red/black stripes |
| `.eu-alert-body` | `<div>` | the second cell |
| `.eu-alert-head` | `<div>` | one line: kanji + title |
| `.eu-alert-jp` | `<span>` | optional sub-label before the title (upstream: kanji) |
| `.eu-alert-title` | `<span>` | the head line (type it in capitals) |
| `.eu-alert-desc` | `<p>` | the description, monospace |

**States:**
- `data-variant` — `nominal` · `emergency` — `.eu-alert`



```html
<div class="eu-alert" data-variant="nominal" role="status">
  <div class="eu-alert-rail" aria-hidden="true"></div>
  <div class="eu-alert-body">
    <div class="eu-alert-head">
      <span class="eu-alert-title">EXTERNAL UMBILICAL NOMINAL</span>
    </div>
    <p class="eu-alert-desc">Main energy supply grid synchronized at 99.998% LCL purity.</p>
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
```

- `data-variant`: `nominal` (mint), `warning` or absent (amber), `emergency` (red, glowing). Use `role="status"` for information and `role="alert"` only for the emergency variant.
- It has no width of its own: in a column it stretches, so give it a `max-width` when it stands alone.



### 03 · Alert Dialog

**Needs:** `button.css`, `dialog.css` · **Full markup:** `examples/alert-dialog.html`

A Dialog with `data-variant="emergency"` and a hazard strip on top, for destructive confirmations. No stylesheet of its own.

| class | put it on | what it is |
|---|---|---|
| `.eu-dialog` | `<div role="dialog">` | with `data-variant="emergency"`: red frame and glow |
| `.eu-dialog-hazard` | `<div aria-hidden>` | the diagonal stripe strip, first child |
| `.eu-dialog-inner` | `<div>` | padding wrapper |
| `.eu-dialog-jp` | `<div>` | optional sub-label above the title, red (upstream: kanji) |
| `.eu-dialog-title` | `<h2>` | the question |
| `.eu-dialog-desc` | `<p>` | the consequence |
| `.eu-dialog-actions` | `<div>` | buttons, right-aligned: ABORT first, the destructive `data-variant="emergency"` button last |

**States:**
- `data-ending-style` — present / absent — `.eu-dialog`
- `data-starting-style` — present / absent — `.eu-dialog`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn` `.eu-dialog`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<div class="eu-dialog" role="dialog" aria-modal="true" data-variant="emergency" tabindex="-1" aria-labelledby="sever-title" aria-describedby="sever-desc" hidden>
  <div class="eu-dialog-hazard" aria-hidden="true"></div>
  <div class="eu-dialog-inner">
    <h2 class="eu-dialog-title" id="sever-title">CONFIRM UMBILICAL CABLE SEVERANCE?</h2>
    <p class="eu-dialog-desc" id="sever-desc">Drops unit to 05:00 internal reserve.</p>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button">ABORT</button>
      <button class="eu-btn" data-variant="emergency" type="button">SEVER</button>
    </div>
  </div>
</div>
```

- Same recipe as Dialog, minus the backdrop-click close.



### 04 · Alert Flash

**Needs:** `button.css`, `segmented-control.css`, `alert-flash.css`, `connectors.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/alert-flash.html`

The full-screen alarm card: a huge word in a band between chevron tapes, label plates and corner tags. Everything is sized in container units, so the same markup is a thumbnail or a takeover.

| class | put it on | what it is |
|---|---|---|
| `.eu-af` | `<div role="alert">` | the card. `data-variant="emergency" | "danger" | "alert"`; `data-contained` makes it fill a positioned parent instead of the viewport |
| `.eu-af-row` | `<div>` | emergency: a chevron tape and a row of plates |
| `.eu-af-chev` | `<div data-dir="up" | "down">` | the chevron tape |
| `.eu-af-plates` | `.eu-af-plates-solo` | a row of kanji plates (solo: the single plate of the danger variant) |
| `.eu-af-plate` | `<span>` | one short-label plate (upstream: a kanji word) |
| `.eu-af-band` | `<div>` | the band the word runs in |
| `.eu-af-track` | `<div>` | the marquee track; `.eu-af-word` repeated six times |
| `.eu-af-blinker` | `.eu-af-fader` | wrappers that blink / fade their content on `--af-blink` |
| `.eu-af-tag` | `<span data-corner="tl" | "br">` | a corner tag (danger) |
| `.eu-af-tape` | `.eu-af-diamond`, `.eu-af-caution`, `.eu-af-caution-bar`, `.eu-af-caution-tag` | the alert variant's arrow tapes and caution plate |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-align` — `center` — `.eu-af`
- `data-contained` — present / absent — `.eu-af`
- `data-corner` — `tl` · `br` — `.eu-af-tag`
- `data-dir` — `down` — `.eu-af-chev`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-still` — present / absent — `.eu-af`
- `data-tone` — `mint` · `alert` — `.eu-seg-item`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` · `danger` · `alert` — `.eu-btn` `.eu-af`

**CSS states (no attribute needed):** `:active` `:after` `:before` `:disabled` `:first-of-type` `:has` `:hover` `:last-child` `:last-of-type` `:nth-of-type`

**Tokens on `eu-af` (Original values, override them on the element or a theme):** `--af-ground: #000` · `--af-red: #e3241b` · `--af-red-deep: #6f0d08` · `--af-word: #ff7a22` · `--af-rule: #ff7a22` · `--af-field: #d9261c` · `--af-field-alert: #ea451f` · `--af-ink: #0d0302`

```html
<div class="eu-af-stage" style="max-width: 560px">
  <div class="eu-af" data-variant="danger" data-contained role="alert" aria-label="OVERHEAT" style="--af-blink: 0.5s; --af-scroll: 5.556s">
    <span class="eu-af-tag eu-af-blinker" data-corner="tl">CORE</span>
    <div class="eu-af-plates eu-af-plates-solo"><span class="eu-af-plate">OVERHEAT</span></div>
    <div class="eu-af-band">
      <div class="eu-af-blinker">
        <div class="eu-af-track">
          <span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span>
          <span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span><span class="eu-af-word">OVERHEAT</span>
        </div>
      </div>
    </div>
    <div class="eu-af-plates eu-af-plates-solo"><span class="eu-af-plate">OVERHEAT</span></div>
    <span class="eu-af-tag eu-af-blinker" data-corner="br">CORE</span>
  </div>
</div>
```

- `--af-blink` is the flash period (never under 333 ms: three flashes a second is the design ceiling), `--af-scroll` the time of one marquee loop. `data-align="center"` holds one word instead, `data-still` stops any marquee.
- Full screen it is `position: fixed` above everything and ignores the pointer. The "Alert Flash builder" recipe writes the three variants for you.



### 05 · Area Chart

**Needs:** `area-chart.css`, `charts.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/area-chart.html`

A chart card: title with kanji and description, optional range buttons, an SVG plot, a legend and a footnote. The drawing is yours; the card, the axes and the series styling are the library's.

| class | put it on | what it is |
|---|---|---|
| `.eu-ac` | `<div>` | the card; carries the `--ac-*` tokens |
| `.eu-ac-head` | `.eu-ac-titles` | header row, and the title block |
| `.eu-ac-title` | `<div>` | uppercase title (an optional `span.eu-ac-jp` inside adds a sub-label) |
| `.eu-ac-jp` | `.eu-ac-desc` | optional sub-label in the title, and the description under it |
| `.eu-ac-ranges` | `<div role="group">` | the range switch |
| `.eu-ac-range` | `<button aria-pressed>` | a range button; filled while pressed |
| `.eu-ac-plot` | `<div>` | the plot area (`position: relative`) |
| `.eu-ac-grid` | `.eu-ac-tick` | SVG: a dashed grid line, an axis label |
| `.eu-ac-series` | `<g data-tone>` | one series: `data-tone` amber · red · blue · mint · grey sets `--tone` |
| `.eu-ac-area` | `.eu-ac-line` | SVG paths: the fill (34 % opacity), the stroked line |
| `.eu-ac-cursor` | `<g>` | SVG: the hover cursor line and dots |
| `.eu-ac-tip` | `<div>` | HTML tooltip over the plot: `.eu-ac-tip-x` heading, `.eu-ac-tip-row` rows (swatch `i`, text, `b` value) |
| `.eu-ac-legend` | `<div>` | rows of `span` > `i` swatch + text |
| `.eu-ac-foot` | `.eu-ac-foot-main`, `.eu-ac-foot-note` | footnote block |
| `.eu-ac-gallery` | `.eu-ac-wide` | a two-column grid of cards; a wide card spans both |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-ac-range`
- `data-spike` — present / absent — `.eu-ac`
- `data-tone` — `amber` · `red` · `blue` · `mint` · `grey` — `.eu-ac-series`

**CSS states (no attribute needed):** `:focus-visible`

**Tokens on `eu-ac` (Original values, override them on the element or a theme):** `--ac-amber: #f08724` · `--ac-red: #e3241b` · `--ac-blue: #5a69c4` · `--ac-mint: #55f0b1` · `--ac-grey: #8a8f99` · `--ac-fill: 0.34` · `--ac-line-w: 1.8px` · `--ac-glow: drop-shadow(0 0 4px rgba(240, 135, 36…` · `--ac-card: #050403` · `--ac-border: #7a3a12` · `--ac-grid: rgba(240, 135, 36, 0.18)` · `--ac-tick: #c9742e` · `--ac-ink: #f6c08a` · `--ac-muted: #b06a33` · `--ac-tip: rgba(12, 5, 2, 0.94)`

```html
<div class="eu-ac" style="max-width: 560px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">CORE OUTPUT
      </div>
      <div class="eu-ac-desc">Shift 3 · core draw by hour</div>
    </div>
    <div class="eu-ac-ranges" role="group" aria-label="Range">
      <button class="eu-ac-range" type="button" aria-pressed="true">6 H</button>
      <button class="eu-ac-range" type="button" aria-pressed="false">12 H</button>
    </div>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Core output by hour">
      <line class="eu-ac-grid" x1="40" x2="526" y1="194" y2="194"></line>
    <line class="eu-ac-grid" x1="40" x2="526" y1="102" y2="102"></line>
  <text class="eu-ac-tick" x="32" y="194" text-anchor="end" dominant-baseline="central">0</text>
  <text class="eu-ac-tick" x="32" y="102" text-anchor="end" dominant-baseline="central">500</text>
  <text class="eu-ac-tick" x="40" y="212" text-anchor="start">H-06</text>
  <text class="eu-ac-tick" x="526" y="212" text-anchor="end">NOW</text>
  <g class="eu-ac-series" data-tone="amber">
    <path class="eu-ac-area" d="M40,150 L150,120 L260,160 L370,90 L480,130 L526,110 L526,194 L40,194 Z"></path>
  <path class="eu-ac-line" d="M40,150 L150,120 L260,160 L370,90 L480,130 L526,110"></path>
</g>
<g class="eu-ac-series" data-tone="blue">
  <path class="eu-ac-area" d="M40,170 L150,165 L260,175 L370,150 L480,168 L526,160 L526,194 L40,194 Z"></path>
<path class="eu-ac-line" d="M40,170 L150,165 L260,175 L370,150 L480,168 L526,160"></path>
</g>
</svg>
</div>
<div class="eu-ac-legend">
  <span><i style="--tone: var(--ac-amber)"></i>CORE</span>
  <span><i style="--tone: var(--ac-blue)"></i>AUXILIARY</span>
</div>
<div class="eu-ac-foot">
  <div class="eu-ac-foot-main">PEAK 742 kW AT 14:00</div>
  <div class="eu-ac-foot-note">Shift 3 · 12 samples per hour</div>
</div>
</div>
```

- Upstream measures the plot and writes pixel `width` / `height` on the SVG; `style="width: 100%; height: auto"` with the `viewBox` does the same job in static markup.
- The swatch of a legend row is an `<i>` coloured by `--tone`: set it inline, as above, or put the row inside its `.eu-ac-series`.



### 06 · Bar Chart

**Needs:** `button.css`, `area-chart.css`, `charts.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/bar-chart.html`

Rising columns in the same card as the Area Chart, with a step histogram per column, caps, a ceiling line, and status and tag lists on the right.

| class | put it on | what it is |
|---|---|---|
| `.eu-bc` | with `.eu-ac` | the card of a bar chart: `<div class="eu-ac eu-bc">` |
| `.eu-chart-status` | `<ul aria-label>` | the status list: `li[data-tone="red" | "mint"]` outlined plates |
| `.eu-chart-tags` | `<ul>` | the tag list: outlined amber plates |
| `.eu-bc-bars` | `<g>` | SVG: the columns |
| `.eu-bc-bar` | `<g data-tone data-level>` | one column; `data-tone` as the area chart, `data-level="warn" | "alert"` |
| `.eu-bc-rise` | `.eu-bc-step` | SVG: the rise group, and its steps (`rect[data-level="alert"]`) |
| `.eu-bc-cap` | `<rect>` inside `.eu-bc-caps` | the flat cap on each column |
| `.eu-bc-ceiling` | `<line>` | the red ceiling hairline; `data-hit` while a column touches it |
| `.eu-bc-impact` | `<rect>` | the white frame where a column hits the ceiling |
| `.eu-bc-hover` | `<rect>` | the column highlight under the pointer |
| `.eu-bc-axis` | `<g>` | the axis group: `.eu-bc-axis-line`, `.eu-bc-axis-line2`, `.eu-bc-axis-tick[data-major]`, `text.eu-bc-xlabel` |
| `.eu-bc-guides` | `.eu-bc-ruler`, `.eu-bc-plate` | SVG groups upstream draws behind the columns: guides, the ruler, the energy plate |
| `.eu-bc-stop-top` | `.eu-bc-stop-low` | SVG gradient stops of a column (lime to teal) |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-ac-range`
- `data-hit` — present / absent — `.eu-bc-ceiling`
- `data-level` — `alert` · `warn`, or present alone — `.eu-bc-bar` `.eu-bc-step`
- `data-major` — present / absent — `.eu-bc-axis-tick`
- `data-spike` — present / absent — `.eu-ac` `.eu-bc`
- `data-tone` — `amber` · `red` · `blue` · `mint` · `grey` — `.eu-bc-bar`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:focus-visible` `:hover`

**Tokens on `eu-bc` (Original values, override them on the element or a theme):** `--ac-card: #000` · `--ac-border: #2c1606` · `--chart-amber: #ffa31a` · `--chart-red: #ff3b28` · `--chart-mint: #5cf2b4` · `--top: #a7ee3a` · `--low: #1fb3a3`

```html
<div class="eu-ac eu-bc" style="max-width: 720px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">SECTOR LOAD
      </div>
      <div class="eu-ac-desc">Peak load per sector, last shift</div>
    </div>
    <ul class="eu-chart-status" aria-label="Status">
      <li data-tone="mint"><span>PEAK</span>712 kW</li>
      <li data-tone="red"><span>OVER</span>2 SECTORS</li>
    </ul>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Peak load per sector">
      <g class="eu-bc-bars">
        <g class="eu-bc-bar" data-tone="amber">
          <g class="eu-bc-rise"><rect class="eu-bc-step" x="60" y="150" width="40" height="44"></rect></g>
        <g class="eu-bc-caps"><rect class="eu-bc-cap" x="60" y="150" width="40"></rect></g>
    </g>
    <g class="eu-bc-bar" data-tone="red" data-level="alert">
      <g class="eu-bc-rise"><rect class="eu-bc-step" data-level="alert" x="200" y="70" width="40" height="124"></rect></g>
    <g class="eu-bc-caps"><rect class="eu-bc-cap" x="200" y="70" width="40"></rect></g>
</g>
</g>
<g class="eu-bc-axis">
  <line class="eu-bc-axis-line" x1="40" x2="526" y1="194" y2="194"></line>
<line class="eu-bc-axis-tick" data-major x1="80" x2="80" y1="194" y2="200"></line>
<text class="eu-bc-xlabel" x="80" y="212" text-anchor="middle">S1</text>
<text class="eu-bc-xlabel" x="220" y="212" text-anchor="middle">S2</text>
</g>
</svg>
</div>
<ul class="eu-chart-tags"><li>SHIFT 3</li><li>THRESHOLD 600 kW</li></ul>
</div>
```

- The full drawing (94 columns, gradient stops, ruler) is in `examples/bar-chart.html`; the upstream React component computes it. `data-spike` on `.eu-bc` shows the ceiling line and animates alerts.



### 07 · Line Chart

**Needs:** `area-chart.css`, `charts.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/line-chart.html`

Rows of traces in the shared chart card: a limit line, dots per sample and alarm boxes.

| class | put it on | what it is |
|---|---|---|
| `.eu-lc` | with `.eu-ac` | the card: `<div class="eu-ac eu-lc">` |
| `.eu-lc-cols` | `.eu-lc-cross`, `.eu-lc-ruler` (with its `.eu-lc-ruler-spine`), `.eu-lc-floor` | SVG guides, hidden in Modern / Mono |
| `.eu-lc-row` | `<line>` | one channel row |
| `.eu-lc-line` | `<path>` inside `.eu-ac-series` | the trace; tone by `data-tone` |
| `.eu-lc-dot` | `<circle>` | a sample |
| `.eu-lc-limit` | `<line>` | the dashed red limit |
| `.eu-lc-alarm` | `<div aria-live>` | alarm plates over the plot: `span` children |
| `text.eu-lc-xlabel` | text.eu-lc-ylabel | axis labels |

**States:**
- `data-spike` — present / absent — `.eu-ac`
- `data-tone` — `amber` · `red` · `blue` · `mint` · `grey` — `.eu-ac-series`


**Tokens on `eu-lc` (Original values, override them on the element or a theme):** `--ac-card: #000` · `--ac-border: #2c1606` · `--chart-amber: #ffa31a` · `--chart-red: #ff3b28` · `--chart-mint: #5cf2b4` · `--tone: var(--chart-amber)`

```html
<div class="eu-ac eu-lc" style="max-width: 720px">
  <div class="eu-ac-head">
    <div class="eu-ac-titles">
      <div class="eu-ac-title">HARMONICS
      </div>
      <div class="eu-ac-desc">Three channels against the limit</div>
    </div>
  </div>
  <div class="eu-ac-plot">
    <svg viewBox="0 0 534 220" style="width: 100%; height: auto" role="img" aria-label="Harmonics, three channels">
      <line class="eu-lc-row" x1="40" x2="526" y1="70" y2="70"></line>
    <line class="eu-lc-row" x1="40" x2="526" y1="130" y2="130"></line>
  <line class="eu-lc-limit" x1="40" x2="526" y1="46" y2="46"></line>
<g class="eu-ac-series" data-tone="mint">
  <path class="eu-lc-line" d="M40,70 L150,66 L260,74 L370,69 L480,71 L526,70"></path>
<circle class="eu-lc-dot" cx="150" cy="66" r="3"></circle>
</g>
<g class="eu-ac-series" data-tone="red">
  <path class="eu-lc-line" d="M40,130 L150,128 L260,134 L370,131 L480,129 L526,130"></path>
</g>
<text class="eu-lc-xlabel" x="40" y="212" text-anchor="start">−12 s</text>
</svg>
<div class="eu-lc-alarm" aria-live="polite"><span>OUT OF PHASE</span><span>LINK 03</span></div>
</div>
<div class="eu-ac-legend">
  <span><i style="--tone: var(--ac-mint)"></i>MAIN</span>
  <span><i style="--tone: var(--ac-red)"></i>DUMMY PLUG</span>
</div>
</div>
```




### 08 · Hex Field

**Needs:** `segmented-control.css`, `slider.css`, `toggle-group.css`, `dashboard.css`, `connectors.css`, `hex-field.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/hex-field.html`

The A.T. field monitor: striped bands with a nameplate, a canvas you paint, and callout plates over it.

| class | put it on | what it is |
|---|---|---|
| `.eu-atf` | `<div>` | the monitor frame; `data-frame="none"` for no frame |
| `.eu-atf-band` | `.eu-atf-band-top`, `.eu-atf-band-bot` | the diagonal orange bands |
| `.eu-atf-nameplate` | `<div>` | the dark plate in the top band; its `<span>` is the field's name |
| `.eu-atf-stage` | `<div>` | the 447:371 stage the canvas and callouts sit on |
| `.eu-atf-canvas` | `<canvas>` | the plot; absolute, fills the stage |
| `.eu-atf-plate-outer` | `.eu-atf-plate-inner` | the double-framed callout plate at the bottom |
| `.eu-atf-unit` | `.eu-atf-headline`, `.eu-atf-subline`, `.eu-atf-rule` | its lines: unit, headline, rule, subline |
| `.eu-atf-spread` | `<div aria-hidden>` | the overlay for tags and the alarm plate |
| `.eu-atf-tags` | `.eu-atf-tag`, `.eu-atf-tag-code`, `.eu-atf-tag-label` | the tags at the top left |
| `.eu-atf-alarm` | `.eu-atf-alarm-line`, `.eu-atf-alarm-word` | the alarm plate at the top right |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-disabled` — present / absent — `.eu-seg-item` `.eu-toggle`
- `data-frame` — `none` — `.eu-atf`
- `data-pressed` — present / absent — `.eu-toggle`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-tone` — `mint` · `alert` — `.eu-seg-item`

**CSS states (no attribute needed):** `:active` `:disabled` `:empty` `:has` `:last-child` `:nth-of-type`


```html
<div class="eu-atf" style="max-width: 448px">
  <div class="eu-atf-band eu-atf-band-top" aria-hidden="true">
    <div class="eu-atf-nameplate"><span>A.T. FIELD</span></div>
  </div>
  <div class="eu-atf-stage">
    <canvas class="eu-atf-canvas" role="img" aria-label="Hex field, operation, 74%"></canvas>
    <div class="eu-atf-plate-outer" aria-live="polite">
      <div class="eu-atf-plate-inner">
        <div class="eu-atf-unit">KESTREL-04</div>
        <div class="eu-atf-headline">SHIELD HOLDING</div>
        <div class="eu-atf-rule" aria-hidden="true"></div>
        <div class="eu-atf-subline">LOAD AT 74% OF LIMIT</div>
      </div>
    </div>
  </div>
  <div class="eu-atf-band eu-atf-band-bot" aria-hidden="true"></div>
</div>
```

- You draw the hexagonal field: size the canvas to the stage (device pixels included) and repaint on resize. Upstream reads its colours from a JS skin per theme; the stylesheet only frames it.
- The frame colours are fixed hex values, not tokens: in Modern / Mono `themes.css` redraws the frame thin.



### 09 · Badge

**Needs:** `badge.css` · **Full markup:** `examples/badge.html`

A small uppercase label. One class, six variants.

| class | put it on | what it is |
|---|---|---|
| `.eu-badge` | `<span>` | the badge |

**States:**
- `data-variant` — `blue` · `mint` · `emergency` · `red-plate` · `monolith` — `.eu-badge`



```html
<span class="eu-badge" data-variant="amber">PRIORITY: AAA</span>
<span class="eu-badge" data-variant="blue">PATTERN: BLUE</span>
<span class="eu-badge" data-variant="mint">SYNC 74.2% · NOMINAL</span>
<span class="eu-badge" data-variant="emergency">APPROACHING LIMITS</span>
<span class="eu-badge" data-variant="red-plate">REFUSED</span>
<span class="eu-badge" data-variant="monolith">SOUND ONLY</span>
```

- Text is uppercased by the stylesheet. In tables, drop a badge in the status cell (see Table).



### 10 · Button

**Needs:** `button.css` · **Full markup:** `examples/button.html`

The action button. Works on `<button>` and `<a>`.

| class | put it on | what it is |
|---|---|---|
| `.eu-btn` | `<button>` or `<a>` | the button; uppercase, 2 px frame, glowing fills |

**States:**
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<button class="eu-btn" data-variant="primary" type="button">EXECUTE DIRECTIVE</button>
<button class="eu-btn" type="button">STANDBY MODE</button>
<button class="eu-btn" data-variant="nominal" type="button">INVERT A.T. FIELD</button>
<button class="eu-btn" data-variant="emergency" type="button">EMERGENCY OVERRIDE</button>
<button class="eu-btn" data-variant="monolith" type="button">EPISODE: 01</button>
<button class="eu-btn" type="button" disabled>LOCKED</button>
<a class="eu-btn" data-variant="primary" href="#report">OPEN REPORT</a>
```

- `data-variant`: `primary` (amber fill, default for the main action), absent or `secondary` (outline), `nominal` (mint outline), `emergency` (red fill), `monolith` (white on black, serif).
- Press feedback, the fine-pointer hover and the focus ring come from `base.css`; `disabled` dims to 36 % and blocks the press.



### 11 · Card

**Needs:** `card.css`, `dashboard.css` · **Full markup:** `examples/card.html`

Three archetypes side by side in a three-column grid: the episode title card, the SOUND ONLY monolith, and a MAGI chamber plate whose verdict you set.

| class | put it on | what it is |
|---|---|---|
| `.eu-card-grid` | `<div>` | three columns; one column under 1024 px |
| `.eu-episode-card` | `<article>` | white on black title card |
| `.eu-ep-kicker` | `<div>` | the small serif kicker, "EPISODE: 01" |
| `.eu-ep-jp` | `<div>` | stacked `<span>`s, one line of the title each, very large |
| `.eu-ep-sub` | `<div>` | the rule and the subtitle at the bottom |
| `.eu-monolith-card` | `<article>` | the obsidian slab, centred |
| `.eu-mono-top` | `<div>` | small top line |
| `.eu-mono-num` | `<div aria-hidden>` | the outlined numeral, League Gothic |
| `.eu-mono-label` | `<div>` | bottom label over a red rule |
| `.eu-chamber-card` | `<article role="button">` | the notched MAGI plate; green, red or blue by `data-vote` |
| `.eu-chamber-code` | `<div>` | small code line |
| `.eu-chamber-name` | `<div>` | the node name, large |
| `.eu-chamber-verdict` | `<div>` | verdict line |

**States:**
- `data-vote` — `rejected` · `deliberating` — `.eu-chamber-card`

**CSS states (no attribute needed):** `:before`


```html
<div class="eu-card-grid">
  <article class="eu-episode-card">
    <div class="eu-ep-kicker">EPISODE: 01</div>
    <div class="eu-ep-jp">
      <span>ANGEL</span>
      <span>ATTACK</span>
    </div>
    <div class="eu-ep-sub">ANGEL ATTACK // MATISSE EB 800</div>
  </article>
  <article class="eu-monolith-card">
    <div class="eu-mono-top">COUNCIL // 01</div>
    <div class="eu-mono-num" aria-hidden="true">01</div>
    <div class="eu-mono-label">SOUND ONLY</div>
  </article>
  <article class="eu-chamber-card" data-vote="approved" role="button" tabindex="0">
    <div class="eu-chamber-code">NODE-02</div>
    <div class="eu-chamber-name">CORTEX·2</div>
    <div class="eu-chamber-verdict">APPROVED</div>
  </article>
</div>
```

- `data-vote`: `approved` (green), `rejected` (red), `deliberating` (blue). Make it a `role="button"` only if it does something (the "Chamber card vote" recipe cycles it).



### 12 · Checkbox

**Needs:** `checkbox-radio.css`, `dashboard.css` · **Full markup:** `examples/checkbox.html`

A vertical list of checkbox rows. Each control is a `<button role="checkbox">` inside a `<label>`, with the label and a kanji sub-label beside it.

| class | put it on | what it is |
|---|---|---|
| `.eu-check-group` | `<div role="group">` | the list (460 px max) |
| `.eu-check-row` | `<label>` | one row, three cells: box, label, kanji |
| `.eu-check-box` | `<button role="checkbox">` | the 18 px box; mint "■" inside while checked |
| `.eu-check-ind` | `<span aria-hidden>` | the "■" indicator — present only while checked |
| `.eu-check-label` | `<span>` | the label |
| `.eu-check-jp` | `<span>` | optional sub-label, right-aligned (upstream: kanji) |

**States:**
- `data-disabled` — present / absent — `.eu-check-box`

**CSS states (no attribute needed):** `:active` `:disabled`


```html
<div class="eu-check-group" role="group" aria-label="Launch sequence pre-flight checks">
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="true"><span class="eu-check-ind" aria-hidden="true">■</span></button>
    <span class="eu-check-label">LCL ENTRY PLUG PRESSURIZED</span>
  </label>
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="false"></button>
    <span class="eu-check-label">RELEASE RESTRAINT BOLTS</span>
  </label>
</div>
```

- The "Checkboxes and switches" recipe flips `aria-checked` and adds or removes the indicator. Native `<input type="checkbox">` is not styled.



### 13 · Collapsible

**Needs:** `button.css`, `collapsible.css` · **Full markup:** `examples/collapsible.html`

A headed box that reveals a panel of key/value rows.

| class | put it on | what it is |
|---|---|---|
| `.eu-collapsible` | `<div>` | the box (460 px max) |
| `.eu-coll-head` | `<div>` | header row: titles on the left, the trigger on the right |
| `.eu-coll-jp` | `<div>` | small line above the title |
| `.eu-coll-title` | `<div>` | the title |
| `.eu-coll-panel` | `<div>` | the content, over a soft rule |
| `.eu-kv-row` | `<div>` | a key/value line: `<span>` key, `<strong>` value |

**States:**
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<div class="eu-collapsible">
  <div class="eu-coll-head">
    <div>
      <div class="eu-coll-jp">CLASSIFIED · FILE 4088</div>
      <div class="eu-coll-title">ENTRY PLUG BIO-METRICS</div>
    </div>
    <button class="eu-btn" data-variant="secondary" type="button" aria-expanded="true" aria-controls="bio-panel">CONCEAL</button>
  </div>
  <div class="eu-coll-panel" id="bio-panel">
    <div class="eu-kv-row"><span>PLUG DEPTH</span><strong class="eu-txt-alert">−14.6 (NEGATIVE)</strong></div>
    <div class="eu-kv-row"><span>LCL OXYGENATION</span><strong class="eu-txt-mint">99.9984%</strong></div>
  </div>
</div>
```

- The trigger is a plain `.eu-btn`; toggle `aria-expanded` and `hidden` with the "Expand / collapse" recipe.



### 14 · Connectors

**Needs:** `button.css`, `segmented-control.css`, `connectors.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/connectors.html`

The nerve-connector wall: one drawing, sized in container units, that scrolls sideways. Each connector is a skewed slab button; seated ones are mint, severed ones red.

| class | put it on | what it is |
|---|---|---|
| `.eu-cb-wrap` | `<div role="group" tabindex="0">` | the scrolling viewport; `--cb-min` (default 720 px) is the narrowest the wall gets |
| `.eu-cb-track` | `<div>` | the wall's full width |
| `.eu-cb` | `<div>` | the 1000 × 520 unit drawing (a size container); `data-variant="coupling"`, `data-phase="sweep" | "done"` |
| `.eu-cb-wall` | `<div>` | holds the wiring, the text and the bars |
| `.eu-cb-wiring` | `<svg viewBox="0 0 1060 520">` | the traces: `path.eu-cb-trace[data-tone="red"]` |
| `.eu-cb-tx` | `<span aria-hidden>` | a label at `left`/`top` in cqw; `data-kind="num" | "code" | "cap" | "note" | "vert"`, `data-align="r" | "c"` |
| `.eu-cb-bar` | `<button aria-pressed>` | one connector slab; `data-engaged="true"` and `aria-pressed="true"` = seated, `data-flip` mirrors it, `--cb-delay` staggers the sweep |
| `.eu-cb-tab` | `.eu-cb-half`, `.eu-cb-latch`, `.eu-cb-hz` | the slab's parts (coupling variant) |
| `.eu-cb-node` | `<rect>` | a joint in the wiring |
| `.eu-cb-plate` | `<div aria-hidden>` | the red "BORDER-LINE" plate; `span` text between two `.eu-cb-hz` stripes |
| `.eu-dash-cb-body` | `<div>` | the dashboard cell that holds a wall; sets `--cb-min` (860 px) |
| `.eu-dash-harmonics` | `.eu-dash-harmonics-card` | dashboard cells for the harmonics plot |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-align` — `r` · `c` — `.eu-cb-tx`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-dragging` — present / absent — `.eu-cb-wrap`
- `data-engaged` — `true` · `false` — `.eu-cb-bar`
- `data-flip` — present / absent — `.eu-cb-bar`
- `data-kind` — `num` · `note` · `cap` · `vert` — `.eu-cb-tx`
- `data-phase` — `sweep` · `done` — `.eu-cb`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-side` — `plug` · `socket` — `.eu-cb-half`
- `data-tone` — `mint` · `alert` · `red` — `.eu-seg-item` `.eu-cb-trace`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` · `coupling` — `.eu-btn` `.eu-cb`

**CSS states (no attribute needed):** `:active` `:after` `:before` `:disabled` `:focus-visible` `:has` `:hover` `:last-child` `:nth-of-type`

**Tokens on `eu-cb` (Original values, override them on the element or a theme):** `--cb-on: #55f0b1` · `--cb-off: #c8150c` · `--cb-on-edge: transparent` · `--cb-off-edge: transparent` · `--cb-on-core: transparent` · `--cb-off-core: transparent` · `--cb-tab: #e8902f` · `--cb-trace: #c96f22` · `--cb-trace-red: #d4180d` · `--cb-text: #fb8d4a` · `--cb-plate: #c8150c`

```html
<div class="eu-cb-wrap" role="group" aria-label="Connector wall" tabindex="0" style="--cb-min: 480px">
  <div class="eu-cb-track">
    <div class="eu-cb" data-variant="slab" data-phase="done">
      <div class="eu-cb-wall">
        <svg class="eu-cb-wiring" viewBox="0 0 1060 520" aria-hidden="true">
          <path class="eu-cb-trace" d="M62 -10 V530"></path>
        <rect class="eu-cb-node" x="58" y="60" width="8" height="8"></rect>
    </svg>
    <button class="eu-cb-bar" type="button" data-engaged="true" aria-pressed="true" aria-label="R-0301 seated" style="left: -0.6cqw; top: -3.4cqw; transform: skewY(17.77deg); --cb-delay: 0ms"><i class="eu-cb-tab"></i></button>
    <button class="eu-cb-bar" type="button" data-engaged="true" aria-pressed="true" aria-label="R-0302 seated" style="left: -0.6cqw; top: 1cqw; transform: skewY(17.77deg); --cb-delay: 16ms"><i class="eu-cb-tab"></i></button>
    <button class="eu-cb-bar" type="button" data-engaged="false" aria-pressed="false" aria-label="R-0303 severed" style="left: -0.6cqw; top: 5.4cqw; transform: skewY(17.77deg); --cb-delay: 32ms"><i class="eu-cb-tab"></i></button>
    <span class="eu-cb-tx" data-kind="code" data-align="r" style="left: 12.1cqw; top: 2.5cqw" aria-hidden="true">E13</span>
  </div>
</div>
</div>
</div>
```

- A real wall has 95 connectors and 414 traces, all placed with inline `left` / `top` / `transform` by the upstream component. Start from `examples/connectors.html` and keep the classes; the tokens are `--cb-on`, `--cb-off`, `--cb-tab`, `--cb-trace`, `--cb-text`, `--cb-plate` on `.eu-cb`, and `--cb-fill`, `--cb-edge`, `--cb-core` on a bar.
- Flip `data-engaged` and `aria-pressed` together on a bar to seat or sever it (the "Pressable toggles" recipe flips `aria-pressed`; add the data attribute in the same handler).



### 15 · Countdown

**Needs:** `countdown.css`, `dashboard.css` · **Full markup:** `examples/countdown.html`

The active-time-remaining clock: a beam on top, seven-segment digits on the left, power switches and a nameplate on the right.

| class | put it on | what it is |
|---|---|---|
| `.eu-countdown-chassis` | `<div>` | the chassis; `data-power="external"` switches from red to the yellow/orange beam |
| `.eu-cd-beam-top` | `<div aria-hidden>` | the beam strip |
| `.eu-cd-grid` | `.eu-cd-left`, `.eu-cd-right` | two columns: clock, switches |
| `.eu-cd-head` | `<div>` | the caption row |
| `.eu-cd-jp` | `.eu-cd-en` | `.eu-cd-en` is the caption; `.eu-cd-jp` an optional sub-label before it (upstream: kanji) |
| `.eu-cd-svg` | `<svg viewBox="0 0 338 104" role="img">` | the digits; each segment is a polygon |
| `.eu-7seg-on` | `.eu-7seg-off` | a lit / unlit segment |
| `.eu-cd-lamps` | `<div role="radiogroup">` | the row of drain-tempo lamps |
| `.eu-cd-lamp` | `<button role="radio">` | one lamp: word over a bar; lit while `aria-checked="true"` |
| `.eu-cd-lamp-bar` | `<i aria-hidden>` | the bar under the lamp word |
| `.eu-cd-power-box` | `<button>` | a switch plate; lit while `data-lit="true"` |
| `.eu-cd-stripes` | `<i aria-hidden>` | the hazard stripes of a lit switch |
| `.eu-cd-mid-plate` | `<div>` | the nameplate between the switches |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-cd-lamp`
- `data-disabled` — present / absent — `.eu-cd-lamp` `.eu-cd-power-box`
- `data-lit` — `true` — `.eu-cd-power-box`
- `data-power` — `external` — `.eu-countdown-chassis`
- `data-selected` — present / absent — `.eu-cd-lamp`

**CSS states (no attribute needed):** `:active` `:disabled`

**Tokens on `eu-countdown-chassis` (Original values, override them on the element or a theme):** `--cd-col: #ff2218` · `--cd-dim: #4c1412` · `--cd-beam: linear-gradient(90deg, #ff281e, #e81912)`

```html
<div class="eu-countdown-chassis" data-power="internal" style="max-width: 420px">
  <div class="eu-cd-beam-top" aria-hidden="true"></div>
  <div class="eu-cd-grid">
    <div class="eu-cd-left">
      <div class="eu-cd-head">
        <span class="eu-cd-en">ACTIVE TIME REMAINING</span>
      </div>
      <svg viewBox="0 0 338 104" class="eu-cd-svg" role="img" aria-label="0:00.00" preserveAspectRatio="xMidYMid meet"></svg>
    </div>
    <div class="eu-cd-right">
      <button class="eu-cd-power-box" type="button" data-lit="true">
        <span><strong>INTERNAL</strong><small>POWER</small></span>
        <i class="eu-cd-stripes" aria-hidden="true"></i>
      </button>
      <div class="eu-cd-mid-plate"><strong>MAIN POWER SUPPLY</strong><small>MAIN ENERGY SUPPLY SYSTEM</small></div>
      <button class="eu-cd-power-box" type="button" data-lit="false">
        <span><strong>EXTERNAL</strong><small>POWER</small></span>
        <i class="eu-cd-stripes" aria-hidden="true"></i>
      </button>
    </div>
  </div>
</div>
```

- The digits are SVG the upstream component generates; the "Countdown digits" recipe is a dependency-free port that fills the `<svg class="eu-cd-svg">`. Colours come from `--cd-col`, `--cd-dim` and `--cd-beam` on the chassis.



### 16 · Dialog

**Needs:** `button.css`, `dialog.css`, `input.css` · **Full markup:** `examples/dialog.html`

A centred modal box over a dark backdrop: kanji, title, description, your fields, and a row of actions.

| class | put it on | what it is |
|---|---|---|
| `.eu-dialog` | `<div role="dialog">` | fixed, centred, 480 px wide, amber frame and glow |
| `.eu-dialog-backdrop` | `<div aria-hidden>` | fixed full-screen dim, z-index 90 (the dialog is 100) |
| `.eu-dialog-inner` | `<div>` | padding wrapper |
| `.eu-dialog-jp` | `<div>` | optional sub-label above the title, red (upstream: kanji) |
| `.eu-dialog-hazard` | `<div aria-hidden>` | optional diagonal stripe strip, first child (the alert dialog) |
| `.eu-dialog-title` | `<h2>` | the title |
| `.eu-dialog-desc` | `<p>` | the description |
| `.eu-dialog-actions` | `<div>` | buttons, right-aligned |

**States:**
- `data-ending-style` — present / absent — `.eu-dialog`
- `data-starting-style` — present / absent — `.eu-dialog`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn` `.eu-dialog`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<div class="eu-dialog-backdrop" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="plug-title" aria-describedby="plug-desc" hidden>
  <div class="eu-dialog-inner">
    <h2 class="eu-dialog-title" id="plug-title">ENTRY PLUG CONFIGURATION</h2>
    <p class="eu-dialog-desc" id="plug-desc">Update unit callsign before launch confirmation.</p>
    <div class="eu-stack-sm" style="margin-bottom: 18px">
      <label class="eu-field-label" for="plug-unit">UNIT DESIGNATION</label>
      <input class="eu-input" id="plug-unit" value="KESTREL-04">
    </div>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button">CLOSE</button>
      <button class="eu-btn" data-variant="primary" type="button">COMMIT</button>
    </div>
  </div>
</div>
```

- Spacing inside the dialog is yours: the description has a bottom margin, anything else needs a stack utility or a margin.
- Set `data-starting-style` while it is hidden, show it, then remove the attribute on the next frame to play the entry transition; `data-ending-style` plays the exit (the "Dialog" recipe does both).



### 17 · Emergency Hex

**Needs:** `emergency.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/emergency-hex.html`

One emergency tile: a flat-top hexagon with an up mark, the word, a down mark, and an optional film-grain texture. The building block of the Emergency takeover.

| class | put it on | what it is |
|---|---|---|
| `.eu-hex` | `<svg viewBox="0 0 200 173.2" role="img">` | the tile; `width`/`height` set its size. `data-tone="red"` (default), `"amber"`, `"grey"` |
| `.eu-hex-plate` | `<polygon>` | the fill |
| `.eu-hex-mark` | `<polygon>` | ▲ and ▼ |
| `.eu-hex-word` | `<text>` | the word across the middle (`textLength="164"` squeezes it) |
| `.eu-hex-grain` | `<polygon>` | the noise texture; `--hex-grain` its strength |
| `.eu-hex-row` | `.eu-hex-cluster` | a row of tiles, a honeycomb cluster |

**States:**
- `data-ignite` — present / absent — `.eu-hex`
- `data-lit` — present / absent — `.eu-hex`
- `data-tone` — `amber` · `grey` — `.eu-hex`


**Tokens on `eu-hex` (Original values, override them on the element or a theme):** `--hex-fill: #ff2214` · `--hex-strike: #fff3ee` · `--hex-ink: #120100`

```html
<svg class="eu-hex" data-tone="red" width="120" height="103.9" viewBox="0 0 200 173.2" role="img" aria-label="EMERGENCY">
  <polygon class="eu-hex-plate" points="50,0 150,0 200,86.6 150,173.2 50,173.2 0,86.6"></polygon>
<polygon class="eu-hex-mark" points="100,17.3 130,65.8 70,65.8"></polygon>
<polygon class="eu-hex-mark" points="70,107.4 130,107.4 100,155.9"></polygon>
<text class="eu-hex-word" x="100" y="86.6" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">EMERGENCY</text>
</svg>
```

- `data-lit` fills the plate (what Modern / Mono do for every tile); `data-ignite` plays the one-off "pop" when it comes on. The grain is a `<pattern>` holding an SVG noise data URI — copy the `<defs>` from `examples/emergency-hex.html`, or leave it out.



### 18 · Emergency

**Needs:** `button.css` · **Full markup:** `examples/emergency.html`

The full-screen takeover: a wall of Emergency Hex tiles ignites in a sweep, then strobes, breathes or blinks, with a dock at the bottom carrying the title, code, message and ACKNOWLEDGE.

| class | put it on | what it is |
|---|---|---|
| `.eu-emg` | `<div role="dialog">` | fixed, covers everything (z-index 2 147 483 000) |
| `.eu-emg-wall` | `<div>` | the honeycomb; `data-ignite` while filling, `data-settled` after, `data-pulse="strobe" | "breathe" | "blink"` |
| `.eu-emg-tile` | `<div>` | one positioned `.eu-hex` (positioned by the component with inline `left` / `top`) |
| `.eu-emg-crt` | `<div>` | scan lines and vignette overlay |
| `.eu-emg-dock` | `<div>` | the bottom dock |
| `.eu-emg-head` | `<div>` | `.eu-emg-jp`, `.eu-emg-title`, `.eu-emg-code` on one line |
| `.eu-emg-msg` | `<p>` | the operator message |
| `.eu-emg-ack` | with `.eu-btn` | the acknowledge button |

**States:**
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`

**Tokens on `eu-emg` (Original values, override them on the element or a theme):** `--emg-gutter: #5e0905` · `--emg-bloom: rgba(255, 64, 44, 0.7)` · `--emg-bloom-far: rgba(255, 52, 34, 0.32)`

```html
<div class="eu-emg" role="dialog" aria-modal="true" aria-label="EMERGENCY">
  <div class="eu-emg-wall" data-settled data-pulse="strobe" aria-hidden="true"></div>
  <div class="eu-emg-crt" aria-hidden="true"></div>
  <div class="eu-emg-dock">
    <div class="eu-emg-head">
      <span class="eu-emg-jp">ALARM</span>
      <h2 class="eu-emg-title">EMERGENCY</h2>
      <span class="eu-emg-code">K4-ALM-0712</span>
    </div>
    <p class="eu-emg-msg">Containment pressure lost in the lower cage.</p>
    <button class="eu-btn eu-emg-ack" data-variant="primary" type="button">ACKNOWLEDGE</button>
  </div>
</div>
```

- This is the one component whose behaviour is most of the work: laying out the honeycomb, the ignition sweep (each `.eu-hex` tile carries `data-ignite` until it is lit; the wall takes `data-settled` after the first sweep), the pulse. The upstream React component (`upstream/src/components/evangelion/emergency.tsx`, MIT) is the reference; its 838-element markup of a full wall is not reproduced here.
- Set `data-ending-style` on `.eu-emg` to play the exit, then remove it. Respect `prefers-reduced-motion`: the stylesheet already freezes the infinite animations there.



### 19 · Logic Flow

**Needs:** `button.css`, `flow.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/flow.html`

React Flow restyled as the show's program-logic screen. The third-party exception: it needs `@xyflow/react` (and its base stylesheet, vendored as `vendor-xyflow.css`).

| class | put it on | what it is |
|---|---|---|
| `.eu-flow` | `<div>` | the React Flow canvas; carries the `--eu-flow-*` tokens |
| `.eu-flow-stack` | `<div>` | a register-stack node; `data-size="lg"`, `data-hot="all" | "none"`, `data-state="breach"` |
| `.eu-flow-gutter` | `.eu-flow-tag`, `.eu-flow-name`, `.eu-flow-label`, `.eu-flow-label-anchor` | parts of a stack |
| `.eu-flow-column` | `.eu-flow-row`, `.eu-flow-row-gutter`, `.eu-flow-cell` | the rows and cells of a stack |
| `.eu-flow-listing` | `.eu-flow-listing-box`, `.eu-flow-listing-title`, `.eu-flow-listing-main`, `.eu-flow-listing-side`, `.eu-flow-section`, `.eu-flow-section-label`, `.eu-flow-section-row` | the pseudo-assembly listing node |
| `.eu-flow-edge` | `.eu-flow-line`, `.eu-flow-packet`, `.eu-flow-port`, `.eu-flow-handle` | links: `data-weight="2" | "3"`, `data-state="breach"`, `data-dir="rev"` |
| `.eu-flow-banner` | `.eu-flow-banner-word`, `.eu-flow-banner-sub` | the red takeover banner |
| `.eu-flow-body` | `.eu-flow-rows` | the canvas body and its row groups |
| `.eu-flow-line` | `.eu-flow-lines`, `.eu-flow-lines-roll` | a connection line and its scrolling breach texture |
| `.eu-flow-controls` |  | the zoom controls, restyled |
| `.eu-flow-demo` | `.eu-flow-demo-meta` | the upstream demo frame and its caption |

**States:**
- `data-hot` — `all` · `none`, or present alone — `.eu-flow-demo-meta` `.eu-flow-stack`
- `data-size` — `lg` — `.eu-flow-stack`
- `data-state` — `breach` — `.eu-flow-edge` `.eu-flow-row` `.eu-flow-listing`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`
- `data-weight` — `2` · `3` — `.eu-flow-edge`

**CSS states (no attribute needed):** `:active` `:after` `:disabled` `:first-child` `:hover`

**Tokens on `eu-flow` (Original values, override them on the element or a theme):** `--eu-flow-mint: #93eeb1` · `--eu-flow-mint-ink: #8eeab0` · `--eu-flow-mint-line: #86e3a8` · `--eu-flow-mint-glow: rgba(110, 255, 170, 0.6)` · `--eu-flow-red: #e23a2b` · `--eu-flow-red-ink: #e0473a` · `--eu-flow-red-line: #c9352a` · `--eu-flow-red-glow: rgba(255, 60, 40, 0.5)` · `--eu-flow-face: var(--eva-type), "Courier New", Couri…` · `--xy-background-color: transparent` · `--xy-node-background-color: transparent` · `--xy-node-border: none` · `--xy-node-boxshadow-hover: none` · `--xy-node-boxshadow-selected: none` · `--xy-edge-stroke: var(--eu-flow-mint-line)` · `--xy-handle-background-color: transparent` · `--xy-handle-border-color: transparent` · `--xy-selection-background-color: rgba(110, 255, 170, 0.06)` · `--xy-selection-border: 1px dashed var(--eu-flow-mint-line)` · `--eu-flow-strike: #ffffff` · `--eu-flow-scan: 10ms`

```html
<!-- Logic Flow is drawn by React Flow: the node and edge classes above are applied to its
     custom node/edge components. Load css/blocks/vendor-xyflow.css with css/blocks/flow.css. -->
<div class="eu-flow" style="height: 300px"></div>
```

- Without React Flow the classes have nothing to attach to. A static snapshot of a rendered graph is in `examples/flow.html`.



### 20 · Waveform

**Needs:** `slider.css`, `toggle-group.css`, `waveform.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/waveform.html`

A live waveform: a canvas plot with an optional card chrome — titles, a numeric readout and a legend.

| class | put it on | what it is |
|---|---|---|
| `.eu-wf` | `<div>` | the plot; add `data-chrome` to make it a card with padding, frame and background |
| `.eu-wf-head` | `<div>` | titles left, readout right |
| `.eu-wf-titles` | `.eu-wf-title`, `.eu-wf-sub` | the title block |
| `.eu-wf-readout` | `<div>` | the boxed value: `.eu-wf-readout-lbl`, `.eu-wf-readout-val` (with a `<small>` unit) |
| `.eu-wf-plot` | `<div>` | the plot area |
| `.eu-wf-canvas` | `<canvas>` | absolute, fills the plot |
| `.eu-wf-legend` | `<div>` | rows of `span` > `i` swatch + text |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-alert` — present / absent — `.eu-wf`
- `data-chrome` — present / absent — `.eu-wf`
- `data-disabled` — present / absent — `.eu-toggle`
- `data-pressed` — present / absent — `.eu-toggle`

**CSS states (no attribute needed):** `:active` `:disabled`

**Tokens on `eu-wf` (Original values, override them on the element or a theme):** `--wf-card: #060405` · `--wf-border: rgba(240, 135, 36, 0.5)` · `--wf-ink: #f4e8dc` · `--wf-muted: rgba(244, 232, 220, 0.62)` · `--wf-accent: #f08724` · `--wf-alert: #e31c18`

```html
<div class="eu-wf" data-chrome style="max-width: 620px">
  <div class="eu-wf-head">
    <div class="eu-wf-titles">
      <div class="eu-wf-title">PHASE HARMONICS
        <span class="eu-wf-sub">Live dual-phase waveform</span></div>
    </div>
    <div class="eu-wf-readout">
      <span class="eu-wf-readout-lbl">SYNCHRO RATIO</span>
      <span class="eu-wf-readout-val">88.5<small>%</small></span>
    </div>
  </div>
  <div class="eu-wf-plot">
    <canvas class="eu-wf-canvas" role="img" aria-label="Live dual-phase waveform"></canvas>
  </div>
  <div class="eu-wf-legend">
    <span><i style="background: #4c7cff"></i>MAIN</span>
    <span><i style="background: #d84eb4"></i>DUMMY PLUG</span>
  </div>
</div>
```

- `data-alert` on `.eu-wf` turns the readout red. The canvas colours (`--wf-bg`, `--wf-main-1` …) are read by the upstream component from a per-theme skin; draw your own and read `--wf-accent`, `--wf-alert` if you want the readout and the plot to agree.



### 21 · Input & Textarea

**Needs:** `input.css` · **Full markup:** `examples/input.html`

Labelled text fields. Group an input with a button (clear, submit) in an input group; textareas stand alone.

| class | put it on | what it is |
|---|---|---|
| `.eu-field` | `<div>` | label + control, 6 px apart, full width |
| `.eu-field-label` | `<label for>` | the uppercase amber label |
| `.eu-input-group` | `<div>` | a flex row with one frame around input + button |
| `.eu-input` | `<input>` | monospace field, 1.5 px frame |
| `.eu-textarea` | `<textarea>` | the same, resizable vertically |
| `.eu-input-clear` | `<button>` | the trailing button of a group |





```html
<div class="eu-stack-md" style="max-width: 440px">
  <div class="eu-field">
    <label class="eu-field-label" for="code-in">DIRECTIVE ACCESS CODE</label>
    <div class="eu-input-group">
      <input class="eu-input" id="code-in" placeholder="ENTER CODE..." value="CODE: 418-AAA">
      <button class="eu-input-clear" type="button">CLR</button>
    </div>
  </div>
  <div class="eu-field">
    <label class="eu-field-label" for="report">BRIDGE OPERATOR LOG</label>
    <textarea class="eu-textarea" id="report" rows="3">Pattern Blue detected at 380m. Counter-field standing by.</textarea>
  </div>
</div>
```

- Placeholders are dimmed to 50 % by the scoped reset. The `::selection` colour is set on the shell.



### 22 · Progress

**Needs:** `input.css`, `life-columns.css`, `progress.css`, `segmented-control.css`, `slider.css`, `toggle-group.css`, `connectors.css`, `meter.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/progress.html`

A determinate or indeterminate bar: optional head (label + value) over a framed track. Drawn with the base progress classes plus the meter tones.

| class | put it on | what it is |
|---|---|---|
| `.eu-progress` | `<div role="progressbar">` | the bar; add `eu-mtr` for tones and sizes |
| `.eu-prog-head` | `<div>` | label left, value right |
| `.eu-prog-track` | `<div>` | the track; `data-size="sm" | "md" | "lg"` |
| `.eu-prog-fill` | `<div>` | the lit run: inline `inset-inline-start: 0; width: NN%` (animated by the stylesheet) |
| `.eu-mtr-fill` | with `.eu-prog-fill` | the meter's fill: takes its colour from `data-tone` |
| `.eu-prog-mint` | `.eu-prog-alert` | fill colour without a meter: mint or vermilion |
| `.eu-mtr-val` | `.eu-ctrl-val` | the value readout in the head |
| `.eu-life-box` | `.eu-mtr-box` | add both for the framed box |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-disabled` — present / absent — `.eu-seg-item` `.eu-toggle`
- `data-indeterminate` — present / absent — `.eu-prog-track` `.eu-mtr-fill`
- `data-pressed` — present / absent — `.eu-toggle`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-size` — `sm` · `lg` — `.eu-prog-track`
- `data-tone` — `amber` · `red` · `grey` · `mint` · `alert` — `.eu-mtr` `.eu-seg-item`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-of-type`

**Tokens on `eu-mtr` (Original values, override them on the element or a theme):** `--mtr-mint: var(--eu-mint)` · `--mtr-amber: var(--eu-accent)` · `--mtr-red: var(--eu-alert)` · `--mtr-grey: var(--eu-muted)` · `--mtr-c: var(--mtr-mint)`

```html
<div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="mint" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%">
  <div class="eu-prog-head">
    <span class="eu-field-label">UPLOAD KESTREL-04</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">62%</span>
  </div>
  <div class="eu-prog-track" data-size="md">
    <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 62%"></div>
  </div>
</div>
```

- Needs `progress.css`, `life-columns.css` and `meter.css`. `data-tone` on the bar: `mint` (default), `amber`, `red`, `grey`.
- Indeterminate: `data-indeterminate` on bar, track and fill — a short block sweeps the track. The "Setting values" recipe sets all of it.



### 23 · Meter

**Needs:** `input.css`, `life-columns.css`, `progress.css`, `slider.css`, `toggle-group.css`, `meter.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/meter.html`

A progress bar with threshold marks and a tick scale, or as segmented cells. Same classes as Progress plus a few.

| class | put it on | what it is |
|---|---|---|
| `.eu-mtr-rail` | `<div>` | wraps track and threshold marks |
| `.eu-mtr-mark` | `<span aria-hidden>` | a threshold line at `inset-inline-start: NN%` |
| `.eu-mtr-ticks` | `<div aria-hidden>` | the scale under the rail |
| `.eu-mtr-tick` | `<span>` | one tick at `inset-inline-start: NN%`; `data-major` for a taller one |
| `.eu-mtr-cells` | `<div>` | the segmented alternative to the track; `data-size="sm" | "md" | "lg"` |
| `.eu-mtr-cell` | `<span>` | one cell; `data-lit` while filled |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-disabled` — present / absent — `.eu-toggle`
- `data-indeterminate` — present / absent — `.eu-prog-track` `.eu-mtr-fill`
- `data-lit` — present / absent — `.eu-mtr-cell`
- `data-major` — present / absent — `.eu-mtr-tick`
- `data-pressed` — present / absent — `.eu-toggle`
- `data-size` — `sm` · `lg` — `.eu-prog-track` `.eu-mtr-cells`
- `data-tone` — `amber` · `red` · `grey` · `mint` — `.eu-mtr`

**CSS states (no attribute needed):** `:active` `:disabled` `:last-child`

**Tokens on `eu-mtr` (Original values, override them on the element or a theme):** `--mtr-mint: var(--eu-mint)` · `--mtr-amber: var(--eu-accent)` · `--mtr-red: var(--eu-alert)` · `--mtr-grey: var(--eu-muted)` · `--mtr-c: var(--mtr-mint)`

```html
<div class="eu-progress eu-mtr eu-life-box eu-mtr-box" data-tone="amber" role="meter" aria-label="CPU load" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%">
  <div class="eu-prog-head">
    <span class="eu-field-label">CPU LOAD</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">64%</span>
  </div>
  <div class="eu-mtr-rail">
    <div class="eu-prog-track" data-size="md">
      <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 64%"></div>
    </div>
    <span class="eu-mtr-mark" style="inset-inline-start: 60%" aria-hidden="true"></span>
    <span class="eu-mtr-mark" style="inset-inline-start: 85%" aria-hidden="true"></span>
  </div>
  <div class="eu-mtr-ticks" aria-hidden="true">
    <span class="eu-mtr-tick" data-major style="inset-inline-start: 0%"></span>
    <span class="eu-mtr-tick" style="inset-inline-start: 50%"></span>
    <span class="eu-mtr-tick" data-major style="inset-inline-start: 100%"></span>
  </div>
</div>
```

- Use `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`. Upstream also sets a `--meter-value` custom property; nothing in the stylesheet reads it.



### 24 · Level Bars

**Needs:** `life-columns.css`, `slider.css`, `toggle-group.css`, `meter.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/level-bars.html`

Vertical columns of stacked segments (the LIFE columns of the show), with a safety line and a label under each column.

| class | put it on | what it is |
|---|---|---|
| `.eu-mtr-lb` | `<div role="group">` | the block; add `eu-mtr`, and `eu-life-box eu-mtr-box` for the frame |
| `.eu-life-head` | `<div>` | caption left, threshold note right |
| `.eu-mtr-lb-plot` | `<div>` | the columns, one grid track each |
| `.eu-safety-line` | `<div aria-hidden>` | the red threshold line at `bottom: NN%` |
| `.eu-life-segs` | `<div role="meter">` | one column: a stack of `.eu-life-seg` |
| `.eu-life-seg` | `<span>` | one cell; `data-lit="true"` fills it, `data-bad="true"` turns a lit cell red |
| `.eu-mtr-lb-labels` | `<div aria-hidden>` | one `.eu-life-lbl` per column |
| `.eu-life-lbl` | `<span>` | the column label; `data-bad="true"` turns it red |
| `.eu-life-cols` | `.eu-life-col` | the plain five-column layout the segments were made for; Level Bars uses `.eu-mtr-lb-plot` instead |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-bad` — `true` — `.eu-life-seg` `.eu-life-lbl`
- `data-disabled` — present / absent — `.eu-toggle`
- `data-lit` — `true` — `.eu-life-seg`
- `data-pressed` — present / absent — `.eu-toggle`
- `data-tone` — `amber` · `red` · `grey` · `mint`, or present alone — `.eu-mtr` `.eu-life-seg` `.eu-life-lbl`

**CSS states (no attribute needed):** `:active` `:disabled` `:nth-child`


```html
<div class="eu-mtr eu-mtr-lb eu-life-box eu-mtr-box" role="group" aria-label="Free space">
  <div class="eu-life-head" aria-hidden="true">
    <span>KESTREL-04 // FREE SPACE</span>
    <span class="eu-txt-alert">MIN 55%</span>
  </div>
  <div class="eu-mtr-lb-plot">
    <div class="eu-safety-line" style="bottom: 55%" aria-hidden="true"></div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="86" aria-valuetext="86%">
      <span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="true"></span><span class="eu-life-seg" data-lit="false"></span>
    </div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 2" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25" aria-valuetext="25%">
      <span class="eu-life-seg" data-lit="true" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span><span class="eu-life-seg" data-lit="false" data-bad="true"></span>
    </div>
  </div>
  <div class="eu-mtr-lb-labels" aria-hidden="true">
    <span class="eu-life-lbl">DISK 1</span>
    <span class="eu-life-lbl" data-bad="true">DISK 2</span>
  </div>
</div>
```

- Any number of cells per column. The "Setting values" recipe lights the right number from a value.



### 25 · Popover

**Needs:** `button.css`, `popover-tooltip.css` · **Full markup:** `examples/popover.html`

A small anchored panel with a title and a description.

| class | put it on | what it is |
|---|---|---|
| `.eu-popover` | `<div role="dialog">` | the panel: amber frame, glow, 280 px max |
| `.eu-pop-jp` | `<div>` | optional sub-label above the title, red (upstream: kanji) |
| `.eu-pop-title` | `<h2>` / `<h3>` | the title |
| `.eu-pop-desc` | `<p>` | the text |

**States:**
- `data-ending-style` — present / absent — `.eu-popover`
- `data-starting-style` — present / absent — `.eu-popover`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<button class="eu-btn" data-variant="secondary" type="button" aria-expanded="false" aria-controls="sector-pop">INSPECT SECTOR K4-05 ▾</button>
<div class="eu-popover" role="dialog" id="sector-pop" hidden>
  <h2 class="eu-pop-title">K4-05 · STERNAL BIO-CORE</h2>
  <p class="eu-pop-desc">Core containment integrity at 41%. Thermal load 138.4°C.</p>
</div>
```

- Not positioned by the stylesheet; the "Popover" recipe places it under its trigger and fades it with `data-starting-style` / `data-ending-style`.



### 26 · Radio Group

**Needs:** `checkbox-radio.css` · **Full markup:** `examples/radio.html`

A vertical list of single-choice rows, laid out like the checkbox rows with a dot instead of the ■.

| class | put it on | what it is |
|---|---|---|
| `.eu-radio-group` | `<div role="radiogroup">` | the list |
| `.eu-radio-row` | `<label>` | one row |
| `.eu-radio-btn` | `<button role="radio">` | the box |
| `.eu-radio-dot` | `<span>` | the amber dot — present only on the checked one |
| `.eu-check-label` | `.eu-check-jp` | label and kanji sub-label, shared with Checkbox |





```html
<div class="eu-radio-group" role="radiogroup" aria-label="Main energy supply mode">
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="true"><span class="eu-radio-dot"></span></button>
    <span class="eu-check-label">EXTERNAL UMBILICAL CABLE</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1"></button>
    <span class="eu-check-label">INTERNAL BATTERY · 05:00</span>
  </label>
</div>
```

- The "Single-choice group" recipe moves `aria-checked`, the tab stop and the dot.



### 27 · Segmented Control

**Needs:** `input.css`, `segmented-control.css`, `connectors.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/segmented-control.html`

A row of joined buttons where one is selected: mode switches, ranges, scenarios.

| class | put it on | what it is |
|---|---|---|
| `.eu-seg` | `<div role="radiogroup">` | the group; items are separated by soft rules |
| `.eu-seg-item` | `<button role="radio">` | one segment; amber fill while checked |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-tone` — `mint` · `alert` — `.eu-seg-item`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-of-type`


```html
<div class="eu-seg" role="radiogroup" aria-label="Combat alert level">
  <button class="eu-seg-item" role="radio" type="button" aria-checked="true">STANDBY</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">CRITICAL</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-tone="alert">BERSERK 400%</button>
</div>
```

- `data-tone="mint"` or `"alert"` on an item recolours its selected state (mint fill / red fill).
- It is an `inline-flex` row: wrap it or give the parent a width; the items wrap with `flex-wrap`.



### 28 · Select

**Needs:** `select.css` · **Full markup:** `examples/select.html`

A combobox trigger and a listbox of options: text, optional indicator (▶ on the selected one) and kanji.

| class | put it on | what it is |
|---|---|---|
| `.eu-select-trigger` | `<button role="combobox">` | full-width row: value left, ▾ right |
| `.eu-select-content` | `<div role="listbox">` | the popup frame (z-index 85); set `--anchor-width` or a width to match the trigger |
| `.eu-select-list` | `<div>` | 4 px padding around the options |
| `.eu-select-item` | `<div role="option">` | grid: indicator | text | kanji; highlighted or selected states |
| `.eu-select-ind` | `<span>` | the "▶" of the selected option, first column |
| `.eu-select-jp` | `<span>` | optional sub-label, third column (upstream: kanji) |

**States:**
- `data-disabled` — present / absent — `.eu-select-trigger`
- `data-highlighted` — present / absent — `.eu-select-item`
- `data-selected` — present / absent — `.eu-select-item`

**CSS states (no attribute needed):** `:active` `:disabled`


```html
<button class="eu-select-trigger" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="unit-listbox">
  <span>UNIT KESTREL-04 · ACTIVE</span>
  <span aria-hidden="true">▾</span>
</button>
<div class="eu-select-content" role="listbox" id="unit-listbox" hidden>
  <div class="eu-select-list">
    <div class="eu-select-item" role="option" data-selected>
      <span class="eu-select-ind" aria-hidden="true">▶</span>
      <span>UNIT KESTREL-04 · ACTIVE</span>
    </div>
    <div class="eu-select-item" role="option">
      <span>UNIT KESTREL-02 · STANDBY</span>
    </div>
  </div>
</div>
```

- Every child of an option is a grid cell, so wrap the text in a span. The stylesheet reads `aria-selected="true"` (or `data-selected`) and `data-highlighted`.
- Not positioned by the stylesheet; the "Select" recipe does the positioning, the keyboard and the events.



### 29 · Slider

**Needs:** `slider.css` · **Full markup:** `examples/slider.html`

A hairline track, a glowing run and a tall narrow thumb. Pure CSS parts: the value is wherever you put the thumb.

| class | put it on | what it is |
|---|---|---|
| `.eu-slider` | `<div>` | flex item: takes the remaining width of a `.eu-ctrl-row` |
| `.eu-slider-ctrl` | `<div>` | the hit area around the track (8 px above and below) |
| `.eu-slider-track` | `<div>` | 5 px track; `position: relative` is set inline by upstream — set it yourself |
| `.eu-slider-fill` | `<div>` | the lit run from the start to the value: `inset-inline-start: 0; width: NN%` |
| `.eu-slider-thumb` | `<div>` | 11 × 18 px thumb at `inset-inline-start: NN%`; centred on the track by its transform |





```html
<div class="eu-ctrl-row">
  <span class="eu-ctrl-lbl">A.T. FIELD</span>
  <div class="eu-slider">
    <div class="eu-slider-ctrl">
      <div class="eu-slider-track" style="position: relative">
        <div class="eu-slider-fill" style="inset-inline-start: 0; width: 74%"></div>
        <div class="eu-slider-thumb" style="inset-inline-start: 74%"></div>
      </div>
    </div>
  </div>
  <span class="eu-ctrl-val">74%</span>
</div>
```

- The "Slider" recipe lays a native range input over the control and keeps fill and thumb in step.



### 30 · Switch

**Needs:** `checkbox-radio.css`, `switch.css` · **Full markup:** `examples/switch.html`

A row with a label and a two-state switch that slides its thumb and turns mint when on.

| class | put it on | what it is |
|---|---|---|
| `.eu-switch-row` | `<label>` | the row: text block left, switch right |
| `.eu-switch` | `<button role="switch">` | 44 × 22 px track; mint when `aria-checked="true"` |
| `.eu-switch-thumb` | `<span>` | the 16 px thumb; slides 21 px when on |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-switch`
- `data-checked` — present / absent — `.eu-switch`
- `data-disabled` — present / absent — `.eu-switch`

**CSS states (no attribute needed):** `:active` `:disabled`


```html
<div class="eu-stack-sm" style="max-width: 440px">
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">DUMMY PLUG OVERRIDE</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="false"><span class="eu-switch-thumb"></span></button>
  </label>
</div>
```

- The label block reuses `.eu-check-label` (and `.eu-check-jp` for an optional sub-label).



### 31 · Stat Tile

**Needs:** `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/stat-tile.html`

A KPI readout from the synchronization family: a key line, a big number with a unit, a caption. Toned by `data-tone`.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync-ro` | `.eu-sync-part` | the tile; put both classes on it. `data-tone`: `default` (absent), `ok`, `warn`, `alert` |
| `.eu-sync-ro-k` | `<span>` | the key (an optional `<i>` inside adds a second word) |
| `.eu-sync-ro-v` | `<span>` | the value: `<b>` number, `<small>` unit |
| `.eu-sync-ro-sub` | `<span>` | the caption |

**States:**
- `data-tone` — `ok` · `warn` · `alert` — `.eu-sync-ro`

**CSS states (no attribute needed):** `:nth-child`

**Tokens on `eu-sync-part` (Original values, override them on the element or a theme):** `--sy-frame: var(--eu-accent, #f08724)` · `--sy-frame-soft: rgba(240, 135, 36, 0.34)` · `--sy-grid: rgba(240, 135, 36, 0.2)` · `--sy-ink: #f4e8dc` · `--sy-muted: rgba(244, 232, 220, 0.58)` · `--sy-bg: #060405` · `--sy-ref: #f4e8dc` · `--sy-lock: #f3d76a` · `--sy-drift: #f08724` · `--sy-out: #e31c18` · `--sy-out-ink: #3a0603` · `--sy-mint: #5ee39b` · `--sy-band: rgba(94, 227, 155, 0.1)` · `--sy-band-edge: rgba(94, 227, 155, 0.55)` · `--sy-label: var(--eva-telop), "Barlow Condensed",…` · `--sy-num: var(--eva-display), "League Gothic", …` · `--sy-mono: var(--eva-mono), monospace` · `--sy-jp: var(--eva-mincho), serif`

```html
<div class="eu-wrap-row">
  <div class="eu-sync-ro eu-sync-part" data-tone="ok">
    <span class="eu-sync-ro-k">UPTIME</span>
    <span class="eu-sync-ro-v"><b>99.98</b><small>%</small></span>
    <span class="eu-sync-ro-sub">SINCE LAUNCH</span>
  </div>
  <div class="eu-sync-ro eu-sync-part" data-tone="alert">
    <span class="eu-sync-ro-k">ERROR RATE
    </span>
    <span class="eu-sync-ro-v"><b>2.4</b><small>%</small></span>
    <span class="eu-sync-ro-sub">LIMIT 1.0 %</span>
  </div>
</div>
```

- Everything it draws is a `--sy-*` token defined on `.eu-sync` and `.eu-sync-part`, so a tile works on its own and recolours with the sync block.



### 32 · Status Plate

**Needs:** `segmented-control.css`, `connectors.css`, `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/status-plate.html`

An outlined status word. With a `role="status"` live region it announces state changes politely.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync-plate` | `.eu-sync-part` | the plate; `data-tone`: `neutral`, `ok`, `warn`, `alert` (filled) |
| `` | `<i>` inside the plate | an optional second word after the status (no class of its own) |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-tone` — `neutral` · `ok` · `warn` · `alert` · `mint` — `.eu-sync-plate` `.eu-seg-item`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-of-type`


```html
<div class="eu-wrap-row">
  <div class="eu-sync-plate eu-sync-part" data-tone="neutral">STANDBY</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="ok">NOMINAL</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="warn">WARNING</div>
  <div class="eu-sync-plate eu-sync-part" data-tone="alert">REPLICA BEHIND
  </div>
</div>
<div class="eu-sync-plate eu-sync-part" data-tone="ok" role="status" aria-live="polite">IN PHASE
</div>
```




### 33 · Phase Plot

**Needs:** `segmented-control.css`, `connectors.css`, `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/phase-plot.html`

The phase-convergence plot of the synchronization family: one fan per channel from a label to a point on a shared limit band.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync-svg` | `.eu-sync-part`, `.eu-sync-phase` | the `<svg>`: all three classes, plus `viewBox`, `role="img"` and `aria-label` |
| `.eu-sync-cap` | `<text>` | the caption (an optional `tspan.eu-sync-cap-jp` follows it) |
| `.eu-sync-band` | `.eu-sync-limit`, `.eu-sync-edge`, `.eu-sync-zero`, `.eu-sync-now` | the limit band, its limits, the zero and now lines |
| `.eu-sync-fan-row` | `<g data-state="lock" | "drift" | "out">` | one channel: `text.eu-sync-lbl`, `path.eu-sync-fan`, `rect.eu-sync-end` |
| `.eu-sync-num` | `.eu-sync-unit`, `.eu-sync-lbl` | scale numbers, unit and labels |
| `.eu-sync-axis` | `.eu-sync-tick` | the scale axis and its ticks |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-state` — `drift` · `out` — `.eu-sync-fan-row`
- `data-tone` — `mint` · `alert` · `ok` · `warn` · `neutral` — `.eu-seg-item` `.eu-sync-ro` `.eu-sync-plate`
- `data-zero` — present / absent — `.eu-sync-tick` `.eu-sync-num`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-child` `:nth-of-type`

**Tokens on `eu-sync-part` (Original values, override them on the element or a theme):** `--sy-frame: var(--eu-accent, #f08724)` · `--sy-frame-soft: rgba(240, 135, 36, 0.34)` · `--sy-grid: rgba(240, 135, 36, 0.2)` · `--sy-ink: #f4e8dc` · `--sy-muted: rgba(244, 232, 220, 0.58)` · `--sy-bg: #060405` · `--sy-ref: #f4e8dc` · `--sy-lock: #f3d76a` · `--sy-drift: #f08724` · `--sy-out: #e31c18` · `--sy-out-ink: #3a0603` · `--sy-mint: #5ee39b` · `--sy-band: rgba(94, 227, 155, 0.1)` · `--sy-band-edge: rgba(94, 227, 155, 0.55)` · `--sy-label: var(--eva-telop), "Barlow Condensed",…` · `--sy-num: var(--eva-display), "League Gothic", …` · `--sy-mono: var(--eva-mono), monospace` · `--sy-jp: var(--eva-mincho), serif`

```html
<svg class="eu-sync-svg eu-sync-part eu-sync-phase" viewBox="0 0 470 266" role="img" aria-label="PHASE CONVERGENCE: 3 channels, limit ±30 degrees">
  <text class="eu-sync-cap" x="0" y="12">PHASE CONVERGENCE
  </text>
  <rect class="eu-sync-band" x="167" y="216" width="151" height="10"></rect>
<line class="eu-sync-limit" x1="167" x2="167" y1="216" y2="226"></line>
<line class="eu-sync-limit" x1="318" x2="318" y1="216" y2="226"></line>
<line class="eu-sync-zero" x1="242" x2="242" y1="216" y2="226"></line>
<g class="eu-sync-fan-row" data-state="lock">
  <text class="eu-sync-lbl" x="0" y="42">LINK 01</text>
  <path class="eu-sync-fan" d="M84 38H150L236 221"></path>
<rect class="eu-sync-end" x="232.5" y="217.5" width="7" height="7"></rect>
</g>
<g class="eu-sync-fan-row" data-state="out">
  <text class="eu-sync-lbl" x="0" y="66">LINK 02</text>
  <path class="eu-sync-fan" d="M84 62H156L352 221"></path>
<rect class="eu-sync-end" x="348.5" y="217.5" width="7" height="7"></rect>
</g>
</svg>
```

- Upstream computes the geometry from the channel offsets in `upstream/src/components/evangelion/sync/phase-plot.tsx`; a static version with real values is in `examples/phase-plot.html`. The stylesheet only colours by `data-state`.



### 34 · Scope

**Needs:** `segmented-control.css`, `connectors.css`, `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/scope.html`

The reference scope: channels drawn against a reference wave over a phase scale, with an alarm plate when one is out.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync-scope` | with `.eu-sync-svg.eu-sync-part` | the `<svg>`; `data-state="out"` shows the alarm |
| `.eu-sync-scope-bg` | `.eu-sync-scope-frame` | the plot background and its frame |
| `.eu-sync-grid` | `.eu-sync-ref` | the grid lines, the reference wave |
| `.eu-sync-trace` | `<path data-state="lock" | "drift" | "out">` | a channel |
| `.eu-sync-alarm` | `<g>` | the alarm plate: `rect`, `text`, `tspan.eu-sync-alarm-jp` |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-state` — `out` · `drift` — `.eu-sync-scope` `.eu-sync-trace`
- `data-tone` — `mint` · `alert` — `.eu-seg-item`
- `data-zero` — present / absent — `.eu-sync-grid` `.eu-sync-num`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-of-type`

**Tokens on `eu-sync-part` (Original values, override them on the element or a theme):** `--sy-frame: var(--eu-accent, #f08724)` · `--sy-frame-soft: rgba(240, 135, 36, 0.34)` · `--sy-grid: rgba(240, 135, 36, 0.2)` · `--sy-ink: #f4e8dc` · `--sy-muted: rgba(244, 232, 220, 0.58)` · `--sy-bg: #060405` · `--sy-ref: #f4e8dc` · `--sy-lock: #f3d76a` · `--sy-drift: #f08724` · `--sy-out: #e31c18` · `--sy-out-ink: #3a0603` · `--sy-mint: #5ee39b` · `--sy-band: rgba(94, 227, 155, 0.1)` · `--sy-band-edge: rgba(94, 227, 155, 0.55)` · `--sy-label: var(--eva-telop), "Barlow Condensed",…` · `--sy-num: var(--eva-display), "League Gothic", …` · `--sy-mono: var(--eva-mono), monospace` · `--sy-jp: var(--eva-mincho), serif`

```html
<svg class="eu-sync-svg eu-sync-part eu-sync-scope" viewBox="0 0 480 266" data-state="out" role="img" aria-label="REFERENCE SCOPE: 2 channels against a reference">
  <text class="eu-sync-cap" x="0" y="12">REFERENCE SCOPE
  </text>
  <rect class="eu-sync-scope-bg" x="0" y="30" width="480" height="196"></rect>
<line class="eu-sync-grid" x1="240" x2="240" y1="30" y2="226"></line>
<path class="eu-sync-ref" d="M0 128 Q60 48 120 128 T240 128 T360 128 T480 128"></path>
<path class="eu-sync-trace" data-state="lock" d="M0 128 Q60 52 120 128 T240 128 T360 128 T480 128"></path>
<path class="eu-sync-trace" data-state="out" d="M0 160 Q60 90 120 160 T240 160 T360 160 T480 160"></path>
<text class="eu-sync-num" data-zero x="240" y="248" text-anchor="middle">±0</text>
<text class="eu-sync-unit" x="480" y="12" text-anchor="end">REF PHASE °</text>
<g class="eu-sync-alarm" transform="translate(12 42)"><rect width="182" height="50"></rect><text x="12" y="24">OUT OF PHASE</text></g>
</svg>
```




### 35 · Offset Strips

**Needs:** `segmented-control.css`, `connectors.css`, `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/offset-strips.html`

Offset history: each channel a strip with a tolerance band, a zero line, a value and a status tag.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync-strips` | with `.eu-sync-svg.eu-sync-part` | the `<svg>` |
| `.eu-sync-row` | `<g data-state="lock" | "drift" | "out">` | one channel row |
| `.eu-sync-strip` | `.eu-sync-band`, `.eu-sync-zero`, `.eu-sync-hist` | the strip, the tolerance band, the zero line, the history trace (`data-out` past the limit) |
| `.eu-sync-val` | `.eu-sync-tag` | the value at the right, the status tag (`rect` + `text`; an optional `tspan.eu-sync-tag-jp` follows the word) |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-out` — present / absent — `.eu-sync-hist`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-state` — `drift` · `out` · `lock` — `.eu-sync-row`
- `data-tone` — `mint` · `alert` — `.eu-seg-item`
- `data-zero` — present / absent — `.eu-sync-tick` `.eu-sync-num`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-of-type`

**Tokens on `eu-sync-part` (Original values, override them on the element or a theme):** `--sy-frame: var(--eu-accent, #f08724)` · `--sy-frame-soft: rgba(240, 135, 36, 0.34)` · `--sy-grid: rgba(240, 135, 36, 0.2)` · `--sy-ink: #f4e8dc` · `--sy-muted: rgba(244, 232, 220, 0.58)` · `--sy-bg: #060405` · `--sy-ref: #f4e8dc` · `--sy-lock: #f3d76a` · `--sy-drift: #f08724` · `--sy-out: #e31c18` · `--sy-out-ink: #3a0603` · `--sy-mint: #5ee39b` · `--sy-band: rgba(94, 227, 155, 0.1)` · `--sy-band-edge: rgba(94, 227, 155, 0.55)` · `--sy-label: var(--eva-telop), "Barlow Condensed",…` · `--sy-num: var(--eva-display), "League Gothic", …` · `--sy-mono: var(--eva-mono), monospace` · `--sy-jp: var(--eva-mincho), serif`

```html
<svg class="eu-sync-svg eu-sync-part eu-sync-strips" viewBox="0 0 1000 94" role="img" aria-label="OFFSET HISTORY: 2 channels, limit ±30 degrees">
  <text class="eu-sync-cap" x="0" y="12">OFFSET HISTORY
  </text>
  <g class="eu-sync-row" data-state="lock">
    <text class="eu-sync-lbl" x="0" y="46">LINK 01</text>
    <rect class="eu-sync-strip" x="98" y="24" width="638" height="36"></rect>
  <rect class="eu-sync-band" x="98" y="36" width="638" height="12"></rect>
<line class="eu-sync-zero" x1="98" x2="736" y1="42" y2="42"></line>
<path class="eu-sync-hist" d="M98 42 L200 40 L300 44 L400 41 L500 43 L600 42 L736 42"></path>
<text class="eu-sync-val" x="812" y="47" text-anchor="end">+9.3°</text>
<g class="eu-sync-tag"><rect x="826" y="25" width="173" height="34"></rect><text x="836" y="46">LOCK
</text></g>
</g>
</svg>
```




### 36 · System Map

**Needs:** `button.css`, `segmented-control.css`, `connectors.css`, `system-map.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/system-map.html`

The extendable system diagram: slabs with a status, link bars between them, a core, a file block, and verdict plates — one SVG.

| class | put it on | what it is |
|---|---|---|
| `.eu-sysmap` | `<div data-layout="triad">` | the wrapper; `triad` is the MAGI three-computer decision layout |
| `.eu-sysmap-svg` | `<svg viewBox="0 0 720 400" role="group">` | the drawing |
| `.eu-sm-slab` | `<g data-status="ok" | "warn" | "fail" | "idle" | "offline" role="button" tabindex="0" aria-pressed>` | a system slab: `polygon.eu-sm-slab-shape`, `text.eu-sm-slab-label`, `text.eu-sm-slab-value`; `data-selected` highlights it |
| `.eu-sm-verdict` | `<g data-verdict="approve" | "reject" | "pending">` | the verdict plate on a slab (`rect` + one `text`: PASS / FAIL / HOLD) |
| `.eu-sm-core` | `<g data-status>` | the centre plate: `rect.eu-sm-core-shape`, `text.eu-sm-core-label` |
| `.eu-sm-bar` | `<polygon data-state="ok" | "warn" | "severed">` | a link between slabs |
| `.eu-sm-packet` |  | a packet travelling a link |
| `.eu-sm-trace` | `.eu-sm-breach` | the wiring, and the breach overlay (`data-status="fail"`) |
| `.eu-sm-group-frame` | `.eu-sm-group-label`, `.eu-sm-link-label` | a dashed group frame, its label, a link caption |
| `.eu-sm-verdict-mark` |  | the mark inside a verdict plate |
| `.eu-sysmap-demo` | `.eu-sysmap-demo-meta`, `.eu-dash-sysmap` | the upstream demo frame, its caption, the dashboard cell |
| `.eu-sm-file` | `<g>` | the file block: `text` lines, `data-strong` on the first |
| `.eu-sm-result` | `<g data-tone="ok" | "warn" | "fail">` | the decision result plate |
| `text.eu-sm-title-jp` |  | the kanji title |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-hot` — present / absent — `.eu-sysmap-demo-meta`
- `data-layout` — `triad` — `.eu-sysmap`
- `data-selected` — present / absent — `.eu-seg-item` `.eu-sm-slab` `.eu-sm-core`
- `data-state` — `warn` · `severed` · `ok` · `offline` — `.eu-sm-bar` `.eu-sm-packet` `.eu-sm-link-label`
- `data-status` — `warn` · `fail` · `idle` · `offline` — `.eu-sm-slab` `.eu-sm-core`
- `data-tone` — `mint` · `alert` · `fail` · `warn` — `.eu-seg-item` `.eu-sm-verdict` `.eu-sm-result`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`
- `data-verdict` — `reject` · `pending` — `.eu-sm-verdict` `.eu-sm-result`

**CSS states (no attribute needed):** `:active` `:disabled` `:focus-visible` `:has` `:hover` `:last-child` `:nth-of-type`

**Tokens on `eu-sysmap` (Original values, override them on the element or a theme):** `--sm-frame: #f08724` · `--sm-ink: #060405` · `--sm-ok: #5ee39b` · `--sm-ok-ink: #04140a` · `--sm-warn: #f2b01e` · `--sm-warn-ink: #1d1200` · `--sm-fail: #d6221a` · `--sm-fail-ink: #2c0402` · `--sm-fail-block: #7d0c07` · `--sm-idle: #9cc8f2` · `--sm-idle-ink: #0a1a33` · `--sm-off: #140b09` · `--sm-off-line: #6b3a14` · `--sm-off-ink: rgba(244, 232, 220, 0.42)` · `--sm-select: #f4e8dc`

```html
<div class="eu-sysmap" data-layout="triad">
  <svg class="eu-sysmap-svg" viewBox="0 0 720 400" role="group" aria-label="System map" style="width: 100%; height: auto">
    <text class="eu-sm-title-jp" x="706" y="50" text-anchor="end" style="--fs: 42">DECISION</text>
    <g class="eu-sm-file">
      <text x="14" y="24" data-strong style="--fs: 16.675">CODE : 204</text>
      <text x="14" y="43.8" style="--fs: 11.5">FILE : TRIAD_SYS</text>
    </g>
    <polygon class="eu-sm-bar" data-state="ok" points="576.7,292.2 364.3,214.2 355.7,237.8 568.1,315.8"></polygon>
  <g class="eu-sm-core" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="TRIAD, nominal">
    <rect class="eu-sm-core-shape" x="298.8" y="207" width="122.4" height="38"></rect>
  <text class="eu-sm-core-label" x="360" y="233.6" text-anchor="middle" style="--fs: 21">TRIAD</text>
</g>
<g class="eu-sm-slab" data-status="ok" role="button" tabindex="0" aria-pressed="false" aria-label="THALAMUS·1, nominal">
  <polygon class="eu-sm-slab-shape" points="471.6,293.1 528.7,236 673.2,236 673.2,372 471.6,372"></polygon>
<text class="eu-sm-slab-label" x="572.4" y="314.7" text-anchor="middle" style="--fs: 24">THALAMUS·1</text>
<text class="eu-sm-slab-value" x="572.4" y="330.9" text-anchor="middle" style="--fs: 12">LOAD 48%</text>
<g class="eu-sm-verdict" data-verdict="approve" aria-hidden="true"><rect x="681.2" y="236" width="30" height="66"></rect><text x="696.2" y="263.7" text-anchor="middle" style="--fs: 20"></text><text x="696.2" y="285.3" text-anchor="middle" style="--fs: 20"></text></g>
</g>
<g class="eu-sm-result" data-tone="ok"><rect x="629.2" y="66" width="76.8" height="24.7"></rect><text x="667.6" y="82.8" text-anchor="middle" style="--fs: 13">PASSED 3/3</text></g>
</svg>
</div>
```

- Font sizes in the SVG come from a `--fs` custom property on each `text` (inline, as above). Slabs are focusable `role="button"`s upstream: selection flips `aria-pressed` and `data-selected`.
- The three layouts (`triad`, `cluster`, `fleet`) are computed by `upstream/src/components/evangelion/system-map.tsx`; `examples/system-map.html` has all three as static snapshots.



### 37 · Tabs

**Needs:** `tabs.css`, `connectors.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/tabs.html`

A framed tab list over one visible panel. The selected tab is an amber block.

| class | put it on | what it is |
|---|---|---|
| `.eu-tabs` | `<div>` | the frame |
| `.eu-tablist` | `<div role="tablist">` | the strip of tabs on a darker ground |
| `.eu-tab` | `<button role="tab">` | one tab; amber while `aria-selected="true"` |
| `.eu-tabpanel` | `<div role="tabpanel">` | the visible panel: padding, monospace text |

**States:**
- `aria-selected="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-tab`
- `data-disabled` — present / absent — `.eu-tab`
- `data-selected` — present / absent — `.eu-tab`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:nth-of-type`


```html
<div class="eu-tabs" style="max-width: 540px">
  <div class="eu-tablist" role="tablist" aria-label="Monitor feed">
    <button class="eu-tab" role="tab" type="button" aria-selected="true">01 ANATOMY</button>
    <button class="eu-tab" role="tab" type="button" aria-selected="false" tabindex="-1">02 HARMONICS</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel" tabindex="0">Port shoulder pylon integrity 34%.</div>
</div>
```

- Only the visible panel is in the markup upstream; render one, or hide the others. The "Tabs" recipe does both.



### 38 · Table

**Needs:** `badge.css`, `table.css`, `connectors.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/table.html`

A tactical table: amber uppercase headers, monospace cells, badges in the status column.

| class | put it on | what it is |
|---|---|---|
| `.eu-table-wrap` | `<div>` | the frame; scrolls sideways when needed |
| `.eu-table` | `<table>` | collapses borders, monospace 12.5 px |
| `.eu-td-mono` | `<td>` | tabular (fixed-width) numerals for values that change |

**States:**
- `data-variant` — `blue` · `mint` · `emergency` · `red-plate` · `monolith` — `.eu-badge`



```html
<div class="eu-table-wrap">
  <table class="eu-table">
    <thead>
      <tr><th>CODE</th><th>SECTOR</th><th>TEMP</th><th>STATUS</th></tr>
    </thead>
    <tbody>
      <tr>
        <td class="eu-td-mono">K4-01</td>
        <td>CRANIAL / A10 LINK</td>
        <td class="eu-td-mono">46.2°C</td>
        <td><span class="eu-badge" data-variant="mint">NOMINAL</span></td>
      </tr>
      <tr>
        <td class="eu-td-mono">K4-03</td>
        <td>PORT RESTRAINT PYLON</td>
        <td class="eu-td-mono">118.4°C</td>
        <td><span class="eu-badge" data-variant="emergency">CRITICAL</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

- Headers are not uppercased by the stylesheet: type them in capitals.



### 39 · Toast

**Needs:** `button.css`, `toast.css` · **Full markup:** `examples/toast.html`

A dismissible telop: kanji, message, ×. New ones slide into the top of the stack.

| class | put it on | what it is |
|---|---|---|
| `.eu-toast-stack` | `<div aria-live>` | the live region the toasts go into |
| `.eu-toast` | `<div role="status">` | one toast, three cells; `data-variant`: `mint`, `amber` (default), `emergency` |
| `.eu-toast-jp` | `<span>` | optional sub-label in the first cell, coloured by the variant (upstream: kanji) |
| `.eu-toast-msg` | `<span>` | the message, monospace |
| `.eu-toast-x` | `<button aria-label>` | the × button |

**States:**
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` · `mint` — `.eu-btn` `.eu-toast`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover` `:nth-child`


```html
<div class="eu-toast-stack" aria-live="polite">
  <div class="eu-toast" role="status" data-variant="amber">
    <span class="eu-toast-msg">BLOOD TYPE CONFIRMED: PATTERN BLUE</span>
    <button class="eu-toast-x" type="button" aria-label="Dismiss notification">×</button>
  </div>
</div>
```

- Insertion is animated by the stylesheet (`@starting-style`); the "Toast" recipe adds the exit and the dismissal.



### 40 · Toggle Group

**Needs:** `toggle-group.css` · **Full markup:** `examples/toggle-group.html`

A row of small pressable toggles. Pressed ones fill mint.

| class | put it on | what it is |
|---|---|---|
| `.eu-toggle-group` | `<div role="group">` | the row, centred, 6 px apart |
| `.eu-toggle` | `<button aria-pressed>` | one toggle; mint while `aria-pressed="true"` |

**States:**
- `aria-pressed="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-toggle`
- `data-disabled` — present / absent — `.eu-toggle`
- `data-pressed` — present / absent — `.eu-toggle`

**CSS states (no attribute needed):** `:active` `:disabled`


```html
<div class="eu-toggle-group" role="group" aria-label="Active cortical nerve channels">
  <button class="eu-toggle" type="button" aria-pressed="true">01 AMYGDALA</button>
  <button class="eu-toggle" type="button" aria-pressed="false">02 HIPPOCAMPUS</button>
  <button class="eu-toggle" type="button" aria-pressed="false">03 PARIETAL</button>
</div>
```

- Any number pressed, or one at a time — the "Pressable toggles" recipe does both.



### 41 · Tooltip

**Needs:** `button.css`, `popover-tooltip.css` · **Full markup:** `examples/tooltip.html`

A short note that appears above its trigger on hover and keyboard focus.

| class | put it on | what it is |
|---|---|---|
| `.eu-tooltip` | `<div role="tooltip">` | the note: amber frame, glow, monospace, 280 px max |

**States:**
- `data-ending-style` — present / absent — `.eu-tooltip`
- `data-starting-style` — present / absent — `.eu-tooltip`
- `data-variant` — `primary` · `nominal` · `emergency` · `monolith` — `.eu-btn`

**CSS states (no attribute needed):** `:active` `:disabled` `:hover`


```html
<button class="eu-btn" data-variant="secondary" type="button" aria-describedby="tip-a10">A10 NERVE</button>
<div class="eu-tooltip" role="tooltip" id="tip-a10" hidden>Mesolimbic neural pathway linking pilot psyche to biomechanical core.</div>
```

- Hidden until you show it, never positioned by the stylesheet: the "Tooltip" recipe wraps trigger and note in a relative span.



### 42 · Sync Block

**Needs:** `segmented-control.css`, `connectors.css`, `sync.css` (plus `themes.css` for Modern / Mono) · **Full markup:** `examples/sync-block.html`

The synchronization dashboard that assembles the family: a head with title, source, a status plate, a row of stat tiles and the plots in a sideways scroll.

| class | put it on | what it is |
|---|---|---|
| `.eu-sync` | `<div data-state="lock">` | the block; every part carries `.eu-sync-part` so it works on its own |
| `.eu-sync-head` | `<div>` | the head: `.eu-sync-title` (`span.eu-sync-title-en`, an optional `span.eu-sync-title-jp`), `.eu-sync-source` (`span` + `span.eu-sync-meta`), a `.eu-sync-plate` |
| `.eu-sync-readouts` | `<div>` | the row of Stat Tiles |
| `.eu-sync-plots` | `.eu-sync-plots-wide` | the plot parts (`.eu-sync-svg` each); `data-plot` and `data-scope` select the layout, `-wide` stretches them |
| `.eu-sync-scroll` | `<div>` | the sideways scrolling viewport for the plots |

**States:**
- `aria-checked="true" | "false"` — the state; the base style applies when it is `"false"` or absent — `.eu-seg-item`
- `data-disabled` — present / absent — `.eu-seg-item`
- `data-out` — present / absent — `.eu-sync-hist`
- `data-plot` — present / absent — `.eu-sync-plots`
- `data-scope` — present / absent — `.eu-sync-plots`
- `data-selected` — present / absent — `.eu-seg-item`
- `data-state` — `drift` · `out` · `lock` — `.eu-sync-fan-row` `.eu-sync-trace` `.eu-sync-row` `.eu-sync-scope`
- `data-tone` — `mint` · `alert` · `neutral` · `ok` · `warn` — `.eu-seg-item` `.eu-sync-plate` `.eu-sync-ro`
- `data-zero` — present / absent — `.eu-sync-tick` `.eu-sync-num` `.eu-sync-grid`

**CSS states (no attribute needed):** `:active` `:disabled` `:has` `:last-child` `:nth-child` `:nth-of-type`

**Tokens on `eu-sync-part` (Original values, override them on the element or a theme):** `--sy-frame: var(--eu-accent, #f08724)` · `--sy-frame-soft: rgba(240, 135, 36, 0.34)` · `--sy-grid: rgba(240, 135, 36, 0.2)` · `--sy-ink: #f4e8dc` · `--sy-muted: rgba(244, 232, 220, 0.58)` · `--sy-bg: #060405` · `--sy-ref: #f4e8dc` · `--sy-lock: #f3d76a` · `--sy-drift: #f08724` · `--sy-out: #e31c18` · `--sy-out-ink: #3a0603` · `--sy-mint: #5ee39b` · `--sy-band: rgba(94, 227, 155, 0.1)` · `--sy-band-edge: rgba(94, 227, 155, 0.55)` · `--sy-label: var(--eva-telop), "Barlow Condensed",…` · `--sy-num: var(--eva-display), "League Gothic", …` · `--sy-mono: var(--eva-mono), monospace` · `--sy-jp: var(--eva-mincho), serif`

```html
<div class="eu-sync" style="max-width: 900px">
  <div class="eu-sync-head">
    <div class="eu-sync-title">
      <span class="eu-sync-title-en">SYNCHRONIZATION</span>
    </div>
    <div class="eu-sync-source">
      <span>KESTREL-04 · PHASE MONITOR</span>
      <span class="eu-sync-meta">6 CH · REF 1.00 Hz · LIMIT ±30°</span>
    </div>
    <div class="eu-sync-plate eu-sync-part" data-tone="ok" role="status" aria-live="polite">IN PHASE
    </div>
  </div>
  <div class="eu-sync-readouts">
    <div class="eu-sync-ro eu-sync-part" data-tone="default">
      <span class="eu-sync-ro-k">SYNC RATIO
      </span>
      <span class="eu-sync-ro-v"><b>100.0</b><small>%</small></span>
      <span class="eu-sync-ro-sub">MEAN COS Δφ</span>
    </div>
  </div>
  <div class="eu-sync-plots">
    <!-- the Phase Plot, Scope and Offset Strips parts, each an svg.eu-sync-svg.eu-sync-part -->
  </div>
</div>
```

- The complete block with six channels is in `examples/sync-block.html`. The model behind it (offsets, drift, limits) is in `upstream/src/components/evangelion/sync/model.ts`. Upstream also sets `data-state` on the `.eu-sync` root; no rule reads it — the stylesheet colours the rows, traces and scope through their own `data-state`.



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
| | [Shell and theme switch](#shell-and-theme-switch) | `segmented`, `single-choice` |
| [Tabs](#tabs) | `tabs` |
| [Expand / collapse — Accordion and Collapsible](#expand-collapse-accordion-and-collapsible) | `accordion`, `collapsible` |
| [Single-choice group — segmented control, radio group, countdown lamps](#single-choice-group-segmented-control-radio-group-countdown-lamps) | `segmented-control`, `radio`, `countdown` |
| [Checkboxes and switches](#checkboxes-and-switches) | `checkbox`, `switch` |
| [Pressable toggles](#pressable-toggles) | `toggle-group` |
| [Slider](#slider) | `slider` |
| [Select (combobox + listbox)](#select-combobox-listbox) | `select` |
| [Dialog and alert dialog](#dialog-and-alert-dialog) | `dialog`, `alert-dialog` |
| [Popover](#popover) | `popover` |
| [Tooltip](#tooltip) | `tooltip` |
| [Toast](#toast) | `toast` |
| [Setting values — progress, meter, level bars](#setting-values-progress-meter-level-bars) | `progress`, `meter`, `level-bars` |
| [Chamber card vote](#chamber-card-vote) | `card` |
| [Alert Flash builder](#alert-flash-builder) | `alert-flash` |
| [Countdown digits (seven-segment)](#countdown-digits-seven-segment) | `countdown` |


#### Shell and theme switch

The page wrapper every component must sit in, and a segmented control that switches Original / Modern / Mono at runtime.

```html
<div class="eu-shell" id="console" data-theme="amber" data-halation="on">
  <header class="eu-dash-bar">
    <span class="eu-dash-unit">UNIT KESTREL-04 · ACTIVE</span>
    <div class="eu-seg" role="radiogroup" aria-label="Theme" data-eu="segmented" data-eu-theme>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="true" data-eu-value="original">ORIGINAL</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="modern">MODERN</button>
      <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="mono">MONO</button>
    </div>
  </header>
  <!-- components go here -->
</div>
```

```js
// The whole theme contract is three attributes on the shell.
const THEMES = {
  original: { theme: 'amber', fui: false, halation: 'on' },
  modern: { theme: 'modern', fui: true, halation: 'on' },
  mono: { theme: 'mono', fui: true, halation: 'off' },
};

function setTheme(shell, name) {
  const t = THEMES[name];
  if (!t) throw new Error('unknown theme: ' + name);
  shell.dataset.theme = t.theme;
  shell.dataset.halation = t.halation;
  shell.toggleAttribute('data-fui', t.fui);
}

// A segmented control marked data-eu-theme switches the shell it sits in (it emits
// "eu-change" through the single-choice recipe).
document.addEventListener('eu-change', (event) => {
  const group = event.target.closest('[data-eu-theme]');
  if (group) setTheme(group.closest('.eu-shell'), event.detail.value);
});
```

- `data-theme="amber"` is the Original look and the default; `data-halation="on"` is the default too, so a minimal shell is just `<div class="eu-shell">`.
- Modern and Mono need the extra `data-fui` attribute: `themes.css` keys every one of their rules on it.
- Add the class `eu-embed` when the shell is a panel rather than the page (drops `min-height: 100dvh`).

#### Tabs

`.eu-tabs`: click or arrow keys move `aria-selected`, the tab list is a roving tab stop, the other panels are `hidden`.

```html
<div class="eu-tabs" data-eu="tabs">
  <div class="eu-tablist" role="tablist" aria-label="Monitor feed">
    <button class="eu-tab" role="tab" type="button" id="feed-1" aria-selected="true" aria-controls="feed-panel-1">01 ANATOMY</button>
    <button class="eu-tab" role="tab" type="button" id="feed-2" aria-selected="false" aria-controls="feed-panel-2" tabindex="-1">02 HARMONICS</button>
    <button class="eu-tab" role="tab" type="button" id="feed-3" aria-selected="false" aria-controls="feed-panel-3" tabindex="-1">03 CORE HEX</button>
  </div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-1" aria-labelledby="feed-1" tabindex="0">Port shoulder pylon integrity 34%.</div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-2" aria-labelledby="feed-2" tabindex="0" hidden>All three bands inside ±12 trim.</div>
  <div class="eu-tabpanel" role="tabpanel" id="feed-panel-3" aria-labelledby="feed-3" tabindex="0" hidden>A.T. field neutralization at 63%.</div>
</div>
```

```js
function selectTab(tab) {
  for (const other of tab.parentElement.querySelectorAll('[role="tab"]')) {
    const on = other === tab;
    other.setAttribute('aria-selected', String(on));
    other.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(other.getAttribute('aria-controls'));
    if (panel) panel.hidden = !on;
  }
}

document.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-eu="tabs"] [role="tab"]');
  if (tab) selectTab(tab);
});

document.addEventListener('keydown', (event) => {
  const tab = event.target.closest('[data-eu="tabs"] [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
  const step = getComputedStyle(tab).direction === 'rtl' ? -1 : 1;
  const index = tabs.indexOf(tab);
  const next =
    event.key === 'Home' ? tabs[0] :
    event.key === 'End' ? tabs[tabs.length - 1] :
    tabs[(index + step * (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
  event.preventDefault();
  selectTab(next);
  next.focus();
});
```

- The stylesheet reads `aria-selected="true"` (it also accepts `data-selected`). Panels without the attribute are not hidden by CSS — set `hidden` yourself, as above.
- A tab list without panels is just a row of tabs: the same recipe works for `.eu-tablist` alone.

#### Expand / collapse — Accordion and Collapsible

Any button with `data-eu-toggle` and `aria-controls` flips `aria-expanded` and the `hidden` of the panel it controls. Covers `.eu-acc-trigger` and the Collapsible trigger.

```html
<div class="eu-accordion">
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" id="acc-1" data-eu-toggle aria-expanded="true" aria-controls="acc-panel-1">
        <span class="eu-acc-num">01</span>
        <span class="eu-acc-title">A.T. FIELD NEUTRALIZATION</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-1" aria-labelledby="acc-1">Deploy opposing phase barrier to erode hostile Pattern Blue field.</div>
  </div>
  <div class="eu-acc-item">
    <h3 class="eu-acc-header">
      <button class="eu-acc-trigger" type="button" id="acc-2" data-eu-toggle aria-expanded="false" aria-controls="acc-panel-2">
        <span class="eu-acc-num">02</span>
        <span class="eu-acc-title">ENTRY PLUG DEPTH</span>
        <span class="eu-acc-chevron" aria-hidden="true">▸</span>
      </button>
    </h3>
    <div class="eu-acc-panel" role="region" id="acc-panel-2" aria-labelledby="acc-2" hidden>Plug depth −17.6, LCL purity 99.98%.</div>
  </div>
</div>
<div class="eu-collapsible">
  <div class="eu-coll-head">
    <div>
      <div class="eu-coll-jp">CLASSIFIED · FILE 4088</div>
      <div class="eu-coll-title">ENTRY PLUG BIO-METRICS</div>
    </div>
    <button class="eu-btn" data-variant="secondary" type="button" data-eu-toggle aria-expanded="false" aria-controls="bio-panel">DECLASSIFY</button>
  </div>
  <div class="eu-coll-panel" id="bio-panel" hidden>
    <div class="eu-kv-row"><span>PLUG DEPTH</span><strong class="eu-txt-alert">−14.6 (NEGATIVE)</strong></div>
    <div class="eu-kv-row"><span>LCL OXYGENATION</span><strong class="eu-txt-mint">99.9984%</strong></div>
  </div>
</div>
```

```js
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-eu-toggle]');
  if (!trigger) return;
  const open = trigger.getAttribute('aria-expanded') !== 'true';
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.setAttribute('aria-expanded', String(open));
  if (panel) panel.hidden = !open;
});
```

- For an accordion where only one item may be open, collapse the other triggers of the same `.eu-accordion` inside the same handler.
- Upstream swaps the trigger label with the state (CONCEAL / DECLASSIFY); that is a `textContent` change, nothing in the CSS is involved.

#### Single-choice group — segmented control, radio group, countdown lamps

Any `role="radiogroup"`: click or arrow keys move `aria-checked`, the group is a roving tab stop, and an `eu-change` event carries the chosen `data-eu-value`. One recipe for `.eu-seg`, `.eu-radio-group` and `.eu-cd-lamps`.

```html
<div class="eu-seg" role="radiogroup" aria-label="Field mode" data-eu="segmented">
  <button class="eu-seg-item" role="radio" type="button" aria-checked="true" data-eu-value="operation">OPERATION</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="breach" data-tone="alert">BREACH</button>
  <button class="eu-seg-item" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="spread" data-tone="alert">SPREAD</button>
</div>
<div class="eu-radio-group" role="radiogroup" aria-label="Main energy supply mode" data-eu="segmented">
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="true" data-eu-value="external"><span class="eu-radio-dot"></span></button>
    <span class="eu-check-label">EXTERNAL UMBILICAL CABLE</span>
  </label>
  <label class="eu-radio-row">
    <button class="eu-radio-btn" role="radio" type="button" aria-checked="false" tabindex="-1" data-eu-value="internal"></button>
    <span class="eu-check-label">INTERNAL BATTERY · 05:00</span>
  </label>
</div>
```

```js
// The dot of a radio button is only in the markup while it is checked (as upstream renders it).
function syncRadioDot(radio) {
  const on = radio.getAttribute('aria-checked') === 'true';
  let dot = radio.querySelector('.eu-radio-dot');
  if (on && !dot) radio.appendChild(Object.assign(document.createElement('span'), { className: 'eu-radio-dot' }));
  if (!on && dot) dot.remove();
}

function checkItem(item) {
  const group = item.closest('[role="radiogroup"]') || item.parentElement;   // radio rows wrap each button in a <label>
  for (const other of group.querySelectorAll('[role="radio"]')) {
    const on = other === item;
    other.setAttribute('aria-checked', String(on));
    other.tabIndex = on ? 0 : -1;
    syncRadioDot(other);
  }
  group.dispatchEvent(new CustomEvent('eu-change', {
    bubbles: true,
    detail: { value: item.dataset.euValue ?? item.textContent.trim() },
  }));
}

document.addEventListener('click', (event) => {
  const item = event.target.closest('[data-eu="segmented"] [role="radio"]');
  if (item) checkItem(item);
});

document.addEventListener('keydown', (event) => {
  const item = event.target.closest('[data-eu="segmented"] [role="radio"]');
  if (!item || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  const items = [...item.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
  const step = getComputedStyle(item).direction === 'rtl' ? -1 : 1;
  const index = items.indexOf(item);
  const forward = ['ArrowRight', 'ArrowDown'].includes(event.key);
  const next =
    event.key === 'Home' ? items[0] :
    event.key === 'End' ? items[items.length - 1] :
    items[(index + step * (forward ? 1 : -1) + items.length) % items.length];
  event.preventDefault();
  checkItem(next);
  next.focus();
});
```

- `.eu-radio-row` is a `<label>` around the `<button>`: clicking the text makes the browser click the button, which is why the handler only looks at clicks that reach a `[role="radio"]`.
- Put `data-eu="segmented"` on the group, whatever its class. The stylesheet reads `aria-checked="true"` (or `data-selected`); the `data-tone="alert"` / `"mint"` on a segmented item colours the selected state.

#### Checkboxes and switches

`role="checkbox"` and `role="switch"` buttons flip `aria-checked`. The checkbox indicator (■) is inserted while checked, as upstream renders it.

```html
<div class="eu-check-group" role="group" aria-label="Launch sequence pre-flight checks" data-eu="check">
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="true"><span class="eu-check-ind" aria-hidden="true">■</span></button>
    <span class="eu-check-label">LCL ENTRY PLUG PRESSURIZED</span>
  </label>
  <label class="eu-check-row">
    <button class="eu-check-box" role="checkbox" type="button" aria-checked="false"></button>
    <span class="eu-check-label">RELEASE RESTRAINT BOLTS</span>
  </label>
</div>
<div class="eu-stack-sm" style="max-width: 440px">
  <label class="eu-switch-row">
    <div>
      <div class="eu-check-label">DUMMY PLUG OVERRIDE</div>
    </div>
    <button class="eu-switch" role="switch" type="button" aria-checked="false" data-eu="check"><span class="eu-switch-thumb"></span></button>
  </label>
</div>
```

```js
function syncCheck(box) {
  const on = box.getAttribute('aria-checked') === 'true';
  if (box.classList.contains('eu-check-box')) {
    let ind = box.querySelector('.eu-check-ind');
    if (on && !ind) box.appendChild(Object.assign(document.createElement('span'), { className: 'eu-check-ind', textContent: '■' }));
    if (!on && ind) ind.remove();
  }
}

function toggleChecked(box) {
  box.setAttribute('aria-checked', String(box.getAttribute('aria-checked') !== 'true'));
  syncCheck(box);
  box.dispatchEvent(new CustomEvent('eu-change', { bubbles: true, detail: { checked: box.getAttribute('aria-checked') === 'true' } }));
}

document.addEventListener('click', (event) => {
  const box = event.target.closest('[role="checkbox"], [role="switch"]');
  if (box && box.closest('[data-eu="check"]')) toggleChecked(box);
});
```

- A checkbox group takes `data-eu="check"` on the group; a standalone switch carries it on the row or on the button itself, as here.
- The stylesheet reads `aria-checked="true"` (or `data-checked`). Native `<input type="checkbox">` is not styled: the controls are buttons, which is what makes them themeable.

#### Pressable toggles

Any button with `aria-pressed` flips it: `.eu-toggle` in a Toggle Group, the range buttons of a chart, the connector bars.

```html
<div class="eu-toggle-group" role="group" aria-label="Active cortical nerve channels" data-eu="press">
  <button class="eu-toggle" type="button" aria-pressed="true">01 AMYGDALA</button>
  <button class="eu-toggle" type="button" aria-pressed="false">02 HIPPOCAMPUS</button>
  <button class="eu-toggle" type="button" aria-pressed="false">03 PARIETAL</button>
</div>
<div class="eu-toggle-group" role="group" aria-label="Pilot link (one at a time)" data-eu="press" data-eu-single>
  <button class="eu-toggle" type="button" aria-pressed="true">A10</button>
  <button class="eu-toggle" type="button" aria-pressed="false">NERVE</button>
</div>
```

```js
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-eu="press"] [aria-pressed]');
  if (!button) return;
  const group = button.closest('[data-eu="press"]');
  if (group.hasAttribute('data-eu-single')) {          // at most one pressed in the group
    for (const other of group.querySelectorAll('[aria-pressed]')) other.setAttribute('aria-pressed', String(other === button));
  } else {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  }
});
```

- The stylesheet reads `aria-pressed="true"` (or `data-pressed`).

#### Slider

A native `<input type="range">` laid invisibly over `.eu-slider-ctrl` drives the fill and thumb: keyboard, touch and screen readers come from the browser, the look from the library.

```html
<div class="eu-ctrl-row">
  <span class="eu-ctrl-lbl">A.T. FIELD</span>
  <div class="eu-slider" data-eu="slider">
    <div class="eu-slider-ctrl">
      <div class="eu-slider-track">
        <div class="eu-slider-fill" style="inset-inline-start: 0; width: 74%"></div>
        <div class="eu-slider-thumb" style="inset-inline-start: 74%"></div>
      </div>
      <input class="w-slider-input" type="range" min="0" max="100" step="1" value="74" aria-label="Counter A.T. Field output">
    </div>
  </div>
  <span class="eu-ctrl-val">74%</span>
</div>
```

Your CSS (the library has no rule for these three hooks):

```css
[data-eu="slider"] .eu-slider-ctrl { position: relative; }
[data-eu="slider"] .w-slider-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
```

```js
function setSlider(slider, value) {
  const input = slider.querySelector('input[type="range"]');
  const percent = ((value - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
  input.value = value;
  slider.querySelector('.eu-slider-fill').style.width = percent + '%';
  slider.querySelector('.eu-slider-thumb').style.insetInlineStart = percent + '%';
  const readout = slider.closest('.eu-ctrl-row')?.querySelector('.eu-ctrl-val');
  if (readout) readout.textContent = Math.round(value) + '%';
}

document.addEventListener('input', (event) => {
  const slider = event.target.closest('[data-eu="slider"]');
  if (slider) setSlider(slider, Number(event.target.value));
});
```

- The library has no rule for the input: the three lines under "your CSS" are part of the recipe.
- Upstream positions the thumb with inline insets set by its headless primitive; the stylesheet alone centres it on the track (`transform: translate(-50%, -50%)`), which is what this recipe relies on.

#### Select (combobox + listbox)

`.eu-select-trigger` opens `.eu-select-content`: arrow keys move `data-highlighted`, Enter or click picks the option, Escape and outside clicks close. Emits `eu-change`.

```html
<div class="w-select" data-eu="select" style="max-width: 340px">
  <button class="eu-select-trigger" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="unit-listbox" id="unit-combo">
    <span class="w-select-value">UNIT KESTREL-04 · ACTIVE</span>
    <span aria-hidden="true">▾</span>
  </button>
  <div class="eu-select-content" role="listbox" id="unit-listbox" aria-labelledby="unit-combo" hidden>
    <div class="eu-select-list">
      <div class="eu-select-item" role="option" data-eu-value="kestrel-04" aria-selected="true">
        <span class="eu-select-ind" aria-hidden="true">▶</span>
        <span class="w-select-text">UNIT KESTREL-04 · ACTIVE</span>
      </div>
      <div class="eu-select-item" role="option" data-eu-value="kestrel-02" aria-selected="false">
        <span class="w-select-text">UNIT KESTREL-02 · STANDBY</span>
      </div>
      <div class="eu-select-item" role="option" data-eu-value="test-type-00" aria-selected="false">
        <span class="w-select-text">TEST TYPE-00 · OFFLINE</span>
      </div>
    </div>
  </div>
</div>
```

Your CSS (the library has no rule for these three hooks):

```css
[data-eu="select"] { position: relative; }
[data-eu="select"] .eu-select-content {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 100%;
}
```

```js
const selectParts = (root) => ({
  trigger: root.querySelector('.eu-select-trigger'),
  list: root.querySelector('[role="listbox"]'),
  options: [...root.querySelectorAll('[role="option"]')],
});

function openSelect(root) {
  const { trigger, list, options } = selectParts(root);
  trigger.setAttribute('aria-expanded', 'true');
  list.hidden = false;
  highlightOption(root, list.querySelector('[aria-selected="true"]') || options[0]);
}

function closeSelect(root) {
  const { trigger, list } = selectParts(root);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-activedescendant');
  list.hidden = true;
}

function highlightOption(root, option) {
  const { trigger, list } = selectParts(root);
  for (const other of list.querySelectorAll('[role="option"]')) other.toggleAttribute('data-highlighted', other === option);
  if (option) {
    option.id ||= 'option-' + Math.random().toString(36).slice(2, 8);
    trigger.setAttribute('aria-activedescendant', option.id);
  }
}

function chooseOption(root, option) {
  const { trigger } = selectParts(root);
  for (const other of root.querySelectorAll('[role="option"]')) other.setAttribute('aria-selected', String(other === option));
  const text = option.querySelector('.w-select-text').textContent.trim();
  root.querySelector('.w-select-value').textContent = text;
  closeSelect(root);
  root.dispatchEvent(new CustomEvent('eu-change', { bubbles: true, detail: { value: option.dataset.euValue ?? text } }));
}

document.addEventListener('click', (event) => {
  const root = event.target.closest('[data-eu="select"]');
  for (const other of document.querySelectorAll('[data-eu="select"]')) {
    if (other !== root && other.querySelector('[aria-expanded="true"]')) closeSelect(other);   // click outside closes
  }
  if (!root) return;
  const option = event.target.closest('[role="option"]');
  const { trigger } = selectParts(root);
  if (option) chooseOption(root, option);
  else if (event.target.closest('.eu-select-trigger')) trigger.getAttribute('aria-expanded') === 'true' ? closeSelect(root) : openSelect(root);
});

document.addEventListener('keydown', (event) => {
  const root = event.target.closest('[data-eu="select"]');
  if (!root || !event.target.closest('.eu-select-trigger')) return;
  const { trigger, list, options } = selectParts(root);
  const open = trigger.getAttribute('aria-expanded') === 'true';
  if (event.key === 'Escape' && open) { closeSelect(root); event.preventDefault(); return; }
  if (!open) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) { openSelect(root); event.preventDefault(); }
    return;
  }
  const current = list.querySelector('[data-highlighted]') || list.querySelector('[aria-selected="true"]');
  const index = options.indexOf(current);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const next = options[Math.min(options.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)))];
    highlightOption(root, next);
    event.preventDefault();
  } else if (event.key === 'Home' || event.key === 'End') {
    highlightOption(root, options[event.key === 'Home' ? 0 : options.length - 1]);
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (current) chooseOption(root, current);
    event.preventDefault();
  }
});
```

- Keep focus on the trigger and move `aria-activedescendant` (the combobox pattern). The stylesheet highlights the option carrying `data-highlighted` and marks the chosen one with `aria-selected="true"` (or `data-selected`).
- Every child of `.eu-select-item` is a grid cell: indicator, text, kanji. The text must be wrapped in a span (here `.w-select-text`), otherwise it lands in the indicator column.

#### Dialog and alert dialog

`data-eu-open` shows a `.eu-dialog` and its backdrop, moves focus in, traps Tab, and closes on Escape, backdrop, or any `data-eu-close` button. `data-starting-style` / `data-ending-style` play the enter and exit transition.

```html
<button class="eu-btn" data-variant="primary" type="button" data-eu-open="plug-dialog" aria-haspopup="dialog">OPEN PLUG CONFIG</button>
<button class="eu-btn" data-variant="emergency" type="button" data-eu-open="sever-dialog" aria-haspopup="dialog">SEVER UMBILICAL CABLE</button>
<div class="eu-dialog-backdrop" data-eu-backdrop="plug-dialog" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" id="plug-dialog" tabindex="-1" aria-labelledby="plug-title" aria-describedby="plug-desc" hidden>
  <div class="eu-dialog-inner">
    <h2 class="eu-dialog-title" id="plug-title">ENTRY PLUG CONFIGURATION</h2>
    <p class="eu-dialog-desc" id="plug-desc">Update unit callsign and neural dampening offset before launch confirmation.</p>
    <div class="eu-stack-sm" style="margin-bottom: 18px">
      <label class="eu-field-label" for="plug-unit">UNIT DESIGNATION</label>
      <input class="eu-input" id="plug-unit" value="KESTREL-04">
    </div>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button" data-eu-close>CLOSE</button>
      <button class="eu-btn" data-variant="primary" type="button" data-eu-close>COMMIT</button>
    </div>
  </div>
</div>
<div class="eu-dialog-backdrop" data-eu-backdrop="sever-dialog" aria-hidden="true" hidden></div>
<div class="eu-dialog" role="dialog" aria-modal="true" id="sever-dialog" tabindex="-1" data-variant="emergency" aria-labelledby="sever-title" aria-describedby="sever-desc" hidden>
  <div class="eu-dialog-hazard" aria-hidden="true"></div>
  <div class="eu-dialog-inner">
    <h2 class="eu-dialog-title" id="sever-title">CONFIRM UMBILICAL CABLE SEVERANCE?</h2>
    <p class="eu-dialog-desc" id="sever-desc">Drops unit to 05:00 internal reserve.</p>
    <div class="eu-dialog-actions">
      <button class="eu-btn" data-variant="secondary" type="button" data-eu-close>ABORT</button>
      <button class="eu-btn" data-variant="emergency" type="button" data-eu-close>SEVER</button>
    </div>
  </div>
</div>
```

```js
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function openDialog(dialog, trigger) {
  clearTimeout(dialog._euClose);
  dialog._euTrigger = trigger || null;
  const backdrop = document.querySelector('[data-eu-backdrop="' + dialog.id + '"]');
  if (backdrop) backdrop.hidden = false;
  dialog.hidden = false;
  dialog.setAttribute('data-starting-style', '');              // the enter transition starts here
  requestAnimationFrame(() => requestAnimationFrame(() => dialog.removeAttribute('data-starting-style')));
  (dialog.querySelector(FOCUSABLE) || dialog).focus();
}

function closeDialog(dialog) {
  if (dialog.hidden) return;
  dialog.setAttribute('data-ending-style', '');                // the exit transition
  dialog._euClose = setTimeout(() => {
    dialog.hidden = true;
    dialog.removeAttribute('data-ending-style');
    const backdrop = document.querySelector('[data-eu-backdrop="' + dialog.id + '"]');
    if (backdrop) backdrop.hidden = true;
    dialog._euTrigger?.focus();
  }, 160);                                                     // .eu-dialog transitions in 140ms
}

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-eu-open]');
  if (opener) { openDialog(document.getElementById(opener.dataset.euOpen), opener); return; }
  const closer = event.target.closest('[data-eu-close]');
  if (closer) { closeDialog(closer.closest('.eu-dialog')); return; }
  if (event.target.matches('[data-eu-backdrop]')) closeDialog(document.getElementById(event.target.dataset.euBackdrop));
});

document.addEventListener('keydown', (event) => {
  const dialog = event.target.closest?.('.eu-dialog');
  if (!dialog) return;
  if (event.key === 'Escape') { closeDialog(dialog); event.preventDefault(); return; }
  if (event.key !== 'Tab') return;                             // keep Tab inside the dialog
  const focusable = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && el.offsetParent !== null);
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
  else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
});
```

- Both elements must be inside the `.eu-shell` (tokens are defined there) — upstream renders dialogs in place for the same reason. Do not portal them to `document.body`.
- An alert dialog is the same markup with `data-variant="emergency"` and a `.eu-dialog-hazard` strip on top. For a destructive confirmation, remove the backdrop click handler for that dialog.
- The exit timing matches the stylesheet (`transition: … 140ms` on `.eu-dialog`). Under `prefers-reduced-motion` the stylesheet drops the transition; the 160 ms wait is harmless.
- A native `<dialog>` works too: put `.eu-dialog` on it, call `showModal()`, and style `::backdrop` like `.eu-dialog-backdrop`.

#### Popover

A non-modal panel anchored to its trigger: `.eu-popover` below the button, toggled with `aria-expanded`, closed with Escape (from anywhere) or an outside click.

```html
<div class="w-anchor" data-eu="popover">
  <button class="eu-btn" data-variant="secondary" type="button" aria-expanded="false" aria-controls="sector-pop">INSPECT SECTOR K4-05 ▾</button>
  <div class="eu-popover" role="dialog" id="sector-pop" hidden>
    <h2 class="eu-pop-title">K4-05 · STERNAL BIO-CORE</h2>
    <p class="eu-pop-desc">Core containment integrity at 41%. Thermal load 138.4°C. Recommend immediate coolant flood.</p>
  </div>
</div>
```

Your CSS (the library has no rule for these three hooks):

```css
[data-eu="popover"] { position: relative; display: inline-block; }
[data-eu="popover"] > .eu-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
}
```

```js
function setPopover(root, open) {
  const trigger = root.querySelector('[aria-controls]');
  const popover = root.querySelector('.eu-popover');
  if (open === !popover.hidden) return;
  trigger.setAttribute('aria-expanded', String(open));
  clearTimeout(root._euClose);
  if (open) {
    popover.hidden = false;
    popover.setAttribute('data-starting-style', '');
    requestAnimationFrame(() => requestAnimationFrame(() => popover.removeAttribute('data-starting-style')));
  } else {
    popover.setAttribute('data-ending-style', '');
    root._euClose = setTimeout(() => { popover.hidden = true; popover.removeAttribute('data-ending-style'); }, 160);
  }
}

document.addEventListener('click', (event) => {
  const root = event.target.closest('[data-eu="popover"]');
  for (const other of document.querySelectorAll('[data-eu="popover"]')) {
    if (other !== root) setPopover(other, false);              // click outside closes
  }
  if (root && event.target.closest('[aria-controls]')) setPopover(root, root.querySelector('.eu-popover').hidden);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const root of document.querySelectorAll('[data-eu="popover"]')) {   // Escape closes any open popover
    if (root.querySelector('.eu-popover').hidden) continue;
    setPopover(root, false);
    if (root.contains(document.activeElement)) root.querySelector('[aria-controls]').focus();
  }
});
```

- The stylesheet fades and scales `.eu-popover` through `data-starting-style` / `data-ending-style`; it does not position it, so the few lines of positioning CSS are yours.

#### Tooltip

Shows on hover and on keyboard focus of the trigger, hides on leave and Escape. The trigger carries `aria-describedby`.

```html
<span class="w-tip" data-eu="tooltip">
  <button class="eu-btn" data-variant="secondary" type="button" aria-describedby="tip-a10">A10 NERVE</button>
  <span class="eu-tooltip" role="tooltip" id="tip-a10" hidden>Mesolimbic neural pathway linking pilot psyche to biomechanical core.</span>
</span>
```

Your CSS (the library has no rule for these three hooks):

```css
[data-eu="tooltip"] { position: relative; display: inline-flex; }
[data-eu="tooltip"] > .eu-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  translate: -50% 0;
}
```

```js
function showTip(root) {
  const tip = root.querySelector('.eu-tooltip');
  clearTimeout(root._euClose);
  tip.hidden = false;
  tip.setAttribute('data-starting-style', '');
  requestAnimationFrame(() => requestAnimationFrame(() => tip.removeAttribute('data-starting-style')));
}

function hideTip(root) {
  const tip = root.querySelector('.eu-tooltip');
  if (tip.hidden) return;
  tip.setAttribute('data-ending-style', '');
  root._euClose = setTimeout(() => { tip.hidden = true; tip.removeAttribute('data-ending-style'); }, 160);
}

document.addEventListener('pointerover', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root && !root.contains(event.relatedTarget)) showTip(root);
});
document.addEventListener('pointerout', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root && !root.contains(event.relatedTarget)) hideTip(root);
});
document.addEventListener('focusin', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root) showTip(root);
});
document.addEventListener('focusout', (event) => {
  const root = event.target.closest('[data-eu="tooltip"]');
  if (root) hideTip(root);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && event.target.closest('[data-eu="tooltip"]')) hideTip(event.target.closest('[data-eu="tooltip"]'));
});
```

- The `translate` property centres the tooltip without touching `transform`, which the stylesheet uses for its scale transition.
- Never put information only in a tooltip: it is not readable on touch.

#### Toast

`toast({ message, variant, timeout })` appends a telop to a `.eu-toast-stack`. The stylesheet animates it in through `@starting-style`; `data-ending-style` animates it out.

```html
<div class="eu-toast-stack" data-eu="toasts" aria-live="polite" style="min-height: 60px"></div>
```

```js
function toast({ message, variant = 'amber', timeout = 5000 } = {}) {
  const stack = document.querySelector('[data-eu="toasts"]');
  const el = document.createElement('div');
  el.className = 'eu-toast';
  el.dataset.variant = variant;
  el.setAttribute('role', variant === 'emergency' ? 'alert' : 'status');
  el.innerHTML = '<span class="eu-toast-msg"></span><button type="button" class="eu-toast-x" aria-label="Dismiss notification">×</button>';
  el.querySelector('.eu-toast-msg').textContent = message ?? '';
  el.querySelector('.eu-toast-x').addEventListener('click', () => dismissToast(el));
  stack.appendChild(el);                                       // @starting-style does the entry
  if (timeout) setTimeout(() => dismissToast(el), timeout);
  return el;
}

function dismissToast(el) {
  if (el.hasAttribute('data-eu-leaving')) return;
  el.setAttribute('data-eu-leaving', '');
  el.setAttribute('data-ending-style', '');
  setTimeout(() => el.remove(), 220);                          // .eu-toast transitions in 200ms
}
```

- `data-variant`: `mint` (nominal), `amber` (warning, the default), `emergency`. The stack is the live region: leave `aria-live="polite"` on it, give emergency toasts `role="alert"`.
- Toasts are plain boxes: place the stack wherever they should appear (top-right corner of the console, a status column).

#### Setting values — progress, meter, level bars

Telemetry helpers: `setProgress` fills a `.eu-progress` (or a `.eu-mtr` meter), `setLevel` lights the segments of a level-bar column.

```html
<div class="eu-progress eu-mtr" data-tone="mint" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%" data-eu="progress">
  <div class="eu-prog-head">
    <span class="eu-field-label">UPLOAD KESTREL-04</span>
    <span class="eu-ctrl-val eu-mtr-val" aria-hidden="true">62%</span>
  </div>
  <div class="eu-prog-track" data-size="md">
    <div class="eu-prog-fill eu-mtr-fill" style="inset-inline-start: 0; width: 62%"></div>
  </div>
</div>
<div class="eu-mtr eu-mtr-lb eu-life-box eu-mtr-box" role="group" aria-label="Free space" data-eu="level">
  <div class="eu-life-head" aria-hidden="true">
    <span>KESTREL-04 // FREE SPACE</span>
    <span class="eu-txt-alert">MIN 55%</span>
  </div>
  <div class="eu-mtr-lb-plot">
    <div class="eu-safety-line" style="bottom: 55%" aria-hidden="true"></div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="86" aria-valuetext="86%">
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
    </div>
    <div class="eu-life-segs" role="meter" aria-label="DISK 2" aria-valuemin="0" aria-valuemax="100" aria-valuenow="34" aria-valuetext="34%, below threshold">
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
      <span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span><span class="eu-life-seg"></span>
    </div>
  </div>
  <div class="eu-mtr-lb-labels" aria-hidden="true">
    <span class="eu-life-lbl">DISK 1</span>
    <span class="eu-life-lbl">DISK 2</span>
  </div>
</div>
```

```js
// value: 0–100, or null for an indeterminate bar. Works for .eu-progress and a .eu-mtr meter.
function setProgress(bar, value) {
  const fill = bar.querySelector('.eu-prog-fill');
  const track = bar.querySelector('.eu-prog-track');
  const readout = bar.querySelector('.eu-prog-head .eu-ctrl-val');
  for (const el of [bar, track, fill]) el.toggleAttribute('data-indeterminate', value === null);
  if (value === null) {
    bar.removeAttribute('aria-valuenow');
    bar.setAttribute('aria-valuetext', 'in progress');
    if (readout) readout.textContent = '';
    return;
  }
  const percent = Math.max(0, Math.min(100, value));
  fill.style.width = percent + '%';
  bar.setAttribute('aria-valuenow', String(percent));
  bar.setAttribute('aria-valuetext', Math.round(percent) + '%');
  if (readout) readout.textContent = Math.round(percent) + '%';
}

// column: a .eu-life-segs[role="meter"]. min: the level under which the column counts as bad.
function setLevel(column, value, min = 0) {
  const segments = [...column.children];
  const lit = Math.round((Math.max(0, Math.min(100, value)) / 100) * segments.length);
  segments.forEach((segment, index) => {
    segment.setAttribute('data-lit', String(index < lit));
    segment.setAttribute('data-bad', String(value < min));
  });
  column.setAttribute('aria-valuenow', String(value));
  column.setAttribute('aria-valuetext', value + '%' + (value < min ? ', below threshold' : ''));
}
```

- The fill is an empty element sized with an inline `width`: the stylesheet animates the change (160 ms) for you.
- `data-tone` on the bar (`mint`, `amber`, `red`, `grey`) picks the colour; `data-size` on the track (`sm`, `md`, `lg`) the thickness; add `eu-life-box eu-mtr-box` to the bar for the framed box.

#### Chamber card vote

`.eu-chamber-card` cycles `data-vote` on click, Enter and Space.

```html
<article class="eu-chamber-card" data-vote="approved" role="button" tabindex="0" aria-label="MAGI node CORTEX·2: approved" data-eu="chamber">
  <div class="eu-chamber-code">NODE-02 · CLICK TO CYCLE</div>
  <div class="eu-chamber-name">CORTEX·2</div>
  <div class="eu-chamber-verdict">APPROVED</div>
</article>
```

```js
const VOTES = [['approved', 'APPROVED'], ['rejected', 'REJECTED'], ['deliberating', 'DELIBERATING']];

document.addEventListener('click', (event) => {
  const card = event.target.closest('[data-eu="chamber"]');
  if (!card) return;
  const next = VOTES[(VOTES.findIndex(([vote]) => vote === card.dataset.vote) + 1) % VOTES.length];
  card.dataset.vote = next[0];
  card.querySelector('.eu-chamber-verdict').textContent = next[1];
  card.setAttribute('aria-label', card.querySelector('.eu-chamber-name').textContent + ': ' + next[0]);
});
document.addEventListener('keydown', (event) => {
  const card = event.target.closest('[data-eu="chamber"]');
  if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); card.click(); }
});
```

#### Alert Flash builder

`alertFlash({ … })` builds the full alarm card for the three variants and returns the element. Contained, it fills a `.eu-af-stage` box; full screen, it covers the viewport without taking clicks.

```html
<div class="eu-af-stage" id="alarm-box"></div>
```

```js
// blink is the flash period: never below 333ms (the design rule is three flashes a second at most).
function alertFlash({ variant = 'emergency', word = 'EMERGENCY', label = 'ALARM', tag = '', blink = 500, scroll = 1818, centre = false, contained = true } = {}) {
  const el = document.createElement('div');
  el.className = 'eu-af';
  el.dataset.variant = variant;
  el.setAttribute('role', 'alert');
  el.setAttribute('aria-label', word + ' ' + label);
  el.style.setProperty('--af-blink', blink + 'ms');
  el.style.setProperty('--af-scroll', scroll + 'ms');
  if (contained) el.setAttribute('data-contained', '');
  if (centre) { el.setAttribute('data-align', 'center'); el.setAttribute('data-still', ''); }   // one word, held

  const plate = '<span class="eu-af-plate">' + label + '</span>';        // the short word on the plates
  const plates = (count) => '<div class="eu-af-plates">' + plate.repeat(count) + '</div>';
  const track = () => centre
    ? '<div class="eu-af-track"><span class="eu-af-word">' + word + '</span></div>'        // one word, held
    : '<div class="eu-af-track">' + ('<span class="eu-af-word">' + word + '</span>').repeat(6) + '</div>';   // a marquee

  if (variant === 'emergency') {
    el.innerHTML =
      '<div class="eu-af-row"><div class="eu-af-chev eu-af-blinker" data-dir="up"></div>' + plates(8) + '</div>' +
      '<div class="eu-af-band">' + track() + '</div>' +
      '<div class="eu-af-row"><div class="eu-af-chev eu-af-blinker" data-dir="down"></div>' + plates(8) + '</div>';
  } else if (variant === 'danger') {
    el.innerHTML =
      '<span class="eu-af-tag eu-af-blinker" data-corner="tl">' + tag + '</span>' +
      '<div class="eu-af-plates eu-af-plates-solo">' + plate + '</div>' +
      '<div class="eu-af-band"><div class="eu-af-blinker">' + track() + '</div></div>' +
      '<div class="eu-af-plates eu-af-plates-solo">' + plate + '</div>' +
      '<span class="eu-af-tag eu-af-blinker" data-corner="br">' + tag + '</span>';
  } else if (variant === 'alert') {
    el.innerHTML =
      '<div class="eu-af-tape"><span class="eu-af-diamond"></span></div>' +
      '<div class="eu-af-band"><div class="eu-af-fader">' + track() + '</div>' +
      '<div class="eu-af-caution" aria-hidden="true"><span class="eu-af-caution-bar"></span><span class="eu-af-caution-tag">' + tag + '</span></div></div>' +
      '<div class="eu-af-tape"><span class="eu-af-diamond"></span></div>';
  } else {
    throw new Error('alertFlash: variant must be emergency, danger or alert');
  }
  return el;
}

// Full screen for three seconds (no container, no data-contained):
// const alarm = alertFlash({ contained: false, word: 'EMERGENCY' });
// document.querySelector('.eu-shell').appendChild(alarm);
// setTimeout(() => alarm.remove(), 3000);
```

- `emergency`: chevron tapes, label plates, scrolling word. `danger`: red field, corner `tag`. `alert`: arrow tapes and a caution plate. `label` is the short word on the plates (9 characters or fewer reads best).
- `centre: true` holds one word instead of the marquee; add the `data-still` attribute yourself to stop a marquee for reduced motion.
- Everything is sized in container units, so the card is the same drawing at any size. `.eu-af-stage` is a 16:9 box; any positioned parent with `overflow: hidden` works.

#### Countdown digits (seven-segment)

A dependency-free port of the upstream seven-segment digits: `mountCountdown(svg)` builds the polygons once, `setCountdown(svg, "4:53.59")` lights them.

```html
<div class="eu-countdown-chassis" data-power="internal">
  <div class="eu-cd-beam-top" aria-hidden="true"></div>
  <div class="eu-cd-grid">
    <div class="eu-cd-left">
      <div class="eu-cd-head">
        <span class="eu-cd-en">ACTIVE TIME REMAINING</span>
      </div>
      <svg viewBox="0 0 338 104" class="eu-cd-svg" role="img" aria-label="0:00.00" data-eu="countdown" preserveAspectRatio="xMidYMid meet"></svg>
    </div>
  </div>
</div>
```

```js
// Port of upstream seven-seg.tsx: which of the 7 segments each character lights (bit 0 = top).
const SEGMENTS_FOR = { '0': 0b0111111, '1': 0b0000110, '2': 0b1011011, '3': 0b1001111, '4': 0b1100110, '5': 0b1101101, '6': 0b1111101, '7': 0b0000111, '8': 0b1111111, '9': 0b1101111, '-': 0b1000000, ' ': 0 };
const SEGMENT_SHAPES = ['8,2 48,2 40,14 16,14', '51,5 54,10 54,46 47,49 41,42 42,16', '47,51 54,54 54,90 51,95 42,84 41,58', '16,86 40,86 48,98 8,98', '9,51 15,58 14,84 5,95 2,90 2,54', '5,5 14,16 15,42 9,49 2,46 2,10', '11,50 18,43 38,43 45,50 38,57 18,57'];
// x, scale and y offset of each cell of "m:ss.cc"
const CELLS = [[6, 1, 0], [66, 1, 0], [86, 1, 0], [150, 1, 0], [212, 0.78, 22], [230, 0.78, 22], [280, 0.78, 22]];
const SVG_NS = 'http://www.w3.org/2000/svg';

function mountCountdown(svg) {
  const root = document.createElementNS(SVG_NS, 'g');
  root.setAttribute('transform', 'translate(8, 2) skewX(-5)');
  svg.append(root);
  svg._digits = [];
  CELLS.forEach(([x, scale, y], index) => {
    const cell = document.createElementNS(SVG_NS, 'g');
    cell.setAttribute('transform', 'translate(' + x + ', ' + y + ') scale(' + scale + ')');
    root.append(cell);
    if (index === 1 || index === 4) {                        // the two colons
      for (const cy of [31, 69]) {
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', 9);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', 5.2);
        dot.setAttribute('class', 'eu-7seg-on');
        cell.append(dot);
      }
      return;
    }
    const segments = SEGMENT_SHAPES.map((points) => {        // seven polygons per digit
      const polygon = document.createElementNS(SVG_NS, 'polygon');
      polygon.setAttribute('points', points);
      cell.append(polygon);
      return polygon;
    });
    svg._digits.push(segments);
  });
  setCountdown(svg, '0:00.00');
  return svg;
}

function setCountdown(svg, text) {              // "m:ss.cc" — one digit for the minutes, as on the show's clock
  const digits = [text[0], text[2], text[3], text[5], text[6]];
  svg.setAttribute('aria-label', text);
  svg._digits.forEach((segments, index) => {
    const mask = SEGMENTS_FOR[digits[index]] ?? 0;
    segments.forEach((polygon, segment) => polygon.setAttribute('class', (mask >> segment) & 1 ? 'eu-7seg-on' : 'eu-7seg-off'));
  });
}

// "m:ss.cc" from a number of centiseconds
function formatCountdown(centiseconds) {
  return Math.floor(centiseconds / 6000) + ':' + String(Math.floor(centiseconds / 100) % 60).padStart(2, '0') + '.' + String(centiseconds % 100).padStart(2, '0');
}

// count down from a time given in centiseconds; msPerTick is the drain tempo (10 = real time, 0 = stopped)
function startCountdown(svg, centiseconds, msPerTick = 10) {
  clearInterval(svg._euTimer);
  let remaining = centiseconds;
  setCountdown(svg, formatCountdown(remaining));
  if (msPerTick > 0) {
    svg._euTimer = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      setCountdown(svg, formatCountdown(remaining));
    }, msPerTick);
  }
}

// mount every countdown on the page and count down from 4:53.59 at real time
for (const svg of document.querySelectorAll('[data-eu="countdown"]')) {
  mountCountdown(svg);
  startCountdown(svg, 4 * 6000 + 53 * 100 + 59);
}
```

- Ported from the upstream React component (MIT): the polygons are the beveled segment shapes, `eu-7seg-on` / `eu-7seg-off` colour them through the chassis (`--cd-col`).
- The chassis is `data-power="internal"` (red) or `"external"` (yellow beam, orange numerals). Add `.eu-cd-right` with `.eu-cd-power-box[data-lit]` switches and `.eu-cd-mid-plate` as in `examples/countdown.html`; the lamps are a `.eu-cd-lamps` radiogroup, driven by the single-choice recipe — map their value to a tempo with `startCountdown(svg, centiseconds, msPerTick)`.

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
AGENTS.md
css/
  base.css
  blocks/
    …
  blocks.css
  components/
    …
  core.css
  fonts.css
  index.css
  layouts/
    …
  reset.css
  themes.css
  tokens.css
  utilities.css
demo/
  index.html
dist/
  evangelion-blocks.css
  evangelion-blocks.min.css
  evangelion-core.css
  evangelion-core.min.css
  evangelion.css
  evangelion.min.css
  fonts.css
docs/
  components/
    …
  README.md
  RECIPES.md
  theme-modern.jpg
  theme-mono.jpg
  theme-original.jpg
examples/
  accordion.html
  alert-dialog.html
  alert-flash.html
  alert.html
  area-chart.html
  badge.html
  bar-chart.html
  button.html
  card.html
  checkbox.html
  collapsible.html
  connectors.html
  countdown.html
  dialog.html
  emergency-hex.html
  emergency.html
  flow.html
  hex-field.html
  input.html
  kitchen-sink.html
  level-bars.html
  line-chart.html
  meter.html
  offset-strips.html
  phase-plot.html
  popover.html
  progress.html
  radio.html
  scope.html
  segmented-control.html
  select.html
  slider.html
  stat-tile.html
  status-plate.html
  switch.html
  sync-block.html
  system-map.html
  table.html
  tabs.html
  toast.html
  toggle-group.html
  tooltip.html
  waveform.html
  wiring.html
fonts/
  archivo-100-900-latin.woff2
  barlow-condensed-500-latin.woff2
  barlow-condensed-700-latin.woff2
  courier-prime-400-latin.woff2
  courier-prime-700-latin.woff2
  geist-100-900-latin.woff2
  geist-mono-100-900-latin.woff2
  league-gothic-400-latin.woff2
  manifest.json
  newsreader-200-800-italic-latin.woff2
  newsreader-200-800-latin.woff2
  share-tech-mono-400-latin.woff2
  shippori-mincho-b1-800-subset.woff2
LICENSE
NOTICE.md
package.json
README.md
scripts/
  agents/
    …
  agents-components.mjs
  agents-doc.mjs
  agents-recipes.mjs
  build.mjs
  crawl-kit.mjs
  css-index.mjs
  csskit.mjs
  generate.mjs
  kitchen-sink/
    …
  kitchen-sink.mjs
  labels.mjs
  reformat.mjs
  verify.mjs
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
