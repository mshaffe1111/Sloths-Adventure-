// ENG-SPIREFOOT 2 (the lead, 10:30 PM 12-22: "0 px differ, both shapes"): 4-9's own frame, the game held still, drawn three times at each of many
// places (its whole length, every ring, five heights of the view, three clocks, the whole tower top to bottom): as it is; with the backdrop's clip as
// it was before the cut (clipOutsideRock's first clip of the frame put back to its second, the whole of the outside of the rock); and as it is once
// more, which must be the first again, or the game was not held. Every px of the canvas is set against the other's. One page, one state: two pages of
// ONE build are not px equal (they start a few frames apart), so two builds are never set against each other this way.
//   node samepx.mjs <url> <WxH> [places=60] [plant: cut this many CSS px too much]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size, N = '60', plant = '0'] = process.argv.slice(2), [W, H] = size.split('x').map(Number), sleep = (m) => new Promise((r) => setTimeout(r, m));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await ctx.newPage();
await p.goto(`${url}?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 300 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
for (let k = 0, ok = 0; k < 10 && !ok; k++) { await p.evaluate(() => window.__play('4-9', 1)).catch(() => {}); await sleep(3500); ok = await p.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '4-9').catch(() => 0); }
await sleep(4000);
const r = await p.evaluate(([N, plant]) => {
  const e = window.__engine(); window.requestAnimationFrame = () => 0; if (e.quality) { e.quality = 0; e.resizeCanvas(); }
  const now = performance.now(); performance.now = () => now; Date.now = () => 1766450000000; Math.random = () => 0.5;
  const P = CanvasRenderingContext2D.prototype, C = P.clip, B = P.beginPath, R = P.rect; let mode = 'new', nth = 0, rects = [], full = null, mine = false, cutAt = [];
  P.beginPath = function () { mine = /clipOutsideRock/.test(new Error().stack.split('\n')[2]); if (mine) { nth++; rects = []; } return B.call(this); };
  P.rect = function (...a) { if (mine) { rects.push(a); if (mode === 'new' && nth === 1 && plant && a[1] === 0) a = [a[0], a[1], a[2], a[3] - plant]; } return R.apply(this, a); };
  P.clip = function (...a) { if (mine) { if (nth === 2) full = rects; else if (mode === 'old') { B.call(this); for (const q of full) R.apply(this, q); } else cutAt = [...new Set(rects.map((q) => [q[1], q[1] + q[3]].map((z) => +((z * c.height) / e.camera.viewportHeight).toFixed(1)).join('..')))]; mine = false; } return C.apply(this, a); };
  const c = e.canvas, one = (m) => { mode = m; nth = 0; e.render(); if (nth !== 2) throw new Error(`${nth} clips round the rock in a frame`); return new Uint32Array(e.ctx.getImageData(0, 0, c.width, c.height).data.buffer); };
  const at = []; for (let i = 0; i < N; i++) { const x = 300 + (i * 35400) / N, up = Math.min(6, Math.floor(x / 5300)); at.push([x + 0.37 * (i % 3), 2400 - 270 * up + [0, 60.3, -110, 150.7, -260][i % 5], [100, 231.7, 1009.3][i % 3]]); }
  for (let y = 2500; y > 300; y -= 97.3) at.push([30000 + y, y, 57]);
  const put = ([x, y, t]) => { e.gameTime = t; e.player.x = x; e.player.y = y - 70; e.camera.x = x - e.camera.viewportWidth / 2; e.camera.y = y - e.camera.viewportHeight * 0.6; };
  let bad = 0, held = 0, px = 0; const say = [];
  for (const a of at) {
    put(a); one('new'); const u = one('new'), v = one('old'), w = one('new'); px += u.length; let n = 0, y0 = 1e9, y1 = 0, most = 0;
    for (let i = 0; i < u.length; i++) { if (u[i] !== v[i]) { n++; const y = (i / c.width) | 0; y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let s = 0; s < 24; s += 8) most = Math.max(most, Math.abs(((u[i] >> s) & 255) - ((v[i] >> s) & 255))); } if (u[i] !== w[i]) held++; }
    if (n) { bad++; if (say.length < 6) say.push(`  differs at ${a.map((z) => z.toFixed(1))}: ${n} px, by ${most} of 255 at most, rows ${y0}..${y1} of ${c.height}; the cut leaves ${JSON.stringify(cutAt)}`); }
  }
  return { say, line: `${at.length} places, ${(px / 1e6).toFixed(0)} million px set against each other, canvas ${c.width}x${c.height}: ${bad} places differ; not held: ${held} px` };
}, [+N, +plant]);
for (const s of r.say) console.log(s); console.log(`${size}${+plant ? ` PLANT ${plant} px too much` : ''}: ${r.line}`);
await b.close();
