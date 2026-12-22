/**
 * ENG-STACKSEAM: the out-and-back toy's painted underside at the strip changes, on the real page (vite dev, ?fixture=home), with the
 * test frames groundStack.test.ts test 6 plants (World 2's sheet: unders at y 2368/2624/2880, edge 0.75; the corner) set before the
 * toy is built. Pokey stood on the race leg under each change; upright 390x844 and sideways 844x390 at 2x, plus a 4x crop of the strip
 * change. The page's own canvas records every underside strip it draws (src frame, device box, globalAlpha AS THE REAL CANVAS HAS IT).
 *   node tools/inspect/stackseamShoot.mjs <port> <out dir> <tag>
 * Prints one line a still and, per change, the strongest strip alpha drawn just before it with the after-strip's frame; EXIT n.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, outDir, tag] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEAMS = [[14049, 14336], [14689, 14848], [15102, 15360], [16805, 16896], [17125, 17408], [18382, 18432]].filter(([, B]) => !process.env.SEAMS || process.env.SEAMS.split(',').includes(String(B)));
// (NOPLANT=1: the page as it ships, World 2 with no underside frames: the stand-in band)
const PLANT = process.env.NOPLANT !== '1';
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 }, dpr: 2 }, { id: 'sideways', viewport: { width: 844, height: 390 }, dpr: 2 }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: o.dpr, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => {
    try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ }
    // (the real canvas's own record of the underside strips: frame, device box, alpha)
    const P = CanvasRenderingContext2D.prototype, di = P.drawImage;
    window.__us = [];
    P.drawImage = function (...a) {
      if (a.length === 9 && a[4] === 256 && (a[2] === 2368 || a[2] === 2624 || a[2] === 2880) && a[3] <= 33 && this.canvas.width > 300) {
        const m = this.getTransform(), X = a[5], Y = a[6];
        window.__us.push({ sy: a[2], sx: a[1], x: m.a * X + m.c * Y + m.e, y: m.b * X + m.d * Y + m.f, w: a[7] * m.a, h: a[8] * m.d, alpha: this.globalAlpha, op: this.globalCompositeOperation });
      }
      return di.apply(this, a);
    };
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(1000);
  await sleep(2500);
  if (PLANT) await page.evaluate(async () => {
    const ad = await import('/src/game/groundAtlasData.ts');
    ad.GROUND_FRAMES[2].unders = [0, 1, 2].map((i) => ({ x: 0, y: 2368 + i * 256, w: 1024, h: 256, edge: 0.75 }));
    ad.GROUND_FRAMES[2].underCorner = { x: 1408, y: 2208, w: 384, h: 576, edge: 0.7, cx: 0.83 };
  });
  let ok = false;
  for (let tries = 0; tries < 10 && !ok; tries++) {
    await page.evaluate(() => window.__play('2-97', 1)).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === '2-97'); }).catch(() => false);
  }
  if (!ok) { console.log(o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  for (const [bx, B] of SEAMS) {
    // (stood on the lowest-but-one floor under the change: the race leg, the bank over his head)
    const at = await page.evaluate(([bx, B]) => {
      const e = window.__engine(), ps = e.currentStage.platforms;
      const bank = ps.filter((p) => p.x <= bx + 1 && p.x + p.width >= bx + 100).sort((a, b) => a.y - b.y)[0];
      const under = ps.filter((p) => p.x <= B - 40 && p.x + p.width >= B + 40 && bank && p.y > bank.y + 120).sort((a, b) => a.y - b.y)[0];
      const on = under ?? bank;
      if (!on) return null;
      if (e.lives < 5) e.lives = 9;
      Object.assign(e.player, { x: B, y: on.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1 });
      e.clearGuide?.();
      return { bankY: Math.round(bank.y), standY: Math.round(on.y), onRace: !!under };
    }, [bx, B]);
    if (!at) { console.log(tag, o.id, B, 'NO FLOOR UNDER'); bad++; continue; }
    await sleep(1800);
    await page.evaluate(() => { window.__engine().clearGuide?.(); window.__us = []; });
    await sleep(400);
    // (the frame just drawn: the strip at the change and the ones before it)
    const rec = await page.evaluate(async ([B]) => {
      const e = window.__engine(), c = e.camera, cv = document.querySelector('canvas'), st = e.currentStage;
      const gs = await import('/src/game/groundStack.ts'), w1 = await import('/src/game/w1Pits.ts'), ra = await import('/src/game/riverArt.ts');
      const banks = st.platforms.filter(w1.paintedBank);
      const waters = st.rivers.map((z) => ({ x0: z.x0, x1: z.x1, top: z.surfaceY, foot: ra.riverPaintFoot(z.surfaceY, !!z.safe) }));
      const cs = gs.findCeilings(st.platforms, banks, gs.stackZonesOf(st.gen2?.tower?.legs), waters);
      const ly = Math.min(...cs.filter((q) => B >= q.x0 && B <= q.x1).map((q) => gs.ceilingAt(q, B)));
      const k = cv.width / c.viewportWidth, css = cv.getBoundingClientRect().width / cv.width;
      const us = window.__us;
      return { lineY: Math.round(ly), sx: +((B - c.x) * k * css).toFixed(1), sy: +((ly - c.y) * k * css).toFixed(1), strips: us.length, minAlpha: us.length ? +Math.min(...us.map((d) => d.alpha)).toFixed(3) : null, alphas: [...new Set(us.map((d) => +d.alpha.toFixed(3)))].sort() };
    }, [B]);
    // (the frame held still with the view centred on the change, the line at 45% down: the loop draws a paused stage once)
    await page.evaluate(([B, ly]) => { const e = window.__engine(), c = e.camera; e.isPaused = true; c.x = B - c.viewportWidth / 2; c.y = ly - c.viewportHeight * 0.45; window.__us = []; e.stillDrawn = false; }, [B, rec.lineY]);
    await sleep(600);
    Object.assign(rec, await page.evaluate(([B, ly]) => {
      const e = window.__engine(), c = e.camera, cv = document.querySelector('canvas'), k = cv.width / c.viewportWidth, css = cv.getBoundingClientRect().width / cv.width, us = window.__us;
      return { sx: +((B - c.x) * k * css).toFixed(1), sy: +((ly - c.y) * k * css).toFixed(1), strips: us.length, minAlpha: us.length ? +Math.min(...us.map((d) => d.alpha)).toFixed(3) : null, alphas: [...new Set(us.map((d) => +d.alpha.toFixed(3)))].sort() };
    }, [B, rec.lineY]));
    const f = path.join(outDir, `${tag}-x${B}-${o.id}.png`);
    await page.screenshot({ path: f });
    await page.evaluate(() => { const e = window.__engine(); e.isPaused = false; });
    console.log(tag, o.id, 'x', B, 'shot', f, JSON.stringify({ ...at, ...rec }));
  }
  await ctx.close();
}
await browser.close();
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
