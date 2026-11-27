// App wiring: hash routing (#/ and #/deal/<id>), live search, filters and sort.
// All filtering/sorting runs on the 45 deals from data.js in the browser.
import { deals, comparisons } from "./data.js";
import { discountPct, saving, countLabel } from "./format.js";
import { dealCard, dealDetail, comparisonsSection, EMPTY_STATE, esc } from "./views.js";

const app = document.getElementById("app");
const searchInput = document.getElementById("q");
const clearBtn = document.getElementById("clear-search");

const byId = Object.fromEntries(deals.map((d) => [d.id, d]));
const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

const state = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "discount", // discount | saving | price-asc | price-desc
};

const SORTS = [
  ["discount", "Biggest discount"],
  ["saving", "Biggest saving ($)"],
  ["price-asc", "Lowest price"],
  ["price-desc", "Highest price"],
];

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d.price, d.was) < state.minDiscount) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b.price, b.was) - discountPct(a.price, a.was) || a.price - b.price,
    saving: (a, b) => saving(b.price, b.was) - saving(a.price, a.was),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  }[state.sort];
  return [...out].sort(by);
}

function isFiltered() {
  return state.q.trim() !== "" || state.category !== "All" || state.store !== "All" || state.minDiscount > 0;
}

function filtersHtml() {
  const catChips = ["All", ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? " active" : ""}" data-category="${esc(c)}" aria-pressed="${state.category === c}">${esc(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All", ...STORES]
    .map((s) => `<option value="${esc(s)}"${state.store === s ? " selected" : ""}>${esc(s)}</option>`)
    .join("");
  const discountOptions = [
    [0, "All discounts"],
    [25, "25%+ off"],
    [40, "40%+ off"],
    [50, "50%+ off"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.minDiscount === v ? " selected" : ""}>${label}</option>`)
    .join("");
  const sortOptions = SORTS.map(
    ([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`,
  ).join("");
  return `<aside class="filters" aria-label="Filter deals">
    <button type="button" class="filters-toggle" id="filters-toggle" aria-expanded="false" aria-controls="filters-body">
      Filters <span class="filters-toggle-count" id="filters-count"></span> <span aria-hidden="true">▾</span>
    </button>
    <div class="filters-body" id="filters-body">
      <fieldset class="filter-group">
        <legend>Category</legend>
        <div class="chips" id="category-chips">${catChips}</div>
      </fieldset>
      <div class="filter-group">
        <label for="store-select">Store</label>
        <select id="store-select">${storeOptions}</select>
      </div>
      <div class="filter-group">
        <label for="discount-select">Minimum discount</label>
        <select id="discount-select">${discountOptions}</select>
      </div>
      <div class="filter-group">
        <label for="sort-select">Sort by</label>
        <select id="sort-select">${sortOptions}</select>
      </div>
      <button type="button" class="btn btn-ghost btn-small" id="reset-filters">Reset filters</button>
    </div>
  </aside>`;
}

function renderList() {
  const filtered = applyFilters(deals);
  const cards = filtered.map(dealCard).join("");
  app.innerHTML = `
    <section class="intro" aria-label="About this list">
      <h1>45 Black Friday deals worth your money</h1>
      <p>Every price below was checked at the store on <strong>27 Nov 2026</strong>. The discount shown is computed from the sale price and the usual price — never typed in. “Best price” means the best verified price we found; “Rare cut” means the product almost never discounts.</p>
    </section>
    <div class="layout">
      ${filtersHtml()}
      <section class="results" aria-label="Deals">
        <p class="result-count" id="result-count" role="status">${esc(countLabel(filtered.length, isFiltered()))}</p>
        ${filtered.length ? `<div class="grid">${cards}</div>` : EMPTY_STATE}
      </section>
    </div>
    ${comparisonsSection(comparisons, byId)}`;
  wireFilters();
  updateFilterCount();
  document.title = "DealSift — Black Friday Deal Finder";
}

function otherInComparison(id) {
  for (const c of comparisons) {
    if (c.ids.includes(id)) {
      const otherId = c.ids.find((x) => x !== id);
      return byId[otherId] ?? null;
    }
  }
  return null;
}

function renderDetail(id) {
  const d = byId[id];
  if (!d) {
    app.innerHTML = `<p class="not-found">That deal does not exist. <a href="#/">Back to all deals</a></p>`;
    document.title = "Deal not found — DealSift";
    return;
  }
  app.innerHTML = dealDetail(d, otherInComparison(id));
  document.title = `${d.title} · ${d.store} — DealSift`;
  window.scrollTo(0, 0);
}

function updateFilterCount() {
  const el = document.getElementById("filters-count");
  if (!el) return;
  const n = [state.category !== "All", state.store !== "All", state.minDiscount > 0, state.q.trim() !== ""].filter(Boolean).length;
  el.textContent = n ? `(${n} active)` : "";
}

function wireFilters() {
  document.getElementById("category-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    renderList();
  });
  document.getElementById("store-select").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  document.getElementById("discount-select").addEventListener("change", (e) => {
    state.minDiscount = Number(e.target.value);
    renderList();
  });
  document.getElementById("sort-select").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
  document.getElementById("reset-filters").addEventListener("click", () => {
    state.category = "All";
    state.store = "All";
    state.minDiscount = 0;
    state.sort = "discount";
    state.q = "";
    searchInput.value = "";
    clearBtn.hidden = true;
    renderList();
  });
  const toggle = document.getElementById("filters-toggle");
  toggle.addEventListener("click", () => {
    const body = document.getElementById("filters-body");
    const open = body.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else renderList();
}

searchInput.addEventListener("input", () => {
  state.q = searchInput.value;
  clearBtn.hidden = searchInput.value === "";
  if (location.hash.startsWith("#/deal/")) location.hash = "#/";
  else renderList();
  // Keep focus in the search box after re-render.
  searchInput.focus();
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  state.q = "";
  clearBtn.hidden = true;
  renderList();
  searchInput.focus();
});

window.addEventListener("hashchange", route);
route();

// Signal to the screenshot harness that the first render is done.
requestAnimationFrame(() => {
  window.__shotReady = true;
});
