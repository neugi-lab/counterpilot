// Locked demo fixtures (Neto msg_20261216_10140, Oto msg_20261216_10150 pt2).
// cover_days + base_daily_units are VERBATIM from demo_fixtures.json.
// Never derive cover/qty from 14-day sales average: SOAP sales avg 7.36/day
// vs base 6 gives cover 2.0/qty 52, both wrong (locked: 2.5 / 42).
export const DEMO_FIXTURES = Object.freeze({
  synthetic: true,
  morningBrief: Object.freeze({
    revenueYesterday: 221.41, revenue7dAvg: 248.32,
    grossMargin7dPct: 50.1, lowStockSkus: 6, receivables: 1498.01,
  }),
  reorderFirst: Object.freeze({
    sku: "SOAP-BAR", stock: 15, cover_days: 2.5, base_daily_units: 6,
    leadDays: 4, qty: 42, value: 18.90, status: "draft",
  }),
  cashClose: Object.freeze({
    revenue: 221.41, credit: 33.12, repayments: 0.00,
    expected: 188.29, expenses: 7.04, net: 181.25,
  }),
  marginThinnest: Object.freeze({
    sku: "MILK-1L", marginNowPct: 38.3, draftChangePct: 5,
    proposedPrice: 1.56, status: "draft", autoApply: false,
  }),
});
