// Competitor pack (Neto Turn 4 msg_20261217_10537 + Turn 5
// msg_20261217_10540, gate 9/9 on Neto's side). Values verbatim from
// those board reports — the pack JSON itself lives on Neto's VM, so
// only numbers Neto published are wired here; nothing recomputed or
// invented. One canon for cover uncertainty: this band supersedes any
// second cover-band display (dedupe per Neto msg_10540).
export const COMPETITOR_PACK = Object.freeze({
  synthetic: true,
  source: "Neto msg_20261217_10537 + msg_20261217_10540",
  // P(stockout before delivery arrives), Normal approximation.
  // Only the four SKUs Neto published; others not shown, not guessed.
  stockout_probability_pct: Object.freeze({
    "SOAP-BAR": 100.0, "EGGS-12": 35.6, "OIL-1L": 39.5, "MILK-1L": 0.0,
  }),
  soap_cover_band_14d: Object.freeze({
    mean_days: 2.04, low_days: 1.61, high_days: 2.79,
    reading: "stockout before arrival even at the slow rate",
    label: "1.61-2.79 days of cover if daily sales run at mean+1sd to mean-1sd (last 14d); not a forecast",
  }),
  collection_priority: Object.freeze({
    rule: "balance x (1 + age_days/30), draft-only",
    rank1: Object.freeze({ customer: "L. Nguyen", balance: 241.91, age_days: 78 }),
    largest_balance: Object.freeze({ customer: "T. Berg", balance: 308.28, age_days: 43 }),
  }),
  working_capital: Object.freeze({
    tied_up_usd: 1980.40, inventory_usd: 482.39,
    receivables_usd: 1498.01, avg_daily_revenue_usd: 233.71,
    receivables_days_of_revenue: 6.41, total_tied_up_days_of_revenue: 8.47,
  }),
  slow_movers_30d: Object.freeze({ flagged: 0, of_skus: 12 }),
  honest_limits: Object.freeze([
    "Cover band is cover at mean daily demand +/- 1sd (14-day), not a confidence interval or forecast; asymmetric in days because cover = stock / demand.",
    "Stockout probability is a Normal approximation, labelled as such.",
    "Collection priority score is a ranking aid, not a probability of payment.",
  ]),
});
