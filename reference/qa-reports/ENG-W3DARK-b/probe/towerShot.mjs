// ENG-W3DARK-b (R-165.659): stills of 3-1's down tower from a FRESH load of the BUILT page (a development-mode build, for its __engine
// hook; the pin as KIT-W3a boxaj pinShot.mjs): Pokey pinned on the LIP (the lowest bank with another bank over it in x) and on the DEEP
// floor (the lowest bank). Lessons off. DPR 2.   node towerShot.mjs <dist> <layoutIndex> <normal|easy> <up|side> <lip|deep> <out.jpg>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, idx, setting, orient, spot, out] = process.argv.slice(2);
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
  info = await page.evaluate(`(() => { const e = ${eng}; if (!(e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.gameTime > 1)) return null;
    const banks = e.platforms.filter((q) => q.type === 'solid' && q.height >= 80 && q.width >= 100 && !q.crown && !q.art);
    const over = (q) => banks.some((o) => o !== q && o.y + o.height + 40 < q.y && o.y > q.y - 700 && Math.min(o.x + o.width, q.x + q.width) - Math.max(o.x, q.x) > 40);
    const deep = banks.reduce((a, b) => (b.y > a.y ? b : a));
    const lips = banks.filter((q) => q !== deep && over(q)).sort((a, b) => b.y - a.y);
    const lip = lips[0];
    const ov = lip && banks.filter((o) => o !== lip && o.y < lip.y && Math.min(o.x + o.width, lip.x + lip.width) - Math.max(o.x, lip.x) > 40).sort((a, b) => b.y - a.y)[0];
    const xIn = (q) => { const o = ov && Math.max(ov.x, q.x), c = ov && Math.min(ov.x + ov.width, q.x + q.width); return o !== undefined && c > o ? (o + c) / 2 : q.x + q.width / 2; };
    return { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, banks: banks.length, deep: { x: deep.x + deep.width / 2, y: deep.y, w: deep.width }, lip: lip && { x: xIn(lip), y: lip.y, x0: lip.x, x1: lip.x + lip.width, over: ov && { x0: ov.x, x1: ov.x + ov.width, y: ov.y, h: ov.height } } }; })()`);
  if (info) break;
  const sk = page.getByRole('button', { name: /^skip/i }).first();
  if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  await sleep(400);
}
if (!info) { console.log('NOT STARTED', JSON.stringify(errs)); await browser.close(); server.close(); process.exit(1); }
await page.evaluate(() => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const R = Object.getPrototypeOf(e).render;
  e.render = function () { const pin = window.__pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; } R.call(this); };
});
const at = spot === 'deep' ? info.deep : info.lip;
// (the player's y is his feet, as boxaj pinShot.mjs stands him on the sky lip at the lip's own y)
await page.evaluate((p) => { window.__pin = p; }, { x: Math.round(at.x - 20), y: Math.round(at.y) });
await sleep(5000);
await page.screenshot({ path: out, type: 'jpeg', quality: 72 });
console.log(`3-1 index ${idx} (roll ${info.seed}) ${setting} ${orient} ${spot}: banks ${info.banks}; pinned on ${JSON.stringify(at)}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close();
