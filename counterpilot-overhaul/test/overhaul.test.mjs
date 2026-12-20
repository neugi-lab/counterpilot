import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

test("overhaul: receipt log wired in React app and fallback shell", () => {
  const app = read("../src/app.jsx");
  assert.match(app, /from "\.\/receipt-log\.mjs"/);
  assert.match(app, /appendReceipt\(prev, r\)/);
  assert.match(app, /aria-label="Receipt log"/);
  const html = read("../index.html");
  assert.match(html, /id="receipt-log"/);
  assert.match(html, /receipt-items/);
});

test("overhaul: margin slider defaults to locked draft +5% in both shells", () => {
  assert.match(read("../src/lib/openui.jsx"), /useState\(props\.initialPct\)/);
  const html = read("../index.html");
  assert.match(html, /id="price-change" type="range" min="-20" max="30" value="5"/);
  assert.match(html, /<b id="pct">\+5%<\/b>/);
});

test("overhaul: README reproducibility gate is npm ci, no stale next steps", () => {
  const readme = read("../README.md");
  assert.match(readme, /npm ci/);
  assert.doesNotMatch(readme, /npm install &&/);
  assert.doesNotMatch(readme, /Drop core\/screens/);
  assert.match(readme, /receipt-log/);
});

test("overhaul: README known limits match shipped reject/export/persist", () => {
  const readme = read("../README.md");
  assert.doesNotMatch(readme, /session-only \(no persistence/);
  assert.doesNotMatch(readme, /no export button yet/);
  assert.doesNotMatch(readme, /No reject path in the UI/);
  assert.match(readme, /session-store\.mjs/);
  assert.match(readme, /counterpilot\.session\.v1/);
  assert.match(readme, /Reject is wired in the UI/);
  assert.match(readme, /exported as JSON/);
});
