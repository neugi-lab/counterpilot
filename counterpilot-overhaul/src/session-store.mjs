// Session persistence (Turn 3, Oto msg_20261216_10760): receipts survive
// a reload in localStorage, but a corrupted/tampered payload is discarded
// whole (fail-closed) instead of partially trusted. Synthetic data only.
import { verifyReceiptChain } from "./core.mjs";
export const SESSION_KEY = "counterpilot.session.v1";
const SCREENS = ["reorder", "ledger", "cash-close", "margin"];
export function serializeSession(receiptsByScreen, log) {
  return JSON.stringify({ synthetic: true, receiptsByScreen, log });
}
export function parseSession(raw) {
  try {
    const data = JSON.parse(raw);
    if (!data || data.synthetic !== true || !Array.isArray(data.log)
        || !data.receiptsByScreen || typeof data.receiptsByScreen !== "object")
      return null;
    verifyReceiptChain(data.log, { requireGenesis: false }); // post-reset windows ok
    const byId = new Map(data.log.map((r) => [r.id, r]));
    for (const [screen, r] of Object.entries(data.receiptsByScreen)) {
      if (!SCREENS.includes(screen) || !r || byId.get(r.id)?.hash !== r.hash)
        return null;
    }
    return { receiptsByScreen: data.receiptsByScreen, log: Object.freeze([...data.log]) };
  } catch { return null; }
}
