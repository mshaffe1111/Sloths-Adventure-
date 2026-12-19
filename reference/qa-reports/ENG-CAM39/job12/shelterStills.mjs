// job 12: stills on the REAL page of 4-1 under each shelter: standing under it through a rock's cycle (its shadow, its fall), then
// stepping out to the right. Logs the camera, band and the shelf's lip against the view each still.
//   node shelterStills.mjs <upright|sideways> <outdir> <port>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [orient, out, port] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const SHELTERS = [{ x: 2000, floor: 5800, lip: 5560 - 12, name: 's1' }, { x: 18020, floor: 1600, lip: 1360 - 12, name: 's2' }];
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
const rows = [];
const snap = async (tag, s) => {
  const v = await page.evaluate((lip) => {
    const e = window.__E41; const upright = e.viewCssH > e.viewCssW;
    const band = (upright ? 140 : 112) / e.zoom;
    const rk = (e.w4?.rocks ?? e.w4Run?.rocks ?? []);
    return { g: +e.gameTime.toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), camY: Math.round(e.camera.y), vh: Math.round(e.camera.viewportHeight), band: Math.round(band), lipInView: Math.round(lip - e.camera.y - band), zoom: +e.zoom.toFixed(3) };
  }, s.lip);
  const f = `${out}/${s.name}-${tag}.jpg`;
  await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
  rows.push({ shelter: s.name, tag, ...v });
};
for (const s of SHELTERS) {
  await page.evaluate(({ x, floor }) => { const e = window.__E41; Object.assign(e.player, { x, y: floor, vx: 0, vy: 0, grounded: true }); }, s);
  await sleep(2500);
  for (let i = 0; i < 12; i++) { await snap(`under-${String(i).padStart(2, '0')}`, s); await sleep(500); }
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 4; i++) { await sleep(350); await snap(`out-${i}`, s); }
  await page.keyboard.up('ArrowRight');
}
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ orient, rows, errs }, null, 1));
console.log(JSON.stringify({ orient, n: rows.length, errs, lipInViewMin: Math.min(...rows.filter((r) => r.tag.startsWith('under')).map((r) => r.lipInView)) }));
await b.close();
