# upstream/ — the untouched sources

Nothing in this directory is edited. `scripts/build.mjs` reads it and writes `css/` and `dist/`.

## `registry/` — the shadcn registry items

Fetched from `https://www.ff.bio/r/eva-*.json`. Each item lists the files the
shadcn CLI would copy into a project. The 21 controls (accordion, alert, badge,
button…) carry no files of their own — "the styles come with eva-ui" — so their
markup was recorded from the live docs instead (`tools/crawl/`).

| item | files |
|---|---|
| `eva-ui.json` | the base: `shell.tsx`, `theme.tsx`, `fonts.ts`, `sfx.ts`, `styles/index.ts`, **`styles/evangelion.css`**, **`styles/evangelion-themes.css`** |
| `eva-alert-flash.json` … `eva-system-map.json` (24 items) | one React component + one stylesheet each: `evangelion-{alert-flash,area-chart,charts,connectors,emergency,flow,hex-field,meter,sync,system-map,waveform}.css` |
| `eva-post.json` | the optional WebGPU post-processing layer (not used here) |
| `eva-all.json` | the list of the 24 telemetry items |

## `src/` — the same files, extracted

49 files extracted verbatim from the items above (`components/evangelion/…`).
The React components are kept for reference: they show how each state attribute
is driven and how the canvases are drawn.

## `site-css/` — what the deployed site loads

The five stylesheets the docs site serves, with a manifest of chunk names and
hashes (`site-css/README.md`, `site-css/sheets.json`). They are used for three
things the registry does not contain: the dashboard composites
(`eva-base-and-docs.css`), the docs `<body>` type context, and React Flow's base
stylesheet. `tools/drift.mjs` shows that, for everything else, the registry and
the deployed bundle are the same CSS.
