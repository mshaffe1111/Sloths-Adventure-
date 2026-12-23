/**
 * THE WORDS IN OPEN WATER, in the real page at real speed, lessons on (ENG-SWIM): the toy opened by its link's own word, Right held by the
 * keyboard, a still whenever a new line is on the screen, and where its card sits against the water.
 *   node tools/inspect/swimWords.mjs <fixture word> <out dir> [seconds]     PORT=n (a dev server on it)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [word, out, secs = '16'] = process.argv.slice(2);
const port = Number(process.env.PORT || 5211);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].map(async (o) => {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/#fixture=${word}`, { timeout: 120000 });
  await page.waitForFunction(() => typeof window.__engine === 'function' && !!window.__engine()?.currentStage?.openWater, null, { timeout: 60000 });
  await page.screenshot({ path: path.join(out, `${o.id}-00-card.png`) });
  await page.waitForTimeout(2500);
  let n = 1;
  const seen = new Set();
  await page.keyboard.down('ArrowRight');
  for (const t0 = Date.now(); Date.now() - t0 < Number(secs) * 1000; ) {
    const now = await page.evaluate(() => {
      const e = window.__engine(), p = e.player, z = e.zoom, w = e.openW;
      const t = [...document.querySelectorAll('[data-guide-text], .dot-guide, [class*="guide"], [class*="bubble"]')].map((q) => ({ s: q.textContent.trim(), r: q.getBoundingClientRect() })).filter((q) => q.s && q.r.width > 40 && q.r.height > 10);
      const c = t[0];
      const s = w.pool(p.x)?.surfaceY;
      return { x: Math.round(p.x), swim: !!p.swim, hint: e.stageHint?.text ?? null, card: c ? { s: c.s.slice(0, 90), y0: Math.round(c.r.top), y1: Math.round(c.r.bottom) } : null, water: s === undefined ? null : Math.round((s - e.camera.y) * z) };
    }).catch(() => null);
    const key = now?.card?.s ?? now?.hint;
    if (key && !seen.has(key)) {
      seen.add(key);
      await page.waitForTimeout(1100);
      await page.screenshot({ path: path.join(out, `${o.id}-${String(n++).padStart(2, '0')}-line.png`) });
      console.log(o.id, JSON.stringify(now));
    }
    await page.waitForTimeout(120);
  }
  await page.keyboard.up('ArrowRight');
  await ctx.close();
}));
await browser.close();
