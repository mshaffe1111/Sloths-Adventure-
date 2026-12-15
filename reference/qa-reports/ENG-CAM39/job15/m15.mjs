// job 15: Dot's tip card against the story panel and the drifting feather, on the real page of the feather toy 4-84 (direct/featherHarness.ts),
// after ENG-W4's tools/inspect/feathershoot.mjs. For each shape: (1) he is held just short of the gap, the feather lets go; every 100 ms of
// its drift the overlap (css px^2) of Dot's visible card (.dg-bub) with the feather's screen box (its middle +-36 x +-20 world, at the
// view's zoom) is read: the largest is `featherMax`. (2) he is held at the story panel; for 6 s every 100 ms the overlap of her card with
// the panel (.stage-panel) is read: the largest is `panelMax`, and whether a card was up while the panel was (`cardDuringPanel`).
// A still at the feather's mid-drift (2.4 s) and at the panel (2.5 s) each.   node m15.mjs <port> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const res = [];
for (const o of [{ id: 'upright', vp: { width: 390, height: 844 } }, { id: 'sideways', vp: { width: 844, height: 390 } }, { id: 'sideways780', vp: { width: 780, height: 360 } }]) {
  const ctx = await b.newContext({ viewport: o.vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate(() => window.__play('4-84', 1)).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '4-84' && e.currentStage.feathers?.length); }).catch(() => false);
  }
  if (!ok) { res.push({ shape: o.id, err: 'NOT PLAYED' }); await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: 1 }); R.call(this); };
    const ov = (a, c) => Math.max(0, Math.min(a.right, c.x1) - Math.max(a.left, c.x0)) * Math.max(0, Math.min(a.bottom, c.y1) - Math.max(a.top, c.y0));
    window.__card = () => { const el = document.querySelector('.dg-bub'); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && !el.closest('[data-off="1"]') ? r : null; };
    window.__ov = ov;
  });
  const pinAt = (x) => page.evaluate((x) => { const e = window.__engine(), under = e.platforms.filter((q) => x >= q.x && x <= q.x + q.width).sort((a, c) => a.y - c.y)[0]; window.__pin = { x, y: under.y }; Object.assign(e.player, { x, y: under.y }); }, x);
  const row = await page.evaluate(() => window.__engine().currentStage.feathers[0]);
  await pinAt(Math.round(row.from.x - 50));
  // (1) the drift
  let featherMax = 0, featherCardFrames = 0, frames = 0, shot = false;
  for (let t = Date.now(); Date.now() - t < 9000; ) {
    const s = await page.evaluate(() => {
      const e = window.__engine(), p = e.pieces.find((q) => q.kind === 'feather'), since = e.pieceHost.t - p.at[0], w = p.where(0);
      if (!w || w.lying) return { since, done: !!w?.lying };
      const z = e.zoom, cx = e.camera.x, cy = e.camera.y;
      const box = { x0: (w.x - 36 - cx) * z, x1: (w.x + 36 - cx) * z, y0: (w.y - 20 - cy) * z, y1: (w.y + 20 - cy) * z };
      const c = window.__card();
      return { since, ov: c ? window.__ov(c, box) : 0, card: !!c };
    });
    if (s.done) break;
    if (s.ov !== undefined) { frames++; featherMax = Math.max(featherMax, s.ov); if (s.ov > 0) featherCardFrames++; }
    if (!shot && s.since >= 2.4) { await page.screenshot({ path: `${out}/feather-mid-drift-${o.id}.jpg`, type: 'jpeg', quality: 82 }); shot = true; }
    await sleep(100);
  }
  // (2) the panel
  const panel = await page.evaluate(() => (window.__engine().currentStage.panels ?? [])[0]?.x ?? null);
  let panelMax = 0, cardDuringPanel = 0, panelFrames = 0, pshot = false;
  if (panel !== null) {
    await pinAt(Math.round(panel + 2));
    for (let t = Date.now(); Date.now() - t < 6000; ) {
      const s = await page.evaluate(() => {
        const pe = document.querySelector('.stage-panel'); if (!pe) return { up: false };
        const r = pe.getBoundingClientRect(); const c = window.__card();
        return { up: true, card: !!c, ov: c ? window.__ov(c, { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }) : 0 };
      });
      if (s.up) { panelFrames++; panelMax = Math.max(panelMax, s.ov); if (s.card) cardDuringPanel++; }
      if (!pshot && Date.now() - t >= 2500) { await page.screenshot({ path: `${out}/panel-${o.id}.jpg`, type: 'jpeg', quality: 82 }); pshot = true; }
      await sleep(100);
    }
  }
  res.push({ shape: o.id, featherFrames: frames, featherCardFrames, featherMax: Math.round(featherMax), panelFrames, cardDuringPanel, panelMax: Math.round(panelMax) });
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
