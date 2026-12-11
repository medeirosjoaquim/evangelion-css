# Provenance and changes

This package re-organises the stylesheet of **Evangelion UI**
(https://www.ff.bio/ui/evangelion, MIT licensed) into a standalone CSS library.
Upstream distributes its styles through a shadcn registry, where the CSS is
copied into a Next.js + Tailwind + `@ui-sdk/react` app. This package keeps the
CSS and drops those dependencies.

Everything under `upstream/` is verbatim. Everything under `css/` (except
`reset.css` and `fonts.css`), `dist/`, `examples/`, `demo/` and `docs/` is
generated from it by `scripts/build.mjs` and `scripts/generate.mjs`.

## Sources

| what | where it came from | what it is used for |
|---|---|---|
| `upstream/registry/*.json` | the site's shadcn registry (`/r/eva-*.json`) | the authored source: 13 stylesheets, the React components for reference |
| `upstream/src/` | extracted from those registry files | `styles/evangelion.css`, `styles/evangelion-themes.css`, 11 per-block stylesheets |
| `upstream/site-css/` | the 5 stylesheets the deployed site loads | the dashboard composites (only ever shipped inside the docs site), the docs `<body>` type context, the React Flow base sheet |
| `tools/crawl/` | recorded from the live docs pages in Chrome | markup, API tables and a computed-style snapshot of every preview, in all three themes — the reference the build is verified against |

## What was changed, and why

**Nothing was restyled.** The verification (`scripts/verify.mjs`) compares the
computed style of every element of every preview with the live site and reports
0 differences in all three themes. What differs from upstream is packaging:

1. **Split into layers.** `evangelion.css` became `reset.css`, `tokens.css`,
   `base.css`, `utilities.css` and one file per component; `evangelion-themes.css`
   became `themes.css`; each block kept its own file verbatim. Load order is
   preserved (`css/index.css`), and the build checks that no upstream rule was
   lost or altered.
2. **Added a scoped preflight (`css/reset.css`).** Upstream's components assume
   Tailwind v4's preflight (`box-sizing`, zero margins, bare buttons, block-level
   SVG and canvas…). The reset reproduces exactly those rules for `.eu-shell *`
   and touches nothing else.
3. **Made the Japanese sub-labels optional.** Upstream pairs many labels with a kanji
   sub-label in a `…-jp` slot, and a few elements carry nothing but kanji. This package is
   English-only: the recorded examples leave the slots out, or put English in the few
   elements that would otherwise be empty (episode title, alarm plates, countdown power
   switches, system-map title and verdicts). Three rules were added to `base.css` so the
   accordion and toast grids keep their columns without the slot. The stylesheet itself
   still styles the slots for anyone who wants them.
4. **Added the base type context and font variables (`css/tokens.css`).**
   Upstream took `--eva-*` from `next/font` and a 14px/20px/460/−0.00563rem
   type context from Tailwind classes on the docs `<body>`. Both are part of the
   look (components set `font:` but not `letter-spacing`), so they are now set on
   `.eu-shell`.
5. **Fonts (`css/fonts.css`, `fonts/`).** The 12 woff2 files the docs self-host,
   plus the metric-matched fallbacks `next/font` generated. A Google Fonts
   `<link>` with the same family names works instead.
6. **Removed docs-site chrome.** 95 selectors that only exist on the
   documentation site (sidebar, top bar, search, table of contents, hero…) were
   removed from the base and theme files; the list is printed by the build.
   The dashboard composites the showcase is built from (`.eu-dash*`, `.eu-kpi-*`,
   `.eu-panel*`, `.eu-showcase*`, `.eu-triad-mini`, `.eu-kbd`, `.eu-copy-btn`,
   `.eu-crumb-btn`) were kept, in `css/layouts/dashboard.css`.
7. **Added one utility:** `.eu-shell.eu-embed { min-height: 0 }`, for embedding the shell as a panel (upstream's shell always fills the viewport).
8. **Removed one rule:** `body:has(.eva-root) > div[aria-hidden="true"] { display: none }`,
   a hack for the docs app that would hide unrelated elements in another app.
7. **Not included:** the WebGPU post-processing layer (`.eu-post*`, needs a WGSL
   shader loader), the synthesised sound effects (`sfx.ts`), and all behaviour —
   the React components stay in `upstream/src/` for reference.

## Intentional differences in rendered output

- **No Japanese.** Every `…-jp` sub-label slot upstream fills with kanji is left empty in
  the examples, and a handful of elements carry English where upstream had only kanji.

- **Segmented control.** The last item loses its right border
  (`.eu-seg-item:last-child { border-right: 0 }`), as the stylesheet intends. On
  the live site a hidden `<input>` from the React primitive is the real
  `:last-child`, which defeats that rule.
- **Overlays.** Upstream's primitives open popups with the Popover API
  (`popover="manual"`). The CSS never reads it; the static examples drop it.
- **Bar chart.** 4px shorter outside the docs site, whose prose stylesheet adds
  `li + li { margin-top: 4px }` inside the chart's footnote list.
- **Accordion, Collapsible, Tabs in Modern/Mono.** One step darker outside the
  docs site: there they sit in the preview panel, which the theme treats as a
  card container ("a card inside a card is one step lighter").

## Registry versus deployed site

The registry JSON and the deployed bundle are the same CSS: of 1,343 selector
alternatives compared through the browser's CSS engine, none differs in meaning
(`node tools/drift.mjs`). The registry source is used because it is readable.
