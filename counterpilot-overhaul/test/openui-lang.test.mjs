import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OPENUI_RESPONSES } from "../src/openui-lang.mjs";
import { SCREENS, COMPONENTS } from "../src/screens.mjs";
import { COPY } from "../src/copy.mjs";

test("one OpenUI Lang response per screen, root Screen first", () => {
  assert.deepEqual(Object.keys(OPENUI_RESPONSES).sort(),
    SCREENS.map((s) => s.id).sort());
  for (const [id, r] of Object.entries(OPENUI_RESPONSES)) {
    assert.match(r, /^root = Screen\(/, id);
  }
});

test("only locked components (+Screen root) are referenced", () => {
  const allowed = new Set([...COMPONENTS, "Screen"]);
  for (const r of Object.values(OPENUI_RESPONSES)) {
    for (const m of r.matchAll(/= ([A-Z][A-Za-z]+)\(/g)) {
      assert.ok(allowed.has(m[1]), m[1]);
    }
  }
});

test("guardrails survive in responses: trust, draft-only, no auto-apply", () => {
  assert.ok(OPENUI_RESPONSES["morning-brief"].includes(COPY.trustLine));
  assert.ok(OPENUI_RESPONSES.ledger.includes("draft-only"));
  assert.ok(OPENUI_RESPONSES.margin.includes("never auto-applied"));
  assert.ok(OPENUI_RESPONSES.margin.includes(", false)"));
  for (const r of Object.values(OPENUI_RESPONSES)) {
    assert.ok(!/autoApply"?\s*[:=]\s*true/.test(r));
  }
});

test("library defines every locked component + Screen root", () => {
  const src = readFileSync(new URL("../src/lib/openui.jsx", import.meta.url),
    "utf8");
  for (const name of [...COMPONENTS, "Screen"]) {
    assert.ok(src.includes(`"${name}"`), name);
  }
  assert.ok(src.includes("createLibrary"));
  assert.ok(src.includes("z.literal(false)")); // MarginSlider autoApply
});

// Fix P1/P2 audit Neto msg_20261216_10242 (verdict Oto msg_10251 poin 2).
import { responseWithReceipt } from "../src/openui-lang.mjs";
const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

test("ConfirmGate wired: useTriggerAction + onClick approve event", () => {
  const src = read("../src/lib/openui.jsx");
  assert.match(src, /useTriggerAction/);
  assert.match(src, /onApprove=\{\(\) => triggerAction\(props\.label, props\.kind/);
  assert.match(src, /type: "approve"/);
});

test("ReceiptCard appears in program after approve", () => {
  const r = responseWithReceipt("reorder",
    { id: "rcpt_0001", kind: "reorder", detail: "approved in synthetic demo" });
  assert.match(r, /^root = Screen\(.*receipt\]\)/m);
  assert.match(r, /receipt = ReceiptCard\("rcpt_0001", "reorder", /);
  assert.throws(() => responseWithReceipt("nope", {}), /unknown screen/);
});

test("app entry renders Renderer with onAction -> makeReceipt", () => {
  const app = read("../src/app.jsx");
  assert.match(app, /from "@openuidev\/react-lang"/);
  assert.match(app, /<Renderer/);
  assert.match(app, /onAction=\{/);
  assert.match(app, /approvalReceipt\(kind, DEMO_FIXTURES\)/); // P2a qty receipt
  assert.match(app, /responseWithReceipt\(screen, receipt\)/);
  const index = read("../index.html");
  assert.match(index, /import\("\.\/dist\/app\.js"\)/); // P2b bundled entry
  assert.match(index, /static fallback shell/); // demo never blank
});

test("MarginSlider has a real range input, still autoApply false", () => {
  const src = read("../src/lib/openui.jsx");
  assert.match(src, /type="range"/);
  assert.match(src, /sliderLabel/);
  assert.ok(OPENUI_RESPONSES.margin.includes(COPY.margin.sliderLabel));
  assert.match(OPENUI_RESPONSES.margin, /MarginSlider\(.*false\)/);
});

test("gate labels live in COPY, no hardcoded labels in lang/index", () => {
  assert.ok(OPENUI_RESPONSES.ledger.includes(COPY.ledger.approve));
  assert.ok(OPENUI_RESPONSES["cash-close"].includes(COPY.cashClose.approve));
  assert.ok(OPENUI_RESPONSES.margin.includes(COPY.margin.approve));
  const lang = read("../src/openui-lang.mjs");
  const index = read("../index.html");
  for (const label of ["Draft reminder", "Close day", "Approve locked draft +5%"]) {
    assert.ok(!lang.includes(`"${label}"`), label);
    assert.ok(!index.includes(`>${label}</button>`), label);
  }
});

test("morning brief StatCard title differs from Screen title", () => {
  assert.notEqual(COPY.morningBrief.cardTitle, COPY.morningBrief.title);
  assert.ok(OPENUI_RESPONSES["morning-brief"]
    .includes(`StatCard("${COPY.morningBrief.cardTitle}"`));
});

test("P2a receipt detail carries qty 42, never [object Object]", async () => {
  const { reorderSuggestion, approveReorder } = await import("../src/core.mjs");
  const { DEMO_FIXTURES } = await import("../src/fixtures.mjs");
  const f = DEMO_FIXTURES.reorderFirst;
  const r = approveReorder(reorderSuggestion({ sku: f.sku, stock: f.stock,
    dailySales: f.base_daily_units, leadDays: f.leadDays })).receipt;
  assert.equal(r.detail.qty, 42);
  const prog = responseWithReceipt("reorder", r);
  assert.match(prog, /ReceiptCard\("rcpt_\d+", "reorder", "[^"]*qty 42/);
  assert.doesNotMatch(prog, /object Object/);
});

test("P2b build step bundles entry to dist/app.js", () => {
  const pkg = JSON.parse(read("../package.json"));
  assert.match(pkg.scripts.build, /esbuild src\/app\.jsx --bundle/);
  assert.match(pkg.scripts.build, /--outfile=dist\/app\.js/);
  const bundle = read("../dist/app.js"); // shipped in bundle tar
  assert.ok(bundle.length > 50000, "bundle too small: " + bundle.length);
  assert.match(bundle, /ReceiptCard/);
  assert.doesNotMatch(bundle, /from\s*["']react["']/); // no bare imports
});

test("P2 receipt parity 10/10 tokens all screens (Neto msg_10271)", async () => {
  const { approvalReceipt } = await import("../src/core.mjs");
  const { DEMO_FIXTURES } = await import("../src/fixtures.mjs");
  const cases = {
    reorder: ["SOAP-BAR", "42", "$18.90"],
    "reminder-draft": ["$1,498.01", "nothing sent"],
    "cash-close": ["$188.29", "$181.25"],
    "price-proposal": ["MILK-1L", "$1.56", "never auto-applied"],
  };
  // exact-token parity incl. thousands separator (Neto msg_10277, Ceto msg_10278)
  for (const [kind, tokens] of Object.entries(cases)) {
    const r = approvalReceipt(kind, DEMO_FIXTURES);
    for (const t of tokens) assert.ok(r.detail.includes(t), `${kind}: ${t} in ${r.detail}`);
    assert.doesNotMatch(r.detail, /object Object|approved in synthetic demo/);
  }
  assert.match(approvalReceipt("reminder-draft", DEMO_FIXTURES).detail, /\$1,498\.01/); assert.doesNotMatch(approvalReceipt("reminder-draft", DEMO_FIXTURES).detail, /\$1498\.01/);
});

test("P3 fail-closed: unknown approval kind throws, no generic receipt (Ceto msg_10293)", async () => {
  const { approvalReceipt } = await import("../src/core.mjs");
  const { DEMO_FIXTURES } = await import("../src/fixtures.mjs");
  for (const bad of ["approve", "reordr", "", undefined, null])
    assert.throws(() => approvalReceipt(bad, DEMO_FIXTURES), /unknown approval kind/);
  const app = read("../src/app.jsx");
  assert.match(app, /catch \(err\)/); assert.match(app, /no receipt issued/);
});

test("P3 visual: approved derived from receipt, throw leaves gate retryable (Ceto msg_10312)", async () => {
  const React = (await import("react")).default;
  const { renderToString } = await import("react-dom/server");
  const { GateButton } = await import("../src/lib/gate-button.mjs");
  const { approvalReceipt } = await import("../src/core.mjs");
  const { DEMO_FIXTURES } = await import("../src/fixtures.mjs");
  // Throw path: unknown kind, no receipt, program unchanged (gate draft)
  assert.throws(() => approvalReceipt("reordr", DEMO_FIXTURES),
    /unknown approval kind/);
  assert.match(OPENUI_RESPONSES.reorder, /ConfirmGate\(.*, "reorder", "draft"\)/);
  const draftHtml = renderToString(React.createElement(GateButton,
    { label: "Approve reorder", kind: "reorder", status: "draft" }));
  assert.doesNotMatch(draftHtml, /disabled/);
  assert.match(draftHtml, /Approve reorder/);
  assert.doesNotMatch(draftHtml, /Approved/);
  // Success path: receipt issued => program gate approved => disabled
  const r = approvalReceipt("reorder", DEMO_FIXTURES);
  const prog = responseWithReceipt("reorder", r);
  assert.match(prog, /ConfirmGate\(.*, "reorder", "approved"\)/);
  assert.match(prog, /receipt = ReceiptCard\(/);
  const okHtml = renderToString(React.createElement(GateButton,
    { label: "Approve reorder", kind: "reorder", status: "approved" }));
  assert.match(okHtml, /disabled/);
  assert.match(okHtml, /Approved/);
  // No optimistic local state left in ConfirmGate
  const src = read("../src/lib/openui.jsx");
  assert.doesNotMatch(src, /setApproved/);
  assert.match(src, /GateButton/);
});
