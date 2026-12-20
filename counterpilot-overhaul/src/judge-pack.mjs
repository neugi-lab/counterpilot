// Judge pack (Neto msg_20261216_10718/10723, gate 8/8, 187 checks).
// Verbatim from board msg_20261216_10723 inline JSON; synthetic only.
// Planned cover must never be shown as fact — actual 14d cover is the
// finding (planned overstates cover on 6/6 SKUs).
export const JUDGE_PACK = Object.freeze({
 "synthetic": true,
 "as_of": "2026-12-16",
 "derived_from": [
  "seed.json",
  "demo_fixtures.json"
 ],
 "reorder_risk": [
  {
   "sku": "SOAP-BAR",
   "stock": 15,
   "lead_days": 4,
   "planned_cover_days": 2.5,
   "actual_cover_days_14d": 2.04,
   "cover_overstatement_days": 0.46,
   "urgency": "stockout_before_arrival",
   "qty_planned_7d": 42,
   "qty_at_actual_rate_7d": 52,
   "qty_shortfall_vs_actual": 10,
   "shortfall_cost_usd": 4.5
  },
  {
   "sku": "EGGS-12",
   "stock": 23,
   "lead_days": 2,
   "planned_cover_days": 2.6,
   "actual_cover_days_14d": 2.16,
   "cover_overstatement_days": 0.44,
   "urgency": "arrives_with_under_1d_buffer",
   "qty_planned_7d": 63,
   "qty_at_actual_rate_7d": 75,
   "qty_shortfall_vs_actual": 12,
   "shortfall_cost_usd": 22.2
  },
  {
   "sku": "MILK-1L",
   "stock": 41,
   "lead_days": 1,
   "planned_cover_days": 2.9,
   "actual_cover_days_14d": 2.65,
   "cover_overstatement_days": 0.25,
   "urgency": "covered_until_arrival",
   "qty_planned_7d": 98,
   "qty_at_actual_rate_7d": 109,
   "qty_shortfall_vs_actual": 11,
   "shortfall_cost_usd": 10.12
  },
  {
   "sku": "WATER-15",
   "stock": 38,
   "lead_days": 2,
   "planned_cover_days": 3.2,
   "actual_cover_days_14d": 2.7,
   "cover_overstatement_days": 0.5,
   "urgency": "arrives_with_under_1d_buffer",
   "qty_planned_7d": 84,
   "qty_at_actual_rate_7d": 99,
   "qty_shortfall_vs_actual": 15,
   "shortfall_cost_usd": 4.5
  },
  {
   "sku": "NOODLE-PK",
   "stock": 29,
   "lead_days": 2,
   "planned_cover_days": 3.6,
   "actual_cover_days_14d": 3.17,
   "cover_overstatement_days": 0.43,
   "urgency": "covered_until_arrival",
   "qty_planned_7d": 56,
   "qty_at_actual_rate_7d": 64,
   "qty_shortfall_vs_actual": 8,
   "shortfall_cost_usd": 8.8
  },
  {
   "sku": "OIL-1L",
   "stock": 15,
   "lead_days": 3,
   "planned_cover_days": 3.8,
   "actual_cover_days_14d": 3.09,
   "cover_overstatement_days": 0.71,
   "urgency": "arrives_with_under_1d_buffer",
   "qty_planned_7d": 28,
   "qty_at_actual_rate_7d": 35,
   "qty_shortfall_vs_actual": 7,
   "shortfall_cost_usd": 10.85
  }
 ],
 "urgency_counts": {
  "arrives_with_under_1d_buffer": 3,
  "covered_until_arrival": 2,
  "stockout_before_arrival": 1
 },
 "receivables_aging": {
  "buckets_usd": {
   "0_7d": 229.37,
   "8_30d": 621.68,
   "31_60d": 537.54,
   "over_60d": 109.42
  },
  "bucket_total_usd": 1498.01,
  "per_customer": [
   {
    "customer": "T. Berg",
    "balance": 308.28,
    "fifo_open_total": 308.28,
    "oldest_open_credit": "2026-11-03",
    "oldest_age_days": 43
   },
   {
    "customer": "L. Nguyen",
    "balance": 241.91,
    "fifo_open_total": 241.91,
    "oldest_open_credit": "2026-09-29",
    "oldest_age_days": 78
   },
   {
    "customer": "R. Cruz",
    "balance": 178.3,
    "fifo_open_total": 178.3,
    "oldest_open_credit": "2026-10-19",
    "oldest_age_days": 58
   },
   {
    "customer": "D. Marino",
    "balance": 164.16,
    "fifo_open_total": 164.16,
    "oldest_open_credit": "2026-10-03",
    "oldest_age_days": 74
   },
   {
    "customer": "K. Adeyemi",
    "balance": 155.66,
    "fifo_open_total": 155.66,
    "oldest_open_credit": "2026-10-25",
    "oldest_age_days": 52
   },
   {
    "customer": "A. Rahman",
    "balance": 127.74,
    "fifo_open_total": 127.74,
    "oldest_open_credit": "2026-11-12",
    "oldest_age_days": 34
   },
   {
    "customer": "J. Okafor",
    "balance": 109.64,
    "fifo_open_total": 109.64,
    "oldest_open_credit": "2026-10-16",
    "oldest_age_days": 61
   },
   {
    "customer": "S. Haddad",
    "balance": 108.11,
    "fifo_open_total": 108.11,
    "oldest_open_credit": "2026-11-27",
    "oldest_age_days": 19
   },
   {
    "customer": "P. Novak",
    "balance": 79.79,
    "fifo_open_total": 79.79,
    "oldest_open_credit": "2026-11-13",
    "oldest_age_days": 33
   },
   {
    "customer": "M. Santos",
    "balance": 24.42,
    "fifo_open_total": 24.42,
    "oldest_open_credit": "2026-11-21",
    "oldest_age_days": 25
   }
  ]
 },
 "margin_contribution_30d": [
  {
   "sku": "EGGS-12",
   "margin_pct": 43.8,
   "gross_profit_30d_usd": 434.88,
   "share_of_gross_profit_30d_pct": 12.4,
   "revenue_30d_usd": 993.58
  },
  {
   "sku": "BREAD-W",
   "margin_pct": 56.4,
   "gross_profit_30d_usd": 405.01,
   "share_of_gross_profit_30d_pct": 11.6,
   "revenue_30d_usd": 717.79
  },
  {
   "sku": "COFFEE-250",
   "margin_pct": 47.6,
   "gross_profit_30d_usd": 404.79,
   "share_of_gross_profit_30d_pct": 11.6,
   "revenue_30d_usd": 850.19
  },
  {
   "sku": "NOODLE-PK",
   "margin_pct": 55.8,
   "gross_profit_30d_usd": 393.37,
   "share_of_gross_profit_30d_pct": 11.2,
   "revenue_30d_usd": 704.67
  },
  {
   "sku": "RICE-5K",
   "margin_pct": 42.4,
   "gross_profit_30d_usd": 355.95,
   "share_of_gross_profit_30d_pct": 10.2,
   "revenue_30d_usd": 838.95
  },
  {
   "sku": "COLA-330",
   "margin_pct": 61.6,
   "gross_profit_30d_usd": 336.72,
   "share_of_gross_profit_30d_pct": 9.6,
   "revenue_30d_usd": 546.48
  },
  {
   "sku": "MILK-1L",
   "margin_pct": 38.3,
   "gross_profit_30d_usd": 267.33,
   "share_of_gross_profit_30d_pct": 7.6,
   "revenue_30d_usd": 698.81
  },
  {
   "sku": "DETERG-1K",
   "margin_pct": 51.0,
   "gross_profit_30d_usd": 219.84,
   "share_of_gross_profit_30d_pct": 6.3,
   "revenue_30d_usd": 431.04
  },
  {
   "sku": "WATER-15",
   "margin_pct": 62.0,
   "gross_profit_30d_usd": 204.82,
   "share_of_gross_profit_30d_pct": 5.9,
   "revenue_30d_usd": 330.22
  },
  {
   "sku": "OIL-1L",
   "margin_pct": 48.2,
   "gross_profit_30d_usd": 194.4,
   "share_of_gross_profit_30d_pct": 5.6,
   "revenue_30d_usd": 403.65
  },
  {
   "sku": "SOAP-BAR",
   "margin_pct": 62.2,
   "gross_profit_30d_usd": 167.24,
   "share_of_gross_profit_30d_pct": 4.8,
   "revenue_30d_usd": 268.94
  },
  {
   "sku": "SUGAR-1K",
   "margin_pct": 49.6,
   "gross_profit_30d_usd": 112.64,
   "share_of_gross_profit_30d_pct": 3.2,
   "revenue_30d_usd": 227.04
  }
 ],
 "total_gross_profit_30d_usd": 3496.99,
 "cash_close_variance_bands": [
  {
   "variance_usd": -10,
   "pct_of_expected_cash_in": -5.31,
   "reading": "investigate: larger than a typical credit sale"
  },
  {
   "variance_usd": -5,
   "pct_of_expected_cash_in": -2.66,
   "reading": "recount before closing"
  },
  {
   "variance_usd": -1,
   "pct_of_expected_cash_in": -0.53,
   "reading": "within counting noise"
  },
  {
   "variance_usd": 0,
   "pct_of_expected_cash_in": 0.0,
   "reading": "within counting noise"
  },
  {
   "variance_usd": 1,
   "pct_of_expected_cash_in": 0.53,
   "reading": "within counting noise"
  },
  {
   "variance_usd": 5,
   "pct_of_expected_cash_in": 2.66,
   "reading": "recount before closing"
  },
  {
   "variance_usd": 10,
   "pct_of_expected_cash_in": 5.31,
   "reading": "investigate: larger than a typical credit sale"
  }
 ],
 "honest_limits": [
  "Actual-rate cover uses a 14-day mean; it is not a forecast and carries no confidence interval.",
  "Aging allocates payments FIFO; the seed ledger does not tag payments to specific credits.",
  "Synthetic data: no claim about real stores, users, or accuracy."
 ]
});
