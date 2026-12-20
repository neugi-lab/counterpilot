// Screen copy v2 (Ceto msg_20261216_10119/10132) wired to locked demo
// fixtures (Neto msg_20261216_10140, Oto msg_20261216_10150 pt2).
// Demo-path numbers come only from fixtures.mjs verbatim; seed-only
// numbers (227.45 avg, 308.28 largest tab) are off the demo path (Ceto v3).
import { SEED_SUMMARY as S } from "./seed.mjs";
import { DEMO_FIXTURES as F } from "./fixtures.mjs";
import { JUDGE_PACK as J } from "./judge-pack.mjs";
import { COMPETITOR_PACK as CP } from "./competitor-pack.mjs";
import { approvalEnvelope, briefPriority } from "./approval-envelope.mjs";
const BP = briefPriority(); const ENV = approvalEnvelope("reorder");
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const R = F.reorderFirst, C = F.cashClose, M = F.marginThinnest, B = F.morningBrief;
// Judge-pack enrichment (Neto msg_10718/10723): actual 14-day cover,
// aging, variance bands, margin contribution — verbatim values only,
// planned cover never presented as fact. Final copy wording: Ceto.
const JR = J.reorder_risk.find((r) => r.sku === R.sku);
const BPA = briefPriority({ coverDays: JR.actual_cover_days_14d }); // sensitivity on actual cover, shown on screen (Neto/Ceto QA Turn 15)
const sumExpr = (b) => `${b.components.map((c) => c.points.toFixed(1)).join(" + ")} = ${b.score.toFixed(1)}`;
const AG = J.receivables_aging.buckets_usd;
const JM = J.margin_contribution_30d.find((r) => r.sku === M.sku);
const UC = J.urgency_counts;
export const COPY = Object.freeze({
  trustLine: "Synthetic demo data. No login, no payments, no real customer data.",
  morningBrief: { title: "Morning Brief", cardTitle: "At a glance", lines: [
    `Yesterday ${usd(B.revenueYesterday)} · 7-day average ${usd(B.revenue7dAvg)} (synthetic)`,
    `Receivables: ${usd(B.receivables)} across ${S.creditCustomers} credit customers`,
    `${B.lowStockSkus} SKUs low on stock · 7-day gross margin ${B.grossMargin7dPct}%`,
    `Reorder risk (actual 14-day cover): ${UC.stockout_before_arrival} Stocks out before delivery arrives · ${UC.arrives_with_under_1d_buffer} Arrives with under 1 day to spare · ${UC.covered_until_arrival} Covered until delivery`,
    `Working capital tied up: ${usd(CP.working_capital.tied_up_usd)} (inventory ${usd(CP.working_capital.inventory_usd)} + receivables ${usd(CP.working_capital.receivables_usd)}) = ${CP.working_capital.total_tied_up_days_of_revenue} days of revenue (receivables alone ${CP.working_capital.receivables_days_of_revenue} days; synthetic)`,
    `Limit: actual cover is a 14-day mean, not a forecast (synthetic)`,
    `Priority score ${BP.score} (synthetic demo heuristic): ${sumExpr(BP)} — ${BP.reasons.join(" · ")}`,
    `Sensitivity on actual cover ${JR.actual_cover_days_14d}d (14-day mean): stock ${BPA.components[0].points.toFixed(1)} pts, total ${BPA.score.toFixed(1)} (${sumExpr(BPA)}; synthetic heuristic, not a forecast)`,
    `Next approval: What: ${ENV.what}. Why: ${ENV.why}. Policy: ${ENV.policy}. Next: ${ENV.next}.`,
  ]},
  reorder: { title: "Reorder Tap-Approve",
    // Planned-rate guardrail (Neto audit msg_10161, Ceto match msg_10168):
    // cover/qty use the planned daily rate, never claimed as actual sales pace.
    rule: "Suggested when days of planned cover < lead time + 2 days; quantity = 7 days at the planned daily rate.",
    approve: "Approve reorder",
    history: `${S.reorderReceipts} reorder receipts in synthetic history · actual cover ${JR.actual_cover_days_14d}d vs planned ${JR.planned_cover_days}d (planned overstates by ${JR.cover_overstatement_days}d) · draft is ${JR.qty_shortfall_vs_actual} units under actual-rate need · stockout-before-arrival risk ${CP.stockout_probability_pct[R.sku].toFixed(1)}% (Normal approx.) · ${CP.soap_cover_band_14d.label} · also EGGS-12 ${CP.stockout_probability_pct['EGGS-12']}% · OIL-1L ${CP.stockout_probability_pct['OIL-1L']}% · MILK-1L ${CP.stockout_probability_pct['MILK-1L'].toFixed(1)}%`,
    row: `${R.sku} · stock ${R.stock} · ${R.cover_days} days of planned cover · actual cover ${JR.actual_cover_days_14d}d (14-day mean) · lead ${R.leadDays}d · order ${R.qty} · ${usd(R.value)} (planned rate)`,
  },
  ledger: { title: "Customer Ledger", approve: "Draft reminder",
    largest: `Receivables ${usd(B.receivables)} across ${S.creditCustomers} credit customers`,
    guardrail: "Reminders are draft-only — nothing is sent.",
    row: `Signed entries: payments negative, balance = sum as-is, shown absolute. Aging (FIFO): 0–7d ${usd(AG["0_7d"])} · 8–30d ${usd(AG["8_30d"])} · 31–60d ${usd(AG["31_60d"])} · over 60d ${usd(AG.over_60d)} · collection priority (draft-only, not a payment probability): #1 ${CP.collection_priority.rank1.customer} ${usd(CP.collection_priority.rank1.balance)}/${CP.collection_priority.rank1.age_days}d ahead of the largest balance once age-weighted`,
  },
  cashClose: { title: "Cash Close", approve: "Close day",
    formula: "cash_in = revenue − credit + repayments",
    row: `${usd(C.revenue)} − ${usd(C.credit)} + ${usd(C.repayments)} = expected ${usd(C.expected)} · net ${usd(C.net)} after expenses ${usd(C.expenses)} · variance ±$5 recount before closing, ±$10 investigate`, 
  },
  margin: { title: "Margin Explorer", approve: "Approve locked draft +5%",
    sliderLabel: "Simulation slider — exploring only. It does not change the locked +5% draft you approve.", draftChangePct: M.draftChangePct,
    guardrail: "Price proposals are drafts for approve/reject — never auto-applied.",
    row: `${M.sku} · thinnest margin ${M.marginNowPct}% · draft +${M.draftChangePct}% → ${usd(M.proposedPrice)} · 30-day gross profit ${usd(JM.gross_profit_30d_usd)} (${JM.share_of_gross_profit_30d_pct}% of total)`, 
  },
  // Final labels Ceto msg_20261216_10758 / file_20261216_4432, verbatim.
  labels: Object.freeze({
    receiptHelper: "Approved drafts leave a receipt in the audit log. Nothing is ordered or sent.",
    reject: "Reject draft",
    rejectReceipt: "Rejected. The locked +5% draft was not applied. Nothing changed.",
    exportLog: "Export audit log",
    exportHelper: "Exports the receipts saved in this demo. Demo data only.",
    reset: "Reset demo",
    resetConfirm: "Reset clears the receipts saved in this demo.",
    honestLimits: Object.freeze([...J.honest_limits]), // competitor limits labelled inline at point of use; footer stays Ceto-verbatim
  }),
});
