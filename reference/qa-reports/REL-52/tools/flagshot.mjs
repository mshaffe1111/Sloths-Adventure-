// flagshot.mjs <port> <out.png> <upright|sideways> <stage> <nth flag>: the engine held, he stands 230 px before an unlit flag, one frame at a fixed clock, 2x
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright');
const [port, out, how, id, nth = '1'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 400 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
for (let k = 0, ok = false; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {}); await sleep(1500);
console.log(how, JSON.stringify(await p.evaluate((n) => { const e = window.__engine(); window.requestAnimationFrame = () => 0; e.isPaused = false; const f = e.currentStage.checkpoints.filter((c) => !c.reached && !c.post)[n];
  const x = f.x - 170, y = f.y; for (let i = 0; i < 90; i++) { Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true }); if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } e.update(1 / 30); Object.assign(e.player, { x, y }); e.gameTime = 40 + i / 30; e.render(); }
  return { flag: [f.x, f.y], reached: f.reached, size: [e.ctx.canvas.width, e.ctx.canvas.height] }; }, +nth)));
await sleep(300); await p.screenshot({ path: out }); await b.close();
