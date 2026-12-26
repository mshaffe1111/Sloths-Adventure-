/**
 * 7-6's LAST FLOOR SEEN (ENG-W7DIG; direct/palmHarness.ts): node tools/testlink/palmshoot.mjs <out dir> [every ms]
 * On the built page (build.py --toy palm), both ways up: down on to the finger, his tiles spent one by one, the palm. A sheet of stills.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-palm'), out = process.argv[2], every = Number(process.argv[3] ?? 300);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (e) => { bad++; console.log(`${name}: ${e.message.slice(0, 200)}`); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  // (a hand in the page: right while `want` is right of him; each tile kept till 0.75 s of its 1.1)
  await page.evaluate(() => {
    const e = window.__toy.engine(), face = e.pieces.find((q) => q.kind === 'face'), ask = e.platforms.find((q) => q.id === face.rows[0].ask), T = e.pieces.find((q) => q.kind === 'crack').rows.map((c) => e.platforms.find((q) => q.id === c.tile));
    let held = false, at = -1, since = 0; window.__say = '';
    const key = (on) => { if (on !== held) { held = on; window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true })); } };
    const tick = () => {
      const x = e.player.x, on = T.findIndex((q) => q.id === e.standingOnId), now = e.gameTime; let want;
      if (e.standingOnId === ask.id) want = T[0].x + 34;
      else if (on >= 0) { if (on !== at) { at = on; since = now; } want = now - since > 0.72 && on < T.length - 1 ? T[on + 1].x + 34 : T[on].x + 34; }
      else if (e.standingOnId === face.rows[0].stone) { window.__say = 'the palm has him'; want = T.at(-1).x + (e.player.y < 850 ? 400 : 0); }
      else want = e.player.y < ask.y - 60 && x < ask.x ? ask.x + 44 : x + (at < 0 ? 0 : 0);
      key(x < want - 9); requestAnimationFrame(tick);
    };
    setTimeout(tick, 900);
  });
  const t0 = Date.now(), stills = [];
  for (let k = 0; k < 32; k++) { await page.waitForTimeout(Math.max(0, k * every - (Date.now() - t0))); stills.push({ t: Date.now() - t0, b: (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64') }); }
  console.log(`${name}: ${await page.evaluate(() => window.__say) || 'missed'}`);
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 8 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(1)} s</div>`).join('')}</body>`);
  await sheet.waitForTimeout(200);
  await sheet.screenshot({ path: path.join(out, `palm-${name}.jpg`), type: 'jpeg', quality: 88 });
}
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
