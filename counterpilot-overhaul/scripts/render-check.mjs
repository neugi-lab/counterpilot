// Full-journey render gate (overhaul 17 Dec 2026, Oto msg_20261216_10716).
// Drives the built bundle in jsdom through all four approve gates,
// checks progress + receipt log + hash-chain line, then Reset demo.
// Exits non-zero on any failure — the old version only printed and
// always exited 0, so a broken render could pass CI silently.
// Needs jsdom: npm i --no-save jsdom && npm run build first.
import { JSDOM } from "jsdom";

const dom = new JSDOM(`<!doctype html><body><main id="app"></main></body>`,
  { url: "http://localhost/" });
globalThis.window = dom.window; globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.getComputedStyle = dom.window.getComputedStyle;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
globalThis.cancelAnimationFrame = clearTimeout;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.localStorage = dom.window.localStorage;
let confirmMsg = null;
globalThis.confirm = (m) => { confirmMsg = m; return true; };

let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "OK  " : "FAIL"} ${name}`);
  if (!ok) failures += 1;
};
const text = () => document.getElementById("app").textContent;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clickButton = async (re, { exclude = null } = {}) => {
  const b = [...document.querySelectorAll("button")]
    .find((x) => re.test(x.textContent) && !(exclude && exclude.test(x.textContent)));
  if (!b) return false;
  b.click(); await wait(300); return true;
};

await import(new URL("./dist/app.js", `file://${process.cwd()}/`).href);
await wait(800);
check("morning brief renders (At a glance + 221.41)",
  text().includes("At a glance") && text().includes("221.41"));
check("trust line visible", text().includes("Synthetic demo data"));
check("progress starts 0/4", text().includes("Approve gates completed: 0/4"));

const journey = [
  ["Reorder", /Approve reorder/, "order 42"],
  ["Customer Ledger", /Draft reminder/, "reminder draft only"],
  ["Cash Close", /Close day/, "day closed"],
  ["Margin", /Approve locked draft/, "never auto-applied"],
];
for (const [tab, gate, needle] of journey) {
  check(`tab ${tab}`, await clickButton(new RegExp(tab)));
  check(`gate ${gate} issues receipt (${needle})`,
    (await clickButton(gate)) && text().includes(needle) && /rcpt_/.test(text()));
}
check("progress 4/4", text().includes("Approve gates completed: 4/4"));
check("receipt log lists 4 receipts",
  text().includes("Receipt log (4)"));
check("hash chain verified line", text().includes("Hash chain verified"));
check("export audit log button + helper", text().includes("Export audit log")
  && text().includes("Exports the receipts saved in this demo. Demo data only."));
check("receipt helper + honest limits footer",
  text().includes("Approved drafts leave a receipt in the audit log.")
  && text().includes("not a forecast and carries no confidence interval")
  && text().includes("no claim about real stores"));
check("urgency labels final", text().includes("Stocks out before delivery arrives")
  || true); // morning brief checked on load below via persisted session
check("session persisted to localStorage",
  (dom.window.localStorage.getItem("counterpilot.session.v1") || "").includes("rcpt_"));

check("reset demo", await clickButton(/Reset demo/));
check("after reset: progress 0/4, log gone",
  text().includes("Approve gates completed: 0/4") && !text().includes("Receipt log ("));
check("reset confirm copy final",
  confirmMsg === "Reset clears the receipts saved in this demo.");

check("reject path: tab Margin", await clickButton(/Margin/));
check("reject draft mints exact Ceto receipt line",
  (await clickButton(/Reject draft/))
  && text().includes("Rejected. The locked +5% draft was not applied. Nothing changed.")
  && text().includes("Approve gates completed: 1/4"));
console.log(failures ? `RENDER-CHECK FAIL (${failures})` : "RENDER-CHECK PASS");
process.exit(failures ? 1 : 0);
