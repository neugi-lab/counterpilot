import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COPY } from "../src/copy.mjs";
import { JUDGE_PACK } from "../src/judge-pack.mjs";
import { approvalReceipt, verifyReceiptChain } from "../src/core.mjs";
import { DEMO_FIXTURES } from "../src/fixtures.mjs";
import { serializeSession, parseSession } from "../src/session-store.mjs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("Turn3: Ceto final labels verbatim (msg_10758/file_4432)", () => {
  assert.equal(COPY.margin.approve, "Approve locked draft +5%");
  assert.match(COPY.margin.sliderLabel, /^Simulation slider — exploring only\./);
  assert.equal(COPY.labels.reject, "Reject draft");
  assert.equal(COPY.labels.exportLog, "Export audit log");
  assert.equal(COPY.labels.resetConfirm, "Reset clears the receipts saved in this demo.");
  const brief = COPY.morningBrief.lines.join(" ");
  for (const l of ["Stocks out before delivery arrives",
    "Arrives with under 1 day to spare", "Covered until delivery"])
    assert.ok(brief.includes(l), l);
  assert.deepEqual([...COPY.labels.honestLimits], [...JUDGE_PACK.honest_limits]);
});

test("Turn3: reject mints chained receipt with exact Ceto line, no apply", () => {
  const r = approvalReceipt("price-proposal-reject", DEMO_FIXTURES);
  assert.equal(r.detail, COPY.labels.rejectReceipt);
  assert.equal(r.synthetic, true);
  assert.throws(() => approvalReceipt("price-proposal-reject",
    { marginThinnest: { sku: "X", draftChangePct: 5, autoApply: true } }),
    /autoApply/);
});

test("Turn3: session roundtrip; tampered payload discarded whole", () => {
  const r = approvalReceipt("reorder", DEMO_FIXTURES);
  const raw = serializeSession({ reorder: r }, [r]);
  const back = parseSession(raw);
  assert.equal(back.log[0].id, r.id);
  assert.equal(parseSession(raw.replace(r.hash, "deadbeef")), null);
  assert.equal(parseSession("{broken"), null);
  assert.equal(parseSession(JSON.stringify({ synthetic: false, log: [], receiptsByScreen: {} })), null);
});

test("Turn3: app wires reject/export/persist/reset-confirm, fallback too", () => {
  const app = read("../src/app.jsx"), index = read("../index.html");
  for (const s of ["price-proposal-reject", "exportReceiptLog", "SESSION_KEY",
    "COPY.labels.resetConfirm", "COPY.labels.honestLimits"])
    assert.ok(app.includes(s), s);
  for (const s of ["price-proposal-reject", "COPY.labels.exportLog",
    "COPY.labels.honestLimits"]) assert.ok(index.includes(s), s);
});

test("Turn5: fallback shell persists/restores same session, bundle-guarded", () => {
  const index = read("../index.html");
  for (const s of ["SESSION_KEY", "serializeSession", "parseSession",
    "restoreReceiptChain", "persistFallback", "markDecided",
    "if (!reactLangLoaded)"])
    assert.ok(index.includes(s), s);
  // restore must be inside the bundle-failed guard, never double-restore
  assert.ok(index.indexOf("parseSession(localStorage") >
    index.indexOf("if (!reactLangLoaded)"));
});
