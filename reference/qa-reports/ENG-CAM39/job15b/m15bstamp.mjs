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
  // the tip before the panel, the panel's close, and the tip after it: comes back, not dropped
  const panel = await page.evaluate(() => (window.__engine().currentStage.panels ?? [])[0]?.x ?? null);
  await pinAt(Math.round(panel - 160));
  let before = null; for (let t = Date.now(); Date.now() - t < 8000 && !before; ) { before = await page.evaluate(() => { const c = window.__card(); return c ? document.querySelector('.dg-bub')?.textContent : null; }); await sleep(200); }
  await pinAt(Math.round(panel + 2));
  let up = false; for (let t = Date.now(); Date.now() - t < 5000 && !up; ) { up = await page.evaluate(() => !!document.querySelector('.stage-panel')); await sleep(100); }
  // (taps hurry the panel's lines along, as a player's would)
  // (a frame logger in the page: from the frame the panel is gone, each frame's time and her card's state, for 1.5 s)
  await page.evaluate(() => {
    window.__flog = []; let seen = false, t0 = -1;
    const step = (now) => {
      const p = document.querySelector('.stage-panel');
      if (p) seen = true;
      if (seen && !p && t0 < 0) t0 = now;
      if (t0 >= 0) { const el = document.querySelector('.dg-bub'); const cs = el ? getComputedStyle(el) : null; window.__flog.push([Math.round(now - t0), cs ? cs.visibility : 'none', cs ? +(+cs.opacity).toFixed(2) : 0]); }
      if (t0 < 0 || now - t0 < 1500) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  // (a tap hurries its line along; between taps the close is watched every 25 ms, so the time from it is read close to the frame)
  let closed = false, taps = 0;
  for (let t = Date.now(); Date.now() - t < 60000 && !closed; ) {
    await page.mouse.click(o.vp.width / 2, o.vp.height / 2); taps++;
    for (let u = Date.now(); Date.now() - u < 700 && !closed; ) { closed = await page.evaluate(() => !document.querySelector('.stage-panel')); if (!closed) await sleep(25); }
  }
  // (shots back to back from the close, each stamped with the in-page time since the frame the panel was gone, read just before it)
  const stamped = [];
  for (let k = 0; k < 10; k++) {
    const ms = await page.evaluate(() => { const f = window.__flog; return f && f.length ? Math.round(performance.now() - (performance.now() - (f[f.length - 1][0]))) : null; });
    const st = await page.evaluate(() => { const el = document.querySelector('.dg-bub'); const cs = el ? getComputedStyle(el) : null; return cs ? { vis: cs.visibility, op: +(+cs.opacity).toFixed(2) } : null; });
    const f = `${out}/close-${o.id}-shot${k}.jpg`;
    await page.screenshot({ path: f, type: 'jpeg', quality: 82 });
    stamped.push({ k, ms, ...st });
  }
  // (the frames after it closes: at 0, the breath's half, the breath, the breath + the fade; and when her card is first seen, and whole)
  let after = null, afterMs = null, wholeMs = null; const t1 = Date.now(); const marks = [0, 300, 600, 800]; let mi = 0;
  for (; Date.now() - t1 < 10000 && wholeMs === null; ) {
    const ms = Date.now() - t1;
    if (mi < marks.length && ms >= marks[mi]) { await page.screenshot({ path: `${out}/close-${o.id}-${marks[mi]}ms.jpg`, type: 'jpeg', quality: 82 }); mi++; }
    const s = await page.evaluate(() => { const el = document.querySelector('.dg-bub'); const c = window.__card(); return { text: c ? el?.textContent : null, op: el ? +getComputedStyle(el).opacity : 0 }; });
    if (s.text && afterMs === null) { after = s.text; afterMs = ms; }
    if (s.text && s.op >= 0.99) wholeMs = ms;
    await sleep(25);
  }
  while (mi < marks.length) { await page.screenshot({ path: `${out}/close-${o.id}-${marks[mi]}ms.jpg`, type: 'jpeg', quality: 82 }); mi++; }
  await sleep(1600);
  const flog = await page.evaluate(() => window.__flog);
  const firstVis = flog.find((f) => f[1] === 'visible' && f[2] > 0); const firstWhole = flog.find((f) => f[1] === 'visible' && f[2] >= 0.99);
  const ramp = flog.filter((f) => f[1] === 'visible' && f[2] > 0 && f[2] < 0.99).map((f) => `${f[0]}:${f[2]}`);
  res.push({ shape: o.id, cardBefore: before, panelUp: up, panelClosed: closed, taps, cardAfter: after, afterMs, wholeMs, stamped, frames: flog.length, firstSeenMs: firstVis?.[0], wholeAtMs: firstWhole?.[0], fadeFrames: ramp.slice(0, 12).join(' ') });
  await ctx.close();
  continue;
  res.push({ shape: o.id, featherFrames: frames, featherCardFrames, featherMax: Math.round(featherMax), panelFrames, cardDuringPanel, panelMax: Math.round(panelMax) });
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
