// Pure formatting helpers — no DOM, no data imports.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** $1,299 / $19.99 / $5 — whole dollars without decimals, cents always two digits. */
export function money(n) {
  if (Number.isInteger(n)) return "$" + n.toLocaleString("en-US");
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Discount percent from sale price and usual price, rounded to a whole number. */
export function discountPct(price, was) {
  if (!was || was <= price) return 0;
  return Math.round((1 - price / was) * 100);
}

/** Dollars saved: usual price minus sale price. */
export function saving(price, was) {
  return Math.max(0, was - price);
}

function pad(n) {
  return String(n).padStart(2, "0");
}

/**
 * "27 Nov 2026, 13:15 WIB (06:15 UTC)" — checked timestamps are ISO UTC,
 * WIB is UTC+7. Both times are shown so nobody has to guess the timezone.
 */
export function checkedLabel(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const utc = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  const w = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const wib = `${w.getUTCDate()} ${MONTHS[w.getUTCMonth()]} ${w.getUTCFullYear()}, ${pad(w.getUTCHours())}:${pad(w.getUTCMinutes())}`;
  return `${wib} WIB (${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC)`;
}

/** Short form for cards: "27 Nov 2026, 13:15 WIB". */
export function checkedShort(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const w = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return `${w.getUTCDate()} ${MONTHS[w.getUTCMonth()]} ${w.getUTCFullYear()}, ${pad(w.getUTCHours())}:${pad(w.getUTCMinutes())} WIB`;
}

/** "45 deals" / "1 deal" / "12 deals match". */
export function countLabel(n, filtered) {
  const word = n === 1 ? "deal" : "deals";
  return filtered ? `${n} ${word} match` : `${n} ${word}`;
}

export const VERDICT_LABEL = {
  best: "Best price",
  strong: "Strong deal",
  solid: "Solid deal",
  routine: "Routine sale",
  rare: "Rare cut",
};
