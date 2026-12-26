// node play.mjs [out dir]: the page climbed by a real touch, upright and sideways, Normal and Easy. slow: the thumb thinks this long (ms) before each move; dawdle: he waits on floor 5 to be shoved
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const at = 'file://' + path.join(path.dirname(fileURLToPath(import.meta.url)), 'page/index.html'), out = process.argv[2];
const b = await chromium.launch();
async function play(name, w, h, q, slow, dawdle, greedy = true) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await ctx.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.clock.install(); await p.goto(at + q); await p.waitForFunction(() => window.__wall); await p.waitForTimeout(150); await p.clock.pauseAt(new Date(Date.now() + 300)); await p.evaluate(() => document.getElementById('b').click());
  const cdp = await ctx.newCDPSession(p), f = { x: 0, y: 0, on: 0 }; let ms = 0, n = 0;
  const S = () => p.evaluate(() => { const g = window.__wall; return { x: g.P.x, y: g.P.y, vx: g.P.vx, vy: g.P.vy, k: g.P.k, air: g.P.air, t: g.t, st: g.G.map((r) => r.st.map((s) => [s.q, s.o && !s.cork ? 1 : 0, s.t >= 0 ? 1 : 0, s.cork])), pet: g.G.map((r) => r.pet.map((a, i) => (r.drop[i] && !r.got[i] ? a : null))), log: g.log }; });
  const run = async (d) => { for (; d > 0; d -= 34) { await p.clock.runFor(Math.min(34, d)); ms += Math.min(34, d); } }, send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] });
  const mv = async (dx, dy, d) => { const m = Math.max(1, Math.round(d / 17)); for (let i = 0; i < m; i++) { f.x += dx / m; f.y += dy / m; await send('touchMove'); await run(17); } }, up = async () => { if (f.on) { f.on = 0; await send('touchEnd'); } }, down = async () => { await up(); f.x = w / 2; f.y = h * .4; f.on = 1; await send('touchStart'); };
  const shot = async (m) => { if (out) await p.screenshot({ path: `${out}/${name}-${String(++n).padStart(2, '0')}-${m}.png` }); };
  const go = async (x) => { let s = await S(); const d = Math.sign(x - s.x); if (Math.abs(x - s.x) < 14) return; await run(slow); await down(); await mv(d * 40, 2, 70); for (let i = 0; i < 90; i++) { s = await S(); if ((x - s.x) * d < 14 || s.air) break; await run(17); } await up(); await run(100); };
  const flick = async () => { await down(); await mv(1, -45, 60); await up(); };
  let shoved = 0, best = 0;
  for (let g = 0; g < 2000 && ms < 60000; g++) {
    let s = await S(); if (s.k === 5) break; if (s.air) { await run(50); continue; }
    if (s.k > best) { best = s.k; await shot(`floor-${s.k + 1}`); }
    const row = s.st[s.k], i = [0, 1, 2].filter((j) => row[j][0] === 'F' && (s.k === 0 || !(s.st[s.k - 1][j][1]))).sort((a, c) => row[c][1] - row[a][1])[0], X = i * 140 + 70;
    if (dawdle && s.k === 4 && !shoved) { for (let j = 0; j < 200; j++) { await run(50); s = await S(); if (j === 60) await shot('pushed'); if (s.k < 4) { shoved = 1; await shot('shoved-down'); break; } } continue; }
    if (row[i][1]) { await go(X); s = await S(); const side = i === 0 ? 1 : i === 2 ? -1 : -1; await flick(); await run(110); await down(); await mv(1, -45, 60); await mv(side * 45, 0, 60); for (let j = 0; j < 14; j++) { await run(34); s = await S(); if (!s.air) break; } await up(); await run(60); continue; }
    if (row[i][2]) { const a = greedy && s.k < 4 && s.pet[s.k][0]; if (a) { await go(a); await shot('petal'); } else await run(60); continue; }
    await go(X); await flick(); await run(150); if (s.k < 3) await shot('knock');
  }
  const s = await S(), c = (e) => s.log.filter((l) => l[1] === e).length; await run(300); await shot('top');
  console.log(`${name.padEnd(22)} ${s.k === 5 ? 'to the top' : `not up in a minute, on floor ${s.k + 1}`} in ${s.t.toFixed(1)} s; knocks ${c('knock')}, bumps on plain ${c('bump')}, petals ${c('petal')} of 3, corked ${c('corked')}, shoved ${c('shoved')}, down a storey ${c('down')}${err.length ? ' ERRORS ' + err[0] : ''}`);
  if (process.env.LOG) console.log(s.log.map((l) => l.join(' ')).join(' | ')); await ctx.close();
}
await Promise.all([['upright', 390, 844, '', 60, 0], ['sideways', 844, 390, '', 60, 0]].map((a) => play(...a)));
await Promise.all([['upright-slow', 390, 844, '', 450, 0], ['sideways-slow-Easy', 844, 390, '?easy', 450, 0]].map((a) => play(...a)));
await Promise.all([['upright-dawdles', 390, 844, '', 150, 1], ['small-phone', 320, 640, '', 200, 0]].map((a) => play(...a)));
await b.close();
