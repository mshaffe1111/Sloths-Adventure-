/**
 * WHAT THE NINE HOURS COST A FRAME, and WHAT IS STILL MADE IN PLAY (skyHours.ts, ENG-W6A), in the real page, on a toy put in each hour ('0': no hour, the look before):
 * from its start to its end by steps of 90 px, each view drawn twice (first with its ground made, then as it stands): render() in ms, and every canvas made after the title card, by who made it.
 *   PORT=n node tools/inspect/hourTime.mjs [toy 6-64] [hours 0,1,6]      SLOW=4 (the processor slowed)  ONLY=sideways  WHO=1 (each maker's place)
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [toy = '6-64', hours = '0,1,6'] = process.argv.slice(2), port = Number(process.env.PORT || 5211);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: process.env.ONLY === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage();
let ready = 0;
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300)));
page.on('console', (m) => { if (m.text().includes(`ready ${toy}`)) ready++; });
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 });
await page.waitForTimeout(1200);
const cdp = await ctx.newCDPSession(page);
for (const n of hours.split(',').map(Number)) {
  const was = ready;
  await page.evaluate(async ([n, toy]) => { const m = await import('/src/game/stageBackdrops.ts'), [w, k] = toy.split('-').map(Number); if (n) m.FAR_BY_STAGE[w][k] = m.FAR_BY_STAGE[6][n]; else delete m.FAR_BY_STAGE[w][k]; window.__play(toy, 1); }, [n, toy]);
  for (let i = 0; i < 120 && ready === was; i++) await page.waitForTimeout(250);
  await page.waitForTimeout(1500);
  if (process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW) });
  const r = await page.evaluate(async () => {
    const e = window.__engine(), p = e.player, who = {}, ms = [], again = [], real = Document.prototype.createElement;
    e.isPaused = true; e.lives = 9;
    let worst = [0, 0];
    Document.prototype.createElement = function (t, ...a) { if (t === 'canvas') { const s = new Error().stack.split('\n').slice(2, 6).map((q) => q.trim().replace(/^at (\S+) .*\/([\w.]+\.ts)[^:]*:(\d+).*$/, '$1 $2:$3')).join(' < '); who[s] = (who[s] ?? 0) + 1; } return real.call(this, t, ...a); };
    for (let x = 300; x < e.currentStage.config.levelWidth - 300; x += 90) {
      const w = e.currentStage.openWater?.find((q) => x > q.x0 && x < q.x1);
      p.x = x; p.y = (w?.y ?? p.y) - 10; p.vx = p.vy = 0; p.invincibleTimer = 9; e.camera.x = Math.max(0, x - 200); e.camera.y = p.y - e.camera.viewportHeight * 0.55;
      const t = performance.now(); e.render(); e.canvas?.getContext?.('2d')?.getImageData?.(0, 0, 1, 1); const d = performance.now() - t;
      ms.push(d); if (d > worst[0]) worst = [d, x];
      const t2 = performance.now(); e.render(); e.canvas?.getContext?.('2d')?.getImageData?.(0, 0, 1, 1); again.push(performance.now() - t2);
      await new Promise((q) => requestAnimationFrame(q));
    }
    Document.prototype.createElement = real;
    ms.sort((a, b) => a - b);
    again.sort((a, b) => a - b);
    return { frames: ms.length, still: again[again.length >> 1], still95: again[Math.floor(again.length * 0.95)], mean: ms.reduce((a, b) => a + b, 0) / ms.length, mid: ms[ms.length >> 1], p95: ms[Math.floor(ms.length * 0.95)], worst, who };
  });
  if (process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const all = Object.entries(r.who).sort((a, b) => b[1] - a[1]), of = {};
  for (const [k, c] of all) { const f = /(\w+\.ts)/.exec(k)?.[1] ?? k; of[f] = (of[f] ?? 0) + c; }
  console.log(`hour ${n}: ${r.frames} views, mean ${r.mean.toFixed(1)} ms, middle ${r.mid.toFixed(1)}, 95th ${r.p95.toFixed(1)}, worst ${r.worst[0].toFixed(0)} at x ${r.worst[1]}; the same view again: middle ${r.still.toFixed(1)}, 95th ${r.still95.toFixed(1)}; canvases made in play: ${JSON.stringify(of)}`);
  if (process.env.WHO) for (const [k, c] of all.slice(0, 14)) console.log(`   ${c} ${k}`);
}
await browser.close();
