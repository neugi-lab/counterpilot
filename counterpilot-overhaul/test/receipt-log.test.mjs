import test from "node:test";
import assert from "node:assert/strict";
import {
  createReceiptLog, appendReceipt, summarizeReceiptLog, exportReceiptLog,
} from "../src/receipt-log.mjs";
import { approvalReceipt } from "../src/core.mjs";
import { DEMO_FIXTURES } from "../src/fixtures.mjs";

test("receipt log: appends across screens in order, immutable", () => {
  const empty = createReceiptLog();
  const r1 = approvalReceipt("reorder", DEMO_FIXTURES);
  const r2 = approvalReceipt("cash-close", DEMO_FIXTURES);
  const log = appendReceipt(appendReceipt(empty, r1), r2);
  assert.equal(empty.length, 0);
  assert.deepEqual(log.map((r) => r.id), [r1.id, r2.id]);
  assert.ok(Object.isFrozen(log));
  assert.deepEqual(summarizeReceiptLog(log), {
    total: 2, byKind: { reorder: 1, "cash-close": 1 }, latestId: r2.id,
  });
});

test("receipt log: same receipt id is idempotent, no double audit entry", () => {
  const r = approvalReceipt("reminder-draft", DEMO_FIXTURES);
  const once = appendReceipt(createReceiptLog(), r);
  assert.equal(appendReceipt(once, r), once);
  assert.equal(summarizeReceiptLog(once).total, 1);
});

test("receipt log: invalid or non-synthetic receipts fail closed", () => {
  const log = createReceiptLog();
  assert.throws(() => appendReceipt(log, null));
  assert.throws(() => appendReceipt(log, { id: "x", kind: "reorder", detail: "d", at: "t", synthetic: false }));
  assert.throws(() => appendReceipt(log, { id: "", kind: "reorder", detail: "d", at: "t", synthetic: true }));
  assert.throws(() => appendReceipt("nope", approvalReceipt("reorder", DEMO_FIXTURES)));
  assert.equal(log.length, 0);
});

test("receipt log: export is parseable JSON carrying synthetic flag + totals", () => {
  const log = appendReceipt(createReceiptLog(), approvalReceipt("price-proposal", DEMO_FIXTURES));
  const parsed = JSON.parse(exportReceiptLog(log));
  assert.equal(parsed.synthetic, true);
  assert.equal(parsed.total, 1);
  assert.equal(parsed.receipts[0].kind, "price-proposal");
});
