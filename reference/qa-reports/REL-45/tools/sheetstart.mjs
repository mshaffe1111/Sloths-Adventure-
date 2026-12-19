// REL-45 (the lead's check for O, 3:15 PM): 4-5's page start, a fresh save, upright and sideways: once the stage is running, does any
// sheet still wait or load late (atlasLoader.ts pendingSheets / lastSheet), and are there page or console errors? A sheet the stage
// draws but did not preload would show as pending, or as lastSheet loading after the start.
//   node sheetstart.mjs <stage> <port> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [stage = '4-5', port = '5411', out = '.'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const [shape, vp] of [['upright', { width: 390, height: 844 }], ['sideways', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch {} });
  // (the engine as the page bots reach it: GameEngine.prototype.update wrapped to keep `this` on window.__E)
  await ctx.addInitScript(() => {
    (async () => {
      for (let k = 0; k < 600; k++) {
        try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (...a) { window.__E = this; return U.apply(this, a); }; return; } catch { await new Promise((r) => setTimeout(r, 50)); }
      }
    })();
  });
  const page = await ctx.newPage();
  const errs = [], cerrs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') cerrs.push(m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`, { timeout: 300000 });
  const loader = '/src/game/atlasLoader.ts';
  let started = -1;
  const samples = [];
  for (let i = 0; i < 360; i++) {
    await page.waitForTimeout(500);
    const s = await page.evaluate(async (L) => {
      const m = await import(L);
      const e = window.__E;
      return { g: e ? +(e.gameTime ?? 0).toFixed(1) : null, pending: m.pendingSheets(), last: { ...m.lastSheet } };
    }, loader).catch((x) => ({ err: String(x).slice(0, 120) }));
    samples.push(s);
    if (started < 0 && s.g > 0) started = i;
    if (started >= 0 && i - started >= 40) break;
  }
  const at = samples[started] ?? {};
  const after = samples.slice(Math.max(0, started));
  const pendingAfter = [...new Set(after.flatMap((s) => s.pending ?? []))];
  const lateLoads = [...new Set(after.filter((s) => s.last && at.last && s.last.at > at.last.at).map((s) => s.last.name))];
  await page.screenshot({ path: `${out}/start-${stage}-${shape}.png` });
  console.log(JSON.stringify({ stage, shape, startedAtPoll: started, gameTimeAtEnd: samples[samples.length - 1]?.g, pendingAfterStart: pendingAfter, sheetsLoadedAfterStart: lateLoads, pageErrors: errs.length, consoleErrors: cerrs.length, errs: errs.slice(0, 3), cerrs: cerrs.slice(0, 3) }));
  await ctx.close();
}
await b.close();
