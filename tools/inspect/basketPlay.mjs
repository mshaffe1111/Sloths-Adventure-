/**
 * THE BASKET IN REAL TIME on the real page (ENG-W6BASKET): the game runs by its own clock, Dot's cards with it, while a careful thumb plays: still from the
 * ears to the look's end, on when free, out and over where the basket stops. A still every so many seconds, and what card was up at each.
 *   node tools/inspect/basketPlay.mjs <toy id> <out dir> <from x> <seconds> [every, 1]     ONLY=upright|sideways  DPR=1|2  PORT=n (a server already there)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [stage, out, from, secs, every = '1'] = process.argv.slice(2), port = Number(process.env.PORT || 5211), dpr = Number(process.env.DPR || 1);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ONLY || o.id === process.env.ONLY).map(async (o) => {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: dpr, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 });
  let ok = false;
  for (let i = 0; i < 20 && !ok; i++) {
    await page.evaluate((s) => window.__play?.(s, 1), stage).catch(() => {});
    ok = await page.waitForFunction((s) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === s, stage, { timeout: 5000 }).then(() => true, () => false);
  }
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.evaluate((x) => {
    const e = window.__engine(), i = e.input, p = e.player, w = e.pieces.find((q) => q.kind === 'basket');
    e.isPaused = false;
    p.x = x; p.y -= 6; e.camera.x = Math.max(0, x - 200);
    let still = 0, up = 0;
    window.__thumb = setInterval(() => {
      const r = w.rows.find((q) => !Number.isNaN(q.clock) && !q.done), free = !r || r.phase === 'free';
      still = r && w.worn && Math.abs(p.vx) < 3 && free ? still + 1 : 0;
      i.triggerTouchMove(!w.worn || free ? 'right' : 'none');
      if (up && !--up) i.releaseTouchUp();
      if (still > 5 && r.since >= 0 && r.since < 1.2) { i.triggerTouchUp(0); up = 7; still = 0; }
    }, 33);
  }, Number(from));
  const t0 = Date.now();
  for (let n = 0; n * Number(every) < Number(secs); n++) {
    await page.waitForTimeout(Math.max(0, t0 + n * Number(every) * 1000 - Date.now()));
    const s = await page.evaluate(() => { const e = window.__engine(), w = e.pieces.find((q) => q.kind === 'basket'), r = w.rows.find((q) => !Number.isNaN(q.clock)), b = [...document.querySelectorAll('.dg-bub, .dg-bub-body')].find((q) => Number(getComputedStyle(q).opacity) > 0.05); return `t ${e.gameTime.toFixed(1)} x ${Math.round(e.player.x)} ${w.worn ? 'in' : 'out'} ${r?.phase ?? ''} card: ${b ? b.textContent.trim().slice(0, 60) : '-'}`; });
    console.log(o.id, String(n).padStart(2, '0'), s);
    await page.screenshot({ path: path.join(out, `${o.id}-${String(n).padStart(2, '0')}.png`) });
  }
  await ctx.close();
}));
await browser.close();
console.log('EXIT 0');
