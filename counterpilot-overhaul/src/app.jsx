// CounterPilot app entry — real @openuidev/react-lang Renderer.
// Flow: ConfirmGate onClick -> useTriggerAction -> Renderer onAction ->
// core approvalReceipt (approve-gate) -> re-render screen program with a
// ReceiptCard node appended (responseWithReceipt). Draft-only throughout.
// Overhaul fase 1 (Oto msg_20261216_10716): persistent trust line +
// gate progress, hash-chained receipt audit trail, idempotent approve
// (double-click cannot mint twice), demo reset for judge/video retakes,
// errors cleared on success/navigation. New UI labels flagged to Ceto
// for copy review; no locked fixture numbers changed.
import React from "react";
import { createRoot } from "react-dom/client";
import { Renderer } from "@openuidev/react-lang";
import { library } from "./lib/openui.jsx";
import { OPENUI_RESPONSES, responseWithReceipt } from "./openui-lang.mjs";
import { COPY } from "./copy.mjs";
import { approvalReceipt, verifyReceiptChain, restoreReceiptChain } from "./core.mjs";
import { DEMO_FIXTURES } from "./fixtures.mjs";
import { createReceiptLog, appendReceipt, exportReceiptLog } from "./receipt-log.mjs";
import { SESSION_KEY, serializeSession, parseSession } from "./session-store.mjs";

function loadSession() {
  try {
    const saved = parseSession(globalThis.localStorage?.getItem(SESSION_KEY));
    if (saved) { restoreReceiptChain(saved.log); return saved; }
  } catch { /* corrupted/blocked storage: start clean, never half-trust */ }
  return { receiptsByScreen: {}, log: createReceiptLog() };
}

const SCREENS = [
  ["morning-brief", COPY.morningBrief.title],
  ["reorder", COPY.reorder.title],
  ["ledger", COPY.ledger.title],
  ["cash-close", COPY.cashClose.title],
  ["margin", COPY.margin.title],
];
const GATE_SCREENS = ["reorder", "ledger", "cash-close", "margin"];

const navBtn = (on) => ({
  margin: 0, padding: "10px 14px", minHeight: 44,
  borderRadius: "var(--radius)", border: "2px solid var(--ink)",
  fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15,
  boxShadow: "var(--shadow-sm)", cursor: "pointer",
  background: on ? "var(--ink)" : "var(--card)",
  color: on ? "var(--ground)" : "var(--ink)",
});
const panel = { background: "var(--card)", border: "2px solid var(--ink)",
  borderRadius: "var(--radius)", boxShadow: "var(--shadow)",
  padding: 20, margin: "16px 0", color: "var(--ink)" };

function App() {
  const [screen, setScreen] = React.useState("morning-brief");
  const [initial] = React.useState(loadSession);
  const [receipts, setReceipts] = React.useState(initial.receiptsByScreen);
  const [log, setLog] = React.useState(initial.log);
  const [errors, setErrors] = React.useState([]);
  const receipt = receipts[screen];
  const response = receipt
    ? responseWithReceipt(screen, receipt)
    : OPENUI_RESPONSES[screen];
  const trail = log; // immutable audit log, issue order
  const approvedCount = GATE_SCREENS.filter((id) => receipts[id]).length;
  let chainOk = true;
  try { verifyReceiptChain(trail, { requireGenesis: false }); }
  catch { chainOk = false; }

  React.useEffect(() => {
    try { globalThis.localStorage?.setItem(SESSION_KEY, serializeSession(receipts, log)); }
    catch { /* storage full/blocked: session continues in memory */ }
  }, [receipts, log]);
  const go = (id) => { setScreen(id); setErrors([]); };
  const reset = () => {
    if (typeof globalThis.confirm === "function"
        && !globalThis.confirm(COPY.labels.resetConfirm)) return;
    try { globalThis.localStorage?.removeItem(SESSION_KEY); } catch {}
    setReceipts({}); setLog(createReceiptLog()); setErrors([]); setScreen("morning-brief");
  };
  const decide = (kind) => {
    if (receipts[screen]) return;
    try {
      const r = approvalReceipt(kind, DEMO_FIXTURES);
      setReceipts((prev) => (prev[screen] ? prev : { ...prev, [screen]: r }));
      setLog((prev) => appendReceipt(prev, r));
      setErrors([]);
    } catch (err) { // fail-closed: no receipt issued
      setErrors([{ message: String(err?.message ?? err) }]); }
  };
  const exportLog = () => {
    const blob = new Blob([exportReceiptLog(log)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "counterpilot-audit-log.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <p style={{ color: "var(--flame)", fontWeight: 600 }}>{COPY.trustLine}</p>
      <p aria-live="polite" style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>
        Approve gates completed: {approvedCount}/{GATE_SCREENS.length}
        {approvedCount === GATE_SCREENS.length ? " — every draft decided, every receipt issued." : ""}
      </p>
      <nav aria-label="CounterPilot screens">
        {SCREENS.map(([id, title]) => (
          <button key={id} style={navBtn(id === screen)}
            aria-current={id === screen ? "page" : undefined}
            onClick={() => go(id)}>{title}</button>
        ))}
        <button style={navBtn(false)} onClick={reset}>{COPY.labels.reset}</button>
      </nav>
      <Renderer
        response={response}
        library={library}
        onAction={(event) => decide(event?.params?.kind ?? event?.type ?? "approve")}
        onError={(errs) => setErrors(errs ?? [])}
      />
      {screen === "margin" && !receipt && (
        <p><button style={navBtn(false)}
          onClick={() => decide("price-proposal-reject")}>{COPY.labels.reject}</button></p>
      )}
      <p>{COPY.labels.receiptHelper}</p>
      {errors.length > 0 && (
        <p role="alert">Renderer errors: {errors.map((e) => e.message ?? String(e)).join("; ")}</p>
      )}
      {trail.length > 0 && (
        <section style={panel} aria-label="Receipt log">
          <h3>Receipt log ({trail.length})</h3>
          <ol>
            {trail.map((r) => (
              <li key={r.id} style={{ fontFamily: "var(--font-mono)", fontSize: 14,
                padding: "8px 0", borderBottom: "1px solid var(--muted)",
                overflowWrap: "break-word" }}>
                {r.id} · {r.kind} · #{r.hash} · prev {r.prev}
              </li>
            ))}
          </ol>
          <p><button style={navBtn(false)} onClick={exportLog}>{COPY.labels.exportLog}</button>
            {" "}{COPY.labels.exportHelper}</p>
          <p>{chainOk
            ? "Hash chain verified — no receipt altered or reordered."
            : "WARNING: receipt hash chain broken."}</p>
        </section>
      )}
      <footer>{COPY.labels.honestLimits.map((line) => <p key={line}>{line}</p>)}</footer>
    </div>
  );
}

createRoot(document.getElementById("app")).render(<App />);
