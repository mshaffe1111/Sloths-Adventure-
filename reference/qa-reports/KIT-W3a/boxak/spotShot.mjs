// A still from a FRESH load of the BUILT page (a development-mode build of the same commit, for its __engine hook): 3-1 at a listed
// layout, Pokey pinned standing at (x, y); 'wake' first stands him on the sky lip until the sky wakes, then moves him (after the wake).
// Lessons off (Dot's cards would cover the spot). DPR 2.
//   node pinShot.mjs <dist> <listIndex> <normal|easy> <up|side> <x> <y> <before|wake> <out.jpg>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, idx, setting, orient, what, out] = process.argv.slice(2);
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length); if (u === '/') u = '/index.html';
  const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* */ } }, setting);
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}&lessons=off#autostart=1&level=3-1`, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let t = Date.now(); Date.now() - t < 120000; ) {
  info = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, easy: !!e.easy, lip: ((e.currentStage.zones || []).find((z) => z.kind === 'dark' && z.sky) || {}).sky } : null; })()`);
  if (info) break;
  const sk = page.getByRole('button', { name: /^skip/i }).first();
  if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  await sleep(400);
}
if (!info) { console.log('NOT STARTED', JSON.stringify(errs)); await browser.close(); server.close(); process.exit(1); }
// (the pin: every frame he stands at the spot, as box ai's shooters pin him)
await page.evaluate(() => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const R = Object.getPrototypeOf(e).render;
  e.render = function () { const pin = window.__pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; } R.call(this); };
});

const spot = await page.evaluate((what) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const P = e.platforms, V = e.vines;
  if (what.startsWith('trunk')) {
    const n = Number(what.slice(5) || 0);
    const ts = V.filter((v) => v.vineType === 'tree_climb' && P.some((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16)).sort((a, b) => a.topY - b.topY);
    const v = ts[n]; if (!v) return null;
    const p = P.find((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16);
    const side = v.x - p.x > 80 ? -1 : 1;
    return { x: Math.round(v.x + side * 62), y: Math.round(p.y), info: 'trunk ' + Math.round(v.x) + ' ' + Math.round(v.topY) + '-' + Math.round(v.bottomY) + ' on piece ' + Math.round(p.x) + '-' + Math.round(p.x + p.width) };
  }
  const caps = P.filter((p) => p.style === 'fungus_shelf').sort((a, b) => a.y - b.y);
  const c = caps[Number(what.slice(3) || 0)]; if (!c) return null;
  return { x: Math.round(c.x + c.width / 2), y: Math.round(c.y), info: 'cap ' + Math.round(c.x) + '-' + Math.round(c.x + c.width) + ' y ' + Math.round(c.y) + ' of ' + caps.length };
}, what);
if (!spot) { console.log('NO SPOT', what); await browser.close(); server.close(); process.exit(1); }
await page.evaluate((p) => { window.__pin = p; }, { x: spot.x, y: spot.y });
await sleep(5000);
await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log(`3-1 layout ${idx} (roll ${info.seed}) ${setting} ${orient} ${what}: ${spot.info}, pinned ${spot.x},${spot.y}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close();
