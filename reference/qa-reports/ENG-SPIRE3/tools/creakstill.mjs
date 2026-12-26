// ENG-SPIRE3 job 3: stills of 1-5's vine tops on creaking boughs (the sweep's layout 1 = the page's ?layout=fixed, Normal): Pokey stood on the bough just past the vine's top
// (where the straight-up vault lands him, 40 px out), stood first at the vine's foot 5 s (the view settles and the stage's card goes), then on the bough, the frame let run 0.3 s (the bough's creak has begun). The page's own platform there is read back (type, creak).
// node creakstill.mjs <url> <WxH> <outdir> <vineX:topY> ...
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, size, outdir, ...spots] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
for (const s of spots) {
  const [vx, ty] = s.split(':').map(Number);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
  await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
  await pg.goto(`${url}?autostart=1&level=1-5&layout=fixed`, { timeout: 180000 });
  await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
  await pg.evaluate(async () => {
    const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
    const { GameEngine } = await import(u);
    const P = GameEngine.prototype, up = P.update;
    P.update = function (...a) { window.__eng = this; return up.apply(this, a); };
  });
  await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
  const info = await pg.evaluate(([x, y]) => {
    const e = window.__eng, p = e.player;
    const q = e.platforms.find((r) => Math.abs(r.y - y) < 3 && r.x <= x + 40 && r.x + r.width >= x + 40);
    const v = e.vines.find((r) => Math.abs(r.x - x) < 3);
    // (first stood at the vine's foot, so the view settles there; then on the bough)
    p.x = x - 30; p.y = v ? v.bottomY : y + 165; p.vx = 0; p.vy = 0; p.facing = 1;
    return q ? `bough x ${q.x}..${q.x + q.width} y ${q.y} ${q.type} creak ${q.creak ?? '-'}; vine ${v ? `x ${v.x} ${v.topY}..${v.bottomY}` : 'none'}` : 'no platform there';
  }, [vx, ty]);
  await pg.waitForTimeout(5000);
  await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x + 40; p.y = y; p.vx = 0; p.vy = 0; }, [vx, ty]);
  await pg.waitForTimeout(300);
  const out = `${outdir}/job3-1-5-L1-vine${vx}-${size}.png`;
  await pg.screenshot({ path: out });
  console.log(`${out}: ${info}; he at ${await pg.evaluate(() => `${Math.round(window.__eng.player.x)},${Math.round(window.__eng.player.y)} grounded ${window.__eng.player.grounded}`)}`);
  await ctx.close();
}
await b.close();
