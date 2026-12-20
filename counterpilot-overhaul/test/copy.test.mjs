import { test } from "node:test";
import assert from "node:assert/strict";
import { COPY } from "../src/copy.mjs";
import { SEED_SUMMARY } from "../src/seed.mjs";
import { ledgerBalance, ledgerRow } from "../src/core.mjs";

test("copy v2 numbers bind to seed fields, labelled synthetic", () => {
  assert.equal(SEED_SUMMARY.synthetic, true);
  const all = JSON.stringify(COPY);
  for (const n of ["221.41", "248.32", "1,498.01", "50.1", "175"])
    assert.ok(all.includes(n), n);
  assert.match(COPY.trustLine, /Synthetic demo data/);
  assert.match(COPY.cashClose.formula, /cash_in = revenue/);
  assert.match(COPY.ledger.guardrail, /draft-only/);
  assert.match(COPY.margin.guardrail, /never auto-applied/);
});
test("signed ledger: payment negative, balance=sum as-is, display abs", () => {
  const entries = [{ amount: 100 }, { amount: -20.88 }, { amount: 50 }];
  assert.equal(ledgerBalance(entries), 129.12);
  assert.equal(ledgerRow("T. Berg", entries).balanceAbs, 129.12);
});
