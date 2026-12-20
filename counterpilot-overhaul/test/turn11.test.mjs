import { test } from "node:test";
import assert from "node:assert/strict";
import { approvalEnvelope, briefPriority } from "../src/approval-envelope.mjs";
import { COPY } from "../src/copy.mjs";

test("Turn11: envelope carries what/why/policy/next, require_approval", () => {
  for (const id of ["reorder", "margin"]) {
    const e = approvalEnvelope(id);
    assert.equal(e.verdict, "require_approval");
    for (const k of ["what", "why", "policy", "next"]) assert.ok(e[k].length > 10, k);
  }
  assert.match(approvalEnvelope("reorder").what, /42 x SOAP-BAR/);
  assert.match(approvalEnvelope("margin").policy, /never auto-applied/);
});

test("Turn11: envelope fails closed on unknown action", () => {
  assert.throws(() => approvalEnvelope("send-money"), /unknown approval action/);
  assert.throws(() => approvalEnvelope(undefined), /unknown approval action/);
});

test("Turn11: brief priority deterministic, reasons recompute", () => {
  const p = briefPriority();
  // stock (4+2-2.5)*10=35; receivables 1498.01/248.32=6.03d*2=12.07; +6 low
  assert.equal(p.score, 53.1);
  assert.equal(p.synthetic, true);
  assert.equal(p.reasons.length, 3);
  // Shown breakdown must re-sum to the score (Ceto msg_20261217_10908/3).
  assert.deepEqual(p.components.map((c) => c.points), [35, 12.1, 6]);
  assert.deepEqual(p.components.map((c) => c.weight), [10, 2, 1]);
  assert.equal(Math.round(p.components.reduce((a, c) => a + c.points, 0) * 10) / 10, p.score);
  assert.match(p.reasons[1], /12\.1 pts \(6\.03 days.*x2\)/);
  // Basis qualifier travels with the number (Ceto msg_20261217_10922/2):
  // 2.5d is planned cover, not actual pace (2.04d) — dropping "planned"
  // must fail here, not just in prose review.
  assert.equal(p.components[0].basis, "planned");
  assert.match(p.reasons[0], /planned cover 2\.5d vs lead\+2 6d, x10/);
  assert.doesNotMatch(p.reasons[0], /(?<!planned )cover 2\.5d/);
  assert.deepEqual(briefPriority(), p);
});

test("Turn11: brief priority fails closed on malformed input", () => {
  assert.throws(() => briefPriority({ coverDays: NaN }), /finite/);
  assert.throws(() => briefPriority({ revenue7dAvg: 0 }), /> 0/);
  assert.throws(() => briefPriority({ receivables: Infinity }), /finite/);
});

test("Turn11: Morning Brief renders priority + envelope lines", () => {
  const lines = COPY.morningBrief.lines.join("\n");
  assert.match(lines, /Priority score 53\.1 \(synthetic demo heuristic\)/);
  assert.match(lines, /Next approval: .*42 x SOAP-BAR/);
  // Envelope next must render, not only exist in src (Ceto msg_10946/3).
  assert.match(lines, /Next: Approve mints one hash-chained receipt; reject mints a reject receipt/);
});

test("Turn15: reorder row carries actual beside planned; sensitivity pinned", () => {
  // Same-row actual (Ceto msg_20261217_10946/3), not only in history.
  assert.match(COPY.reorder.row, /2\.5 days of planned cover · actual cover 2\.04d \(14-day mean\)/);
  // Sensitivity: same score on actual cover 2.04 -> stock 39.6, total 57.7.
  const s = briefPriority({ coverDays: 2.04 });
  assert.equal(s.components[0].points, 39.6);
  assert.equal(s.score, 57.7);
});

test("Turn16: score sum expression, What label, sensitivity on screen", () => {
  const lines = COPY.morningBrief.lines.join("\n");
  assert.match(lines, /35\.0 \+ 12\.1 \+ 6\.0 = 53\.1/);
  assert.match(lines, /What: Approve a draft reorder of 42 x SOAP-BAR/);
  assert.match(lines, /Sensitivity on actual cover 2\.04d.*stock 39\.6 pts, total 57\.7 \(39\.6 \+ 12\.1 \+ 6\.0 = 57\.7/);
});
