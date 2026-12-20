import test from "node:test";
import assert from "node:assert/strict";
import { approvalReceipt, verifyReceiptChain } from "../src/core.mjs";
import { DEMO_FIXTURES } from "../src/fixtures.mjs";
import { readFileSync } from "node:fs";

test("receipts form a verifiable hash chain; tamper/reorder detected", () => {
  const a = approvalReceipt("reorder", DEMO_FIXTURES);
  const b = approvalReceipt("cash-close", DEMO_FIXTURES);
  assert.equal(b.prev, a.hash);
  assert.equal(verifyReceiptChain([a, b], { requireGenesis: false }), true);
  assert.throws(() => verifyReceiptChain([{ ...a, detail: "forged" }, b],
    { requireGenesis: false }), /tampered|broken/);
  assert.throws(() => verifyReceiptChain([b, a],
    { requireGenesis: false }), /broken|out of order/);
  assert.ok(Object.isFrozen(a));
});

test("malformed fixture throws before minting (no seq consumed)", () => {
  const before = approvalReceipt("reorder", DEMO_FIXTURES);
  assert.throws(() => approvalReceipt("cash-close",
    { cashClose: { expected: NaN, net: 1 } }), /finite/);
  assert.throws(() => approvalReceipt("price-proposal",
    { marginThinnest: { sku: "X", draftChangePct: 5, proposedPrice: 1, autoApply: true } }),
    /autoApply/);
  const after = approvalReceipt("reorder", DEMO_FIXTURES);
  assert.equal(Number(after.id.slice(5)), Number(before.id.slice(5)) + 1);
});

test("app: progress, reset, idempotent approve wired", () => {
  const app = readFileSync(new URL("../src/app.jsx", import.meta.url), "utf8");
  assert.match(app, /Approve gates completed/);
  assert.match(app, /COPY\.labels\.reset/);
  assert.match(app, /if \(receipts\[screen\]\) return;/);
  assert.match(app, /verifyReceiptChain\(trail/);
});
