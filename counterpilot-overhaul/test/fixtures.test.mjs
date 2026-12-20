import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_FIXTURES as F } from "../src/fixtures.mjs";
import { COPY } from "../src/copy.mjs";
test("locked fixtures verbatim, cover/qty not derived from sales", () => {
  assert.equal(F.reorderFirst.cover_days, 2.5);
  assert.equal(F.reorderFirst.base_daily_units, 6);
  assert.equal(F.reorderFirst.qty, 42); // sales-derived would be 52
  assert.notEqual(F.reorderFirst.cover_days, 2.0);
  assert.equal(+(F.cashClose.revenue - F.cashClose.credit + F.cashClose.repayments).toFixed(2), F.cashClose.expected);
  assert.equal(+(F.cashClose.expected - F.cashClose.expenses).toFixed(2), F.cashClose.net);
  assert.equal(F.marginThinnest.autoApply, false);
});
test("screen rows wired to fixtures, no competing v2 demo numbers", () => {
  const all = JSON.stringify(COPY);
  for (const n of ["221.41","248.32","SOAP-BAR","2.5 days of planned cover","planned daily rate","order 42","188.29","planned rate","MILK-1L","38.3","1.56"])
    assert.ok(all.includes(n), n);
  assert.ok(!all.includes("227.45") && !all.includes("308.28")); // Ceto v3 msg_10147
  // Pre-guardrail reorder wording must not return (Ceto match msg_10168 P1).
  for (const banned of ["run out", "last 90 days", "days of cover left",
    "days until you run out", "at the current pace"])
    assert.ok(!all.toLowerCase().includes(banned), banned);
  assert.ok(!all.includes("{placeholder}") && !/\{(sku|stock|qty|expected|customer)\}/.test(all));
});
