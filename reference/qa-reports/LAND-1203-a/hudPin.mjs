// LAND-1203-a: R-165.678's owed proof stills. A FRESH load of the BUILT page (a development build of the batch, for its __engine hook;
// ENG-HUD31-a's recipe: NODE_ENV=development vite build --mode development), one load per still, lessons off, DPR 2. Pokey is pinned so his
// body sits under a HUD piece on screen (the real fade path: needsUnder counts him), steering the pin each 0.6 s from the live camera until
// his screen box overlaps the piece (the camera clamps at the stage's edge). Then ONE evaluate dumps every [data-hud-fade] piece's class,
// computed opacity and box, Pokey's screen box and which pieces he overlaps; then the still. Built from ENG-HUD31-a/shots31hud.mjs.
//   node hudPin.mjs <dist> <level> <layoutIndex> <normal|easy> <up|side> <heart|medal> <out.jpg>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, level, idx, setting, orient, target, out] = process.argv.slice(2);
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
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx)}&lessons=off#autostart=1&level=${level}`, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let t = Date.now(); Date.now() - t < 120000; ) {
  info = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '${level}' && e.player && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, easy: !!e.easy } : null; })()`);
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
const SEL = target === 'medal' ? '.vh-medal-wrap[data-hud-fade]' : '.vh-heart[data-hud-fade]';
const state = (sel) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const p = e.player, z = e.zoom, c = e.camera;
  const pk = { x0: (p.x - c.x) * z, y0: (p.y - p.height - c.y) * z, x1: (p.x + p.width - c.x) * z, y1: (p.y - c.y) * z };
  const t = document.querySelector(sel); const r = t && t.getBoundingClientRect();
  const hit = (b) => pk.x0 < b.right && pk.x1 > b.left && pk.y0 < b.bottom && pk.y1 > b.top;
  const pieces = [...document.querySelectorAll('[data-hud-fade]')].map((el) => { const b = el.getBoundingClientRect(); return { cls: el.className, op: getComputedStyle(el).opacity, box: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], pokeyOver: hit(b) }; });
  return { cam: [Math.round(c.x), Math.round(c.y)], zoom: +z.toFixed(3), pw: p.width, ph: p.height, pokey: [Math.round(pk.x0), Math.round(pk.y0), Math.round(pk.x1), Math.round(pk.y1)], target: r ? { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] } : null, over: r ? hit(r) : false, pieces };
};
let s = await page.evaluate(state, SEL), steps = 0, held = 0;
if (!s.target) { console.log('NO TARGET', SEL); await browser.close(); server.close(); process.exit(1); }
for (; steps < 24 && held < 2; steps++) {
  // his body centre on the piece's centre, in world units, from the camera as it is now
  const pin = { x: Math.round(s.cam[0] + s.target.cx / s.zoom - s.pw / 2), y: Math.round(s.cam[1] + s.target.cy / s.zoom + s.ph / 2) };
  await page.evaluate((p) => { window.__pin = p; }, pin);
  await sleep(600);
  s = await page.evaluate(state, SEL);
  held = s.over ? held + 1 : 0;
}
await sleep(1500); // (the fade loop measures pieces every 0.4 s; any opacity transition settles)
const dump = await page.evaluate(state, SEL);
await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
const faded = dump.pieces.filter((f) => /vh-see/.test(f.cls));
console.log(`${level} layout ${idx} (roll ${info.seed}) ${setting} ${orient} target ${target}: steered ${steps} steps, Pokey over target: ${dump.over}; cam ${dump.cam} zoom ${dump.zoom}; Pokey screen box ${dump.pokey}; target box ${dump.target && dump.target.box}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
console.log('HUD pieces ' + dump.pieces.length + ', faded ' + faded.length + ':');
for (const f of dump.pieces) console.log('  ' + JSON.stringify(f));
await browser.close(); server.close();
process.exit(dump.over ? 0 : 3);
