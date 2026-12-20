// CounterPilot OpenUI component library (react-lang).
// Authored 2026-12-16 from OpenUI docs research note
// (research_notes/openui-counterpilot-manual-shell-2026-12-16.md).
// NOT yet executed/render-verified: running the installed
// @openuidev/react-lang package was blocked by a security flag.
// ConfirmGate is the only component with an action; every mutation
// goes through onAction -> core approve-gate -> ReceiptCard.
import React from "react";
import { z } from "zod";
import { defineComponent, createLibrary, useTriggerAction } from "@openuidev/react-lang";
import { GateButton } from "./gate-button.mjs";

const card = { background: "var(--card)", border: "2px solid var(--ink)",
  borderRadius: "var(--radius)", boxShadow: "var(--shadow)",
  padding: 20, margin: "16px 0", color: "var(--ink)" };
const act = { background: "var(--flame)", color: "#ffffff",
  border: "2px solid var(--ink)", fontFamily: "var(--font-display)",
  fontWeight: 800, padding: "12px 20px", minHeight: 48,
  borderRadius: "var(--radius)", boxShadow: "var(--shadow-sm)",
  cursor: "pointer" };

export const Screen = defineComponent({
  name: "Screen",
  description: "Root screen container with title and child components",
  props: z.object({ title: z.string(), children: z.array(z.any()) }),
  component: ({ props, renderNode }) => (
    <section style={card}><h2>{props.title}</h2>
      {props.children.map((c, i) => <div key={i}>{renderNode(c)}</div>)}
    </section>),
});

export const StatCard = defineComponent({
  name: "StatCard",
  description: "Headline stats card with lines and trust line",
  props: z.object({ title: z.string(), lines: z.array(z.string()),
    trust: z.string() }),
  component: ({ props }) => (
    <div style={card}><h3>{props.title}</h3>
      {props.lines.map((l, i) => <p key={i}>{l}</p>)}
      <p style={{ color: "var(--flame)", fontWeight: 600 }}>{props.trust}</p></div>),
});

export const ActionList = defineComponent({
  name: "ActionList",
  description: "Prioritized action list for the morning brief",
  props: z.object({ items: z.array(z.string()) }),
  component: ({ props }) => (
    <div style={card}><ul>
      {props.items.map((it, i) => <li key={i}>{it}</li>)}
    </ul></div>),
});

const textCard = (name, description, fields) => defineComponent({
  name, description,
  props: z.object(Object.fromEntries(fields.map((f) => [f, z.string()]))),
  component: ({ props }) => (
    <div style={card}>{fields.map((f) => <p key={f}>{props[f]}</p>)}</div>),
});

export const ReorderRow = textCard("ReorderRow",
  "Draft reorder suggestion row (planned rate)", ["row", "rule", "history"]);
export const LedgerTable = textCard("LedgerTable",
  "Customer ledger summary, draft-only reminders",
  ["largest", "row", "guardrail"]);
export const CashClosePanel = textCard("CashClosePanel",
  "Cash close formula and expected cash", ["formula", "row"]);

export const MarginSlider = defineComponent({
  name: "MarginSlider",
  description: "Draft price proposal; autoApply is always false",
  props: z.object({ row: z.string(), guardrail: z.string(),
    sliderLabel: z.string(), initialPct: z.number(),
    autoApply: z.literal(false) }),
  component: ({ props }) => {
    const [pct, setPct] = React.useState(props.initialPct); // locked draft, from fixture via copy
    return (
      <div style={card}><p>{props.row}</p><p>{props.guardrail}</p>
        <label htmlFor="margin-price-change">
          {props.sliderLabel}: <b>{pct >= 0 ? "+" : ""}{pct}%</b></label>
        <input id="margin-price-change" type="range" min="-20" max="30"
          value={pct} aria-valuetext={`${pct >= 0 ? "+" : ""}${pct}%`}
          style={{ width: "100%", minHeight: 44 }}
          onChange={(e) => setPct(Number(e.target.value))} />
      </div>);
  },
});

export const ReceiptCard = defineComponent({
  name: "ReceiptCard",
  description: "Auditable receipt issued after an approval",
  props: z.object({ id: z.string(), kind: z.string(), detail: z.string() }),
  component: ({ props }) => (
    <div role="status" aria-live="polite" style={{ ...card,
      borderLeft: "8px solid var(--flame-bright)",
      background: "var(--ground)", fontFamily: "var(--font-mono)",
      fontSize: 14, overflowWrap: "break-word" }}>
      {props.id} · {props.kind} · {props.detail}
      <br /><small>synthetic demo — no real transaction</small></div>),
});

export const ConfirmGate = defineComponent({
  name: "ConfirmGate",
  description: "Only action component: explicit approve gate",
  props: z.object({ label: z.string(), kind: z.string(),
    status: z.string() }),
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    // No optimistic approved state (Ceto msg_10312 P3): approved is
    // derived from props.status, set to "approved" only by
    // responseWithReceipt after a receipt is issued. On throw the
    // program is unchanged, so the gate stays enabled for retry.
    return (
      <GateButton label={props.label} kind={props.kind}
        status={props.status}
        onApprove={() => triggerAction(props.label, props.kind,
          { type: "approve",
            params: { kind: props.kind, status: props.status } })} />);
  },
});

export const library = createLibrary({
  components: [Screen, StatCard, ActionList, ReorderRow, LedgerTable,
    CashClosePanel,
    MarginSlider, ReceiptCard, ConfirmGate],
  root: "Screen",
});
