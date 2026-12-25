/**
 * CEILINGS THAT STOP HIS HEAD, PLAYED ON THE REAL PAGE one step at a time, both ways up (ENG-W6LIGHTS): TOY=ceiling npx vite -c tools/testlink/vite.testlink.config.ts --port 5213, then
 *   node tools/inspect/ceilingShoot.mjs <out dir> [two|six|crack|beams] [easy]      PORT=5213 DPR=1|2
 * Plain: he hops and bumps. The face: he knocks, runs for the petal while it draws its breath, comes back and is up. Stills of each moment; a page error, or not getting to the top, fails it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, what = 'two', easy] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  let n = 0;
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.waitForTimeout(40); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(2, '0')}-${say}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5213}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 });
    await up();
    if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
    if (what !== 'two') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(['two', 'six', 'crack', 'beams'].indexOf(what)).tap(); await up(); }
    await page.waitForTimeout(400);
    if (what === 'beams') {
      // (the stair behind the wall: in by the doorway, a hop at the wall over it and one at the lowest beam, then up round every end by the footholds)
      await page.evaluate(async () => {
        const { Hop } = await import('/tools/inspect/chairHand.ts'), e = window.__toy.engine(), i = e.input, p = e.player, b = e.pieces.find((q) => q.kind === 'beam'); e.isPaused = true;
        const s = (window.__s = { held: false, p, b, rows: b.laid.map((q) => q.row),
          step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); },
          walk(x) { for (let f = 0; f < 300 && Math.abs(p.x - x) > 10; f++) s.step(p.x < x ? { right: true } : { left: true }); for (let k = 0; k < 5; k++) s.step(); },
          hop(x, y) { const h = new Hop({ x, y }, 3); for (let f = 0; f < 120; f++) { s.step(h.pad(p)); if (p.grounded && p.y < y + 2 && f > 4) return true; } return false; } });
      });
      const B = await page.evaluate(() => window.__s.rows), door = B[B.length - 1], x1 = door.x0, x0 = B[B.length - 2].x0, n = B.length - 2, F = door.y + (door.thick + 132), rise = (F - door.y) / (n + 1);
      await page.evaluate((x) => window.__s.walk(x), door.x1 + 60); await shot('the-doorway');
      await page.evaluate((x) => { window.__s.walk(x); window.__s.step({ press: true, jump: true }); for (let k = 0; k < 2; k++) window.__s.step({ jump: true }); }, x1 - 150); await shot('his-head-at-the-beam');
      let ok = true;
      for (let k = 0; k <= n; k++) { const far = k % 2 ? x1 : x0, d = k % 2 ? -1 : 1; ok = (await page.evaluate(([w, px, py, x, y]) => { const s = window.__s; for (let f = 0; f < 30; f++) s.step(); s.walk(w); return s.hop(px, py) && s.hop(x, y); }, [far + d * 94, far + d * 22, Math.round(F - (k + 0.5) * rise), k === n ? far + d * 22 : far + d * 106, k === n ? door.y : Math.round(F - (k + 1) * rise)])) && ok; await shot(k === n ? 'out-at-the-top' : `on-beam-${k + 1}`); }
      if (!ok || errors.length) bad++;
      console.log(`${name}: beams: ${ok ? 'up the stair' : 'NOT UP'}${errors.length ? ` ERRORS ${errors.join(' | ')}` : ''}`); await ctx.close(); return;
    }
    const rows = await page.evaluate(() => {
      const e = window.__toy.engine(), i = e.input, p = e.player, c = e.pieces.find((q) => q.kind === 'ceiling');
      e.isPaused = true;
      const s = (window.__s = { e, p, c, rows: c.rows.slice(1), held: false,
        step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); },
        walk(x) { let f = 0; for (; f < 200 && Math.abs(p.x - x) > 10; f++) s.step(p.x < x ? { right: true } : { left: true }); for (let k = 0; k < 5; k++) s.step(); return f; } });
      return s.rows.map((r) => ({ y: r.laid.row.y, x: r.laid.row.x, stones: r.laid.row.stones }));
    });
    const T = rows[0].x, mid = (i) => T + i * 140 + 70;
    await shot('comes-in');
    if (what === 'crack') {
      // (the roof he knocks on: he hops at the petal, stands there while it cracks, is pushed out from under it, takes the petal, and goes up by the hole)
      const go = async (k, say, q = {}) => { await page.evaluate(([k, q]) => { for (let f = 0; f < k; f++) window.__s.step(q); }, [k, q]); await shot(say); }, until = async (w) => { const ok = await page.evaluate((w) => { const s = window.__s; for (let f = 0; f < 120; f++) { if (s.c.log.at(-1)?.what === w) return true; s.step(); } return false; }, w); if (!ok) throw new Error(`never ${w}`); };
      await page.evaluate((x) => window.__s.walk(x), mid(0)); await shot('the-petal-over-him');
      await page.evaluate(() => window.__s.step({ press: true, jump: true })); await go(2, 'knock'); await go(18, 'it-cracks'); await until('falls'); await go(3, 'falls-1'); await go(3, 'falls-2'); await until('lies'); await go(3, 'lies'); await go(20, 'it-lies-there');
      await page.evaluate((x) => { const s = window.__s; for (let f = 0; f < 90 && Math.abs(s.p.x - x) > 8; f++) s.step(s.p.x < x ? { right: true } : { left: true }); for (let f = 0; f < 5; f++) s.step(); }, mid(0)); await shot('up-on-it');
      const ok = await page.evaluate((y) => { const s = window.__s; for (let f = 0; f < 60; f++) { s.step({ press: f === 0 || f === 9, jump: true, right: f > 9 }); if (s.p.grounded && s.p.y < y + 3) return true; } return false; }, rows[0].y); await shot(ok ? 'up' : 'NOT-UP'); if (!ok) throw new Error('not up through it');
      console.log(`${name}: a cracked one${easy ? ' easy' : ''}: down, and up through it, ${n} stills`); if (errors.length) { bad++; console.log(name, errors); } await ctx.close(); return;
    }
    await page.evaluate((x) => window.__s.walk(x), mid(1)); await shot('under-a-plain-one');
    const hop = async (say, most = 9) => { let top = false; for (let f = 0; f < most; f++) { top = await page.evaluate((f) => { const s = window.__s, was = s.c.log.length; s.step({ press: f === 0, jump: true }); return s.c.log.length > was; }, f); if (top) break; } await shot(say); return top; };
    if (!(await hop('bump'))) throw new Error('no bump');
    await page.evaluate(() => { for (let k = 0; k < 14; k++) window.__s.step(); });
    for (const [k, r] of rows.entries()) {
      let i = r.stones.indexOf('o');
      if (i < 0) {
        i = r.stones.indexOf('F');
        await page.evaluate((x) => window.__s.walk(x), mid(i)); if (k < 2) await shot(`floor-${k + 1}-asleep`);
        if (!(await hop(`floor-${k + 1}-knock`))) throw new Error(`floor ${k + 1}: his knock was not heard`);
        const far = await page.evaluate((y) => window.__s.e.currentStage.collectibles.filter((q) => q.type === 'flower' && q.y > y && q.y < y + 135)[0].x, r.y);
        for (let g = 0; g < 2; g++) { await page.evaluate((x) => { const s = window.__s; for (let f = 0; f < 22; f++) s.step(Math.abs(s.p.x - x) < 12 ? {} : s.p.x < x ? { right: true } : { left: true }); }, far); if (k < 2) await shot(`floor-${k + 1}-the-petal`); }
        const waited = await page.evaluate((x) => { const s = window.__s; let f = s.walk(x); for (; f < 200 && s.c.log.at(-1).what !== 'open'; f++) s.step(); return s.c.log.at(-1).what; }, mid(i));
        if (waited !== 'open') throw new Error(`floor ${k + 1} did not open`);
        if (k < 2) { await shot(`floor-${k + 1}-opens`); await page.evaluate(() => { for (let f = 0; f < 12; f++) window.__s.step(); }); await shot(`floor-${k + 1}-open`); }
      } else await page.evaluate((x) => window.__s.walk(x), mid(i));
      // (the first hole, once with no side said: his paws have the edge, he hangs there, and drops)
      if (k === 0 && what === 'two') {
        await page.evaluate(() => { const s = window.__s; s.step({ press: true, jump: true }); for (let f = 1; f < 24; f++) s.step({ press: f === 9, jump: true }); });
        await shot('floor-1-hangs');
        if (await page.evaluate((y) => { const s = window.__s, hung = Math.abs(s.p.y - y - 16) < 2; for (let f = 0; f < 60; f++) s.step(); return !hung || s.p.y < y + 130; }, r.y)) throw new Error('he did not hang, or did not drop');
      }
      const ok = await page.evaluate(([y, right]) => { const s = window.__s; for (let go = 0; go < 6; go++) { s.step({ press: true, jump: true }); for (let f = 1; f < 45; f++) { s.step({ press: f === 9, jump: true, [right ? 'right' : 'left']: f > 14 }); if (s.p.grounded && s.p.y < y + 3) return true; if (s.p.grounded && f > 6) break; } for (let k = 0; k < 6; k++) s.step(); s.walk(s.p.x + (right ? -20 : 20)); } return false; }, [r.y, i === 1 ? (rows[k + 1]?.stones.indexOf('F') ?? 2) > 1 : i < 1]); // (he leans to the side the next face is on)
      await shot(`floor-${k + 1}-${ok ? 'up' : 'NOT-UP'}`);
      if (!ok) throw new Error(`not up through floor ${k + 1}`);
    }
    console.log(`${name}: ${what}${easy ? ' easy' : ''}: up all ${rows.length}, ${n} stills`);
  } catch (e) { bad++; await shot('STUCK').catch(() => {}); console.log(`${name}: ${e.message.slice(0, 300)}`); }
  if (errors.length) { bad++; console.log(name, errors); }
  await ctx.close();
}));
await browser.close();
process.exit(bad ? 1 : 0);
