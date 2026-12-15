// job 19: Pokey walking (right held) on the floor under a ledge's boulder, upright and sideways; a still as he passes under its middle.
//   node m19.mjs <port> <outdir> <level> <setting> <startX> <floorY> <boulderMidX>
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
  const r = await page.evaluate(() => {
    const e = window.__E;
    const I = e.input.state;
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) { if (window.__walk) { I.right = true; I.left = false; } return U.call(this, dt); };
    // (a ledge's boulder with the floor under it near enough to share the view: the nearest floor 48-400 px under its foot, running under it)
    let pick = null;
    for (const q of e.platforms.filter((q) => q.push)) {
      const f = e.platforms.filter((f) => f !== q && f.y > q.y + q.height + 48 && f.y < q.y + q.height + 400 && f.x < q.x - 100 && f.x + f.width > q.x + q.width + 40).sort((a, c) => a.y - c.y)[0];
      if (f) { pick = { q, f }; break; }
    }
    if (!pick) return null;
    const x = pick.q.x - 110;
    Object.assign(e.player, { x, y: pick.f.y, vx: 0, vy: 0, grounded: true, facing: 1 });
    e.standingOnId = pick.f.id;
    window.__mid = pick.q.x + pick.q.width / 2;
    return { boulderAt: [Math.round(pick.q.x), pick.q.y, pick.q.width, pick.q.height], floor: [pick.f.id, Math.round(pick.f.x), Math.round(pick.f.width), pick.f.y], startX: Math.round(x) };
  });
  await sleep(2500);
  await page.getByText("Tap here when you've read it").first().click({ timeout: 3000 }).catch(() => {});
  await sleep(600);
  await page.evaluate(() => { window.__walk = true; });
  await page.waitForFunction(() => window.__E.player.x >= window.__mid, null, { timeout: 20000 }).catch(() => {});
  const m = await page.evaluate(() => { const e = window.__E; const b = e.platforms.find((q) => q.push && Math.abs(q.x + q.width / 2 - e.player.x) < 200); return { px: Math.round(e.player.x), py: Math.round(e.player.y), vx: Math.round(e.player.vx), grounded: e.player.grounded, boulder: b && [Math.round(b.x), b.y], zoom: +e.zoom.toFixed(3), boulderOnScreen: b && [Math.round((b.x - e.camera.x) * e.zoom), Math.round((b.y - e.camera.y) * e.zoom), Math.round((b.x + b.width - e.camera.x) * e.zoom), Math.round((b.y + b.height - e.camera.y) * e.zoom)], pokeyOnScreen: [Math.round((e.player.x - e.camera.x) * e.zoom), Math.round((e.player.y - e.camera.y) * e.zoom)], pushes: e.platforms.filter((q) => q.push).map((q) => [Math.round(q.x), q.y, q.width, q.height, q.art ?? '']) }; });
  await page.screenshot({ path: `${out}/${level}-under-boulder-${o.id}.jpg`, type: 'jpeg', quality: 80 });
  await page.evaluate(() => {
    const e = window.__E, R = Object.getPrototypeOf(e).render;
    const b = e.platforms.find((q) => q.push && Math.abs(q.x + q.width / 2 - e.player.x) < 200);
    window.__walk = false;
    e.update = function () {};
    e.render = function () { const c = this.camera, y0 = c.y, vh = c.viewportHeight; c.y = Math.min(y0, b.y - (this.viewCssH > this.viewCssW ? 0.3 : 0.06) * vh); R.call(this); c.y = y0; };
  });
  await page.addStyleTag({ content: '.dg-root { display: none !important; }' });
  await sleep(500);
  if (process.env.BOX) await page.evaluate(() => {
    const e = window.__E, c = e.camera, z = e.zoom, vh = c.viewportHeight;
    const b = e.platforms.find((q) => q.push && Math.abs(q.x + q.width / 2 - e.player.x) < 200);
    const cy = Math.min(c.y, b.y - (e.viewCssH > e.viewCssW ? 0.3 : 0.06) * vh);
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'fixed', left: (b.x - c.x) * z + 'px', top: (b.y - cy) * z + 'px', width: b.width * z + 'px', height: b.height * z + 'px', outline: '2px solid red', zIndex: 99999, pointerEvents: 'none' });
    document.body.appendChild(d);
    const pd = document.createElement('div');
    Object.assign(pd.style, { position: 'fixed', left: (e.player.x - c.x) * z - 3 + 'px', top: (e.player.y - cy) * z - 3 + 'px', width: '6px', height: '6px', background: 'lime', zIndex: 99999 });
    document.body.appendChild(pd);
  });
  await page.screenshot({ path: `${out}/${level}-under-boulder-${o.id}-FRAMED${process.env.BOX ? '-BOX' : ''}.jpg`, type: 'jpeg', quality: 80 });
  res.push({ shape: o.id, ...r, ...m });
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
