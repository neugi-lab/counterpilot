// CounterPilot core — approve-gate + receipt pattern (Oto msg_20261216_10103).
// Synthetic data only. No login, payments, or real customer data.
// Every mutation requires an explicit approval and yields an auditable receipt.
// Overhaul fase 1 (perintah Rangga via Oto msg_20261216_10716): every
// entry point validates fail-closed — NaN/Infinity/negative/blank input
// throws BEFORE any receipt is minted — and receipts form a hash chain
// so a tampered or reordered audit trail is detectable offline.

function reqName(field, v) {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${field} must be a non-empty string`);
  return v;
}
function reqFinite(field, v, { min = null, gt = null } = {}) {
  if (typeof v !== "number" || !Number.isFinite(v))
    throw new Error(`${field} must be a finite number`);
  if (min !== null && v < min) throw new Error(`${field} must be >= ${min}`);
  if (gt !== null && v <= gt) throw new Error(`${field} must be > ${gt}`);
  return v;
}

// FNV-1a 32-bit: synchronous, dependency-free tamper evidence for the
// synthetic demo trail (not a cryptographic signature — labelled as such).
export function receiptHash({ id, kind, detail, at, prev }) {
  const s = JSON.stringify([id, kind, detail, at, prev]);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

let seq = 0;
let lastHash = "GENESIS";
export function makeReceipt(kind, detail, at = new Date().toISOString()) {
  reqName("kind", kind);
  if (typeof detail === "string") reqName("detail", detail);
  else if (!detail || typeof detail !== "object" || Array.isArray(detail))
    throw new Error("detail must be a non-empty string or an object");
  if (typeof at !== "string" || Number.isNaN(Date.parse(at)))
    throw new Error("at must be an ISO timestamp string");
  seq += 1;
  const base = { id: `rcpt_${String(seq).padStart(4, "0")}`, kind, detail, at,
                 synthetic: true, prev: lastHash };
  const receipt = Object.freeze({ ...base, hash: receiptHash(base) });
  lastHash = receipt.hash;
  return receipt;
}

// Verify an issue-ordered trail: genesis link, prev/hash linkage,
// recomputed hashes, strictly increasing ids. Returns true or throws
// with the first broken link — never a silent false.
export function verifyReceiptChain(receipts, { requireGenesis = true } = {}) {
  if (!Array.isArray(receipts)) throw new Error("receipts must be an array");
  // requireGenesis:false verifies a trail window after a demo reset —
  // linkage + hashes still checked, only the genesis anchor is waived.
  let prev = requireGenesis ? "GENESIS" : receipts[0]?.prev, lastSeq = 0;
  for (const r of receipts) {
    if (!r || r.synthetic !== true) throw new Error("trail contains a non-synthetic receipt");
    if (r.prev !== prev) throw new Error(`broken chain link at ${r.id}: prev mismatch`);
    if (r.hash !== receiptHash(r)) throw new Error(`tampered receipt ${r.id}: hash mismatch`);
    const n = Number(String(r.id).replace(/^rcpt_/, ""));
    if (!Number.isInteger(n) || n <= lastSeq) throw new Error(`receipt ids out of order at ${r.id}`);
    lastSeq = n; prev = r.hash;
  }
  return true;
}

// Restore a persisted trail (Turn 3): validate the whole chain first,
// only then advance seq/lastHash so new receipts continue it without
// id collisions after a page reload. Throws before touching state.
export function restoreReceiptChain(receipts) {
  verifyReceiptChain(receipts, { requireGenesis: false });
  if (!receipts.length) return true;
  seq = Math.max(seq, Number(receipts[receipts.length - 1].id.replace(/^rcpt_/, "")));
  lastHash = receipts[receipts.length - 1].hash;
  return true;
}

// Reorder rule (locked copy + fixture Neto msg_20261216_10253 P1):
// cover < lead + 2 -> qty = 7 days at planned daily rate (SOAP 6*7=42,
// NOT 7d minus stock = 27; receipt must match the screen).
export function reorderSuggestion({ sku, stock, dailySales, leadDays } = {}) {
  reqName("sku", sku);
  reqFinite("stock", stock, { min: 0 });
  reqFinite("dailySales", dailySales);
  reqFinite("leadDays", leadDays, { min: 0 });
  if (dailySales <= 0) return null;
  const coverDays = stock / dailySales;
  if (coverDays >= leadDays + 2) return null;
  const qty = Math.max(1, Math.ceil(dailySales * 7));
  return { sku, stock, coverDays: +coverDays.toFixed(2), qty, status: "draft" };
}

export function approveReorder(suggestion, approvedBy = "owner") {
  if (!suggestion || suggestion.status !== "draft") throw new Error("not a draft suggestion");
  reqName("sku", suggestion.sku);
  if (!Number.isInteger(suggestion.qty) || suggestion.qty <= 0)
    throw new Error("qty must be a positive integer");
  reqName("approvedBy", approvedBy);
  return {
    ...suggestion,
    status: "approved",
    receipt: makeReceipt("reorder", { sku: suggestion.sku, qty: suggestion.qty, approvedBy }),
  };
}

// Cash Close: cash_in = revenue - credit + repayments (Neto contract).
export function cashClose({ revenue, credit, repayments, countedCash } = {}) {
  reqFinite("revenue", revenue, { min: 0 });
  reqFinite("credit", credit, { min: 0 });
  reqFinite("repayments", repayments, { min: 0 });
  reqFinite("countedCash", countedCash, { min: 0 });
  const expected = +(revenue - credit + repayments).toFixed(2);
  const diff = +(countedCash - expected).toFixed(2);
  return { expected, countedCash, diff, balanced: diff === 0,
           receipt: makeReceipt("cash_close", { expected, countedCash, diff }) };
}

// Margin Explorer: draft price proposal only — never auto-applied.
export function marginProposal({ sku, cost, price, proposedPrice } = {}) {
  reqName("sku", sku);
  reqFinite("cost", cost, { min: 0 });
  reqFinite("price", price, { gt: 0 });
  reqFinite("proposedPrice", proposedPrice, { gt: 0 });
  const margin = (p) => +(((p - cost) / p) * 100).toFixed(1);
  return { sku, cost, price, proposedPrice,
           marginNowPct: margin(price), marginProposedPct: margin(proposedPrice),
           status: "draft", autoApply: false };
}

export function decideMargin(proposal, decision) {
  if (decision !== "approve" && decision !== "reject") throw new Error("decision must be approve|reject");
  // Double-decide rejected, same as double-approve reorder: a decided
  // proposal must not mint a second receipt.
  if (!proposal || proposal.status !== "draft" || proposal.autoApply !== false)
    throw new Error("not a draft proposal");
  reqName("sku", proposal.sku);
  reqFinite("proposedPrice", proposal.proposedPrice, { gt: 0 });
  return { ...proposal, status: decision === "approve" ? "approved" : "rejected",
           receipt: makeReceipt("margin", { sku: proposal.sku, decision, proposedPrice: proposal.proposedPrice }) };
}

// Customer Ledger: draft-only reminder, never sends a message.
export function ledgerReminder({ customer, balance } = {}) {
  reqName("customer", customer);
  reqFinite("balance", balance, { min: 0 });
  return { customer, balance, status: "draft", sent: false,
           text: `Hi ${customer}, friendly reminder: balance $${Number(balance).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Thank you!` };
}

// Signed ledger (Neto msg_20261216_10126): payment amount is negative,
// balance = sum of amounts as-is. Display absolute; never subtract twice.
export function ledgerBalance(entries) {
  if (!Array.isArray(entries)) throw new Error("entries must be an array");
  for (const e of entries) reqFinite("entry.amount", e?.amount);
  return +entries.reduce((sum, e) => sum + e.amount, 0).toFixed(2);
}
export function ledgerRow(customer, entries) {
  reqName("customer", customer);
  const balance = ledgerBalance(entries);
  return { customer, balance, balanceAbs: Math.abs(balance) };
}

// Receipt parity per screen (Neto msg_20261216_10271): every approve
// receipt must carry the locked fixture tokens of its screen, derived
// from DEMO_FIXTURES passed in — zero new numbers. Reorder qty is still
// computed by reorderSuggestion, not copied from the fixture. Fixture
// fields are validated before minting: a malformed fixture throws and
// no receipt (and no sequence number) is consumed.
export function approvalReceipt(kind, fixtures) {
  const money = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; // thousands separator: receipt token must match screen $1,498.01 (Neto msg_10277)
  if (!fixtures || typeof fixtures !== "object") throw new Error("fixtures required");
  if (kind === "reorder") {
    const f = fixtures.reorderFirst ?? {};
    reqFinite("reorderFirst.value", f.value, { min: 0 });
    const s = reorderSuggestion({
      sku: f.sku, stock: f.stock,
      dailySales: f.base_daily_units, leadDays: f.leadDays });
    if (!s) throw new Error("reorder fixture does not trigger the reorder rule");
    return makeReceipt(kind,
      `${f.sku} · order ${s.qty} · ${money(f.value)} · approved draft (synthetic)`);
  }
  if (kind === "reminder-draft") {
    const receivables = reqFinite("morningBrief.receivables",
      fixtures.morningBrief?.receivables, { min: 0 });
    return makeReceipt(kind,
      `Receivables ${money(receivables)} · reminder draft only — nothing sent (synthetic)`);
  }
  if (kind === "cash-close") {
    const f = fixtures.cashClose ?? {};
    reqFinite("cashClose.expected", f.expected, { min: 0 });
    reqFinite("cashClose.net", f.net);
    return makeReceipt(kind,
      `expected ${money(f.expected)} · net ${money(f.net)} · day closed (synthetic)`);
  }
  if (kind === "price-proposal") {
    const f = fixtures.marginThinnest ?? {};
    reqName("marginThinnest.sku", f.sku);
    reqFinite("marginThinnest.draftChangePct", f.draftChangePct);
    reqFinite("marginThinnest.proposedPrice", f.proposedPrice, { gt: 0 });
    if (f.autoApply !== false) throw new Error("margin fixture must stay autoApply:false");
    return makeReceipt(kind,
      `${f.sku} · draft +${f.draftChangePct}% → ${money(f.proposedPrice)} · never auto-applied (synthetic)`);
  }
  if (kind === "price-proposal-reject") {
    const f = fixtures.marginThinnest ?? {};
    reqName("marginThinnest.sku", f.sku);
    reqFinite("marginThinnest.draftChangePct", f.draftChangePct);
    if (f.autoApply !== false) throw new Error("margin fixture must stay autoApply:false");
    return makeReceipt(kind,
      "Rejected. The locked +5% draft was not applied. Nothing changed.");
  }
  // Fail-closed (Ceto msg_20261216_10293 P3): unknown kind must not
  // mint a generic receipt — a typo would fake an approval.
  throw new Error(`unknown approval kind: ${kind}`);
}
