/**
 * THE WAY DOWN OVER WATER, on the real page (ENG-W6LIGHTS; 7-3's beat 5): TOY=wall npx vite -c tools/testlink/vite.testlink.config.ts --port 5212, then
 *   node tools/inspect/channelShoot.mjs <out dir> [order, as 21304] [wait]      EVERY=n a still every n steps (5); ONLY=upright; LOWEST=1; DPR; PORT
 * The first five are SAT DOWN BY THIS SCRIPT. From the flag on the terrace, by the page's own input, over the two chairs alone, down the five, to the bank; `wait`: on each till it goes, and is caught
 * by the next only if he hops in the last of its breath. Fails on a page error, or if he is not on the bank
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, order = '21304', wait] = process.argv.slice(2), every = Number(process.env.EVERY || 5);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390], ['lowest', 782, 288]].filter(([n]) => (process.env.ONLY ? process.env.ONLY === n : n !== 'lowest' || process.env.LOWEST)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; let n = 0;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(3, '0')}-${say}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5212}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 }); await up();
    await page.tap('.ft-chip'); await page.getByText('Down over the water').tap(); await up(); await page.waitForTimeout(400);
    await page.evaluate(async (cols) => {
      const m = await import('/tools/inspect/chairHand.ts'), e = window.__toy.engine(), i = e.input; e.isPaused = true;
      const wall = e.pieces.find((q) => q.kind === 'chairWall');
      wall.takeSquares(cols.map((c) => ({ x: c * 2 })), null, 0);
      const s = (window.__s = { m, e, p: e.player, wall, held: false, hop: null,
        step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); } });
      e.player.x = 1500; e.player.y = 920; e.player.vx = e.player.vy = 0;
      for (let f = 0; f < 60; f++) s.step();
    }, [...order].map(Number));
    await shot('from-the-flag');
    const goals = await page.evaluate(() => { const w = window.__s.wall; return [...w.lone.map((l) => ({ x: l.laid.x, y: l.laid.y, id: l.laid.seat })), ...[4, 3, 2, 1, 0].map((i) => ({ x: w.walls[1].seats[i].x + 42, y: w.walls[1].seats[i].y, id: w.walls[1].laid.seats[i] })), { x: 2400, y: 1400, id: -1 }]; });
    for (const [k, g] of goals.entries()) {
      // (a look, or all of its breath but the last quarter second)
      const look = k && wait ? 52 : 6; let done = false;
      for (let f = 0; f < look + 70 && !done; f += every) {
        done = await page.evaluate(([g, f, every, look]) => { const s = window.__s; for (let j = 0; j < every; j++) { if (f + j === look) s.hop = new s.m.Hop(g); s.step(f + j >= look ? s.hop.pad(s.p) : {}); if (f + j > look && s.p.grounded && (g.id < 0 ? Math.abs(s.p.y - g.y) < 3 && s.p.x > 2340 : s.e.standingOnId === g.id)) return true; } return false; }, [g, f, every, look]);
        await shot(`${k}`);
      }
      if (!done) throw new Error(`not at ${k}: ${await page.evaluate(() => `${Math.round(window.__s.p.x)}, ${Math.round(window.__s.p.y)}`)}`);
    }
    for (let f = 0; f < 45; f += every) { await page.evaluate((k) => { for (let j = 0; j < k; j++) window.__s.step(); }, every); await shot('bank'); }
    if (errors.length) throw new Error(errors[0]);
    console.log(`${name}: on the bank, ${n} stills`);
  } catch (e) { bad++; console.log(`${name}: FAIL ${String(e).slice(0, 300)}${errors[0] ? ` | ${errors[0]}` : ''}`); }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
