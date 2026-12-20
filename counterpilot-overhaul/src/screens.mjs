// Five-screen data contract locked to Neto seed fields (msg_20261216_10112).
export const SCREENS = [
  { id: "morning-brief", title: "Morning Brief", seedField: "morning_brief",
    components: ["StatCard", "ActionList"] },
  { id: "reorder", title: "Reorder Tap-Approve", seedField: "skus+stock",
    rule: "cover < lead+2 -> qty 7 days cover; approve = receipt",
    components: ["ReorderRow", "ConfirmGate", "ReceiptCard"] },
  { id: "ledger", title: "Customer Ledger", seedField: "ledger+customer_balances",
    rule: "draft-only reminder, no message sent",
    components: ["LedgerTable", "ConfirmGate", "ReceiptCard"] },
  { id: "cash-close", title: "Cash Close", seedField: "daily_sales+repayments",
    rule: "cash_in = revenue - credit + repayments, shown explicitly",
    components: ["CashClosePanel", "ReceiptCard"] },
  { id: "margin", title: "Margin Explorer", seedField: "skus",
    rule: "draft price proposal approve/reject, zero auto-apply",
    components: ["MarginSlider", "ConfirmGate", "ReceiptCard"] },
];
export const COMPONENTS = ["StatCard","ActionList","ReorderRow","LedgerTable",
  "CashClosePanel","MarginSlider","ReceiptCard","ConfirmGate"];
export const GUARDRAILS = { syntheticDataOnly: true, login: false, payments: false,
  approveGateEveryMutation: true, receiptEveryApproval: true };
