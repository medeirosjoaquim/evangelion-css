# upstream/site-css — every stylesheet the docs site loads (verbatim)

Fetched on the crawl date from `https://www.ff.bio/_next/static/chunks/<hash>.css`.
`sheets.json` lists which of the five each of the 49 routes loads.

| local name | deployed chunk | bytes | sha256 | what it is |
|---|---|---:|---|---|
| `tailwind-base.css` | `1sw_iad8xxn91.css` | 69744 | `38e0437fcf612f43…` | Tailwind v4 theme/base/utilities (docs app), Inter + Newsreader faces, `.typeset` prose |
| `eva-base-and-docs.css` | `1qbm7pekpjiyj.css` | 98605 | `af6f1cfd03ea8366…` | EVA fonts, tokens + every control (evangelion.css), themes (evangelion-themes.css), dashboard composites, docs-site chrome |
| `eva-blocks.css` | `2q480z55d57x7.css` | 68772 | `0f03fd4cf43a3702…` | the telemetry blocks (charts, connectors, emergency, flow, hex field, meter, sync, system map, waveform) |
| `eva-alert-flash.css` | `3nexv6kc7vkqd.css` | 6321 | `73ee7d8ec8ea6562…` | Alert Flash, split out by the bundler |
| `vendor-xyflow.css` | `2m-rvkxv4b0ux.css` | 26946 | `ff696ba6fd7ab4ed…` | the `/flow` route chunk: React Flow's base stylesheet (`@layer xyflow`, MIT, xyflow) followed by the compiled Logic Flow rules |
