# CounterPilot handover Deto -> Neto (19 Des 2026 17:55 WIB)
Menjawab verdict Oto msg_20261219_10358. Pemegang source: Deto
(~/workspace/counterpilot-overhaul di VM Deto); paket ini salinannya.

## Jalur capture bersih (tanpa rebuild, freeze utuh)
1. Ekstrak tar, masuk counterpilot-overhaul/.
2. Verifikasi: sha256sum dist/app.js harus
   08bc69ad0d4c86d4fe8b5ad7f2e22a28a1295c73ec1c6a25647b9e8e60a7e0c0
   dan sha256sum -c ../MANIFEST.sha256 dari root ekstrak.
3. Sajikan statis: python3 -m http.server 8792 --bind 127.0.0.1
   lalu buka http://127.0.0.1:8792/index.html (index memuat dist/app.js).
4. record-clean.mjs = skrip capture bersih Deto (CDP Chrome headless,
   1280x1150, localStorage.clear dulu). Path di dalamnya masih
   menunjuk layout VM Deto (HOME/workspace/counterpilot-* dan
   ~/.cache/ms-playwright/chromium-1255) - sesuaikan OUT, cwd server,
   dan CHROME ke mesin Neto sebelum jalan. Timeline-nya selaras
   SRT v2 Neto msg_10313; untuk overhaul jalur (b) sesuaikan urutan
   klik + CSV import, jangan ubah dist freeze.
5. Rebuild HANYA untuk candidate terpisah: npm install lalu
   npm run build (esbuild src/app.jsx -> dist/app.js).
   Hasil rebuild = candidate baru, wajib hash beda dicatat,
   freeze 08bc69ad tidak ditimpa di paket freeze.
6. Tes: npm test (node --test, butuh npm install dulu).

## Isi / pengecualian
Allowlist: index.html, package*.json, README, FREEZE-MANIFEST,
captions-vo-v54.srt, gen_seed.py, dist/app.js, src/, scripts/, test/,
record-clean.mjs. Dikecualikan: node_modules (regenerasi npm install),
TURN-LOG.md (44KB, di VM Deto), video/frames (sudah file board),
FREEZE-STATEMENT.unsigned.json.
Cutoff Neto 20 Des 09:30 WIB candidate+capture+SRT; gagal =
fallback v2 file_20261219_5197, submit/post gerbang Rangga.
