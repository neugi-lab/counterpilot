// Turn 11 (18 Dec 2026, Oto msg_20261217_10886): approval envelope +
// deterministic Morning Brief priority. Pattern: CopilotKit Governed
// Action Approval UI — every card shows what / why / which policy /
// what happens next; verdict require_approval; approve runs at most
// once, reject changes nothing. Synthetic fixtures only, fail-closed.
import { DEMO_FIXTURES as F } from "./fixtures.mjs";

function req(cond, msg) { if (!cond) throw new Error(msg); }
function reqFinite(name, v) {
  req(typeof v === "number" && Number.isFinite(v), `${name} must be a finite number`);
  return v;
}

const ENVELOPES = Object.freeze({
  reorder: Object.freeze({
    actionId: "reorder", verdict: "require_approval",
    what: `Approve a draft reorder of ${F.reorderFirst.qty} x ${F.reorderFirst.sku} ($${F.reorderFirst.value.toFixed(2)}, synthetic)`,
    why: `${F.reorderFirst.cover_days} days of planned cover is below lead time ${F.reorderFirst.leadDays}d + 2d buffer`,
    policy: "Reorder rule: planned cover < lead + 2 -> draft qty = 7 days at planned rate; nothing is ordered",
    next: "Approve mints one hash-chained receipt; reject mints a reject receipt and changes nothing",
  }),
  margin: Object.freeze({
    actionId: "margin", verdict: "require_approval",
    what: `Approve the locked +${F.marginThinnest.draftChangePct}% draft for ${F.marginThinnest.sku} -> $${F.marginThinnest.proposedPrice.toFixed(2)} (synthetic)`,
    why: `${F.marginThinnest.sku} has the thinnest margin at ${F.marginThinnest.marginNowPct}%`,
    policy: "Price proposals are drafts for approve/reject — never auto-applied",
    next: "Approve mints one receipt, draft stays unapplied; reject leaves the price unchanged",
  }),
});

export function approvalEnvelope(actionId) {
  const e = ENVELOPES[actionId];
  req(e, `unknown approval action: ${String(actionId)}`);
  for (const k of ["what", "why", "policy", "next"])
    req(typeof e[k] === "string" && e[k].trim(), `envelope ${actionId} missing ${k}`);
  return e;
}

// Deterministic priority score, reasons shown — no black box.
// Inputs are fixture-verbatim; weights are labelled demo heuristics.
export function briefPriority({
  coverDays = F.reorderFirst.cover_days, leadDays = F.reorderFirst.leadDays,
  receivables = F.morningBrief.receivables, revenue7dAvg = F.morningBrief.revenue7dAvg,
  lowStockSkus = F.morningBrief.lowStockSkus,
} = {}) {
  reqFinite("coverDays", coverDays); reqFinite("leadDays", leadDays);
  reqFinite("receivables", receivables); reqFinite("revenue7dAvg", revenue7dAvg);
  reqFinite("lowStockSkus", lowStockSkus);
  req(revenue7dAvg > 0, "revenue7dAvg must be > 0");
  const stockUrgency = Math.max(0, (leadDays + 2 - coverDays)) * 10;
  const receivablesDays = receivables / revenue7dAvg;
  const receivablesPts = receivablesDays * 2;
  const lowStockPts = lowStockSkus * 1;
  const score = Math.round((stockUrgency + receivablesPts + lowStockPts) * 10) / 10;
  // Components carry their points so the shown breakdown re-sums to the
  // score (Ceto QA msg_20261217_10908 point 3): 35.0 + 12.1 + 6.0 = 53.1.
  const components = Object.freeze([
    Object.freeze({ key: "stock_urgency", points: Math.round(stockUrgency * 10) / 10, weight: 10, basis: "planned" }),
    Object.freeze({ key: "receivables", points: Math.round(receivablesPts * 10) / 10, weight: 2 }),
    Object.freeze({ key: "low_stock_skus", points: Math.round(lowStockPts * 10) / 10, weight: 1 }),
  ]);
  return Object.freeze({
    score, synthetic: true, components,
    reasons: Object.freeze([
      `stock urgency ${components[0].points.toFixed(1)} pts (planned cover ${coverDays}d vs lead+2 ${leadDays + 2}d, x10)`,
      `receivables ${components[1].points.toFixed(1)} pts (${receivablesDays.toFixed(2)} days of average revenue, x2)`,
      `low stock ${components[2].points.toFixed(1)} pts (${lowStockSkus} low-stock SKUs, x1)`,
    ]),
    label: "Demo priority heuristic (synthetic) — ordering aid, not a forecast",
  });
}
