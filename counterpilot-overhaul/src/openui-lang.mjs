// OpenUI Lang response strings for the 5 CounterPilot screens.
// Built only from locked COPY (Ceto) + DEMO_FIXTURES (Neto); no new numbers.
// Component names must stay within COMPONENTS (src/screens.mjs).
// NOTE: strings are authored, NOT yet render-verified against
// @openuidev/react-lang (execution of the installed package was blocked
// by a security flag on 2026-12-16; see research note). Do not claim
// Interface-fit points until a real Renderer pass + Neto re-audit.
import { COPY } from "./copy.mjs";

const q = (s) => JSON.stringify(String(s));

export const OPENUI_RESPONSES = Object.freeze({
  "morning-brief": [
    `root = Screen(${q(COPY.morningBrief.title)}, [brief, actions])`,
    `brief = StatCard(${q(COPY.morningBrief.cardTitle)}, [${COPY.morningBrief.lines.map(q).join(", ")}], ${q(COPY.trustLine)})`,
    `actions = ActionList([${q(COPY.reorder.row)}, ${q(COPY.ledger.largest)}])`,
  ].join("\n"),
  reorder: [
    `root = Screen(${q(COPY.reorder.title)}, [row, gate])`,
    `row = ReorderRow(${q(COPY.reorder.row)}, ${q(COPY.reorder.rule)}, ${q(COPY.reorder.history)})`,
    `gate = ConfirmGate(${q(COPY.reorder.approve)}, "reorder", "draft")`,
  ].join("\n"),
  ledger: [
    `root = Screen(${q(COPY.ledger.title)}, [table, gate])`,
    `table = LedgerTable(${q(COPY.ledger.largest)}, ${q(COPY.ledger.row)}, ${q(COPY.ledger.guardrail)})`,
    `gate = ConfirmGate(${q(COPY.ledger.approve)}, "reminder-draft", "draft-only")`,
  ].join("\n"),
  "cash-close": [
    `root = Screen(${q(COPY.cashClose.title)}, [panel, gate])`,
    `panel = CashClosePanel(${q(COPY.cashClose.formula)}, ${q(COPY.cashClose.row)})`,
    `gate = ConfirmGate(${q(COPY.cashClose.approve)}, "cash-close", "draft")`,
  ].join("\n"),
  margin: [
    `root = Screen(${q(COPY.margin.title)}, [slider, gate])`,
    `slider = MarginSlider(${q(COPY.margin.row)}, ${q(COPY.margin.guardrail)}, ${q(COPY.margin.sliderLabel)}, ${COPY.margin.draftChangePct}, false)`,
    `gate = ConfirmGate(${q(COPY.margin.approve)}, "price-proposal", "draft")`,
  ].join("\n"),
});

// After an approve action, the app re-renders the same screen with a
// ReceiptCard node appended to the root Screen children, so the receipt
// is part of the OpenUI Lang program itself (receiptEveryApproval).
export function formatReceiptDetail(detail) {
  if (detail && typeof detail === "object")
    return Object.entries(detail).map(([k, v]) => `${k} ${v}`).join(" · ");
  return String(detail);
}

export function responseWithReceipt(screenId, receipt) {
  const base = OPENUI_RESPONSES[screenId];
  if (!base) throw new Error(`unknown screen ${screenId}`);
  const lines = base.split("\n");
  lines[0] = lines[0].replace(/\]\)$/, ", receipt])");
  // Receipt issued => gate status approved (derived, not optimistic).
  for (let i = 1; i < lines.length; i++)
    lines[i] = lines[i].replace(
      /^(gate = ConfirmGate\(.*,\s*)"(?:draft|draft-only)"(\))$/,
      '$1"approved"$2');
  lines.push(`receipt = ReceiptCard(${q(receipt.id)}, ${q(receipt.kind)}, ${q(formatReceiptDetail(receipt.detail))})`);
  return lines.join("\n");
}
