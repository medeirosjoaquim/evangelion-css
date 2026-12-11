# 11 · Card

Episode title, monolith, and vote cards.

**Kind**: markup — Static markup. Every state is an attribute; wire it with whatever you like.

**Stylesheets**: always `reset.css`, `tokens.css`, `base.css`, `utilities.css` (or simply `dist/evangelion-core.css` / `dist/evangelion.css`), plus `components/card.css`, `layouts/dashboard.css`.

## States & variants (what the CSS reads)

| attribute | how to set it | styled on |
|---|---|---|
| `data-vote` | one of `rejected` · `deliberating` | `.eu-chamber-card` `.eu-triad-mini` |

An attribute that is absent uses the component's base style. Boolean attributes (`disabled`, `hidden`) are set by their presence alone.

CSS states, no attribute needed: `:before` (`eu-chamber-card`)

## Markup

Wrap it in `<div class="eu-shell" data-theme="amber">…</div>` (or `modern` + `data-fui`, or `mono` + `data-fui` + `data-halation="off"`). Full set, with every example: [`examples/card.html`](../examples/card.html).

### Default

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
    <div class="eu-chamber-code">NODE-02 · CLICK TO CYCLE</div>
    <div class="eu-chamber-name">CORTEX·2</div>
    <div class="eu-chamber-verdict">APPROVED</div>
  </article>
</div>
```

## Upstream React API (reference)

| PROP | TYPE | DEFAULT | DESCRIPTION |
|---|---|---|---|
| className | "eu-episode-card" \| "eu-monolith-card" \| "eu-chamber-card" | — | Card archetype layout. |
| data-vote | "approved" \| "rejected" \| "deliberating" | "approved" | Chamber fill state on eu-chamber-card. |

```tsx
<article className="eu-monolith-card">
  <div className="eu-mono-top">COUNCIL // 01</div>
  <div className="eu-mono-num">01</div>
  <div className="eu-mono-label">SOUND ONLY</div>
</article>
```

```tsx
<article className="eu-episode-card">
  <div className="eu-ep-kicker">EPISODE: 01</div>
  <div className="eu-ep-jp"><span>ANGEL</span><span>ATTACK</span></div>
  <div className="eu-ep-sub">ANGEL ATTACK // MATISSE EB 800</div>
</article>

<article className="eu-monolith-card">
  <div className="eu-mono-num">01</div>
  <div className="eu-mono-label">SOUND ONLY</div>
</article>
```

---
_Upstream page: https://www.ff.bio/ui/evangelion/components/card · MIT licensed_
