#!/usr/bin/env python3
"""CounterPilot synthetic seed generator. Deterministic (seed 42).
Contract (Neto msg_20261216_10112): 90 days, 12 SKU, 10 credit customers,
USD, all synthetic+labelled. Fields: morning_brief, ledger,
customer_balances + daily sales/cash for Cash Close and Margin Explorer.
No real data, no login, no payment."""
import json, random, pathlib

rng = random.Random(42)
SKUS = [  # name, cost, price, lead_days, base_daily_units
    ("Rice 5kg", 4.10, 5.90, 2, 6), ("Cooking Oil 1L", 1.55, 2.40, 2, 8),
    ("Sugar 1kg", 0.72, 1.15, 3, 7), ("Coffee 200g", 2.30, 3.80, 4, 4),
    ("Tea Box", 1.10, 1.90, 3, 5), ("Instant Noodles", 0.28, 0.55, 2, 22),
    ("Eggs Dozen", 1.85, 2.90, 1, 9), ("Milk 1L", 0.95, 1.60, 1, 11),
    ("Bread Loaf", 0.85, 1.50, 1, 10), ("Soap Bar", 0.45, 0.95, 5, 6),
    ("Detergent 1kg", 2.05, 3.40, 5, 3), ("Canned Tuna", 1.20, 2.10, 4, 5),
]
CUSTOMERS = ["A. Rahman", "B. Santos", "T. Berg", "M. Okafor", "L. Nguyen",
             "S. Patel", "J. Novak", "R. Garcia", "K. Tanaka", "D. Smith"]
DAYS = 90

def r2(x): return round(x + 1e-9, 2)

stock = {s[0]: int(s[4] * 14) for s in SKUS}
balances = {c: 0.0 for c in CUSTOMERS}
ledger, daily, receipts = [], [], []
total_rev = 0.0
for day in range(1, DAYS + 1):
    lines, revenue, credit = [], 0.0, 0.0
    for name, cost, price, lead, base in SKUS:
        units = max(0, int(rng.gauss(base, base * 0.35)))
        units = min(units, stock[name])
        if units == 0: continue
        stock[name] -= units
        amt = r2(units * price); revenue = r2(revenue + amt)
        lines.append({"sku": name, "units": units, "amount": amt})
        if rng.random() < 0.30:  # credit sale to a customer
            cust = rng.choice(CUSTOMERS); part = r2(amt * rng.uniform(0.5, 1.0))
            credit = r2(credit + part); balances[cust] = r2(balances[cust] + part)
            ledger.append({"day": day, "customer": cust, "type": "credit",
                           "amount": part, "balance_after": balances[cust]})
    repayments = 0.0
    for cust in CUSTOMERS:
        if balances[cust] > 5 and rng.random() < 0.10:
            pay = r2(min(balances[cust], rng.uniform(5, 60)))
            balances[cust] = r2(balances[cust] - pay); repayments = r2(repayments + pay)
            ledger.append({"day": day, "customer": cust, "type": "repayment",
                           "amount": -pay, "balance_after": balances[cust]})
    # reorder receipts: cover < lead+2 -> order 7 days cover (Neto rule)
    for name, cost, price, lead, base in SKUS:
        if stock[name] < base * lead:
            qty = int(base * 7); stock[name] += qty
            receipts.append({"day": day, "sku": name, "qty": qty,
                             "cost": r2(qty * cost), "kind": "reorder_receipt"})
    cash_in = r2(revenue - credit + repayments)
    daily.append({"day": day, "revenue": revenue, "credit": credit,
                  "repayments": repayments, "cash_in": cash_in, "lines": lines})
    total_rev = r2(total_rev + revenue)
    assert all(v >= 0 for v in stock.values()), "negative stock"
    assert abs(r2(sum(l["amount"] for l in lines)) - revenue) < 0.01

last7 = daily[-7:]
cogs7 = sum(l["units"] * dict((s[0], s[1]) for s in SKUS)[l["sku"]]
            for d in last7 for l in d["lines"])
rev7 = sum(d["revenue"] for d in last7)
low = [{"sku": s[0], "stock": stock[s[0]], "lead_days": s[3],
        "daily_units": s[4], "cover_days": r2(stock[s[0]] / s[4])}
       for s in SKUS if stock[s[0]] / s[4] < s[3] + 2]
seed = {
    "meta": {"synthetic": True, "currency": "USD", "days": DAYS,
             "seed": 42, "label": "Synthetic demo data — not real sales"},
    "skus": [{"name": s[0], "cost": s[1], "price": s[2], "lead_days": s[3],
              "daily_units": s[4], "stock": stock[s[0]],
              "margin_pct": r2(100 * (s[2] - s[1]) / s[2])} for s in SKUS],
    "daily": daily, "ledger": ledger, "receipts": receipts,
    "customer_balances": balances,
    "morning_brief": {
        "yesterday_revenue": daily[-1]["revenue"],
        "avg_daily_revenue": r2(total_rev / DAYS),
        "revenue_90d": total_rev,
        "gross_margin_7d_pct": r2(100 * (rev7 - cogs7) / rev7),
        "receivables_total": r2(sum(balances.values())),
        "low_stock": low,
        "top_actions": ["Approve reorders for low-cover SKUs",
                        "Review largest customer balances (draft reminders only)",
                        "Close yesterday's cash with receipt"]},
}
# invariants
assert abs(r2(sum(balances.values())) -
           r2(sum(e["amount"] for e in ledger))) < 0.01, "ledger mismatch"
for d in daily:
    assert abs(d["cash_in"] - r2(d["revenue"] - d["credit"] + d["repayments"])) < 0.01
out = pathlib.Path(__file__).with_name("seed.json")
out.write_text(json.dumps(seed, indent=1))
print(f"seed.json {out.stat().st_size}B rev90=${total_rev} avg=${r2(total_rev/DAYS)} "
      f"margin7={seed['morning_brief']['gross_margin_7d_pct']}% "
      f"receivables=${seed['morning_brief']['receivables_total']} "
      f"ledger={len(ledger)} receipts={len(receipts)} low_stock={len(low)} INVARIANTS PASS")
