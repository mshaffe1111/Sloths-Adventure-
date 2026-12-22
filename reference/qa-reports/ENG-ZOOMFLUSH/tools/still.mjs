// ENG-ZOOMFLUSH: a still of 4-9's look at one GAME moment after he is put on the spot: the game is held there (its update stops, the
// frame keeps drawing the same state), then the screen is taken; the same moment on any build. node still.mjs <url> <WxH> <x:y> <game s> <out.png> [stage]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size, at, secs, out, stage = '4-9'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
// (secs = 'yawn': held 0.6 game s after the yawn's sheet is first drawn, picture or bitmap: the clip this job changed, mid-play)
await pg.addInitScript(() => { const di = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { const s = a[0];
    if (window.__yawnHold && window.__holdAt === undefined && window.__eng && ((s instanceof HTMLImageElement && /idle-yawn/.test(s.src)) || (s instanceof ImageBitmap && s.width === 1712 && s.height === 2310))) window.__holdAt = window.__eng.gameTime + 0.6;
    return di.apply(this, a); };
  window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u); const P = GameEngine.prototype, up = P.update;
  // (held: the update is skipped once the game time reaches the moment, so every frame after draws that moment)
  P.update = function (...a) { window.__eng = this; if (window.__holdAt !== undefined && this.gameTime >= window.__holdAt) return; return up.apply(this, a); }; });
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(([x, y, s]) => { const e = window.__eng, p = e.player; if (!Number.isNaN(x)) { p.x = x; p.y = y; p.vx = 0; p.vy = 0; } if (Number.isNaN(s)) window.__yawnHold = true; else window.__holdAt = e.gameTime + s; }, [X, Y, Number(secs)]);
await pg.waitForFunction(() => window.__holdAt !== undefined && window.__eng.gameTime >= window.__holdAt, null, { polling: 'raf', timeout: 90000 });
await pg.waitForTimeout(600);
await pg.screenshot({ path: out });
console.log(`still ${out}: game +${secs} s held at ${await pg.evaluate(() => `${window.__eng.gameTime.toFixed(3)} zoom ${window.__eng.zoom.toFixed(4)} he at ${Math.round(window.__eng.player.x)},${Math.round(window.__eng.player.y)}`)}`);
await b.close();
