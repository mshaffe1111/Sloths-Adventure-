/**
 * HIS OWN CHAIR on the real page (ENG-W6LIGHTS; 7-3's eleventh): TOY=wall npx vite -c tools/testlink/vite.testlink.config.ts --port 5212, then
 *   node tools/inspect/ownShoot.mjs <out dir>      EVERY=n a still every n steps (6); ONLY=upright; LOWEST=1; DPR; PORT
 * All ten are SAT DOWN AND CLIMBED BY THIS SCRIPT. From the tenth by the page's own input: on to the eleventh, he sits, down with it, off it to the door. Fails on a page error, or if he is not on the ledge
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out] = process.argv.slice(2), every = Number(process.env.EVERY || 6);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390], ['lowest', 782, 288]].filter(([n]) => (process.env.ONLY ? process.env.ONLY === n : n !== 'lowest' || process.env.LOWEST)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; let n = 0;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(3, '0')}-${say}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5212}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 }); await up();
    await page.tap('.ft-chip'); await page.getByText('And his own chair').tap(); await up(); await page.waitForTimeout(400);
    await page.evaluate(async () => {
      const m = await import('/tools/inspect/chairHand.ts'), e = window.__toy.engine(), i = e.input; e.isPaused = true;
      const wall = e.pieces.find((q) => q.kind === 'chairWall'), w = wall.walls[0], sq = (l) => l.map((c) => ({ x: c * 2 }));
      wall.takeSquares(sq([2, 1, 3, 0, 4]), null, 0); wall.takeSquares(sq([1, 3, 0, 2, 4]), null, 1);
      const s = (window.__s = { m, e, p: e.player, wall, w, held: false, hop: null,
        step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); } });
      for (let f = 0; f < 90; f++) s.step();
      w.run.got[0] = w.run.got[1] = 5; for (let f = 0; f < 20; f++) s.step();
      const t = w.seats[9]; s.p.x = t.x + 42; s.p.y = t.y; s.p.vx = s.p.vy = 0; for (let f = 0; f < 40; f++) s.step();
    });
    await shot('the-tenth');
    const go = async (say, most, f) => { for (let k = 0; k < most; k += every) { const ok = await page.evaluate(([src, every]) => { const fn = new Function('s', `return (${src})(s)`); for (let j = 0; j < every; j++) { if (fn(window.__s)) return true; } return false; }, [f, every]); await shot(say); if (ok) return; } throw new Error(`stuck at ${say}: ${await page.evaluate(() => `${Math.round(window.__s.p.x)}, ${Math.round(window.__s.p.y)}`)}`); };
    await go('hop', 90, 's => { const l = s.wall.lone[0]; s.hop ??= new s.m.Hop({ x: l.laid.x, y: l.laid.y }); s.step(s.hop.pad(s.p)); return s.e.standingOnId === l.laid.seat; }');
    await go('sits', 120, 's => { s.step(); return s.wall.lone[0].his.went > 0; }');
    await go('down', 200, 's => { s.step(); return s.wall.lone[0].his.there; }');
    await go('off', 60, 's => { s.step({ right: true }); return s.p.x > s.wall.lone[0].laid.x + 150; }');
    if (errors.length) throw new Error(errors[0]);
    console.log(`${name}: at the door, ${n} stills`);
  } catch (e) { bad++; console.log(`${name}: FAIL ${String(e).slice(0, 300)}${errors[0] ? ` | ${errors[0]}` : ''}`); }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
