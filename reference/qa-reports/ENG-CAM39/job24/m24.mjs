// job 24: 3-7 flags on the real page, both shapes; a stepped, held still near each. node m24.mjs <port> <out> <level> <setting>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, level, setting] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const res = [];
for (const o of [{ id: 'sideways', vp: { width: 844, height: 390 } }, { id: 'upright', vp: { width: 390, height: 844 } }]) {
  const ctx = await b.newContext({ viewport: o.vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([lv, st]) => {
    try { localStorage.setItem('sloth_difficulty', st); for (let w = 1; w <= 10; w++) localStorage.setItem('sloth_story_w' + w, '1'); } catch {}
    (async () => { for (let k = 0; k < 600 && !window.__Eh; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === lv) window.__E = this; return U.call(this, dt); }; window.__Eh = true; } catch { await new Promise((r) => setTimeout(r, 25)); } } })();
  }, [level, setting]);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${level}&layout=1&lessons=off`, { timeout: 300000 });
  await page.waitForFunction(() => window.__E && (window.__E.inputGrace ?? 0) <= 0, null, { timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const cps = await page.evaluate(() => (window.__E.currentStage.checkpoints ?? []).map((c) => [Math.round(c.x), Math.round(c.y)]));
  for (let k = 0; k < cps.length; k++) {
    const r = await page.evaluate(([k]) => {
      const e = window.__E, cp = e.currentStage.checkpoints[k];
      const x = cp.x - 120;
      const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && q.y >= cp.y - 60).sort((a, c) => a.y - c.y)[0];
      const pin = { x, y: under ? under.y : cp.y };
      window.__U = window.__U ?? e.update;
      for (let i = 0; i < 120; i++) { Object.assign(e.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: 1 }); window.__U.call(e, 1 / 30); }
      e.update = function () {};
      const z = e.zoom;
      return { k, cp: [Math.round(cp.x), Math.round(cp.y)], css: [Math.round((cp.x - e.camera.x) * z), Math.round((cp.y - e.camera.y) * z)] };
    }, [k]);
    await sleep(400);
    await page.screenshot({ path: `${out}/${level}-flag${k}-${o.id}.jpg`, type: 'jpeg', quality: 80 });
    res.push({ shape: o.id, ...r });
  }
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
