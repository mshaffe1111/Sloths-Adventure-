/**
 * PEPPER AIR'S PAGE, PLAYED ON THE BUILT PAGE by one thumb of real touch events in real time (ENG-W6LEAF; direct/stickHarness.ts), both ways up:
 *   npx tsx tools/testlink/pepperplay.mjs <out dir> [--only upright] [--who late,child,steady,holds] [--shots 1] [--easy 1] [--turn 20, the phone turned every so many seconds] [--page w91p, the painted one]
 * late: knows the way, sees everything 0.3 s late. child: holds on, lifts its flicks, pulls now and then where it gets no further. holds: once on it, it only holds on to the right, and never pulls. flicks: a flick every half second. steady: never stops: right all the way, up and down again and again.
 * blind2, blind3, blind4: held to the right, a pull every 2, 3, 4 s, never looking: they must NOT get out on Normal.
 * ordinary1, ordinary0.7, ordinary1.5: on to the right, and a pull wherever it has got no further for about so many seconds (READ-1's hand of 12-28): out, and each low rock costs it two knocks at the most.
 * Red if one of them does not get out (a blind one: if it does), an ordinary one is knocked a third time at one rock, or the page throws.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { PEPPER as T } from '../../src/game/direct/level91.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, dist = arg('dist', '') || path.join(here, `dist-toy-${arg('page', 'w91')}`);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
const G = T.y, HIGH = [...T.steps.map((q) => q[3]), T.basin], g = T.two.gorge;
/** a place that wants a tree: its soft earth, the ground there, the ground he must get up to, and from where on he is over (level91.ts) */
const EASY = !!arg('easy', ''), CLIMBS = [[T.gapLow, T.wall - T.gapDeep, T.wall, T.gap[1]], ...(EASY ? [] : [[T.gapULow, T.wall - T.gapDeep, T.wall, T.gapU[1]]]), [T.beds[3], 0, T.wall, T.top[0]], [T.two.low, T.two.up - T.two.deep, T.pillar.up, g[1]], [T.two.bed, T.two.up, T.pillar.up, g[0]], [T.four.bed, T.four.up, T.four.wall, T.four.shelf[0]]];
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !arg('only', '') || q[0] === arg('only', ''))) for (const who of arg('who', 'late,child,steady,holds').split(',')) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
  // (the page's own switch: its little menu, Normal)
  if (arg('easy', '')) { await page.tap('button'); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(900); const again = page.getByText('Easy', { exact: true }); if (await again.isVisible()) await page.tap('button'); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded); }
  const cdp = await ctx.newCDPSession(page), wait = (ms) => page.waitForTimeout(ms); let at = null, dir = 0;
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x: at[0], y: at[1] }] });
  let X0 = width * (name === 'upright' ? 0.6 : 0.8), Y0 = height * 0.8, rose = 0, rolled = 0, turned = false, turnedAt = Date.now(), turns = 0;
  const up = async () => { if (at) { at = null; dir = 0; await send('touchEnd'); } }, down = async () => { if (!at) { at = [X0, Y0]; dir = 0; await send('touchStart'); } };
  const go = async (dx, dy, ms) => { if (!at) return; const n = Math.max(2, Math.round(ms / 16)), [x, y] = at; for (let i = 1; i <= n; i++) { at = [x + (dx * i) / n, y + (dy * i) / n]; await send('touchMove'); await wait(12); } };
  const steer = async (d) => { await down(); if (d !== dir) { await go((d - dir) * 42, 0, 50); dir = d; } }, pull = async () => { await go(0, 44, 55); await go(0, -44, 100); }, flick = async () => { await down(); await go(4, -76, 80); };
  const look = () => page.evaluate(([third, wall]) => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'stick'), p = e.player, r = k.run, log = k.log; return { held: k.holdsHim(), rolls: k.big.some((q) => q.t >= 0 && !q.snug && q.to !== q.from && Math.abs(q.x - p.x) < 400), t: e.gameTime, x: p.x, y: p.y, vy: p.vy, g: p.grounded, on: r.on, has: r.has, air: r.air, trees: k.trees.map((q) => ({ x: q.x, y: q.y, h: q.h, w: q.w })), full: k.air, belly: log.filter((q) => q.what === 'belly').at(-1)?.x ?? 0, sticks: [...(k.row.stands ?? []), ...k.trees].filter((q) => Math.abs(q.y - p.y) < 70).map((q) => q.x), end: k.splash >= 0, won: !!e.exitTotemReached, n: k.log.length, last: k.log.at(-1)?.what, rise: k.log.at(-1)?.n ?? 0, way: k.big[k.row.bellies.findIndex((q) => q.yields !== undefined)], him: k.big[k.row.bellies.findIndex((q) => q.rolls)], third: k.big[k.row.bellies.findIndex((q) => q.comes === third)]?.x ?? 0, little: k.big.filter((_, i) => k.row.bellies[i].rolls && k.row.bellies[i].size < 1), big: k.big[k.row.bellies.findIndex((q) => q.comes === wall)]?.x ?? 0, knocks: k.bumps?.length ?? 0, rock: (k.row.roofs ?? []).some((q) => p.x > q.x0 - 330 && p.x < q.x1 + 30 && p.y > q.y && p.y < q.y + 600) }; }, [T.third, T.under1.comes]);
  // (playwright's own picture sets a turned page back to its first size, unseen: the browser takes it)
  const pic = async (f) => (!+arg('turn', 0) ? page.screenshot({ path: f, type: 'jpeg', quality: 86 }) : fs.writeFileSync(f, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data, 'base64')));
  const shots = arg('shots', '') || arg('tops', '') ? new Set() : null, snap = async (n) => { if (shots && !shots.has(n) && !(+arg('tops', 0) > 1 && s.x < +arg('tops', 0))) { shots.add(n); await pic(path.join(out, `${who}-${n}-${name}.jpg`)); } };
  // (--from 13600,1150 --till 14400: one stretch alone, from a stand on, a whole stick in his hands)
  const from = arg('from', ''), till = +arg('till', '1e9'); if (from) { const [x, h] = from.split(',').map(Number); await page.evaluate(([x, y, tree, third, left, roll]) => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'stick'); e.player.x = x; e.player.y = y; e.player.vx = e.player.vy = 0; k.run.has = true; k.run.left = left || k.hots; if (tree) k.grow(tree[0], third, tree[1]); if (roll) k.go(k.big[k.row.bellies.findIndex((q) => q.x === roll[0])], roll[1]); }, [x, G - h - 2, arg('tree', '') ? arg('tree', '').split(',').map(Number) : null, G, +arg('left', '0'), arg('roll', '') ? arg('roll', '').split(',').map(Number) : null]); await wait(1500 + 2600 * Math.random()); }
  // (seconds in which more of him than his feet is out of the picture, by place)
  await page.evaluate(() => { const O = (window.__out = {}); let was = performance.now(); const look = () => { requestAnimationFrame(look); const n = performance.now(), e = window.__toy.engine(), p = e?.player, c = e?.camera, dt = Math.min(0.1, (n - was) / 1000); was = n; if (!p || !c) return; if (p.y - 45 > c.y + c.viewportHeight || p.y - 45 < c.y || p.x < c.x || p.x > c.x + c.viewportWidth) { const k = Math.round(p.x / 100) * 100; O[k] = (O[k] ?? 0) + dt; } }; look(); });
  await wait(700); const t0 = Date.now(), seen = []; let s = await look(), far = 0, farAt = Date.now(), beat = Date.now(), seed = 7, was = -1, goal = 0, still = 0, stillAt = Date.now(); const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  while (!s.won && s.x < till && Date.now() - t0 < +arg('cap', '200') * 1000) {
    // (--turn 20: every so many seconds the phone is turned, the thumb lifted for it)
    if (+arg('turn', 0) && Date.now() - turnedAt > +arg('turn', 0) * 1000) { turnedAt = Date.now(); turned = !turned; await up(); { const [w, h] = turned ? [height, width] : [width, height]; await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true, screenOrientation: { type: w > h ? 'landscapePrimary' : 'portraitPrimary', angle: w > h ? 90 : 0 } }); } await wait(500); { const w = await page.evaluate(() => [innerWidth, innerHeight]); if ((w[0] > w[1]) !== (turned !== (name === 'sideways'))) throw new Error(`the page did not turn: ${w}`); turns++; } [X0, Y0] = turned ? [height * (name === 'upright' ? 0.8 : 0.6), width * 0.8] : [width * (name === 'upright' ? 0.6 : 0.8), height * 0.8]; if (shots) await pic(path.join(out, `${who}-turn-${Math.round((Date.now() - t0) / 1000)}.jpg`)); }
    seen.push([Date.now(), await look()]);
    while (seen.length > 1 && Date.now() - seen[1][0] >= (who === 'late' ? 300 : 40)) seen.shift();
    s = seen[0][1]; const now = seen.at(-1)[1];
    if (now.last && now.last !== 'lands' && now.last !== 'throws') await snap(`${now.last}-${Math.round(now.x / 500)}`);
    if (s.won || now.won) break;
    if (now.x > far + 30) { far = now.x; farAt = Date.now(); }
    // (a touch that came before the page listened: whoever stands still so long lifts his thumb and puts it down again)
    if (now.x === s.x && now.g && Date.now() - farAt > 4000 && far < 200) { await up(); await wait(200); farAt = Date.now(); }
    const falls = s.vy > 60 && !s.g, stuck = Date.now() - farAt > 2500;
    if (s.end) { await steer(1); await wait(30); continue; }
    if (who === 'holds') { if (s.g && !s.on && !now.on && s.has) { await up(); await wait(40); await steer(1); await flick(); await wait(250); } else await steer(1); await wait(16); continue; }
    // (flicks: right all the way, and a flick about every half second, whatever is under him: the hands of a child who hops everywhere, READ-1)
    if (who === 'flicks') { await steer(1); if (Date.now() - beat > 520) { beat = Date.now(); await up(); await wait(30); await flick(); await steer(1); } await wait(16); continue; }
    // (blind2, blind3, blind4: right held, a pull every so many seconds, and it never looks; READ-1, 12-28. On Normal it may not get out. Where he stands still a second it lifts and flicks again)
    if (who.startsWith('blind')) {
      if (Math.abs(now.x - still) > 1 || !now.g || now.on) { still = now.x; stillAt = Date.now(); }
      if (Date.now() - stillAt > 1000) { stillAt = Date.now(); await up(); await wait(200); await flick(); }
      await steer(1); if (Date.now() - beat > 1000 * +who.slice(5)) { beat = Date.now(); await pull(); } await wait(16); continue;
    }
    if (who.startsWith('ordinary')) {
      const secs = 1000 * (+who.slice(8) || 1), away = !now.has && !now.held && now.sticks.filter((x) => Math.abs(x - now.x) < 420).sort((a, b) => Math.abs(a - now.x) - Math.abs(b - now.x))[0];
      if (Math.abs(now.x - still) > 24 || now.held) { still = now.x; stillAt = Date.now(); goal = secs * (0.85 + 0.3 * rnd()); }
      await steer(away && away < now.x - 10 ? -1 : 1);
      if (Date.now() - stillAt > (goal || secs)) { stillAt = Date.now(); goal = secs * (0.85 + 0.3 * rnd()); await pull(); }
      // (off his stick for a moment: it lifts and flicks again)
      if (now.g && !now.on && !now.held && now.has) { if (!beat) beat = Date.now(); if (Date.now() - beat > 400) { beat = 0; await up(); await wait(60); await steer(1); await flick(); } } else beat = 0;
      await wait(16); continue;
    }
    if (who === 'steady') {
      // (put back, he is told "lift your thumb, then push again", liftAgain.ts)
      if (now.last === 'red' || (stuck && Math.abs(now.x - still) < 1 && Date.now() - stillAt > 3000)) { stillAt = Date.now(); await up(); await wait(250); }
      if (Math.abs(now.x - still) > 1) { still = now.x; stillAt = Date.now(); }
      await steer(1);
      if (Date.now() - beat > 1100) { beat = Date.now(); if (now.on) await pull(); else { await up(); await flick(); await steer(1); } }
      await wait(16); continue;
    }
    // (the picture at the top of every ride, and while one of them rolls: what is only in sight from up there)
    if (arg('tops', '')) { if (rose < -60 && s.vy >= -60 && !s.g) await snap(`top-${String(Math.round(s.x)).padStart(5, '0')}`); rose = s.vy; if (s.rolls && Date.now() - rolled > 300) { rolled = Date.now(); await snap(`roll-${String(Math.round(s.x)).padStart(5, '0')}`); } }
    if (!s.has) {
      const to = s.sticks.sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0] ?? s.x + 99, d = to - s.x;
      if (Math.abs(d) < 26) await up(); else await steer(Math.sign(d));
      await wait(16); continue;
    }
    if (!s.on) { if (s.g && !now.on) { await up(); await wait(40); await steer(1); await flick(); if (who === 'child') { await wait(100 + 150 * rnd()); await up(); await wait(120 + 150 * rnd()); await steer(1); } else await wait(200); } await wait(16); continue; }
    if (who === 'child') {
      const near = s.trees.filter((q) => Math.abs(q.x - s.x) < 260 && s.y > q.y - q.h && s.y < q.y + 40).at(-1);
      if (stuck && near && Math.abs(near.x - s.x) > 30) await steer(Math.sign(near.x - s.x)); else await steer(1);
      if (falls && !(s.rock && rnd() < (s.knocks ? 0.99 : 0.85)) && rnd() < (stuck ? 0.12 : 0.012)) await pull();
      if (rnd() < 0.004) { await up(); await wait(200); }
      await wait(16); continue;
    }
    // (belly to belly: he steers to the next one, the thumb back to the middle over it)
    if (!EASY && s.x > T.crest[0] - 200 && s.x < T.crest[0] && G - s.y > T.rock[2] - 20 && G - s.y < T.crest[2]) { await steer(s.x < T.crest[0] - 60 || s.vy < -200 ? 1 : 0); if (falls && s.air > 0.2) { await pull(); await wait(250); } await wait(16); continue; }
    if (s.x > T.peak[1]) {
      let d; if (s.x < T.rock[0] && s.x > T.steps[2][0] && G - s.y < T.rock[2]) d = s.third >= T.third - 4 || (s.vy < 0 && Math.abs(s.belly - s.third) < 72) ? 99 : s.third - s.x;
      else { const to = s.x >= T.rock[0] - 20 && s.belly < T.rock[0] ? T.steps[3][3] : HIGH.find((q) => q > Math.max(s.belly + 80, T.peak[1])) ?? T.basin; d = to - s.x; }
      await steer(d > 40 ? 1 : d < -40 ? -1 : 0); await wait(16); continue;
    }
    const over = G - s.y, down = async () => { if (falls && s.air > 0.2) { await pull(); await wait(250); } };
    if (s.x > T.step[0] - 200 && s.x < T.step[0] && over < T.step[2]) { await steer(s.x < T.step[0] - 60 ? 1 : 0); await down(); await wait(16); continue; }
    // the last belly before the rock; the sleepers: on to the next only from a full one
    if (s.x > T.bellies[2] - 40 && s.x < T.rest[0] && over < T.rest[2]) { const d = T.bellies[2] - s.x; await steer(over > 150 ? 1 : Math.abs(d) > 24 ? Math.sign(d) : 0); await wait(16); continue; }
    const br = [[T.sleepers, 0, T.restB[2], T.hotS[1]], [T.pair, 0, T.restS[2], T.hotP[1]], [T.three.pair, T.three.up, T.four.up, T.three.hot[1]]].find((q) => s.x > q[0][0][0] - 130 && s.x < q[3] && over > q[1] - 20);
    if (br) {
      const xs = br[0].map((q) => q[0]);
      if (s.n !== was) { was = s.n; const near = xs.reduce((a, q, m) => (Math.abs(q - s.x) < Math.abs(xs[a] - s.x) ? m : a), 0); if (s.last === 'belly') goal = br[0] === T.sleepers ? (near ? 9 : 1) : br[2] ? (/* (thrown over the wall, he goes over it, from whichever of them on the stairs) */ (near === 1 || br[0] === T.three.pair) && s.rise + 53 > br[2] - br[1] + 6 ? 9 : 1 - near) : near + 1; else if (s.last === 'paws') goal = near; else if (s.last === 'lands') goal = Math.max(0, xs.findIndex((q) => q > s.x - 40)); }
      const d = goal >= xs.length ? (!br[2] || over > br[2] - 60 ? 99 : 0) : xs[goal] - s.x; await steer(Math.abs(d) > 30 ? Math.sign(d) : 0); await wait(16); continue;
    }
    if (s.x > T.block[0] - 200 && s.x < T.block[0] && over < T.block[2]) { await steer(s.x < T.block[0] - 60 || s.vy < -200 ? 1 : 0); await down(); await wait(16); continue; }
    if (s.x > T.gap[0] - 90 && s.x < T.gap[0] && over < T.wall + 60) { await steer(1); await down(); await wait(16); continue; }
    if (!EASY && s.x > T.gapU[0] - 110 && s.x < T.gapU[0] && over > T.wall - 20 && over < T.wall + 60) { await steer(1); await down(); await wait(16); continue; }
    if (s.x > T.roofU[1] + 20 && s.x < T.restU[0] && over > T.wall - 20 && over < T.restU[2]) { const d = s.last === 'belly' && s.vy < 0 ? 99 : T.sleepersU[2][0] - s.x; await steer(Math.abs(d) > 24 ? Math.sign(d) : 0); await wait(16); continue; }
    // under a low rock: no pull; on the little one till she lies at the wall, and off her over it. Behind the first a big one, and a pull on him
    const low = [[T.under1, T.pillar.up, 0]].find(([q, u]) => s.x > q.rock[0] - 60 && s.x < q.wall[0] + 4 && over > u - 20 && over < q.wall[2] + 200);
    if (low) { const [q, u, n] = low, o = s.little[n], there = o.x > q.to - 4, aim = o.t >= 0 ? o.to : o.x, d = over > q.wall[2] - 4 || (there && s.vy < 0 && over > u + 60) ? 99 : aim - s.x; await steer(Math.abs(d) > 22 ? Math.sign(d) : 0); await wait(16); continue; }
    if (s.x > T.under2.rock[0] - 60 && s.x < T.under2.rock[1] + 20 && over > T.under2.floor[2] - 20 && over < T.under2.floor[2] + 240) { await steer(1); await wait(16); continue; }
    if (s.x > T.under1.hot[0] - 10 && s.x < T.three.rest[0] && over > T.pillar.up - 20 && over < T.three.up + 40) { const d = s.last === 'belly' && s.vy < 0 && over > T.three.up - 80 ? 99 : s.big - s.x; await steer(Math.abs(d) > 24 ? Math.sign(d) : 0); if (Math.abs(d) < 70) await down(); await wait(16); continue; }
    if (s.x > T.stepB[0] - 140 && s.x < T.stepB[0] && over > T.restB[2] - 20 && over < T.stepB[2]) { await steer(s.x < T.stepB[0] - 60 || s.vy < -200 ? 1 : 0); await down(); await wait(16); continue; }
    // under the rock: on from an empty one; on the shelf: up from a full one
    if (s.x > T.hotU[0] - 40 && s.x < T.roofU[1] && over > T.wall - 20) { const i = T.sleepersU.findLastIndex((q) => q[0] < s.x + 130), d = i < 0 || s.last === 'paws' ? 99 : T.sleepersU[i][0] - s.x; await steer(Math.abs(d) > 30 ? Math.sign(d) : 0); await wait(16); continue; }
    if (s.x > T.four.shelf[0] && s.x < T.peak[0] && over > T.four.wall - 4 && over < T.peak[2]) { const d = T.four.sleeper[0] - s.x; await steer(s.last === 'belly' && over > T.peak[2] - 60 ? 1 : Math.abs(d) > 24 ? Math.sign(d) : 0); await wait(16); continue; }
    // he has to be fetched: with him, landing by landing, and at the wall up
    if (s.x > T.one.hot[0] - 20 && s.x < T.two.rest[0] && over > T.one.up - 20 && over < T.two.up + 300) { const there = s.him.x > T.one.to - 4, aim = s.him.t >= 0 ? s.him.to : s.him.x, d = there && !falls ? 99 : aim - s.x; await steer(Math.abs(d) > 24 ? Math.sign(d) : 0); await wait(16); continue; }
    const c = CLIMBS.find((q) => s.x > q[0][0] - 10 && s.x < q[3] && over > q[1] - 20 && over < q[2] + 260);
    if (c) {
      const foot = G - c[1], /* (of two the one he is at: it steered back to the first for good) */ tree = s.trees.filter((q) => Math.abs(q.y - foot) < 30 && q.x > c[0][0] - 40 && q.x < c[0][1] + 40 && q.h + 232 > c[2] - c[1] - 40).sort((u, v) => Math.abs(u.x - s.x) - Math.abs(v.x - s.x))[0], mid = (c[0][0] + c[0][1]) / 2;
      if (!tree && ((c[0] === T.two.low && over > T.two.up))) { await steer(1); await wait(16); continue; }
      if (!tree) { const d = mid - s.x; await steer(Math.abs(d) > 70 ? Math.sign(d) : 0); if (s.x > c[0][0] + 16 && s.x < c[0][1] - 16) await down(); await wait(16); continue; }
      const out = over > c[2] - 4, above = s.y < foot - tree.h + 6, d = Math.min(tree.x + (s.y < foot - tree.h - 6 ? tree.w / 2 - 24 : 16), c[3] - 24) - s.x;
      await steer(out || (above && !falls) ? 1 : Math.abs(d) > 24 ? Math.sign(d) : 0); if (!out) await down(); await wait(16); continue;
    }
    { const t = s.trees.find((q) => q.x > T.beds[2][0] - 20 && q.x < T.beds[2][1] + 20); if (t && s.way.x > T.beds[3][0] && !s.way.snug && s.x > t.x - 60 && s.x < T.beds[3][0] && over < 400) { const d = t.x - s.x; await steer(Math.abs(d) > 30 ? Math.sign(d) : 0); await wait(16); continue; } }
    await steer(1); if (falls && T.beds.some(([a, b], i) => i < 3 && s.x > a - 60 && s.x < b - 30 && !s.trees.some((q) => q.x > a - 40 && q.x < b + 40))) { await pull(); await wait(200); }
    await wait(16);
  }
  await up(); await snap('end');
  const log = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'stick').log.map((l) => l.what)), n = (w) => log.filter((q) => q === w).length;
  console.log(`${name} ${who}${arg('easy', '') ? ` (Easy, ${await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'stick').hots)} landings a stick)` : ''}: ${s.won || s.x >= till || (await look()).won ? 'OUT' : 'NOT OUT'} in ${((Date.now() - t0) / 1000).toFixed(0)} s, x ${Math.round(s.x)}; ${n('on')} times on it, ${n('lands')} landings, ${n('pull')} pulls, ${n('plants')} planted, ${n('gone')} burnt out, ${n('red')} red, ${n('knocked')} times his head on a rock${errs.length ? `, PAGE ERRORS ${errs}` : ''}${turns ? `; turned ${turns} times` : ''}`);
  // (where the time went: each place and its seconds, the longest first)
  const PLACES = [['the stand', T.step[1]], ['the lesson', T.hot2[0]], ['bellies', T.rest[1]], ['the breathing rock', T.restB[1]], ['the pair', T.restS[1]], ['the field', T.block[1]], ['the wall', T.top[0]], ['the low roof', T.restR[1]], ['the gap', T.hotU[0]], ['under the rock', T.one.hot[0]], ['the one to fetch', T.two.rest[0]], ['the gorge', T.pillar.top[0]], ['the low rock', T.under1.wall[1]], ['the high wall', T.three.rest[0]], ['the pair on the stairs', T.four.rest[0]], ['the shelf', T.peak[0]], ['the crest', T.under2.floor[0]], ['the last rock', T.steps[3][0]], ['down', T.low[0]], ['the pool', 1e9]];
  const spent = await page.evaluate((P) => { const out = {}; let was = 0; for (const l of window.__toy.engine().pieces.find((q) => q.kind === 'stick').log) { const k = P.find((q) => l.x < q[1])[0]; out[k] = (out[k] ?? 0) + l.t - was; was = l.t; } return Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '); }, PLACES);
  console.log(`   longest (s): ${spent}`);
  console.log(`   out of the picture: ${await page.evaluate(() => { const O = window.__out, all = Object.values(O).reduce((a, b) => a + b, 0); return `${all.toFixed(1)} s${all ? ` (${Object.entries(O).filter(([, v]) => v > 0.15).map(([k, v]) => `${k}: ${v.toFixed(1)}`).join(', ')})` : ''}`; })}`);
  console.log(`   the word came ${await page.evaluate(() => { const k = window.__toy.engine().pieces.find((q) => q.kind === 'stick'); return `${k.said.length} times: ${k.said.map((q) => `${Math.round(q.x)} at ${q.t.toFixed(0)} s`).join(', ')}`; })}`);
  if (arg('log', '')) console.log(await page.evaluate((all) => window.__toy.engine().pieces.find((q) => q.kind === 'stick').log.filter((l, i, a) => l.what !== 'throws' && l.what !== 'deep' && (all || i > a.length - 60 || ['red', 'gone', 'plants'].includes(l.what))).map((l) => `${l.t.toFixed(1)}${l.what}@${Math.round(l.x)},${Math.round(l.y)}:${l.n ?? ''}`).join(' '), arg('log', '') === 'all'));
  const knocks = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'stick').bumps.filter((b) => b.sends).map((b) => Math.round(b.x))), most = Math.max(0, ...[T.under1, T.under2].map((u) => knocks.filter((x) => x > u.rock[0] - 60 && x < u.rock[1] + 90).length));
  if (who.startsWith('ordinary')) { console.log(`   knocked at: ${knocks.join(', ') || 'nothing'}; at one low rock ${most} at the most`); if (most > 2) bad++; }
  { const got = s.won || s.x >= till || (await look()).won; if (errs.length || (who.startsWith('blind') && !EASY ? got : !got)) bad++; }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
