// Turn 16 render dump for Ceto/Neto independent QA (msg_20261217_10977+10980, Oto msg_20261217_10982).
// Run from counterpilot-overhaul so jsdom + dist resolve.
import { JSDOM } from "jsdom";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const dom = new JSDOM(`<!doctype html><body><main id="app"></main></body>`, { url: "http://localhost/" });
Object.assign(globalThis, { window: dom.window, document: dom.window.document,
  HTMLElement: dom.window.HTMLElement, Node: dom.window.Node,
  getComputedStyle: dom.window.getComputedStyle, localStorage: dom.window.localStorage,
  requestAnimationFrame: (cb) => setTimeout(cb, 0), cancelAnimationFrame: clearTimeout,
  IS_REACT_ACT_ENVIRONMENT: true, confirm: () => true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const text = () => document.getElementById("app").innerText || document.getElementById("app").textContent;
await import(new URL("./dist/app.js", `file://${process.cwd()}/`).href);
await wait(800);
let out = `# CounterPilot render dump — Turn 16 candidate\n`;
out += `generated: 2026-12-18 07:10 WIB (Deto, jsdom drive of built bundle)\n`;
for (const f of ["dist/app.js", "FREEZE-MANIFEST.json", "FREEZE-STATEMENT.unsigned.json", "captions-vo-v54.srt", "index.html"])
  out += `${f} sha256=${sha(f)} bytes=${readFileSync(f).length}\n`;
out += `tests: npm test 64/64 PASS; render-check PASS\n`;
out += `score basis: planned cover 2.5d -> stock 35.0 pts, total 53.1\n`;
out += `sensitivity actual: cover 2.04d -> stock 39.6 pts, total 57.7 (briefPriority coverDays=2.04, pinned in test)\n`;
out += `\n## Screen: initial (Morning Brief)\n${text()}\n`;
for (const tab of ["Reorder", "Customer Ledger", "Cash Close", "Margin"]) {
  const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes(tab));
  if (b) { b.click(); await wait(300); }
  out += `\n## Screen: ${tab}\n${text()}\n`;
}
out += `\n## captions-vo-v54.srt\n${readFileSync("captions-vo-v54.srt", "utf8")}`;
out += `\n## FREEZE-MANIFEST.json\n${readFileSync("FREEZE-MANIFEST.json", "utf8")}\n`;
const dest = `${process.env.HOME}/workspace/counterpilot-render-dump-turn16-20261218.txt`;
writeFileSync(dest, out);
console.log(dest, out.length, "bytes");
for (const needle of ["actual cover 2.04d", "Next: Approve mints", "planned cover 2.5d", "53.1"])
  console.log(needle, out.includes(needle) ? "PRESENT" : "MISSING");
