/**
 * THE WALL OF CHAIRS PLAYED ON THE REAL PAGE, one step at a time, both ways up (ENG-W6LIGHTS): TOY=wall npx vite -c tools/testlink/vite.testlink.config.ts --port 5212, then
 *   node tools/inspect/chairShoot.mjs <out dir> [climb|down|last] [order, as 42608] [easy]      DPR=1|2  PORT=5212  EVERY=n (a still every n steps once the carving is done; 9)
 * The hand is chairHand.ts, by the page's own input. Stills of the court, the carving, the eyes, the stair and the climb; any page error, or a hand that does not get there, fails it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, what = 'climb', order = '42608', easy] = process.argv.slice(2), every = Number(process.env.EVERY || 9);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390], ['lowest', 782, 288]].filter(([n]) => (process.env.ONLY ? process.env.ONLY === n : n !== 'lowest' || process.env.LOWEST)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  let n = 0; const views = [], least = () => (views.length ? `; the view between ${Math.min(...views.map((v) => v.zoom))} and ${Math.max(...views.map((v) => v.zoom))} the whole way; on the wall at least ${Math.min(...views.map((v) => v.left))} px left of it, ${Math.min(...views.map((v) => v.right))} right, going up ${Math.min(...views.filter((v) => !v.down).map((v) => v.over))} over his feet, going down ${Math.min(...views.filter((v) => v.down).map((v) => v.under))} under` : '');
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(2, '0')}-${say}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5212}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 });
    await up();
    if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
    if (what !== 'climb') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(['climb', 'down', 'last'].indexOf(what)).tap(); await up(); }
    await page.waitForTimeout(400);
    await page.evaluate(async () => {
      const m = await import('/tools/inspect/chairHand.ts'), e = window.__toy.engine(), i = e.input, of = (k) => e.pieces.find((q) => q.kind === k);
      e.isPaused = true;
      const s = (window.__s = { m, e, p: e.player, pic: of('picture'), wall: of('chairWall'), held: false,
        step(q = {}) {
          i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); i.triggerTouchClimb(q.up ? -1 : q.down ? 1 : 0);
          if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; }
          e.update(1 / 30);
        },
        walk(x, most = 300) { for (let f = 0; f < most && Math.abs(s.p.x - x) > 12; f++) s.step(s.p.x < x ? { right: true } : { left: true }); for (let f = 0; f < 6; f++) s.step(); },
        /** one hop's step; true when he stands there */
        hop(h, id) { s.step(h.pad(s.p)); return s.p.grounded && (id === undefined ? Math.abs(s.p.y - h.to.y) < 3 : e.standingOnId === id); } });
    });
    await shot('court');
    const carve = async (k, x, cols) => {
      await page.evaluate((x) => { const s = window.__s; s.walk(x); for (let f = 0; f < 90 && !s.pic.run?.full; f++) s.step(); }, x);
      await shot(`carving-${k}`);
      for (let c = 0; c < 5; c++) {
        const got = await page.evaluate(([cols, c]) => { const s = window.__s, g = s.pic.run.game.game; let f = 0; for (; f < 2400 && g.squares.length <= c; f++) { const w = f % 3 ? null : s.m.crossWay(g, cols); s.step(w ? { [w]: true } : {}); } return g.squares.length; }, [cols, c]);
        if (got <= c) throw new Error(`carving ${k}: chair ${c + 1} never filled`);
        if (c === 1 || c === 4) await shot(`carving-${k}-${c + 1}-sat`);
      }
    };
    await carve(1, 560, [...order].map(Number));
    const run = async (steps, say) => { for (let f = 0; f < steps; f += every) { await page.evaluate((k) => { for (let i = 0; i < k; i++) window.__s.step(); }, Math.min(every, steps - f)); await shot(say); } };
    if (what === 'last') {
      // (the water carving is ENG-W7DIG's hand's, crossHand.ts; here its five are sat down by the script, for the wall's sake: said, not played)
      await page.evaluate(() => { const s = window.__s; for (let f = 0; f < 60 && s.pic.run; f++) s.step(); s.walk(900); for (let f = 0; f < 90 && !s.pic.run?.full; f++) s.step(); const g = s.pic.run.game.game; for (const x of [2, 6, 0, 4, 8]) g.squares.push({ x, y: 0 }); g.done = true; });
      await shot('carving-2-sat-by-the-script');
    }
    await run(what === 'last' ? 210 : 130, 'eyes');
    const climb = async (k, ids) => {
      for (const i of ids) {
        const ok = await page.evaluate(([k, i]) => {
          const s = window.__s, w = s.wall.walls[k], q = w.seats[i], to = { x: q.x + q.width / 2, y: q.y };
          if (s.p.grounded && !w.laid.seats.includes(s.e.standingOnId) && w.laid.row.way !== 'down') s.walk(to.x + (s.p.x < to.x ? -46 : 46));
          const h = new s.m.Hop(to); for (let f = 0; f < 150; f++) if (s.hop(h, q.id)) return true; return s.p.y <= q.y + 1 && w.laid.row.way !== 'down';
        }, [k, i]);
        // (stood there a moment, does the view hold the wall across, and the chair after next)
        const v = await page.evaluate((k) => { const s = window.__s; if (!s.p.grounded) return null; const w = s.wall.walls[k], r = w.laid.row, down = r.way === 'down', c = s.e.camera; for (let f = 0; f < 14; f++) s.step(); if (s.p.y < r.floor - 480 * r.from.length + 4 || s.p.y > r.floor - 8) return null; return { left: Math.round(r.x - 17 - c.x), right: Math.round(c.x + c.viewportWidth - r.x - 267), over: Math.round(s.p.y - c.y), zoom: +s.e.zoom.toFixed(3), under: Math.round(c.y + c.viewportHeight - s.p.y), floor: r.floor - s.p.y, down }; }, k);
        if (v) { views.push(v); if (v.left < 0 || v.right < 0 || (v.down ? v.under < Math.min(180, v.floor) : v.over < 240)) { bad++; console.log(`${name}: on chair ${i + 1} the view does not hold the wall: ${JSON.stringify(v)}`); } }
        await shot(`chair-${i + 1}${ok ? '' : '-MISSED'}`);
        if (!ok) throw new Error(`wall ${k}: not on chair ${i + 1}`);
      }
    };
    if (what === 'last') {
      await climb(0, [0, 1, 2, 3, 4]);
      await page.evaluate(() => { const s = window.__s, r = s.wall.walls[0].laid.row, h = new s.m.Hop({ x: r.x + 125, y: r.floor - 480 }); for (let f = 0; f < 90 && !s.hop(h); f++); });
      await run(12, 'sill');
      await climb(0, [5, 6, 7, 8, 9]);
      await page.evaluate(() => { const s = window.__s, r = s.wall.walls[0].laid.row, h = new s.m.Hop({ x: r.x + 290, y: r.floor - 960 }); for (let f = 0; f < 90 && !s.hop(h); f++); });
      await shot('top');
      console.log(`${name}: last ${order}${easy ? ' easy' : ''}: done, ${n} stills${least()}`);
      if (errors.length) { bad++; console.log(name, errors); }
      await ctx.close();
      return;
    }
    await climb(0, [0, 1, 2, 3, 4]);
    await page.evaluate(() => { const s = window.__s, r = s.wall.walls[0].laid.row, h = new s.m.Hop({ x: r.x + 290, y: r.floor - 480 }); for (let f = 0; f < 90 && !s.hop(h); f++); });
    await shot('terrace');
    // (the chair alone over the gap)
    await page.evaluate(() => { const s = window.__s, l = s.wall.lone[0]; s.walk(l.laid.x - 130); const h = new s.m.Hop({ x: l.laid.x, y: l.laid.y }); for (let f = 0; f < 90 && !s.hop(h, l.seat.id); f++); });
    await shot('alone');
    await run(27, 'alone-a-breath');
    await page.evaluate(() => { const s = window.__s, l = s.wall.lone[0]; if (Math.abs(s.p.y - l.laid.y) > 6) return; const h = new s.m.Hop({ x: l.laid.x + 150, y: l.laid.y }); for (let f = 0; f < 90 && !(s.hop(h) && s.p.x > l.laid.x + 90); f++); });
    await shot('over');
    if (what === 'down') {
      await page.evaluate(() => { const s = window.__s; s.walk(s.wall.walls[1].laid.row.x - 30); });
      await shot('at-the-top');
      await climb(1, [4, 3, 2, 1, 0]);
      await run(36, 'down');
    }
    console.log(`${name}: ${what} ${order}${easy ? ' easy' : ''}: done, ${n} stills${least()}`);
  } catch (e) { bad++; await shot('STUCK').catch(() => {}); console.log(`${name}: ${e.message.slice(0, 300)}`); }
  if (errors.length) { bad++; console.log(name, errors); }
  await ctx.close();
}));
await browser.close();
process.exit(bad ? 1 : 0);
