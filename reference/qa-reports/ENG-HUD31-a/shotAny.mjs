// (spotShot.mjs header) // A still from a FRESH load of the BUILT page (a development-mode build of the same commit, for its __engine hook): 3-1 at a listed
// (spotShot.mjs header) // layout, Pokey pinned standing at (x, y); 'wake' first stands him on the sky lip until the sky wakes, then moves him (after the wake).
// (spotShot.mjs header) // Lessons off (Dot's cards would cover the spot). DPR 2.
// (spotShot.mjs header) //   node pinShot.mjs <dist> <listIndex> <normal|easy> <up|side> <x> <y> <before|wake> <out.jpg>
// KIT-W3a-aq: box an's shooter + two spots: wall (Pokey on the piece that meets a tower wall, the wall's trunk beside him: R-165.669's camera)
//   and bedend (Pokey on wood under the nearest wood above it by a hurt bed's end, the head room R-165.677 keeps).
// KIT-W3a-an: the proof stills of 3-1 from a FRESH load of the BUILT page (one fresh load per still), Pokey pinned standing at each spot:
//   start | trunk0 (the first climb-down, the trunk top topA) | thorn (a hurt bed seen from its higher lip) | skybefore | skyafter | exit
//   node shots31.mjs <dist> <listIndex> <normal|easy> <up|side> <what> <out.jpg>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, idx, setting, orient, what, out, LEVEL] = process.argv.slice(2);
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
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}&lessons=off#autostart=1&level=${LEVEL}`, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let t = Date.now(); Date.now() - t < 120000; ) {
  info = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '${LEVEL}' && e.player && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, easy: !!e.easy, lip: ((e.currentStage.zones || []).find((z) => z.kind === 'dark' && z.sky) || {}).sky } : null; })()`);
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

const cands = await page.evaluate(() => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const P = e.platforms.filter((p) => !p.broken && p.pit !== 'hurt' && p.width > 60);
  const C = (e.collectibles || []).filter((c) => !c.collected && !c.hidden);
  const out = [];
  for (const c of C) for (const p of P) {
    const dy = p.y - c.y;
    if (!(dy > 180 && dy < 560)) continue;
    for (const dx of [180, 240, 300, 360]) { const x = c.x + dx; if (x >= p.x + 20 && x <= p.x + p.width - 20) { out.push({ x: Math.round(x), y: Math.round(p.y), c: [Math.round(c.x), Math.round(c.y), c.type] }); break; } }
  }
  return out.slice(0, 300);
});
let spot = null; console.log('candidates ' + cands.length);
for (const c of cands) {
  await page.evaluate((p) => { window.__pin = p; }, { x: c.x, y: c.y });
  await sleep(500);
  const n = await page.evaluate(() => document.querySelectorAll('.vh-heart.vh-see').length);
  if (n > 0) { spot = { x: c.x, y: c.y, info: 'a ' + c.c[2] + ' at ' + c.c[0] + ',' + c.c[1] + ' under the hearts (searched ' + (cands.indexOf(c) + 1) + ' of ' + cands.length + ')' }; break; }
}
if (!spot) { console.log('NO SPOT', what); await browser.close(); server.close(); process.exit(1); }
let woke = 'not asked';
if (spot.wake) {
  await page.evaluate((p) => { window.__pin = p; }, { x: spot.x, y: spot.y });
  for (let t = Date.now(); Date.now() - t < 15000; ) {
    woke = await page.evaluate(`(() => { const e = ${eng}; for (const [, st] of e.skyWoke || []) if (st.at !== undefined) return 'woke'; return 'asleep'; })()`);
    if (woke === 'woke') break;
    await sleep(300);
  }
  await sleep(3000);
} else if (!spot.start) await page.evaluate((p) => { window.__pin = p; }, { x: spot.x, y: spot.y });
await sleep(spot.start ? 1500 : 4500);
const sky = await page.evaluate(`(() => { const e = ${eng}; for (const [, st] of e.skyWoke || []) if (st.at !== undefined) return 'sky woken'; return 'sky asleep'; })()`);
if (process.env.MOCK) await page.addStyleTag({ content: process.env.MOCK });
if (process.env.FORCE) await page.evaluate(() => { for (const el of document.querySelectorAll('.vh-heart[data-hud-fade], .vh-medal-wrap[data-hud-fade]')) el.classList.add('vh-see'); }); // (FORCE: every heart and the badge faded, as if a pickup sat under each)
await sleep(400);
const faded = await page.evaluate(() => [...document.querySelectorAll('[data-hud-fade]')].map((el) => { const r = el.getBoundingClientRect(); return { cls: el.className, see: el.classList.contains('vh-see'), op: getComputedStyle(el).opacity, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
console.log('HUD pieces ' + faded.length + ', faded ' + faded.filter((f) => f.see).length + ': ' + JSON.stringify(faded.filter((f) => f.see)));
await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log(`${LEVEL} layout ${idx} (roll ${info.seed}) ${setting} ${orient} ${what}: ${spot.info}${spot.x !== undefined ? ', pinned ' + spot.x + ',' + spot.y : ''}; ${sky} (wake ${woke}); page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close();
