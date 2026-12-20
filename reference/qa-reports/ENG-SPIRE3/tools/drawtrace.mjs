// ENG-SPIRE3 job 2: every drawImage call over 3 ms while he stands on a spot (4-9's look down at x 35200), with its source (an image's
// file, a canvas's size), the zoom and the time: which picture a slow frame is drawing. node drawtrace.mjs <url> <WxH> <x:y> [stage] [ms]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size = '412x915', at = '35200:780', stage = '4-9', ms = '12000'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); });
  window.__slow = []; window.__on = false; window.__cnt = {};
  const di = CanvasRenderingContext2D.prototype.drawImage;
  const name = (s) => s instanceof HTMLImageElement ? (s.src.split('/').pop() || '').split('?')[0] : s instanceof HTMLCanvasElement ? `canvas ${s.width}x${s.height}` : s && s.width ? `${s.constructor.name} ${s.width}x${s.height}` : String(s);
  CanvasRenderingContext2D.prototype.drawImage = function (...a) {
    const t = performance.now(); const r = di.apply(this, a); const d = performance.now() - t;
    const rel = performance.now() - window.__t0; const dst = this.canvas === document.querySelector('canvas') ? null : this.canvas;
    if (window.__on && window.__win && dst && rel > window.__win[0] && rel < window.__win[1]) { const key = `${name(a[0])} -> canvas ${dst.width}x${dst.height}`; window.__cnt[key] = (window.__cnt[key] ?? 0) + 1; }
    if (name(a[0]) === 'spire-wall.webp' && !window.__wallSeen?.[this.canvas.width + 'x' + this.canvas.height]) { (window.__wallSeen ??= {})[this.canvas.width + 'x' + this.canvas.height] = 1; window.__slow.push(`rock bake: canvas ${this.canvas.width}x${this.canvas.height} at ${Math.round(performance.now())} ms`); }
    if (window.__on && d > 3) window.__slow.push(`${Math.round(t - window.__t0)} ms: ${d.toFixed(1)} ms ${name(a[0])} -> ${this.canvas === document.querySelector('canvas') ? 'screen' : `canvas ${this.canvas.width}x${this.canvas.height}`} zoom ${window.__eng ? window.__eng.zoom.toFixed(3) : '?'}`);
    return r;
  };
});
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}${process.env.GPUPROF ? "&ctest=1&gpuprof=1" : ""}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u);
  const P = GameEngine.prototype, up = P.update;
  P.update = function (...a) { window.__eng = this; return up.apply(this, a); };
  const re = P.render;
  P.render = function (...a) { if (this.quality !== 0) { this.quality = 0; this.resizeCanvas(); } const t = performance.now(); const r = re.apply(this, a); const d = performance.now() - t; if (window.__on && d > 50) window.__slow.push(`${Math.round(t - window.__t0)} ms: FRAME ${d.toFixed(1)} ms zoom ${this.zoom.toFixed(3)}`); return r; };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; window.__t0 = performance.now(); window.__on = true; window.__win = (globalThis.__W ?? null); }, [X, Y]);
if (process.env.WIN) await pg.evaluate((w) => { window.__win = w; }, process.env.WIN.split(':').map(Number));
await pg.waitForTimeout(Number(ms));
console.log((await pg.evaluate(() => window.__slow)).join('\n'));
console.log('off-screen drawImage calls in the window:', JSON.stringify(await pg.evaluate(() => window.__cnt), null, 1));
await b.close();
