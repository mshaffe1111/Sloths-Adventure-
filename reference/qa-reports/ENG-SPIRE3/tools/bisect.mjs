// ENG-SPIRE3 job 2 (b): the sideways zoom-back frame bisected by layer: needs a temporary patch (renderSpire / drawSpire skip a layer named in globalThis.__skip and log a frame over 50 ms by segment; taken out again, not on the branch). node bisect.mjs <url> <WxH> <layer>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size, skip = ''] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  window.__slow = [];
  const nm = (x) => x instanceof HTMLImageElement ? (x.src.split('/').pop() || '').split('?')[0] : x ? `${x.constructor.name} ${x.width}x${x.height}` : String(x);
  for (const C of [CanvasRenderingContext2D, typeof OffscreenCanvasRenderingContext2D !== 'undefined' ? OffscreenCanvasRenderingContext2D : null]) {
    if (!C) continue;
    for (const m of ['drawImage', 'getImageData', 'putImageData', 'createPattern', 'fill', 'stroke', 'fillRect']) {
      const f = C.prototype[m]; if (!f) continue;
      C.prototype[m] = function (...a) { const t = performance.now(); const r = f.apply(this, a); const d = performance.now() - t; if (d > 3) window.__slow.push(`${Math.round(t)} ${C.name}.${m} ${d.toFixed(1)} ms ${m === 'drawImage' ? nm(a[0]) : ''} -> ${nm(this.canvas)}`); return r; };
    }
  }
  const cib = window.createImageBitmap; window.createImageBitmap = function (...a) { window.__slow.push(`${Math.round(performance.now())} createImageBitmap ${nm(a[0])}`); return cib.apply(this, a); };
  window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url); await pg.waitForTimeout(1500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=4-9`, { timeout: 180000 });
await pg.evaluate((k) => { window.__SKIP = k; }, skip);
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)); const { GameEngine } = await import(u); const P = GameEngine.prototype, up = P.update; P.update = function (...a) { window.__eng = this; return up.apply(this, a); }; });
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(() => { const p = window.__eng.player; p.x = 35200; p.y = 780; p.vx = 0; p.vy = 0; globalThis.__segs = []; window.__slow = []; globalThis.__skip = new Set((window.__SKIP || '').split(',').filter(Boolean)); });
await pg.waitForTimeout(11000);
console.log((await pg.evaluate(() => globalThis.__segs)).join('\n'));
console.log((await pg.evaluate(() => window.__slow.slice(-40))).join('\n'));
await b.close();
