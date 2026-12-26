/**
 * NO BLACK SLAB AT A BANK'S END, IN PIXELS (ENG-STEPFOOT, 2026-12-22): bakes each world's bank end piece with the game's own code
 * (groundPaint.ts endSolid) and counts the pixels that are clear in the painted sheet (alpha under 16) and joined to the open air at the
 * piece's right edge, yet solid (alpha 128 or more) in the baked piece: air filled in, in the sheet's black.
 *   node tools/engine/endslab.mjs [--root <tree>] [--out <dir: each piece over a bright colour>]      exit 1 when any world has one
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? undefined : process.argv[i + 1]; };
const root = path.resolve(arg('--root') ?? '.'), out = arg('--out');
if (out) fs.mkdirSync(out, { recursive: true });
const server = await createServer({
  root, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: path.join(process.env.TMPDIR ?? '/tmp', `endslab-${process.pid}`),
  server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
  plugins: [{ name: 'blank', configureServer(s) { s.middlewares.use('/blank', (_q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><body></body>'); }); } }],
});
await server.listen();
const browser = await chromium.launch();
let bad = 0;
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/blank`);
  for (let w = 1; w <= 10; w++) {
    const r = await page.evaluate(async (w) => {
      const G = await import('/src/game/groundPaint.ts'), { GROUND_FRAMES } = await import('/src/game/groundAtlasData.ts');
      for (let i = 0; i < 600 && !G.warmGround(w); i++) await new Promise((q) => setTimeout(q, 50));
      const img = G.groundSheetImage(w), res = { slab: 0, dark: 0, ms: 0, pic: '' };
      for (const e of GROUND_FRAMES[w].ends ?? [GROUND_FRAMES[w].end]) {
        const c = document.createElement('canvas'); c.width = e.w; c.height = e.h;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h);
        const raw = g.getImageData(0, 0, e.w, e.h).data, t = performance.now(), solid = G.endSolid(img, e, w);
        res.ms += performance.now() - t;
        const s = solid.getContext('2d').getImageData(0, 0, e.w, e.h).data, seen = new Uint8Array(e.w * e.h), st = [];
        const push = (i) => { if (!seen[i] && raw[i * 4 + 3] < 16) { seen[i] = 1; st.push(i); } };
        for (let y = 0; y < e.h; y++) push(y * e.w + e.w - 1);
        while (st.length) { const i = st.pop(), x = i % e.w; if (x) push(i - 1); if (x < e.w - 1) push(i + 1); if (i >= e.w) push(i - e.w); if (i < e.w * (e.h - 1)) push(i + e.w); }
        for (let i = 0; i < seen.length; i++) if (seen[i] && s[i * 4 + 3] >= 128) { res.slab++; if (s[i * 4] + s[i * 4 + 1] + s[i * 4 + 2] < 90) res.dark++; }
        const o = document.createElement('canvas'); o.width = e.w; o.height = e.h;
        const og = o.getContext('2d'); og.fillStyle = '#ff40ff'; og.fillRect(0, 0, e.w, e.h); og.drawImage(solid, 0, 0); res.pic = o.toDataURL();
      }
      return res;
    }, w);
    if (r.slab) bad++;
    console.log(`world ${w}: ${r.slab} pixels of open air made solid, ${r.dark} of them near black; baked in ${r.ms.toFixed(0)} ms`);
    if (out) fs.writeFileSync(path.join(out, `end-w${w}.png`), Buffer.from(r.pic.split(',')[1], 'base64'));
  }
} finally { await browser.close(); await server.close(); }
console.log(`endslab: 10 worlds, bad ${bad}`);
process.exit(bad ? 1 : 0);
