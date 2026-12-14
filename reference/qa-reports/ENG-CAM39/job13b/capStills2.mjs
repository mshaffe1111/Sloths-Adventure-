// job 13: stills on the REAL page of 4-1 at every lip root cap (gorgeArt.ts lipRootCaps): Pokey put on the floor under it, the view
// settled. node capStills.mjs <upright|sideways> <outdir> <port>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [orient, out, port] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => {
  try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w4', '1'); } catch {}
  (async () => {
    for (let k = 0; k < 600 && !window.__E41h; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update;
        em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === '4-1') window.__E41 = this; return U.call(this, dt); };
        window.__E41h = true;
      } catch { await new Promise((r) => setTimeout(r, 25)); }
    }
  })();
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-1&layout=1`, { timeout: 300000 });
await page.waitForFunction(() => window.__E41 && (window.__E41.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1', null, { timeout: 120000 });
await page.waitForFunction(() => !/Out of the Gorge/i.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const caps = await page.evaluate(async () => {
  const g = await import('/src/game/gorgeArt.ts');
  const e = window.__E41;
  return g.lipRootCaps(e.currentStage.gorge.lips, e.platforms).map((c) => {
    // (the floor under the cap, a step to its side: the highest solid top under the lip's foot there)
    const fx = c.x + (c.flip ? -130 : 130);
    const under = e.platforms.filter((p) => !p.broken && p.x <= fx && p.x + p.width >= fx && p.y > c.y + 140).sort((a, b) => a.y - b.y)[0];
    return { ...c, fx, floor: under ? under.y : null };
  });
});
const rows = [];
for (const [i, c] of caps.entries()) {
  if (c.floor == null) { rows.push({ i, ...c, skipped: 'no floor under it' }); continue; }
  await page.evaluate(({ fx, floor }) => { const e = window.__E41; Object.assign(e.player, { x: fx, y: floor, vx: 0, vy: 0, grounded: true }); }, c);
  await sleep(2200);
  const v = await page.evaluate(() => { const e = window.__E41; return { camX: Math.round(e.camera.x), camY: Math.round(e.camera.y), zoom: +e.zoom.toFixed(3), x: Math.round(e.player.x), y: Math.round(e.player.y) }; });
  await page.screenshot({ path: `${out}/under-cap${i + 1}-x${c.x}.jpg`, type: 'jpeg', quality: 82 });
  rows.push({ i, ...c, ...v });
}
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ orient, caps, rows, errs }, null, 1));
console.log(JSON.stringify({ orient, caps: caps.length, shots: rows.filter((r) => !r.skipped).length, errs }));
await b.close();
