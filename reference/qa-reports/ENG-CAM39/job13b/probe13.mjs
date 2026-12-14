import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [x] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => {
  try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w4', '1'); } catch {}
  (async () => { for (let k = 0; k < 600 && !window.__E41h; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === '4-1') window.__E41 = this; return U.call(this, dt); }; window.__E41h = true; } catch { await new Promise((r) => setTimeout(r, 25)); } } })();
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:5435/index.html?autostart=1&level=4-1&layout=1', { timeout: 300000 });
await page.waitForFunction(() => window.__E41 && (window.__E41.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1', null, { timeout: 120000 });
await page.waitForFunction(() => !/Out of the Gorge/i.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
await page.evaluate((x) => { const e = window.__E41; Object.assign(e.player, { x, y: 5800, vx: 0, vy: 0, grounded: true }); }, Number(x));
for (const t of [1500, 3000]) {
  await new Promise((r) => setTimeout(r, t === 1500 ? 1500 : 1500));
  const v = await page.evaluate(async () => {
    const dv = await import('/src/game/dotGuideView.ts');
    const e = window.__E41; const g = e.guideView(dv.emptyGuideView());
    const card = [...document.querySelectorAll('div')].find((d) => /Grit falling/.test(d.textContent ?? '') && d.getBoundingClientRect().width < 500 && d.getBoundingClientRect().width > 200);
    const r = card?.getBoundingClientRect();
    return { px: Math.round(e.player.x), wants: g.wants.map((b) => [b.x0, b.y0, b.x1, b.y1].map(Math.round)), cam: [Math.round(g.camX), Math.round(g.camY), +g.zoom.toFixed(3)], card: r ? [r.x, r.y, r.right, r.bottom].map(Math.round) : null };
  });
  console.log(t, JSON.stringify(v));
}
await b.close();
