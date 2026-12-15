// job 22: at the shrine (the exit unlocked so its call shows), both shapes; a stepped, held still. node m22.mjs <port> <out> <level> <setting> <dx>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, level, setting, dxs] = process.argv.slice(2);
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
  const r = await page.evaluate(([dx, score, live]) => {
    const e = window.__E;
    const ex = e.collectibles.find((c) => c.type === 'exit_totem');
    if (!ex) return null;
    ex.isLocked = false;
    const x = ex.x - dx;
    const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && q.y >= ex.y - 40).sort((a, c) => a.y - c.y)[0];
    const pin = { x, y: under ? under.y : ex.y, f: 1 };
    const U = e.update;
    for (let i = 0; i < 150; i++) { ex.isLocked = false; Object.assign(e.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.f }); U.call(e, 1 / 30); }
    if (score) {
      // (a real pickup, so the HUD's score badge shows as it does at any shrine he reaches: the nearest petal put at his feet)
      const c = e.collectibles.filter((q) => q.type !== 'exit_totem' && !q.collected).sort((p, q) => Math.abs(p.x - pin.x) - Math.abs(q.x - pin.x))[0];
      if (c) { c.x = pin.x; c.y = pin.y - 40; }
      for (let i = 0; i < 20; i++) { ex.isLocked = false; Object.assign(e.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.f }); U.call(e, 1 / 30); }
    }
    if (!live) e.update = function () {};
    const z = e.zoom;
    return { exit: [Math.round(ex.x), Math.round(ex.y)], exitCss: [Math.round((ex.x - e.camera.x) * z), Math.round((ex.y - e.camera.y) * z)], cam: [Math.round(e.camera.x), Math.round(e.camera.y), +z.toFixed(3)], vw: Math.round(e.camera.viewportWidth), levelW: e.currentStage.config.levelWidth, px: Math.round(e.player.x), tx: Math.round(e.camera.targetX), roomZoom: e.roomZoom, frameWide: e.frameWide, swingWide: e.swingWide, camFocus: e.camFocus ? Object.values(e.camFocus).map(Math.round) : null, camFrame: e.camFrame ? Object.values(e.camFrame).map(Math.round) : null, walls: e.walls, tower: !!e.currentStage.gen2?.tower, rooms: (e.kit?.rooms ?? []).map((r) => [r.ri, Math.round(r.box.x0), Math.round(r.box.x1)]), exitY: ex.y, mode: e.mode };
  }, [+(dxs ?? 160), +(process.env.SCORE ?? 0), !!process.env.LIVE]);
  await sleep(500);
  const dom = await page.evaluate(() => {
    const out = {};
    const bub = document.querySelector('.dg-bub'); if (bub && getComputedStyle(bub).visibility !== 'hidden') { const b = bub.getBoundingClientRect(); out.dot = [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }
    return out;
  });
  await page.screenshot({ path: `${out}/${level}-shrine-${o.id}.jpg`, type: 'jpeg', quality: 80 });
  if (process.env.LIVE) for (const ms of [1000, 3000, 6000]) {
    await sleep(ms === 1000 ? 1000 : ms === 3000 ? 2000 : 3000);
    const d2 = await page.evaluate(() => { const bub = document.querySelector('.dg-bub'); if (!bub || getComputedStyle(bub).visibility === 'hidden') return null; const b = bub.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom), (bub.textContent || '').slice(0, 60)]; });
    await page.screenshot({ path: `${out}/${level}-shrine-${o.id}-live${ms}.jpg`, type: 'jpeg', quality: 80 });
    res.push({ shape: o.id, live: ms, dot: d2 });
  }
  res.push({ shape: o.id, ...r, ...dom });
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
