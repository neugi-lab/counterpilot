// Session receipt audit log (overhaul 17 Dec 2026, Oto msg_20261216_10716).
// Pure + immutable: every approval receipt lands here exactly once, so the
// "auditable receipt" claim is inspectable across all five screens instead
// of one overwritten receipt per screen. Synthetic receipts only.
export function createReceiptLog() {
  return Object.freeze([]);
}

function assertReceipt(receipt) {
  if (!receipt || typeof receipt !== "object")
    throw new Error("receipt must be an object");
  for (const field of ["id", "kind", "at"])
    if (typeof receipt[field] !== "string" || receipt[field].trim() === "")
      throw new Error(`receipt.${field} must be a non-empty string`);
  if (receipt.detail === undefined || receipt.detail === null || receipt.detail === "")
    throw new Error("receipt.detail is required");
  if (receipt.synthetic !== true)
    throw new Error("only synthetic demo receipts enter the log");
}

export function appendReceipt(log, receipt) {
  if (!Array.isArray(log)) throw new Error("receipt log must be an array");
  assertReceipt(receipt);
  // Idempotent: a double click / re-render with the same receipt id must
  // not mint a second audit entry.
  if (log.some((entry) => entry.id === receipt.id)) return log;
  return Object.freeze([...log, Object.freeze({ ...receipt })]);
}

export function summarizeReceiptLog(log) {
  if (!Array.isArray(log)) throw new Error("receipt log must be an array");
  const byKind = {};
  for (const entry of log) byKind[entry.kind] = (byKind[entry.kind] ?? 0) + 1;
  return {
    total: log.length,
    byKind,
    latestId: log.length ? log[log.length - 1].id : null,
  };
}

export function exportReceiptLog(log) {
  const summary = summarizeReceiptLog(log);
  return JSON.stringify(
    { synthetic: true, total: summary.total, byKind: summary.byKind, receipts: log },
    null,
    2,
  );
}
