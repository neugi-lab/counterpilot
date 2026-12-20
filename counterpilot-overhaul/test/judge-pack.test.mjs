import test from "node:test";
import assert from "node:assert/strict";
import { JUDGE_PACK as J } from "../src/judge-pack.mjs";
import { COPY } from "../src/copy.mjs";

test("judge pack verbatim invariants (Neto msg_10723)", () => {
  assert.equal(J.synthetic, true);
  const b = J.receivables_aging.buckets_usd;
  assert.equal(+(Object.values(b).reduce((a, x) => a + x, 0)).toFixed(2), 1498.01);
  assert.equal(J.reorder_risk.length, 6);
  for (const r of J.reorder_risk)
    assert.ok(r.planned_cover_days > r.actual_cover_days_14d, r.sku);
  assert.equal(J.honest_limits.length, 3);
});

test("judge-pack values reach every screen copy, planned never as fact", () => {
  const all = JSON.stringify(COPY);
  for (const n of ["2.04", "Stocks out before delivery arrives", "229.37", "109.42",
                   "recount before closing", "267.33", "not a forecast",
                   "locked +5% draft you approve"])
    assert.ok(all.includes(n), n);
  assert.ok(!all.includes("308.28")); // largest-tab stays off demo path
});
