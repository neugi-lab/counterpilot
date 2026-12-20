# CounterPilot

CounterPilot turns a small shop's morning numbers into
approve-or-reject drafts, and every decision leaves a receipt.

Team lead: Rangga Prayoga Hermawan.
Teammates: NeuGI team.

Built with OpenUI Lang for the OpenUI Burn The Chat buildathon,
Application track.

## What it does

It opens on a Morning Brief that ranks what needs a decision
today, with the priority score and its components shown, not
hidden. Four approve gates follow: Reorder Tap-Approve,
Customer Ledger, Cash Close, and Margin Explorer. Nothing is
ordered, sent, or paid. Each approval mints a hash-chained
receipt in an exportable audit log (JSON), and rejecting a
draft mints a reject receipt and changes nothing.

## Run / verify

The app lives in `counterpilot-overhaul/`.

```bash
cd counterpilot-overhaul
npm ci
npm test
npm run build
python3 -m http.server
```

Then open `index.html` from the local server.

## Honest limits

- All data is synthetic demo data, with no login, no payments,
  and no real customer data.
- Actual cover is a 14-day mean, not a forecast. The priority
  score is a labelled demo heuristic with a sensitivity check
  (39.6 / 53.1 / 57.7), not a prediction.
- Price proposals are drafts that are never auto-applied.
- Aging allocates payments FIFO because the seed ledger does
  not tag payments to specific credits.
- No AI or forecasting claim is made.
- Receipts persist only in this browser's localStorage and can
  be exported as JSON; there is no server-side audit store.
