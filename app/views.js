// View builders: deal cards, the detail page and the two-store comparisons.
// Every string from data.js is escaped before it reaches innerHTML.
import { money, discountPct, saving, checkedLabel, checkedShort, VERDICT_LABEL } from "./format.js";

export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function verdictBadge(verdict) {
  return `<span class="badge badge-verdict badge-${esc(verdict)}">${esc(VERDICT_LABEL[verdict] ?? verdict)}</span>`;
}

function flagNote(flag) {
  return flag ? `<p class="flag"><strong>Heads up:</strong> ${esc(flag)}</p>` : "";
}

function codeChip(code) {
  return code
    ? `<p class="code-line">Promo code: <code>${esc(code)}</code></p>`
    : "";
}

/** One big deal card for the catalog. */
export function dealCard(d) {
  const pct = discountPct(d.price, d.was);
  const save = saving(d.price, d.was);
  return `<article class="card" data-id="${esc(d.id)}">
    <div class="card-top">
      <span class="badge badge-pct">−${pct}%</span>
      ${verdictBadge(d.verdict)}
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>
    <p class="card-meta"><span class="store">${esc(d.store)}</span> · <span class="category">${esc(d.category)}</span></p>
    <p class="card-price">
      <span class="price-now">${money(d.price)}</span>
      <span class="price-was"><s>${money(d.was)}</s></span>
      <span class="price-save">Save ${money(save)}</span>
    </p>
    ${d.code ? `<p class="code-line">Code: <code>${esc(d.code)}</code></p>` : ""}
    ${flagNote(d.flag)}
    <p class="card-verified">
      <span class="check" aria-hidden="true">✓</span>
      Verified deal · checked ${esc(checkedShort(d.checked))}
    </p>
    <div class="card-actions">
      <a class="btn btn-primary" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(d.store)} ↗</a>
      <a class="btn btn-ghost" href="#/deal/${esc(d.id)}">Details</a>
    </div>
  </article>`;
}

/** Full detail page for one deal. */
export function dealDetail(d, otherInComparison) {
  const pct = discountPct(d.price, d.was);
  const save = saving(d.price, d.was);
  const other = otherInComparison
    ? (() => {
        const diff = Math.abs(otherInComparison.price - d.price);
        const side = (x, isWinner) => `<div class="compare-side ${isWinner ? "winner" : ""}">
          ${isWinner ? `<span class="badge badge-winner">Lowest price</span>` : `<span class="badge badge-loser">Costs ${money(diff)} more</span>`}
          <p class="compare-store">${esc(x.store)}</p>
          <p class="compare-price">${money(x.price)} <s>${money(x.was)}</s></p>
          <p class="compare-pct">−${discountPct(x.price, x.was)}% · save ${money(saving(x.price, x.was))}</p>
          <p class="compare-links"><a href="#/deal/${esc(x.id)}">Details</a> · <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(x.store)} ↗</a></p>
        </div>`;
        const first = d.price <= otherInComparison.price ? d : otherInComparison;
        const second = first === d ? otherInComparison : d;
        return `<section class="detail-compare" aria-label="Same product at another store">
        <h2>Same product, another store</h2>
        <div class="compare-grid">${side(first, true)}${side(second, false)}</div>
      </section>`;
      })()
    : "";
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">← All deals</a> / ${esc(d.category)} / ${esc(d.store)}</nav>
  <article class="detail">
    <div class="detail-head">
      <div class="card-top">
        <span class="badge badge-pct badge-big">−${pct}%</span>
        ${verdictBadge(d.verdict)}
      </div>
      <h1>${esc(d.title)}</h1>
      <p class="card-meta"><span class="store">${esc(d.store)}</span> · <span class="category">${esc(d.category)}</span></p>
    </div>
    <dl class="price-box">
      <div><dt>Sale price</dt><dd class="price-now price-big">${money(d.price)}</dd></div>
      <div><dt>Usual price</dt><dd><s>${money(d.was)}</s></dd></div>
      <div><dt>Discount</dt><dd><strong>−${pct}%</strong></dd></div>
      <div><dt>You save</dt><dd class="save-amount">${money(save)}</dd></div>
    </dl>
    <section class="detail-why" aria-label="Why this deal is worth it">
      <h2>Why it made the list</h2>
      <p>${esc(d.why)}</p>
    </section>
    ${flagNote(d.flag)}
    ${codeChip(d.code)}
    <dl class="fact-list">
      <div><dt>Checked</dt><dd>${esc(checkedLabel(d.checked))}</dd></div>
      <div><dt>Source</dt><dd>${esc(d.source)}</dd></div>
      <div><dt>Verdict</dt><dd>${esc(VERDICT_LABEL[d.verdict] ?? d.verdict)}</dd></div>
    </dl>
    <p class="detail-actions">
      <a class="btn btn-primary btn-large" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">Buy at ${esc(d.store)} ↗</a>
      <a class="btn btn-ghost" href="#/">← Back to all deals</a>
    </p>
    <p class="fineprint">Prices were checked on 27 Nov 2026 and can change. The store page is the final word — if the price moved, the deal is gone.</p>
  </article>
  ${other}`;
}

/** "Same product, two stores" — one side-by-side block per comparison. */
export function comparisonsSection(comparisons, byId) {
  const blocks = comparisons
    .map((c) => {
      const items = c.ids.map((id) => byId[id]).filter(Boolean);
      if (items.length < 2) return "";
      const [a, b] = items;
      const winner = a.price <= b.price ? a : b;
      const loser = winner === a ? b : a;
      const diff = loser.price - winner.price;
      const side = (d, isWinner) => `<div class="compare-side ${isWinner ? "winner" : ""}">
          ${isWinner ? `<span class="badge badge-winner">Lowest price</span>` : `<span class="badge badge-loser">Costs ${money(diff)} more</span>`}
          <p class="compare-store">${esc(d.store)}</p>
          <p class="compare-price">${money(d.price)} <s>${money(d.was)}</s></p>
          <p class="compare-pct">−${discountPct(d.price, d.was)}% · save ${money(saving(d.price, d.was))}</p>
          <p class="compare-links"><a href="#/deal/${esc(d.id)}">Details</a> · <a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(d.store)} ↗</a></p>
        </div>`;
      return `<section class="compare" aria-label="Same product at two stores: ${esc(c.title)}">
        <h2 class="compare-title">${esc(c.title)}</h2>
        <p class="compare-sub">Same product, two stores — the cheaper one wins.</p>
        <div class="compare-grid">${side(winner, true)}${side(loser, false)}</div>
      </section>`;
    })
    .join("");
  if (!blocks) return "";
  return `<section class="comparisons" aria-label="Same product, two stores">
    <h2>Same product, two stores</h2>
    ${blocks}
  </section>`;
}

export const EMPTY_STATE = `<div class="empty" role="status">
  <p class="empty-title">No deal matches.</p>
  <p>Try a different search word, or clear a filter.</p>
</div>`;
