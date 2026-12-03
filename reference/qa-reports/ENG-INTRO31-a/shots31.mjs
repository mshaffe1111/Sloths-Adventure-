// ENG-INTRO31-a MOCK: 'trunk0rise' = trunk0 with that trunk's top raised RISE px (env, default 110) at run time: how the engine draws a way-down trunk
//   that rises out of its floor (the planned introduce shape). A mock-up only; nothing in the build changes.
// KIT-W3a-ar (R-165.664): box aq's shooter + the 'firstClimbDown' spot: Dot's lessons ON (a fresh device: the climb-down lesson is new),
//   Pokey set standing on the floor at the FIRST trunk-down's top (the highest way-down trunk, trunk0's pick), his feet on its floor;
//   stills at 1 s and 3 s after his arrival (out-1s.jpg, out-3s.jpg), and Dot's bubble words printed at each.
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
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}${what === 'firstClimbDown' ? '' : '&lessons=off'}#autostart=1&level=3-1`, { timeout: 120000 });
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
  const P = e.platforms.filter((p) => !p.broken), V = e.vines, st = e.currentStage;
  const on = (x, y, d = 40) => P.filter((p) => p.pit !== 'hurt' && x >= p.x + 8 && x <= p.x + p.width - 8 && p.y >= y - d && p.y <= y + d).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0];
  if (what === 'firstClimbDown') {
    // (the climbDownLesson.test pick: the highest trunk with a floor at its top, the floor nearest it; he stands on that floor 30 px
    // from the trunk, on the floor's side, as he would walking up to it; the engine keeps a grounded Pokey's y at the floor's top)
    const off = (p, v) => Math.max(0, p.x - v.x, v.x - (p.x + p.width));
    const ts = V.filter((v) => v.vineType === 'tree_climb' && P.some((p) => p.pit !== 'hurt' && Math.abs(p.y - v.topY) <= 14 && p.width >= 120 && off(p, v) <= 60)).sort((a, b) => a.topY - b.topY);
    const v = ts[0]; if (!v) return null;
    const p = P.filter((p) => p.pit !== 'hurt' && Math.abs(p.y - v.topY) <= 14 && p.width >= 120).sort((a, b) => off(a, v) - off(b, v))[0];
    const cx = Math.min(Math.max(v.x + (v.x - p.x > p.x + p.width - v.x ? -30 : 30), p.x + 10), p.x + p.width - 10);
    return { x: Math.round(cx - e.player.width / 2), y: Math.round(p.y), cd: true, info: 'first trunk-down ' + Math.round(v.x) + ' ' + Math.round(v.topY) + '-' + Math.round(v.bottomY) + ' by floor ' + Math.round(p.x) + '-' + Math.round(p.x + p.width) + ' y ' + Math.round(p.y) + ' of ' + ts.length };
  }
  if (what === 'trunk0' || what === 'trunk0rise') {
    const ts = V.filter((v) => v.vineType === 'tree_climb' && P.some((p) => Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16)).sort((a, b) => a.topY - b.topY);
    const v = ts[0]; if (!v) return null;
    const p = P.find((p) => Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16);
    // (box aq: the pin stays inside the tower walls, where he can stand: box an's rule put him at 1298 past a wall at 1260 on roll 4)
    const Wl = e.walls || { minX: 20, maxX: st.config.levelWidth - 20 };
    let side = v.x - p.x > 80 ? -1 : 1;
    if (v.x + side * 62 > Wl.maxX - 22) side = -1;
    if (v.x + side * 62 < Wl.minX + 22) side = 1;
    if (what === 'trunk0rise') { const rise = Number(window.__rise || 110); v.topY -= rise; }
    return { x: Math.round(v.x + side * 62), y: Math.round(p.y), info: (what === 'trunk0rise' ? 'MOCK raised ' + (window.__rise || 110) + ' px; ' : '') + 'first trunk top (highest, the route order down) ' + Math.round(v.x) + ' ' + Math.round(v.topY) + '-' + Math.round(v.bottomY) + ' on piece ' + Math.round(p.x) + '-' + Math.round(p.x + p.width) + ' of ' + ts.length };
  }
  if (what === 'thorn') {
    const beds = P.filter((p) => p.pit === 'hurt').sort((a, b) => a.x - b.x);
    for (const b of beds) {
      // the higher lip: a standable piece above the bed whose edge meets the bed's span (either side), the nearest above
      const lips = P.filter((p) => p.pit !== 'hurt' && p.y < b.y - 40 && p.y > b.y - 900 && (Math.abs(p.x + p.width - b.x) < 120 || Math.abs(p.x - (b.x + b.width)) < 120)).sort((a, c) => c.y - a.y);
      const l = lips[0]; if (!l) continue;
      const left = Math.abs(l.x + l.width - b.x) < 120;
      return { x: Math.round(left ? l.x + l.width - 30 : l.x + 30), y: Math.round(l.y), info: 'hurt bed ' + Math.round(b.x) + '-' + Math.round(b.x + b.width) + ' y ' + Math.round(b.y) + ' (' + (b.style || '') + '), lip ' + Math.round(l.x) + '-' + Math.round(l.x + l.width) + ' y ' + Math.round(l.y) + ' of ' + beds.length + ' beds' };
    }
    return null;
  }
  if (what === 'skybefore' || what === 'skyafter') {
    const z = (st.zones || []).find((z) => z.kind === 'dark' && z.sky); if (!z) return null;
    const lip = z.sky.lip;
    if (what === 'skyafter') return { x: Math.round((lip.x0 + lip.x1) / 2), y: Math.round(lip.y), info: 'sky lip ' + Math.round(lip.x0) + '-' + Math.round(lip.x1) + ' y ' + Math.round(lip.y), wake: true };
    for (const dx of [140, 200, 260, 100]) { const p = on(lip.x0 - dx, lip.y, 200); if (p) return { x: Math.round(lip.x0 - dx), y: Math.round(p.y), info: 'before the sky lip ' + Math.round(lip.x0) + '-' + Math.round(lip.x1) + ' y ' + Math.round(lip.y) + ', ' + dx + ' px short' }; }
    return null;
  }
  if (what === 'wall') {
    const W = e.walls || { minX: 20, maxX: st.config.levelWidth - 20 };
    const near = (v) => v.x < W.minX + 140 || v.x > W.maxX - 140;
    const ts = V.filter((v) => v.vineType === 'tree_climb' && near(v)).map((v) => ({ v, p: P.find((p) => p.pit !== 'hurt' && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x - 10 && v.x <= p.x + p.width + 10) })).filter((o) => o.p).sort((a, b) => a.v.topY - b.v.topY);
    const o = ts[0]; if (!o) return null;
    const left = o.v.x < W.minX + 140;
    const x = left ? Math.max(o.p.x, W.minX) + 70 : Math.min(o.p.x + o.p.width, W.maxX) - 70;
    return { x: Math.round(x), y: Math.round(o.p.y), info: (left ? 'left' : 'right') + ' wall ' + (left ? W.minX : W.maxX) + ', its trunk ' + Math.round(o.v.x) + ' ' + Math.round(o.v.topY) + '-' + Math.round(o.v.bottomY) + ' on piece ' + Math.round(o.p.x) + '-' + Math.round(o.p.x + o.p.width) + ' of ' + ts.length + ' wall trunks' };
  }
  if (what === 'bedend' || what.startsWith('bedend@')) {
    // pairs (lower a, upper b), both not hurt, wood across > 30 px, b over a by 84-200 px (his body or more), a within 200 px of a hurt bed's end;
    // 'bedend@X,Y' pins at the trimmed end the trace names (x of the end, y of the lower piece)
    if (what.startsWith('bedend@')) { const [x, y] = what.slice(7).split(',').map(Number); return { x, y, info: 'the traced trim end, pinned' }; }
    const beds = P.filter((p) => p.pit === 'hurt');
    const S = P.filter((p) => p.pit !== 'hurt');
    let best = null;
    for (const a of S) for (const b of S) {
      const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y;
      if (!(across > 30 && over >= 84 && over <= 200)) continue;
      const bed = beds.find((d) => Math.abs(d.y - a.y) < 260 && (Math.abs(d.x - (b.x + b.width)) < 200 || Math.abs(d.x + d.width - b.x) < 200));
      if (!bed) continue;
      if (!best || over < best.over) best = { a, b, over, bed };
    }
    if (!best) return null;
    const { a, b, over, bed } = best;
    const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.width, b.x + b.width);
    return { x: Math.round((x0 + x1) / 2), y: Math.round(a.y), info: 'under wood ' + Math.round(b.x) + '-' + Math.round(b.x + b.width) + ' y ' + Math.round(b.y) + ', ' + Math.round(over) + ' px over his piece ' + Math.round(a.x) + '-' + Math.round(a.x + a.width) + ' y ' + Math.round(a.y) + '; hurt bed ' + Math.round(bed.x) + '-' + Math.round(bed.x + bed.width) + ' y ' + Math.round(bed.y) };
  }
  if (what === 'exit') {
    const x = st.exitTotemX - 140, p = on(x, st.exitTotemY, 260);
    return p ? { x: Math.round(x), y: Math.round(p.y), info: 'exit totem ' + Math.round(st.exitTotemX) + ',' + Math.round(st.exitTotemY) } : null;
  }
  return { start: true, info: 'the start, unpinned' };
}, what);
if (!spot) { console.log('NO SPOT', what); await browser.close(); server.close(); process.exit(1); }
if (spot.cd) {
  await page.evaluate((p) => { window.__pin = p; }, { x: spot.x, y: spot.y });
  const bub = async () => page.evaluate(() => [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.trim()).join(' | ') || '(no bubble)');
  const feet = await page.evaluate(`(() => { const e = ${eng}; e.player.invincibleTimer = 0; return Math.round(e.player.y); })()`);
  for (const s of [1, 3, 6, 9]) {
    await sleep(s === 1 ? 1000 : s === 3 ? 2000 : 3000);
    const o = out.replace(/\.jpg$/, `-${s}s.jpg`);
    await page.screenshot({ path: o, type: 'jpeg', quality: 80 });
    console.log(`3-1 layout ${idx} (roll ${info.seed}) ${setting} ${orient} firstClimbDown +${s}s: ${spot.info}, pinned ${spot.x},${spot.y} (his y ${feet}); bubble: ${await bub()}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${o}`);
  }
  await browser.close(); server.close(); process.exit(0);
}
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
await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log(`3-1 layout ${idx} (roll ${info.seed}) ${setting} ${orient} ${what}: ${spot.info}${spot.x !== undefined ? ', pinned ' + spot.x + ',' + spot.y : ''}; ${sky} (wake ${woke}); page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close();
