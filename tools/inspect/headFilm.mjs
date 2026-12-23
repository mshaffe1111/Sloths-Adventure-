/**
 * THE HEAD on the real page, played by a plain player and filmed (ENG-W7HEAD): he leans toward the hole of the floor he is on, and for the next floor's as he nears it.
 *   node tools/inspect/headFilm.mjs <out dir> <upright|sideways> [every n frames]     PORT=n (a server already on it), DPR=1|2
 */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, orient, every = '9'] = process.argv.slice(2), port = process.env.PORT || 5202; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), ctx = await b.newContext({ viewport: orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 }); await page.waitForTimeout(1500);
for (let i = 0, ok = false; i < 20 && !ok; i++) { await page.evaluate(() => window.__play?.('7-89', 1)).catch(() => {}); ok = await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '7-89', null, { timeout: 5000 }).then(() => true, () => false); }
await page.waitForTimeout(1200);
await page.evaluate(() => {
  const e = window.__engine(), k = e.pieces.find((q) => q.kind === 'head'); e.isPaused = true; e.lives = 9;
  const S = e.platforms.filter((q) => q.type === 'solid' && q.height >= 50 && q.width < 700 && q.x >= 300 && q.x < 920), Y = [...new Set(S.map((q) => q.y))].sort((p, q) => p - q);
  const hole = (y) => { for (const x of [820, 400, 610]) if (!S.some((q) => q.y === y && x > q.x && x < q.x + q.width)) return x; return 700; };
  const ys = Y.filter((y) => !S.some((q) => q.y === y && q.width < 195 && q.x === 300)); let was = '';
  window.__go = async (n) => { for (let i = 0; i < n; i++) {
    const w = k.ball, f = ys.findIndex((y) => y >= w.y + 55), here = hole(ys[f]), next = hole(ys[Math.min(ys.length - 1, f + 1)]), to = k.on === 'waits' ? 9e3 : w.air ? here : Math.abs(here - w.x) < 110 ? next : here, at = k.on === 'waits' ? e.player.x : w.x;
    const m = (k.row.beams ?? []).find((q) => q.y0 < w.y && q.y1 > w.top - 150 && (q.x - w.x) * w.vx > 0 && Math.abs(q.x - w.x) < Math.abs(w.vx) * 0.3 + 10), kind = m ? (k.low(m) ? 'low' : 'high') : '';
    e.input.triggerTouchMove(to > at + 20 ? 'right' : to < at - 20 ? 'left' : 'none'); e.input.triggerTouchDuck(kind === 'high'); if (kind === 'low' && was !== 'low') e.input.triggerTouchUp(0); else if (kind !== 'low') e.input.releaseTouchUp(); was = kind;
    e.update(1 / 30); }
    e.render(); await new Promise((r) => requestAnimationFrame(() => r())); return { end: w9(), n: k.log.length }; function w9() { return !k.ball.air && k.ball.y > ys[ys.length - 1] - 80; } };
});
let end = 0, i = 0;
for (; i < 160 && end < 4; i++) { const q = await page.evaluate((n) => window.__go(n), +every); if (q.end) end++; await page.screenshot({ path: path.join(out, `${String(i).padStart(3, '0')}.png`) }); }
console.log(orient, i, 'stills', await page.evaluate(() => window.__engine().pieces.find((q) => q.kind === 'head').log.map((q) => q.what).join(' ')));
await b.close();
