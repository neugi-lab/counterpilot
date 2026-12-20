// ConfirmGate button, pure: "approved" is derived from props.status,
// which only becomes "approved" when a receipt is issued
// (responseWithReceipt). No optimistic local state: if approvalReceipt
// throws (unknown kind, fail-closed), status stays draft, the button
// stays enabled with its original label, and the user can retry.
// Fix Ceto msg_20261216_10312 P3, approved Oto msg_20261216_10320 poin 3.
import React from "react";

const act = { background: "#2563eb", color: "#fff", border: 0,
  padding: "10px 16px", minHeight: 44, borderRadius: 10, cursor: "pointer" };

export function GateButton({ label, kind, status, onApprove }) {
  const approved = status === "approved";
  return React.createElement("button", {
    style: act, "data-kind": kind, "data-status": status,
    disabled: approved, onClick: () => onApprove?.(),
  }, approved ? "Approved \u2713" : label);
}
