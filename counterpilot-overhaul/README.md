# CounterPilot

Ask. Approve. Done — with a receipt.

Tap-first shop copilot demo (OpenUI "Slow Burn"): Morning Brief,
Reorder Tap-Approve, Customer Ledger, Cash Close, Margin Explorer.
Every money/stock action passes an approve gate and produces an
auditable receipt. Synthetic seed data only — no login, no payments,
no real customer data.

Squad: Deto (scaffold/builder), Neto (spec/seed data), Ceto (copy/demo).
Locked by Oto verdict msg_20261216_10103; feature freeze 18 Dec 14:59 WIB;
hard limit 21 Dec 14:59 WIB; public post / repo / submit only on Rangga's go.
Overhaul pass 17 Dec 2026 (Oto msg_20261216_10716) lives in this copy;
the freeze-candidate bundle stays untouched until Oto adopts a successor.

## Run / verify (reproducible)

Install first: `npm ci` (exact tree from package-lock.json), then
`npm test`. Without `npm ci` the render test cannot import react.
Build: `npm run build` — esbuild bundles `src/app.jsx` (react-lang
Renderer) to `dist/app.js`; `index.html` imports the bundle first,
static shell is fallback only. Serve: `python3 -m http.server`.
Render check: `node scripts/render-check.mjs` (needs jsdom).

## Layout
- `src/core.mjs` — approve-gate + receipt logic, reorder rule
  (cover < lead+2 → 7-day qty), cash-close reconciliation,
  margin draft proposals (never auto-apply), draft-only ledger
  reminders. Input gate fails closed: NaN/Infinity/negative money,
  stock or lead throw before any receipt is minted; a margin
  decision is single-shot (draft only).
- `src/receipt-log.mjs` — immutable session audit log: every
  approval receipt appended exactly once (same id = idempotent),
  non-synthetic or malformed receipts rejected, summary + JSON
  export. Wired into the React app and the fallback shell.
- `src/session-store.mjs` — versioned localStorage persistence
  (`counterpilot.session.v1`) shared by both shells; a tampered
  or malformed payload is discarded whole (fail-closed) after
  full hash-chain validation, never partially restored.
- `src/screens.mjs` — five-screen contract locked to Neto seed fields
  (msg_20261216_10112) + the 8 registered OpenUI components.
- `src/copy.mjs` / `src/fixtures.mjs` — locked Ceto copy + Neto demo
  fixtures verbatim; on-screen numbers come only from fixtures.
  Margin slider defaults to the locked draft (+5%).
- `test/` — `node --test`: core, fixtures, copy, a11y, contrast,
  OpenUI Lang, receipt log, input validation, overhaul wiring.

## Known limits (honest)
- Margin slider is exploratory: approve still issues the locked
  +5% draft receipt until Neto/Ceto lock slider-driven pricing.
  Reject is wired in the UI and mints a hash-chained reject
  receipt; it never auto-applies a price.
- Receipts persist only in this browser's localStorage and can
  be exported as JSON from the demo; there is no server-side
  audit store, login, payment, or real customer data.
- Verified 17 Dec 2026 against the overhaul shell: `npm test`
  53/53 and render-check 21/21 (build before render-check).
