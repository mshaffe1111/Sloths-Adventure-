// ENG-SPIREFOOT 2: WHERE 4-9's frames over 50 ms fall (the lead, 7:58 PM). The timing is spireprof-flushed.mjs's (update + render, a 1 px readback
// inside the timer, DPR 2, quality pinned at 0), but the walk (Right held, a jump every 1.1 s) starts on each ring in turn, WALK s each, and each
// frame keeps his x and y, whether the view turned since the last frame, and every picture drawn for the first time in the run.
// 4-3 is the level our bar stands on: its nine places are spread over the whole of it, on its own floors (the lead, 8:19 PM).
// Held at the full quality players get (the lead, 10:18 PM): the engine's own step down is taken out, resolution (and the polish tier) set again before
// every render, and each row keeps the polish, the quality and the canvas it was drawn at. Polish is OFF in the shipped game (polish.ts, a prototype
// behind a switch), so a row with it on, a lower quality or another canvas is refused.
//   node slowwhere.mjs <url> <WxH> [walk s=8] [level=4-9]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [base, size, walk = '8', level = '4-9'] = process.argv.slice(2), [W, H] = size.split('x').map(Number);
const STARTS = {
  '4-9': [[500, 2400], [2000, 2130], [6700, 1860], [11300, 1860], [14150, 1590], [18500, 1590], [22000, 1320], [30200, 1050], [32900, 780]],
  '4-3': [[250, 1500], [1900, 1500], [3950, 1340], [5600, 1340], [7200, 820], [10350, 820], [13300, 820], [15700, 820], [18850, 820]],
}[level];
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), pg = await ctx.newPage();
await pg.addInitScript(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${base}?autostart=1&level=${level}&lessons=off`, { timeout: 120000 });
await pg.waitForFunction(() => performance.getEntriesByType('resource').some((e) => /\/src\/game\/engine\.ts/.test(e.name)), null, { timeout: 60000 });
await pg.evaluate(async () => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)), { GameEngine } = await import(url), P = GameEngine.prototype, U = P.update, R = P.render;
  const { polishTier, setPolishTier, polishEnabled } = await import(new URL('./polish.ts', url).href);
  if (typeof P.stepQuality !== 'function') throw new Error('no stepQuality to take out');
  P.stepQuality = () => {};
  const st = (window.__s = { rows: [], on: false, u: 0, e: null, fresh: [] }), seen = new WeakSet(), D = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (i, ...a) { if (!seen.has(i)) { seen.add(i); st.fresh.push(i.src ? i.src.split('/').pop().split('?')[0] : `${i.width}x${i.height}`); } return D.call(this, i, ...a); };
  let cx = 0;
  P.update = function (d) { st.e = this; const t = performance.now(), r = U.call(this, d); st.u += performance.now() - t; return r; };
  P.render = function (...a) { if (this.quality !== 0) { this.quality = 0; this.resizeCanvas(); } if (polishTier() !== 0) setPolishTier(0); const t = performance.now(), r = R.apply(this, a); this.ctx.getImageData(0, 0, 1, 1); const ms = performance.now() - t + st.u; st.u = 0; if (st.on) st.rows.push([Math.round(this.player.x), Math.round(this.player.y), +ms.toFixed(1), this.camera.x !== cx ? 1 : 0, st.fresh.join(' '), `polish ${polishEnabled() ? polishTier() : 'off'} quality ${this.quality} canvas ${this.canvas.width}x${this.canvas.height}`]); st.fresh = []; cx = this.camera.x; return r; };
});
await pg.waitForFunction(() => window.__s.e && window.__s.e.inputGrace <= 0, null, { timeout: 60000 });
const all = [];
for (const [x, y] of STARTS) {
  await pg.evaluate(([x, y]) => { const e = window.__s.e, p = e.player; e.damagePlayer = () => {}; p.x = x; p.y = y; p.vx = p.vy = 0; p.climbing = false; }, [x, y]);
  await pg.waitForTimeout(700);
  await pg.evaluate(() => { window.__s.rows = []; window.__s.on = true; });
  await pg.keyboard.down('ArrowRight');
  for (const t0 = Date.now(); Date.now() - t0 < walk * 1000;) { await pg.keyboard.down('Space'); await pg.waitForTimeout(260); await pg.keyboard.up('Space'); await pg.waitForTimeout(840); }
  await pg.keyboard.up('ArrowRight');
  all.push(await pg.evaluate(() => { window.__s.on = false; return window.__s.rows; }));
}
const WANT = `polish off quality 0 canvas ${W * 2}x${H * 2}`, held = {}; let refused = 0;
for (const [i, rows] of all.entries()) { for (const r of rows) held[r[5]] = (held[r[5]] ?? 0) + 1; all[i] = rows.filter((r) => r[5] === WANT); refused += rows.length - all[i].length; }
const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(p * (s.length - 1))] : 0; };
let n = 0, slow = 0, slowFresh = 0, fresh = 0;
for (const [i, rows] of all.entries()) {
  const ms = rows.map((r) => r[2]), S = rows.filter((r) => r[2] > 50), T = rows.filter((r) => r[3]); n += rows.length; slow += S.length; slowFresh += S.filter((r) => r[4]).length; fresh += rows.filter((r) => r[4]).length;
  const bins = {}; for (const r of S) { const k = Math.floor(r[0] / 250) * 250; bins[k] = (bins[k] ?? 0) + 1; }
  console.log(`from ${STARTS[i]}: ${rows.length} frames to x ${rows.at(-1)?.[0]}; p50 ${q(ms, 0.5)} p95 ${q(ms, 0.95)}; turning ${T.length} (p50 ${q(T.map((r) => r[2]), 0.5)}); over 50 ms: ${S.length} at ${JSON.stringify(bins)}`);
  for (const r of rows) if (r[4]) console.log(`   first drawn at x ${r[0]} (${r[2]} ms): ${r[4].slice(0, 150)}`);
}
const turn = all.flat().filter((r) => r[3]).map((r) => r[2]);
console.log(`HELD ${JSON.stringify(held)}; refused ${refused}`);
console.log(`ALL ${level} ${size}: turning frames ${turn.length}, p50 ${q(turn, 0.5)}; ${n} frames, ${slow} over 50 ms (${(100 * slow / n).toFixed(1)}%), ${slowFresh} of them on a frame that draws a picture for the first time (${fresh} such frames)`);
await b.close();
