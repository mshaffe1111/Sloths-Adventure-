/**
 * THE FAR HAZE BANK, CUT WHERE THE NEAR ONE HIDES IT, SHOWS THE SAME PICTURE (src/game/scenery.ts layHaze, w5GapMist.ts bankHides; REL-51, 12-23). A stage is walked as
 * pairwalk.mjs walks it; every so many frames the SAME frame is drawn again with the far bank painted down to the foot of the view, as it was before the cut, and the
 * whole screens are compared pixel for pixel. Each road's frame is drawn until two in a row are alike (the ground's squares take a frame or two).
 *   node tools/perf/bankcheck.mjs <port of a dev server> <upright|sideways> <stage> [frames apart, 40]
 * PASS: some far bank was cut, and no pixel of any frame differs by more than 1 of 255. PLANT=60: the cut 60 px higher than it is, which must FAIL.
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, id, apart = '40'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), plant = +(process.env.PLANT ?? 0);
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(); await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(4000); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log(`bankcheck ${id}: NOT BUILT`); process.exit(2); }
await sleep(2500);
await p.evaluate((plant) => {
  const e = window.__engine(), W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight, tall = H > W * 0.6, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60), path = [];
  window.requestAnimationFrame = () => 0; e.isPaused = false; let x = e.player.x, y = e.player.y; const end = Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500);
  if (tall) for (const [u, v] of e.platforms.filter((q) => q.width > 40 && q.y < y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y])) { const k = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 9.5)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
  else for (; x < end; x += 9.5) { const f = solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y; y += Math.max(-30, Math.min(30, f - y)); path.push([x, y]); }
  // (the far one's cut is the one clip laid right before a stamp of the bank's picture, 128 x 80 and on no other: `whole` lets that clip be, PLANT lifts it higher)
  const P = CanvasRenderingContext2D.prototype, clip = P.clip, rect = P.rect; let road = 'now', cuts = 0, held = null;
  const draw = P.drawImage, bank = (im, a) => a.length === 8 && im.width === 128 && im.height === 80 && a[2] === 128;
  P.rect = function (...a) { this.__r = a; return rect.apply(this, a); };
  P.clip = function (...a) { if (this === e.ctx && !a.length && this.__r?.[0] === 0 && this.__r[1] === 0) { held = this.__r; return; } return clip.apply(this, a); };
  const lay = (c, r) => { c.beginPath(); rect.apply(c, r); clip.call(c); };
  P.drawImage = function (im, ...a) { if (this === e.ctx && held) { const r = held; held = null; if (!bank(im, a)) lay(this, r); else { cuts += road === 'now' ? 1 : 0; if (road === 'now') lay(this, [r[0], r[1], r[2], r[3] - plant]); } } return draw.call(this, im, ...a); };
  const shot = () => { e.render(); return new Uint32Array(e.ctx.getImageData(0, 0, e.ctx.canvas.width, e.ctx.canvas.height).data.buffer); }, same = (a, c) => { for (let i = 0; i < a.length; i++) if (a[i] !== c[i]) return false; return true; };
  const still = (r) => { road = r; let a = shot(); for (let n = 0; n < 8; n++) { const c = shot(); if (same(a, c)) return c; a = c; } return null; };
  window.__n = path.length;
  window.__bank = (from, to) => { let n = 0, loose = 0, worst = 0, off = 0, at = null; cuts = 0;
    for (let i = from; i < to; i++) { if (e.lives < 9) e.lives = 9; if (e.quality) { e.quality = 0; e.resizeCanvas(); } Object.assign(e.player, { x: path[i][0], y: path[i][1], vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.update(1 / 30); Object.assign(e.player, { x: path[i][0], y: path[i][1] }); road = 'now'; if (i < to - 1) e.render(); }
    const A = still('now'), B = still('whole'), C = still('now'); road = 'now'; if (!A || !B || !C || !same(A, C)) loose++; else { n++; for (let k = 0; k < A.length; k++) if (A[k] !== B[k]) { const d = Math.max(Math.abs((A[k] & 255) - (B[k] & 255)), Math.abs((A[k] >> 8 & 255) - (B[k] >> 8 & 255)), Math.abs((A[k] >> 16 & 255) - (B[k] >> 16 & 255))); if (d > 0) off++; if (d > worst) { worst = d; at = [Math.round(path[to - 1][0]), k % e.ctx.canvas.width, Math.floor(k / e.ctx.canvas.width)]; } } }
    return { n, loose, worst, off, at, cuts }; };
}, plant);
const t = { n: 0, loose: 0, worst: 0, off: 0, at: null, cuts: 0, frames: 0 }, N = await p.evaluate(() => window.__n);
for (let i = 0; i + +apart <= N; i += +apart) { const r = await p.evaluate(([a, c]) => window.__bank(a, c), [i, i + +apart]); t.n += r.n; t.loose += r.loose; t.off += r.off; t.cuts += r.cuts; if (r.cuts) t.frames++; if (r.worst > t.worst) { t.worst = r.worst; t.at = r.at; } }
await b.close();
const good = t.cuts > 0 && t.n > 0 && t.worst <= 1;
console.log(`bankcheck ${id} ${how}${plant ? ` PLANTED ${plant}` : ''}: ${t.n} frames compared (${t.loose} would not settle), the far bank cut on ${t.frames} of them; the most any pixel differs ${t.worst} of 255${t.at ? ` at x ${t.at[0]}, screen ${t.at[1]},${t.at[2]}` : ''}, ${t.off} pixels in all: ${good ? 'PASS' : 'FAIL'}`);
process.exit(good ? 0 : 1);
