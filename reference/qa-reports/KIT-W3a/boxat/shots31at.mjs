// KIT-W3a-at: the proof stills of 3-1 on the merged tip, from a FRESH load of the BUILT page (one fresh load per still). as's shooter
// (KIT-W3a-as/shots31.mjs) without its pin: CI #127, a still that says he stands on X is SETTLED BY PHYSICS. He is set down ONCE with his
// feet (player.y) 2 px over X's top (the lead's correction), nothing holds him after, and the still is taken only once the engine says grounded; it prints feet y,
// grounded and X's top y. FEET = player.y: the engine lands him with p.y = plat.y (engine.ts:2985, 2678, 2867, 2926); player.y +
// player.height (the brief's formula) is printed beside it and is 48 px under his feet.
//   node shots31at.mjs <dist> <listIndex> <normal|easy> <up|side> <start|firstClimbDown|exit> <out.jpg>
//   start: the SHIPPING build (no page hook): a plain fresh load, intro skipped, a still after 8 s of play, unmoved.
//   firstClimbDown | exit: the development build of the same commit (its __engine hook); firstClimbDown with Dot's lessons on (a fresh device).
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
const done = async (code) => { await browser.close(); server.close(); process.exit(code); };
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}${what === 'exit' ? '&lessons=off' : ''}#autostart=1&level=3-1`, { timeout: 120000 });
const hud = async () => page.evaluate(() => {
  const q = (s) => document.querySelectorAll(s).length;
  const lives = [...document.querySelectorAll('[class*="lives"], [class*="Lives"]')].map((n) => n.textContent.trim()).filter(Boolean)[0] || '';
  return 'hearts els ' + q('[class*="heart"]') + ', lives badge "' + lives.slice(0, 20) + '"';
});
if (what === 'start') {
  for (let t = Date.now(); Date.now() - t < 20000; ) { const sk = page.getByRole('button', { name: /^skip/i }).first(); if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {}); await sleep(400); }
  await sleep(8000);
  await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
  console.log(`3-1 SHIPPING build list index ${idx} ${setting} ${orient} start (unmoved, 8 s of play): ${await hud()}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
  await done(0);
}
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let t = Date.now(); Date.now() - t < 120000; ) {
  info = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed } : null; })()`);
  if (info) break;
  const sk = page.getByRole('button', { name: /^skip/i }).first();
  if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  await sleep(400);
}
if (!info) { console.log('NOT STARTED (no __engine: a development build is needed)', JSON.stringify(errs)); await done(1); }
const spot = await page.evaluate((what) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const P = e.platforms.filter((p) => !p.broken), V = e.vines, st = e.currentStage;
  if (what === 'firstClimbDown') {
    // (as's pick, the climbDownLesson.test pick: the highest trunk with a floor at its top, the floor nearest it; 30 px from the trunk)
    const off = (p, v) => Math.max(0, p.x - v.x, v.x - (p.x + p.width));
    const ts = V.filter((v) => v.vineType === 'tree_climb' && P.some((p) => p.pit !== 'hurt' && Math.abs(p.y - v.topY) <= 14 && p.width >= 120 && off(p, v) <= 60)).sort((a, b) => a.topY - b.topY);
    const v = ts[0]; if (!v) return null;
    const p = P.filter((p) => p.pit !== 'hurt' && Math.abs(p.y - v.topY) <= 14 && p.width >= 120).sort((a, b) => off(a, v) - off(b, v))[0];
    const cx = Math.min(Math.max(v.x + (v.x - p.x > p.x + p.width - v.x ? -30 : 30), p.x + 10), p.x + p.width - 10);
    return { x: Math.round(cx - e.player.width / 2), top: p.y, px0: p.x, px1: p.x + p.width, info: 'first trunk-down x ' + Math.round(v.x) + ' y ' + Math.round(v.topY) + '-' + Math.round(v.bottomY) + ', floor ' + Math.round(p.x) + '-' + Math.round(p.x + p.width) + ' (' + (p.style || '') + ')' };
  }
  if (what === 'exit') {
    const x = st.exitTotemX - 140;
    const p = P.filter((p) => p.pit !== 'hurt' && x >= p.x + 8 && x <= p.x + p.width - 8 && Math.abs(p.y - st.exitTotemY) <= 260).sort((a, b) => Math.abs(a.y - st.exitTotemY) - Math.abs(b.y - st.exitTotemY))[0];
    return p ? { x: Math.round(x - e.player.width / 2), top: p.y, px0: p.x, px1: p.x + p.width, info: 'exit totem ' + Math.round(st.exitTotemX) + ',' + Math.round(st.exitTotemY) + ', floor ' + Math.round(p.x) + '-' + Math.round(p.x + p.width) + ' (' + (p.style || '') + ')' } : null;
  }
  return null;
}, what);
if (!spot) { console.log('NO SPOT', what); await done(1); }
// set down ONCE, feet 2 px over the top; nothing holds him after
await page.evaluate((s) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; const p = e.player; p.x = s.x; p.y = s.top - 2; p.vx = 0; p.vy = 0; if (e.lives < 5) e.lives = 9; }, spot);
const state = async () => page.evaluate((s) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; const p = e.player; return { feet: Math.round(p.y * 10) / 10, yh: Math.round((p.y + p.height) * 10) / 10, grounded: !!p.grounded, x: Math.round(p.x), t: e.gameTime, top: Math.round(s.top * 10) / 10 }; }, spot);
let st0 = null;
for (let t = Date.now(); Date.now() - t < 5000; ) { const s = await state(); if (s.grounded) { st0 = s; break; } await sleep(50); }
if (!st0) { console.log('NEVER GROUNDED', JSON.stringify(await state())); await done(1); }
const bub = async () => page.evaluate(() => [...document.querySelectorAll('.dg-bub')].map((b) => { let o = 1, n = b; while (n && n.nodeType === 1) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement; } const r = b.getBoundingClientRect(); return b.textContent.trim() + ' [box ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ', opacity ' + o.toFixed(2) + ', in view ' + (r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) + ']'; }).join(' | ') || '(no bubble)');
let line = '(not waited)', wait = 0, firstAt = null;
if (what === 'firstClimbDown') {
  for (let t = Date.now(); Date.now() - t < 20000; ) { line = await bub(); if (/climb down/i.test(line)) { firstAt = (await state()).t; break; } await sleep(100); }
  await sleep(1500); // the card's own entrance
} else await sleep(4000);
const s1 = await state();
wait = Math.round((s1.t - st0.t) * 100) / 100;
await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
line = await bub();
console.log(`3-1 DEV build list index ${idx} (roll ${info.seed}) ${setting} ${orient} ${what}: ${spot.info}; set down once at x ${spot.x}, settled by physics: on arrival feet (player.y, the engine's own: engine.ts:2985 p.y = plat.y) ${st0.feet} grounded ${st0.grounded}; at the still feet ${s1.feet} (player.y + player.height ${s1.yh}) grounded ${s1.grounded} x ${s1.x}; floor top ${s1.top}; STANDS ON IT: ${s1.grounded && Math.abs(s1.feet - s1.top) <= 2 ? 'yes' : 'NO'} (feet within 2 px of the top, grounded); ${wait} s of game time since he was grounded at the top (the climb-down line first in the page at +${firstAt === null ? 'never' : Math.round((firstAt - st0.t) * 100) / 100} s); card: ${line}; ${await hud()}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await done(0);
