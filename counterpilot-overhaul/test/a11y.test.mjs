import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
test("a11y gate: lang, title, skip link, landmarks", () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>CounterPilot/);
  assert.match(html, /class="skip" href="#app"/);
  assert.match(html, /<main id="app" tabindex="-1">/);
  assert.match(html, /aria-label="CounterPilot screens"/);
});
test("a11y gate: heading order, focus visible, aria-current, live receipt", () => {
  assert.ok(!html.includes("<h3>"), "no skipped heading level h1->h3");
  assert.match(html, /:focus-visible\{outline:3px/);
  assert.match(html, /aria-current","page"/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /document\.title = k \+ " — CounterPilot"/);
});
test("a11y gate: slider label tied to input", () => {
  assert.match(html, /<label for="price-change">/);
  assert.match(html, /<input id="price-change" type="range"/);
});
