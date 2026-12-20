// Competitor-pack wiring (Neto msg_10537/10540 -> Deto wire):
// rendered numbers must equal the pack verbatim; arithmetic rechecked.
import test from "node:test";
import assert from "node:assert/strict";
import { COMPETITOR_PACK as CP } from "../src/competitor-pack.mjs";
import { COPY } from "../src/copy.mjs";
import { OPENUI_RESPONSES } from "../src/openui-lang.mjs";

test("working capital arithmetic: inventory + receivables = tied up", () => {
  const w = CP.working_capital;
  assert.equal(+(w.inventory_usd + w.receivables_usd).toFixed(2), w.tied_up_usd);
  assert.equal(w.receivables_usd, 1498.01); // matches judge-pack aging total
  assert.ok(COPY.morningBrief.lines.join(" ").includes("$1,980.40"));
  assert.ok(COPY.morningBrief.lines.join(" ").includes("8.47 days of revenue"));
  assert.ok(COPY.morningBrief.lines.join(" ").includes("receivables alone 6.41 days"));
  assert.ok(Math.abs(w.receivables_usd / w.avg_daily_revenue_usd - 6.41) < 0.01);
  assert.ok(Math.abs(w.tied_up_usd / w.avg_daily_revenue_usd - 8.47) < 0.01);
});

test("collection rank1 beats largest balance under Neto rule", () => {
  const score = (c) => c.balance * (1 + c.age_days / 30);
  assert.ok(score(CP.collection_priority.rank1) >
            score(CP.collection_priority.largest_balance));
  assert.ok(COPY.ledger.row.includes("L. Nguyen $241.91/78d"));
  assert.ok(COPY.ledger.row.includes("not a payment probability"));
});

test("stockout probabilities + cover band rendered verbatim, labelled", () => {
  const h = COPY.reorder.history;
  for (const needle of ["100.0%", "EGGS-12 35.6%", "OIL-1L 39.5%",
                        "MILK-1L 0.0%", "1.61-2.79 days of cover", "Normal approx.",
                        "not a forecast"])
    assert.ok(h.includes(needle), needle);
  assert.ok(OPENUI_RESPONSES.reorder.includes("100.0%"));
  // competitor limits labelled inline; footer stays judge-pack verbatim
  assert.ok(CP.honest_limits.join(" ").includes("not a confidence interval"));
  assert.ok(!JSON.stringify(COPY).includes("308.28")); // off demo path, Ceto v3
});

test("cover band: symmetric in demand, asymmetric in days (Ceto msg_10552 P1)", () => {
  const b = CP.soap_cover_band_14d, stock = 15;
  const dMean = stock / b.mean_days, dHi = stock / b.low_days, dLo = stock / b.high_days;
  // demand offsets match within rounding of published 2dp days
  assert.ok(Math.abs((dHi - dMean) - (dMean - dLo)) < 0.02);
  assert.ok(b.high_days - b.mean_days > b.mean_days - b.low_days); // reciprocal
  assert.ok(COPY.reorder.history.includes(CP.soap_cover_band_14d.label));
  assert.ok(!COPY.reorder.history.includes("(mean +/- 1sd"));
});
