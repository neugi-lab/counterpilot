import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
test("shell renders 5 screens from copy.mjs only", () => {
  assert.match(html, /from "\.\/src\/copy\.mjs"/);
  assert.match(html, /from "\.\/src\/core\.mjs"/);
  for (const k of ["morningBrief", "reorder", "ledger", "cashClose", "margin"])
    assert.ok(html.includes(`COPY.${k}`), k);
  assert.doesNotMatch(html, /\$\d/); // no invented on-screen numbers
});
