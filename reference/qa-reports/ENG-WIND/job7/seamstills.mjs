// ENG-WIND job 7 step 1 (the lead 3:08 PM ET): page stills of 4-6 seed 1's seam (the floor plank x 900-1244 y 8152 ending at the side of
// the shelf x 594-900), on the REAL page (vite, ?layout=0 = variant 1 = castBots seed 1), with the shelf moved so its BOTTOM is N px over
// his feet (N = 2, 6, 12, 18, 24; the live stage has 6). Pokey is stood on the floor beside the joint, facing the shelf; a still is
// taken a moment later. Upright and sideways. Pieces found by their place on the built stage, not by id.
//   node seamstills.mjs <outdir> <port>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [out, port = '5199'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const orient of ['upright', 'sideways']) {
  const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => {
    try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w3', '1'); } catch {}
    // (the engine, kept where the page bot keeps it: window.__E, set from its own update)
    (async () => {
      for (let k = 0; k < 600; k++) {
        try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (...a) { window.__E = this; return U.apply(this, a); }; return; } catch {}
        await new Promise((r) => setTimeout(r, 100));
      }
    })();
  });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-6&layout=0`, { timeout: 300000 });
  for (let k = 0; k < 240; k++) { if (await page.evaluate(() => !!window.__E?.player && (window.__E.gameTime ?? 0) > 1).catch(() => false)) break; await sleep(500); }
  for (const n of [2, 6, 12, 18, 24]) {
    const info = await page.evaluate((n) => {
      const e = window.__E;
      const P = e.platforms;
      const floor = P.find((q) => Math.abs(q.x - 900) < 4 && Math.abs(q.y - 8152) < 4);
      const shelf = P.find((q) => q !== floor && Math.abs(q.x + q.width - floor.x) < 6 && q.height < 50 && floor.y - (q.y + q.height) >= 0 && floor.y - (q.y + q.height) < 40);
      if (!floor || !shelf) return { err: 'seam not found' };
      shelf.y = floor.y - n - shelf.height;
      const p = e.player;
      p.x = floor.x + 70; p.y = floor.y; p.vx = 0; p.vy = 0; p.facing = -1;
      return { floor: [floor.x, floor.y, floor.width], shelf: [shelf.x, shelf.y, shelf.width, shelf.height], bottomOverFeet: floor.y - (shelf.y + shelf.height) };
    }, n);
    // (Dot's cards that wait: tap them, as a reader would)
    for (let k = 0; k < 3; k++) { const bub = page.locator('.dg-bub'); if (await bub.count().catch(() => 0)) await bub.first().click({ timeout: 500 }).catch(() => {}); await sleep(300); }
    await page.evaluate((n) => { const e = window.__E, p = e.player; const f = e.platforms.find((q) => Math.abs(q.x - 900) < 4 && Math.abs(q.y - 8152) < 4); p.x = f.x + 70; p.y = f.y; p.vx = 0; p.vy = 0; p.facing = -1; }, n);
    await sleep(1200);
    const at = await page.evaluate(() => ({ x: Math.round(window.__E.player.x), y: Math.round(window.__E.player.y), g: +(window.__E.gameTime ?? 0).toFixed(1) }));
    await page.screenshot({ path: `${out}/seam-${orient}-${String(n).padStart(2, '0')}.png` });
    console.log(orient, 'bottom', n, JSON.stringify(info), 'him', JSON.stringify(at));
  }
  await ctx.close();
}
await b.close();
console.log('DONE');
