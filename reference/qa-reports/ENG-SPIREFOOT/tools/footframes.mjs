// ENG-SPIREFOOT: the foot's cost on the real page, 4-9 (vite dev, 2x): a frame's draw in ms (then a 1 px readback so the queued drawing
// is paid for: a software renderer's ms, only ever base beside head), standing at each spot, the game held. Two builds in turn, the order swapped.
//   node footframes.mjs <WxH> <port> <port> ...   NAMES=base,jobs1-2,job3
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [size, ...ports] = process.argv.slice(2), [W, H] = size.split('x').map(Number), REPS = Number(process.env.REPS ?? 4);
const SPOTS = [['spawn', 500, 2400], ['foot, far face', 1323, 2400], ['ring 2 catch floor', 9530, 2130], ['ring 3 (foot off screen)', 15000, 1590], ['crown over ring 6', 34900, 780], ['crown over her ledge', 35700, 510]].filter((s) => !process.env.ONLY || s[0].includes(process.env.ONLY));
const NAME = (process.env.NAMES ?? 'base,head').split(',');
const b = await chromium.launch(), pages = [];
for (const port of ports) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  await p.addInitScript(() => {
    try { localStorage.setItem('sloth_story_w3', '1'); } catch {}
    (async () => { for (let k = 0; k < 600; k++) { try {
      const { GameEngine } = await import('/src/game/engine.ts'), P = GameEngine.prototype, U = P.update, R = P.render; window.__ms = [];
      P.update = function (dt) { window.__E = this; const t = performance.now(); U.call(this, dt); this.__u = performance.now() - t; };
      P.render = function () { const t = performance.now(); R.call(this); (this.ctx ?? this.canvas.getContext('2d')).getImageData(0, 0, 1, 1); window.__ms.push(performance.now() - t + (this.__u ?? 0)); };
      return; } catch { await new Promise((r) => setTimeout(r, 50)); } } })();
  });
  await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-9&lessons=off`, { timeout: 120000 });
  await p.waitForFunction(() => window.__E && window.__E.inputGrace <= 0, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { window.__E.isPaused = true; }); pages.push(p);
}
const got = {};
for (let r = 0; r < REPS; r++) for (const [name, x, y] of SPOTS) for (const [i, p] of (r % 2 ? [...pages.entries()].reverse() : [...pages.entries()])) {
  await p.evaluate(([x, y]) => { const e = window.__E, q = e.player; e.quality = 0; q.x = x; q.y = y; q.vx = q.vy = 0; e.isPaused = false; }, [x, y]);
  await p.waitForTimeout(300);
  (got[`${name}|${i}`] ??= []).push(...await p.evaluate((walk) => {
    // (the game held: 20 draws of the same moment in one go, nothing else of the page between them)
    const e = window.__E, out = []; e.isPaused = true; window.__ms.length = 0;
    // (WALK=1: the spire turned a walk's step, 9.5 px, before each)
    for (let k = 0; k < 20; k++) { if (walk) { e.player.x += 9.5; e.camera.x += 9.5; } e.render(); }
    return window.__ms.slice(4).map((v) => v - (e.__u ?? 0));
  }, !!process.env.WALK));
}
// (and what one such frame asks of the canvas: its calls, and the px its pictures and fills cover, in screens)
const calls = [];
for (const [name, x, y] of SPOTS) { const row = []; for (const p of pages) {
  await p.evaluate(([x, y]) => { const e = window.__E, q = e.player; q.x = x; q.y = y; q.vx = q.vy = 0; e.isPaused = false; }, [x, y]); await p.waitForTimeout(500);
  row.push(await p.evaluate(() => {
    const e = window.__E, C = CanvasRenderingContext2D.prototype, n = { drawImage: 0, fillRect: 0, clip: 0, all: 0, px: 0 }, was = {};
    e.isPaused = true;
    const S = () => { const c = document.querySelector('canvas'); return c.width * c.height; };
    for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'clip', 'save', 'setTransform', 'translate']) { was[k] = C[k]; C[k] = function (...a) { n.all++; if (k in n) n[k]++;
      if (k === 'drawImage' || k === 'fillRect') { const d = k === 'fillRect' ? a : a.length === 9 ? a.slice(5) : a.slice(1), m = this.getTransform(); if (d.length === 4) n.px += Math.abs(d[2] * m.a * d[3] * m.d); }
      return was[k].apply(this, a); }; }
    e.render(); for (const k in was) C[k] = was[k];
    return `drawImage ${n.drawImage} fillRect ${n.fillRect} clip ${n.clip} all ${n.all} covered ${(n.px / S()).toFixed(2)} screens`;
  }));
} calls.push([name, row]); }
const q = (a, k) => [...a].sort((m, n) => m - n)[Math.floor(a.length * k)].toFixed(1);
for (const [name] of SPOTS) console.log(`${size} ${name}: ${pages.map((_, i) => { const a = got[`${name}|${i}`]; return `${NAME[i]} n ${a.length} p50 ${q(a, 0.5)} p95 ${q(a, 0.95)}`; }).join('  |  ')}`);
for (const [name, row] of calls) console.log(`${size} ${name}, one frame's calls: ${row.map((r, i) => `${NAME[i]} ${r}`).join('  |  ')}`);
await b.close();
