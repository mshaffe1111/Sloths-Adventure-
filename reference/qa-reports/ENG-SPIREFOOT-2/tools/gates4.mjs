// ENG-SPIREFOOT 2: World 4's gate on every World 4 stage that has one: he stands beside it on the real page, a still of it shut and open.
//   node gates4.mjs <outdir> <port> <stage:x:y,...>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [out, port, list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
await Promise.all([0, 1].map(async (lane) => {
  for (const row of list.split(',').filter((_, i) => i % 2 === lane)) {
    const [stage, x, y] = row.split(':'), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { localStorage.setItem('sloth_story_w3', '1'); (async () => { for (let k = 0; k < 600; k++) { try { const em = await import('/src/game/engine.ts'), U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { window.__E = this; return U.call(this, dt); }; return; } catch { await new Promise((r) => setTimeout(r, 50)); } } })(); });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&lessons=off`, { timeout: 100000 });
    const tap = () => page.evaluate(() => { document.querySelector('.dg-bub')?.click(); document.querySelector('.sp-next')?.click(); }).catch(() => {});
    for (let k = 0; k < 300; k++) { if (await page.evaluate(() => !!window.__E && (window.__E.inputGrace ?? 0) <= 0).catch(() => false)) break; await tap(); await sleep(200); }
    for (const locked of [true, false]) {
      await page.evaluate(([x, y, locked]) => { const e = window.__E, p = e.player, c = e.collectibles.find((q) => q.type === 'exit_totem'); c.isLocked = locked; e.damagePlayer = () => {}; p.x = x - 150; p.y = y + 10; p.vx = p.vy = 0; p.grounded = false; p.climbing = false; if (e.checkpoint) { e.checkpoint.x = p.x; e.checkpoint.y = p.y; } }, [+x, +y, locked]);
      for (let k = 0; k < 6; k++) { await sleep(250); await tap(); await page.evaluate((l) => { window.__E.collectibles.find((q) => q.type === 'exit_totem').isLocked = l; }, locked); }
      await page.screenshot({ path: `${out}/${stage}-${locked ? 'shut' : 'open'}.png` });
    }
    await ctx.close();
  }
}));
await b.close();
