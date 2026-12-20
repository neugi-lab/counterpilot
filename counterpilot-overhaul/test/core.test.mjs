import { test } from "node:test";
import assert from "node:assert/strict";
import { reorderSuggestion, approveReorder, cashClose, marginProposal, decideMargin, ledgerReminder } from "../src/core.mjs";
import { SCREENS, COMPONENTS, GUARDRAILS } from "../src/screens.mjs";

test("reorder fires only when cover < lead+2, qty = 7d cover", () => {
  const s = reorderSuggestion({ sku: "COLA", stock: 6, dailySales: 4, leadDays: 2 });
  assert.equal(s.qty, 28); // 7d at planned rate, stock not subtracted assert.equal(s.status, "draft");
  assert.equal(reorderSuggestion({ sku: "RICE", stock: 100, dailySales: 4, leadDays: 2 }), null);
});
test("approve reorder yields receipt, double-approve rejected", () => {
  const a = approveReorder(reorderSuggestion({ sku: "COLA", stock: 6, dailySales: 4, leadDays: 2 }));
  assert.match(a.receipt.id, /^rcpt_/); assert.equal(a.receipt.synthetic, true);
  assert.throws(() => approveReorder(a));
});
test("cash close reconciles cash_in = revenue - credit + repayments", () => {
  const c = cashClose({ revenue: 227.45, credit: 40, repayments: 12.5, countedCash: 199.95 });
  assert.equal(c.expected, 199.95); assert.equal(c.balanced, true);
  assert.equal(cashClose({ revenue: 100, credit: 0, repayments: 0, countedCash: 99 }).diff, -1);
});
test("margin proposal is draft, never auto-apply; decision receipts", () => {
  const p = marginProposal({ sku: "COLA", cost: 0.6, price: 1.2, proposedPrice: 1.35 });
  assert.equal(p.autoApply, false); assert.equal(p.marginNowPct, 50);
  assert.equal(decideMargin(p, "reject").status, "rejected");
  assert.throws(() => decideMargin(p, "maybe"));
});
test("ledger reminder draft-only, never sent", () => {
  const r = ledgerReminder({ customer: "T. Berg", balance: 308.28 });
  assert.equal(r.sent, false); assert.match(r.text, /308\.28/);
});
test("five screens, eight components, guardrails locked", () => {
  assert.equal(SCREENS.length, 5); assert.equal(COMPONENTS.length, 8);
  assert.equal(GUARDRAILS.syntheticDataOnly, true);
  assert.equal(GUARDRAILS.payments, false);
  for (const s of SCREENS) for (const c of s.components) assert.ok(COMPONENTS.includes(c), c);
});

test("reorder qty matches locked SOAP fixture 42 (Neto msg_10253 P1)", async () => {
  const { DEMO_FIXTURES: F } = await import("../src/fixtures.mjs");
  const r = F.reorderFirst;
  const s = reorderSuggestion({ sku: r.sku, stock: r.stock,
    dailySales: r.base_daily_units, leadDays: r.leadDays });
  assert.equal(s.coverDays, r.cover_days);
  assert.equal(s.qty, r.qty);
  assert.equal(approveReorder(s).receipt.detail.qty, 42);
});
