// a still from a FRESH load of a built folder (a development-mode build: its __play/__engine hooks), Pokey pinned on a bank
//   node shootPin.mjs <dist> <stage> <layout> <up|side> <x30|deep|lip> <out.png>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, stage, layout, orient, pick, out] = process.argv.slice(2);
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length); if (u === '/') u = '/index.html';
  const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': T[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const vp = orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}?layout=${layout}&lessons=off`, { timeout: 120000 });
for (let t = Date.now(); Date.now() - t < 120000; ) { if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(500); }
await sleep(2000);
await page.evaluate(([s, l]) => window.__play(s, Number(l)), [stage, layout]);
await sleep(7000);
const hooked = await page.evaluate(() => [typeof window.__engine, typeof window.__play, location.href]);
if (hooked[0] !== 'function' && hooked[0] !== 'object') { await page.screenshot({ path: out });
if (process.env.PIN_DUMP) {
  const dump = await page.evaluate((fx) => {
    const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, s = e.currentStage, c = e.camera;
    const wx = c.x + fx * c.viewportWidth;
    const near = (a) => a <= wx + 20 && a >= wx - 20;
    return { cam: { x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.viewportWidth) }, wx: Math.round(wx),
      vines: [...(e.plainVines ?? []), ...(e.swingVines ?? []), ...(s.vines ?? [])].filter((v) => near(v.x)).map((v) => ({ x: Math.round(v.x), top: Math.round(v.topY), bottom: Math.round(v.bottomY ?? 0), type: v.vineType, rope: v.rope })).slice(0, 6),
      plats: s.platforms.filter((p) => p.x <= wx + 20 && p.x + p.width >= wx - 20 && p.width < 60).map((p) => ({ x: Math.round(p.x), y: p.y, w: Math.round(p.width), h: p.height, type: p.type, style: p.style })).slice(0, 6),
      trees: (s.trees ?? []).filter((t) => near(t.x)).slice(0, 4) };
  }, Number(process.env.PIN_DUMP));
  console.log('DUMP', JSON.stringify(dump));
} console.log('NO ENGINE HOOK', JSON.stringify(hooked), 'errors', JSON.stringify(errs)); await browser.close(); server.close(); process.exit(1); }
const info = await page.evaluate((pick) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, s = e.currentStage;
  const banks = s.platforms.filter((p) => p.height >= 90 && p.type === 'solid' && !p.broken);
  const ys = s.platforms.map((p) => p.y), top = Math.min(...ys), bot = Math.max(...ys);
  const sky = (s.zones || []).find((z) => z.kind === 'dark' && z.sky)?.sky;
  let b;
  if (pick === 'x30') b = [...banks].sort((a, c) => a.x - c.x)[Math.floor(banks.length * 0.3)];
  else if (pick === 'lip') b = sky && s.platforms.find((p) => Math.abs(p.y - sky.lip.y) < 2 && p.x <= sky.lip.x1 && p.x + p.width >= sky.lip.x0);
  else { const pool = banks.length ? banks : s.platforms.filter((p) => p.type === 'solid' && p.width >= 100 && !p.broken); const d = pool.filter((p) => p.y > top + (bot - top) * 0.7).sort((a, c) => a.y - c.y); b = d[Math.floor(d.length / 2)] ?? [...pool].sort((a, c) => c.y - a.y)[0]; }
  if (!b) return { none: true };
  const pin = { x: Math.round(b.x + Math.min(b.width / 2, 80)), y: b.y };
  const R = Object.getPrototypeOf(e).render;
  e.render = function () { const p = this.player; if (p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; } R.call(this); };
  return { banks: banks.length, seed: s.gen2?.seed, travel: s.config?.travel, pin, bank: { x: Math.round(b.x), y: b.y, w: Math.round(b.width), h: b.height, style: b.style } };
}, pick);
if (process.env.PIN_NODARK) await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; e.currentStage.zones = e.currentStage.zones.filter((z) => z.kind !== 'dark'); });
await sleep(Number(process.env.SETTLE_MS || 4000));
await page.screenshot({ path: out });
if (process.env.PIN_DUMP) {
  const dump = await page.evaluate((fx) => {
    const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, s = e.currentStage, c = e.camera;
    const wx = c.x + fx * c.viewportWidth;
    const near = (a) => a <= wx + 20 && a >= wx - 20;
    return { cam: { x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.viewportWidth) }, wx: Math.round(wx),
      vines: [...(e.plainVines ?? []), ...(e.swingVines ?? []), ...(s.vines ?? [])].filter((v) => near(v.x)).map((v) => ({ x: Math.round(v.x), top: Math.round(v.topY), bottom: Math.round(v.bottomY ?? 0), type: v.vineType, rope: v.rope })).slice(0, 6),
      plats: s.platforms.filter((p) => p.x <= wx + 20 && p.x + p.width >= wx - 20 && p.width < 60).map((p) => ({ x: Math.round(p.x), y: p.y, w: Math.round(p.width), h: p.height, type: p.type, style: p.style })).slice(0, 6),
      trees: (s.trees ?? []).filter((t) => near(t.x)).slice(0, 4) };
  }, Number(process.env.PIN_DUMP));
  console.log('DUMP', JSON.stringify(dump));
}
console.log(`${stage} L${layout} ${orient} ${pick}: ${JSON.stringify(info)} errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close(); process.exit(info.none ? 1 : 0);
