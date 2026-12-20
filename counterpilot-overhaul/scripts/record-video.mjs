// Real recording Turn 17: drive dist 08bc69ad in headless Chrome via CDP,
// screenshot every 500ms aligned to captions-vo-v54.srt (58s), frames -> ffmpeg.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const OUT = `${process.env.HOME}/workspace/counterpilot-video-frames`;
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const server = spawn("python3", ["-m", "http.server", "8791", "--bind", "127.0.0.1"],
  { cwd: `${process.env.HOME}/workspace/counterpilot-overhaul`, stdio: "ignore" });
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu",
  "--remote-debugging-port=9333",`--user-data-dir=/tmp/cp-chrome-${Date.now()}`,"--disable-dev-shm-usage", "--window-size=1280,1150", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise(r => setTimeout(r, ms));
let targets; for(let i=0;i<20;i++){try{targets=await (await fetch("http://127.0.0.1:9333/json/list")).json();break}catch{await wait(500)}} if(!targets) throw new Error("chrome CDP tidak naik");

const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(res => { const i = ++id;
  pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1150, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://127.0.0.1:8791/index.html" });
await wait(3000);
const ev = async (expr) => { const r = await send("Runtime.evaluate",
  { expression: expr, returnByValue: true, awaitPromise: true });
  return r.result?.result?.value; };
await ev("localStorage.clear(); location.reload()"); await wait(2500);
console.log("gates0:", await ev("document.body.innerText.includes('0/4')"));
console.log("title:", await ev("document.title"));
console.log("has53:", await ev("document.body.innerText.includes('35.0 + 12.1 + 6.0 = 53.1')"));
console.log("hasSens:", await ev("document.body.innerText.includes('39.6') && document.body.innerText.includes('57.7')"));
const click = (re) => ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/${re}/.test(x.textContent));if(b){b.scrollIntoView({block:'center'});b.click();return b.textContent.trim().slice(0,60)}return null})()`);
// timeline actions at seconds (caption-aligned)
const actions = [
  [13.7, async () => console.log("tab", await click("Reorder"))],
  [18.0, async () => console.log("approve", await click("Approve reorder"))],
  [24.0, async () => console.log("tab", await click("Customer Ledger"))],
  [27.0, async () => console.log("draft", await click("Draft reminder"))],
  [33.0, async () => console.log("tab", await click("Cash Close"))],
  [36.0, async () => console.log("close", await click("Close day"))],
  [42.0, async () => console.log("tab", await click("^Margin$|Margin"))],
  [45.0, async () => console.log("margin-approve", await click("Approve locked draft"))],
  [48.1, async () => { console.log("export-scroll", await ev("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Export audit log/.test(x.textContent));if(b){b.scrollIntoView({block:'center'});return 'found'}return 'missing'})()")); }],
  [49.5, async () => console.log("export-click", await click("Export audit log"))],
  [52.0, async () => { console.log("tab", await click("Morning Brief")); await ev("window.scrollTo(0,0)"); }],
];
let frame = 0; const t0 = Date.now(); let ai = 0;
while ((Date.now() - t0) / 1000 < 58.2) {
  const t = (Date.now() - t0) / 1000;
  while (ai < actions.length && t >= actions[ai][0]) { await actions[ai][1](); ai++; }
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const data = shot.result?.data;
  if (data) writeFileSync(`${OUT}/f${String(frame++).padStart(4, "0")}.png`, Buffer.from(data, "base64"));
  await wait(450);
}
console.log("frames:", frame, "elapsed:", ((Date.now() - t0) / 1000).toFixed(1));
console.log("receipts:", await ev("document.body.innerText.match(/Receipt log \\(\\d+\\)/)?.[0] || 'none-in-view'"));
ws.close(); chrome.kill(); server.kill();
