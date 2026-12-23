/**
 * WHAT ONE PIECE COSTS TO DRAW, beside another (ENG-W6LEAF): screens of pictures and pictures a frame that one kind of piece draws, on the real page, both shapes, 2x:
 *   node tools/engine/piececost.mjs <port> <stage:kind:x,y[;x,y]> [...]      e.g. 5461 7-87:wallWater:490,1300 4-5:falls:4800,900
 * Counted, not timed: the area each picture covers inside the canvas, summed, over the canvas. A server on the port is used.
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, ...jobs] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, w, h]) => {
  for (const job of jobs) {
    const [stage, kind, spots] = job.split(':'), ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage();
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const T0 = Date.UTC(2026, 11, 23, 17);
    await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
    await page.goto(`${url}?layout=1&lessons=off`, { timeout: 120000 });
    const step = async (ms) => { for (let t = 0; t < ms; t += 34) { await page.clock.runFor(Math.min(34, ms - t)); await sleep(4); } };
    const there = () => page.evaluate(([t, k]) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === k); }, [stage, kind]);
    for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
    for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), stage); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
    await step(5000);
    await page.evaluate((kind) => {
      const e = window.__engine(), q = e.pieces.find((r) => r.kind === kind), own = CanvasRenderingContext2D.prototype.drawImage, draw = q.draw, C = (window.__cost = { area: 0, n: 0, on: false });
      CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
        if (C.on) {
          const [x, y, w, h] = a.length === 8 ? a.slice(4) : a.length === 4 ? a : [a[0], a[1], im.width, im.height], m = this.getTransform(), P = [[x, y], [x + w, y + h]].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]), cw = this.canvas.width, ch = this.canvas.height;
          const L = Math.max(0, Math.min(P[0][0], P[1][0])), R = Math.min(cw, Math.max(P[0][0], P[1][0])), T = Math.max(0, Math.min(P[0][1], P[1][1])), B = Math.min(ch, Math.max(P[0][1], P[1][1]));
          if (R > L && B > T) { C.area += ((R - L) * (B - T)) / (cw * ch); C.n++; }
        }
        return own.call(this, im, ...a);
      };
      q.draw = function (...a) { C.on = true; try { return draw.apply(q, a); } finally { C.on = false; } };
    }, kind);
    for (const s of spots.split(';')) {
      const [x, y] = s.split(',').map(Number);
      await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, y]);
      await step(900);
      const c = await page.evaluate(() => { const e = window.__engine(); const n0 = e.frameNo ?? 0; window.__cost.area = window.__cost.n = 0; let k = 0; for (let i = 0; i < 10; i++) { e.render?.(); k++; } return { screens: window.__cost.area / k, n: window.__cost.n / k, at: [Math.round(e.player.x), Math.round(e.player.y)], n0 }; });
      console.log(`${stage} ${kind} ${name} at ${c.at}: ${c.screens.toFixed(2)} screens, ${c.n.toFixed(0)} pictures`);
    }
    await ctx.close();
  }
}));
await browser.close();
