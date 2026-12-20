// ENG-SPIRE3 job 2: a still of the look's widest frame (he stands on the spot; the still is taken when the zoom has been at its least for
// a while), and the zoom then. node lookstill.mjs <url> <WxH> <x:y> <out.png> [stage]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size = '412x915', at = '35200:780', out = '/tmp/look.png', stage = '4-9'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [X, Y] = at.split(':').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=${stage}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(u);
  const P = GameEngine.prototype, up = P.update;
  P.update = function (...a) { window.__eng = this; return up.apply(this, a); };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; }, [X, Y]);
let least = 9, settled = 0;
for (let i = 0; i < 160 && settled < 6; i++) {
  await pg.waitForTimeout(100);
  const z = await pg.evaluate(() => window.__eng.zoom);
  if (z < least - 0.0005) { least = z; settled = 0; } else if (least < 0.8) settled++;
}
await pg.evaluate(() => { const p = window.__eng.player; p.vx = 0; });
await pg.screenshot({ path: out });
console.log(`still ${out}: zoom ${least.toFixed(4)} (the look's least), he at ${await pg.evaluate(() => `${Math.round(window.__eng.player.x)},${Math.round(window.__eng.player.y)}`)}`);
await b.close();
