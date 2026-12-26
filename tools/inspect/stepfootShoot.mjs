/**
 * ENG-STEPFOOT: the foot of a tall step on the real page (vite dev), one live stage a world: the stage is played, the view held still on
 * the foot, upright 390x844 and sideways 844x390 at 2x, and a 4x crop of the foot. The place is found from the stage's own platforms by one
 * rule, so two trees with the same layouts are shot at the same place.
 *   node tools/inspect/stepfootShoot.mjs <port> <out dir> <tag> 1-6,5-9:220[,<stage>[:<step wanted>][@<nth>]...] [both|upright|sideways] [foot|corner: the bank's top corner, its plants and hanging roots]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, outDir, tag, list, how = 'both', aim = 'foot'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((v) => how === 'both' || v.id === how)) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 200000 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(500);
  await sleep(2000);
  for (const item of list.split(',')) {
    const [, id, want = '200', nth = '0'] = item.match(/^([^:@]+)(?::(\d+))?(?:@(\d+))?$/);
    let ok = false;
    for (let tries = 0; tries < 8 && !ok; tries++) {
      await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
      await sleep(3500);
      ok = await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false);
    }
    if (!ok) { console.log(tag, o.id, id, 'NOT BUILT'); bad++; continue; }
    await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 20000 }).catch(() => {});
    const at = await page.evaluate(async ([want, nth]) => {
      const e = window.__engine(), A = await import('/src/game/protoArt.ts'), banks = A.groundBanks(e.platforms), all = [];
      for (const q of banks) for (const s of ['l', 'r']) {
        const y = A.stepDownTo(q, banks, s), x = s === 'r' ? q.x + q.width : q.x;
        if (y === undefined || y - q.y < 70 || q.width < 90) continue;
        const h = A.bankOpen(q, banks);
        if (h && !h.open.underside && (s === 'r' ? h.open.right : h.open.left)) all.push({ x, y, h: Math.round(y - q.y), s });
      }
      all.sort((a, b) => Math.abs(a.h - want) - Math.abs(b.h - want) || a.x - b.x);
      return { ...all[Math.min(nth, all.length - 1)], feet: all.length, seed: e.currentStage.gen2?.seed };
    }, [Number(want), Number(nth)]);
    if (at.x === undefined) { console.log(tag, o.id, id, 'NO FOOT'); bad++; continue; }
    // (he stands on the floor beside it; then the frame is held with the foot at 60% down)
    await page.evaluate(({ x, y, s }) => { const e = window.__engine(); Object.assign(e.player, { x: x + (s === 'r' ? 130 : -130), y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.clearGuide?.(); }, at);
    await sleep(1500);
    if (aim === 'corner') at.y -= at.h - 40;
    const css = await page.evaluate(({ x, y }) => {
      const e = window.__engine(), c = e.camera, cv = document.querySelector('canvas');
      e.clearGuide?.(); e.isPaused = true; c.x = x - c.viewportWidth / 2; c.y = y - c.viewportHeight * 0.6; e.stillDrawn = false;
      const r = cv.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.6 };
    }, at);
    for (let k = 0; k < 6; k++) { await page.evaluate(() => { window.__engine().stillDrawn = false; }); await sleep(200); }
    const f = path.join(outDir, `${id}-${o.id}-${tag}`);
    await page.screenshot({ path: f + '.png' });
    const w = 130, h = 100;
    await page.screenshot({ path: f + '-foot.png', clip: { x: Math.max(0, css.x - w / 2), y: Math.max(0, css.y - h * 0.6), width: w, height: h } });
    console.log(tag, o.id, id, JSON.stringify(at));
    await page.evaluate(() => { window.__engine().isPaused = false; });
  }
  await ctx.close();
}
await browser.close();
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
