import test from "node:test";
import assert from "node:assert/strict";
import {
  reorderSuggestion, cashClose, marginProposal, decideMargin,
  ledgerReminder, ledgerBalance, makeReceipt, approvalReceipt,
} from "../src/core.mjs";

// Adversarial gate (overhaul 17 Dec 2026): malformed numbers must throw
// before any receipt exists, never produce NaN receipts.
test("validation: reorder rejects NaN/Infinity/negative stock and lead", () => {
  const base = { sku: "SOAP-BAR", stock: 15, dailySales: 6, leadDays: 4 };
  for (const bad of [
    { ...base, stock: NaN }, { ...base, stock: -1 },
    { ...base, dailySales: NaN }, { ...base, dailySales: Infinity },
    { ...base, leadDays: -1 }, { ...base, sku: "" }, { ...base, sku: 42 },
  ]) assert.throws(() => reorderSuggestion(bad));
  assert.equal(reorderSuggestion({ ...base, dailySales: 0 }), null);
});

test("validation: cash close and margin reject malformed money", () => {
  assert.throws(() => cashClose({ revenue: NaN, credit: 0, repayments: 0, countedCash: 0 }));
  assert.throws(() => cashClose({ revenue: 10, credit: -1, repayments: 0, countedCash: 0 }));
  assert.throws(() => marginProposal({ sku: "MILK-1L", cost: 0.9, price: 0, proposedPrice: 1.56 }));
  assert.throws(() => marginProposal({ sku: "MILK-1L", cost: -0.9, price: 1.49, proposedPrice: 1.56 }));
  assert.throws(() => marginProposal({ sku: "MILK-1L", cost: 0.9, price: 1.49, proposedPrice: Infinity }));
});

test("validation: margin decision is single-shot, draft only", () => {
  const p = marginProposal({ sku: "COLA", cost: 0.6, price: 1.2, proposedPrice: 1.35 });
  const decided = decideMargin(p, "approve");
  assert.throws(() => decideMargin(decided, "reject"));
  assert.throws(() => decideMargin(null, "approve"));
});

test("validation: ledger and receipt constructors fail closed", () => {
  assert.throws(() => ledgerReminder({ customer: "", balance: 10 }));
  assert.throws(() => ledgerReminder({ customer: "T. Berg", balance: NaN }));
  assert.throws(() => ledgerBalance("nope"));
  assert.throws(() => ledgerBalance([{ amount: NaN }]));
  assert.equal(ledgerBalance([{ amount: 100 }, { amount: -40 }]), 60);
  assert.throws(() => makeReceipt("", "detail"));
  assert.throws(() => makeReceipt("reorder", ""));
  assert.throws(() => approvalReceipt("reorder", null));
});
