import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [port, out, ...stages] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch {} });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(1000);
await sleep(2500);
for (const id of stages) {
  let ok = false;
  for (let i = 0; i < 8 && !ok; i++) { await page.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(5000); ok = await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
  if (!ok) { console.log(id, 'NOT BUILT'); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips'); if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  const rs = await page.evaluate(() => window.__engine().currentStage.rivers.map((r) => ({ x0: Math.round(r.x0), x1: Math.round(r.x1), y: Math.round(r.surfaceY) })));
  console.log(id, 'rivers', JSON.stringify(rs.slice(0, 8)));
  for (const r of rs.filter((r) => r.x1 - r.x0 < 900).slice(0, 2)) {
    await page.evaluate((r) => { const e = window.__engine(), c = e.camera; e.isPaused = true; c.x = (r.x0 + r.x1) / 2 - c.viewportWidth / 2; c.y = r.y - c.viewportHeight * 0.3; e.stillDrawn = false; }, r);
    await sleep(700);
    const f = `${out}/live-${id}-river${r.x0}-sideways.png`;
    await page.screenshot({ path: f });
    console.log('shot', f);
    await page.evaluate(() => { window.__engine().isPaused = false; });
  }
}
await b.close();
console.log('EXIT 0');
