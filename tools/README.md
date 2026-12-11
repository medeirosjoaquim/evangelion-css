# tools/ — how the library was checked against the live site

Everything here is development tooling. None of it ships in the package.

```
tools/
  ser.js            the recorder: serialises a rendered preview to static HTML (whitespace-faithful,
                    React-primitive internals removed) and snapshots the computed style of every element
  crawl.js          records every component page: markup, source tabs, API tables, notes   → tools/crawl/<theme>/batch-*.json
  overview.js       records the homepage dashboard                                          → tools/crawl/<theme>/overview.json
  overlays.js       records the open state of dialogs, popovers, selects, tooltips, toasts → tools/crawl/<theme>/overlays.json
  chunks.js         lists the stylesheets each route loads                                 → upstream/site-css/sheets.json
  gallery.mjs       renders every recorded preview with ONLY dist/ (the verification pages) → tools/verify/gallery-<theme>.html
  snapshot.js       the same computed-style snapshot, taken on a gallery page             → tools/verify/snap-<theme>.json
  mincheck.js       readable vs minified bundle, rule by rule as the browser parses them
  drift.mjs         registry source vs deployed bundle (prep / report) + drift-browser.js
  fetch_fonts.py    downloads the woff2 files and writes css/fonts.css + fonts/manifest.json
  cssutil.py        CSS tokenizer used by the Python helpers
  wiring-test.js    drives every recipe of examples/wiring.html in a browser and reports pass/fail per check
  kitchen-sink-test.js  drives examples/kitchen-sink.html the same way: themes, every wired control, the canvases, the takeover
  kitchen-sink-scan.js  layout scan of the same page in the three themes: horizontal overflow per section, empty stages, blank canvases
```

`scripts/labels.mjs` is the English-only pass: upstream fills sub-label slots with Japanese;
the generators run all recorded markup through `cleanHtml()`, and `noCJK()` refuses to write
a shipped file that still contains any. The recorded data in `tools/crawl/` and `upstream/`
is left verbatim.

`scripts/verify.mjs` does the comparison, `scripts/reformat.mjs` re-indents the
recorded markup (whitespace-preserving), `scripts/generate.mjs` derives
`examples/`, `demo/` and `docs/` from the same records.

## Re-recording the reference

The site picks its theme from the `eva-theme` cookie (`original`, `modern`, `mono`), so:

1. Serve the repository: `python3 -m http.server 8765`.
2. In Chrome (DevTools MCP here), open `https://www.ff.bio/robots.txt` (any same-origin page) and run `ser.js` once.
3. For each theme: set the cookie, run `crawl.js` with `window.__EVA = { queue: [urls], theme }` (7 pages per call), then `overview.js` and `overlays.js`; save `window.__EVA.out` to `tools/crawl/<theme>/`.
4. `node scripts/reformat.mjs`, `node tools/gallery.mjs`.
5. Open `http://127.0.0.1:8765/tools/verify/host.html`, run `ser.js`, then `snapshot.js` with `window.__VER = { url: '…/gallery-<theme>.html' }` per theme, saving to `tools/verify/snap-<theme>.json`.
6. `node scripts/verify.mjs`.

To re-check the recipes: open `examples/wiring.html` in Chrome and run `tools/wiring-test.js`
on the page (DevTools MCP: evaluate with that file as the source). To re-check the kitchen
sink: open `examples/kitchen-sink.html` and run `tools/kitchen-sink-test.js` the same way;
it rebuilds nothing, so run `node scripts/kitchen-sink.mjs` first.

`tools/crawl/` is about 60 MB (computed-style snapshots for three themes). It is
the evidence behind the README's verification claim; delete it if you do not
intend to re-run the comparison.

## Reading the verification output

```
═══ AMBER · 111 stages · 9900 elements compared
    strict mismatches: 0   layout-only: 97   equivalent spellings: 9900   docs-context only: 3   accepted (documented): 150
```

- **strict** — colour, type, borders, backgrounds, animation, display, position… must be identical.
- **layout-only** — pixel sizes derived from the box (`width`, `transform-origin`…); here they follow from the documented differences in `NOTICE.md`.
- **equivalent spellings** — `background-position` reads `0px` on the deployed site because its bundler writes `background: 0 0` for `transparent`.
- **docs-context only** — the three components that sit in a card container on the docs site.
- **accepted** — the segmented control's last item, which keeps a 1px border on the live site only because a hidden `<input>` is its `:last-child`.
