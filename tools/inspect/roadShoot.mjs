/**
 * 7-3 AS ONE ROAD, PLAYED ON THE REAL PAGE from the bird to the door (ENG-W6LIGHTS; DIRECT-54's ONE-ROAD.md): TOY=wall npx vite -c tools/testlink/vite.testlink.config.ts --port 5212, then
 *   node tools/inspect/roadShoot.mjs <out dir> [first order, as 42608] [second, as 06428] [knows 0..1] [easy]      LOWEST=1 adds the lowest phone; ONLY=upright; DPR=1|2; PORT=5212
 * One step at a time, by the page's own input. The first carving is played by chairHand.ts; the second one's five are SAT DOWN BY THIS SCRIPT (its hand is DIRECT-54's, whole73.mjs): said, not played.
 * Fails on a page error; not getting there; a question whose two chairs are not both whole and clear of the hearts; the eleventh not seen from the tenth; him under 40 px there.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, first = '42608', second = '06428', knows = '1', easy] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390], ['lowest', 782, 288]].filter(([n]) => (process.env.ONLY ? process.env.ONLY === n : n !== 'lowest' || process.env.LOWEST)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; let n = 0;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(2, '0')}-${say}.png`) }); };
  const steps = (k, q = {}) => page.evaluate(([k, q]) => { for (let f = 0; f < k; f++) window.__s.step(q); }, [k, q]), walk = (x) => page.evaluate((x) => window.__s.walk(x), x), clock = [];
  const mark = async (say) => { clock.push(`${say} ${(await page.evaluate(() => window.__s.f / 30)).toFixed(0)}`); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5212}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 }); await up();
    if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
    await page.waitForTimeout(400);
    await page.evaluate(async () => {
      const m = await import('/tools/inspect/chairHand.ts'), e = window.__toy.engine(), i = e.input, of = (k) => e.pieces.find((q) => q.kind === k); e.isPaused = true;
      const s = (window.__s = { m, e, p: e.player, pic: of('picture'), wall: of('chairWall'), held: false, f: 0,
        step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); i.triggerTouchClimb(q.up ? -1 : q.down ? 1 : 0); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); s.f++; },
        walk(x, most = 400) { for (let f = 0; f < most && Math.abs(s.p.x - x) > 12; f++) s.step(s.p.x < x ? { right: true } : { left: true }); for (let f = 0; f < 6; f++) s.step(); },
        hop(to, id, most = 120) { const h = new m.Hop(to); for (let f = 0; f < most; f++) { s.step(h.pad(s.p)); if (s.p.grounded && (id === undefined ? Math.abs(s.p.y - to.y) < 3 : e.standingOnId === id)) return true; } return false; } });
    });
    await shot('start');
    // the chair on its back
    await steps(60, { right: true }); await shot('it-lies-there'); await steps(20, { right: true }); await steps(30); await shot('nothing'); await steps(36); await shot('it-gets-up'); await steps(40); await shot('there-it-stands'); await mark('chair up');
    await walk(860); await page.evaluate(() => { const s = window.__s; for (let f = 0; f < 90 && !s.pic.run?.full; f++) s.step(); }); await shot('first-carving');
    await page.evaluate((cols) => { const s = window.__s, g = s.pic.run.game.game; for (let f = 0; f < 9000 && !g.done; f++) { const w = f % 3 ? null : s.m.crossWay(g, cols); s.step(w ? { [w]: true } : {}); } if (!g.done) throw new Error('the first carving is not filled'); }, [...first].map(Number));
    await steps(110); await shot('whose-chairs'); await steps(50); await mark('first carving');
    const climb = async (k, ids) => { for (const i of ids) { const ok = await page.evaluate(([k, i]) => { const s = window.__s, w = s.wall.walls[k], q = w.seats[i], to = { x: q.x + 42, y: q.y }; if (s.p.grounded && !w.laid.seats.includes(s.e.standingOnId) && w.laid.row.way !== 'down') s.walk(to.x + (s.p.x < to.x ? -46 : 46)); return s.hop(to, q.id, 150) || (w.laid.row.way !== 'down' && s.p.y <= q.y + 1); }, [k, i]); if (!ok) throw new Error(`wall ${k + 1}: not on chair ${i + 1}`); } };
    await climb(0, [0, 1, 2, 3, 4]); await page.evaluate(() => { const s = window.__s; s.hop({ x: 1330, y: 920 }); s.walk(1560); }); await mark('terrace');
    await page.evaluate(() => { const s = window.__s, l = s.wall.lone[0]; s.hop({ x: l.laid.x, y: l.laid.y }, l.seat.id); }); await shot('alone-over-the-gap');
    await page.evaluate(() => { const s = window.__s; s.hop({ x: 1850, y: 920 }); for (let f = 0; f < 60 && s.p.x < 1830; f++) s.step({ right: true }); if (s.p.y > 930) throw new Error('fell at the gap'); s.walk(2085); }); await steps(45); await shot('the-way-down');
    await climb(1, [4, 3, 2, 1, 0]); await steps(70); await mark('bank'); await walk(2650); await shot('the-bank');
    await walk(2720); await page.evaluate(() => { const s = window.__s; for (let f = 0; f < 90 && !s.pic.run?.full; f++) s.step(); }); await shot('second-carving');
    await page.evaluate((cols) => { const s = window.__s, g = s.pic.run.game.game; for (const x of cols) g.squares.push({ x, y: 0 }); g.done = true; }, [...second].map(Number)); await steps(100); await shot('all-ten'); await steps(80); await mark('second carving, by the script');
    // the last climb: a still at every question, and what he sees of it
    const seen = await page.evaluate(([knows]) => { const s = window.__s; s.hand = new s.m.AskHand(s.wall.walls[2], 9, knows, true, 7); return s.wall.walls[2].laid.seats.length; }, [Number(knows)]); void seen;
    const talls = []; let done = false;
    for (let g = 0; g < 60 && !done; g++) {
      const v = await page.evaluate((band) => { const s = window.__s, w = s.wall.walls[2], h = s.hand, c = s.e.camera, L = s.wall.log;
        const whole = (x, y) => { const z = s.e.zoom, top = c.y + band / z; return x - 42 >= c.x && x + 42 <= c.x + c.viewportWidth && y - 70 >= top && y + 16 <= c.y + c.viewportHeight; };
        for (let f = 0; f < 600; f++) {
          if (h.done(s.p)) return { say: 'top', done: true };
          const n = L.length, asked = w.run.ask, was = asked && w.guest.broken && w.seats[asked.at].broken; s.step(h.pad(s.p, s.e.standingOnId));
          if (asked && was && !w.seats[asked.at].broken) { for (let q = 0; q < 6; q++) s.step(); const a = w.seats[asked.at], b = w.guest, two = !b.broken; return { say: `asks-${asked.at + 1}`, tall: Math.round(89 * s.e.zoom), ok: whole(a.x + 42, a.y) && (!two || whole(b.x + 42, b.y)) }; }
          if (L.slice(n).some((e) => e.what === 'notme')) { s.step(); return { say: 'not-me' }; }
          if (s.e.standingOnId === w.laid.seats[9] && !s.tenth) { s.tenth = true; for (let q = 0; q < 16; q++) s.step(); const b = w.laid.row.beyond; return { say: 'tenth', tall: Math.round(89 * s.e.zoom), ok: whole(b.x, b.y) }; }
          if (s.e.standingOnId === s.wall.lone[1].seat.id && !s.elev) { s.elev = true; for (let q = 0; q < 30; q++) s.step(); return { say: 'the-eleventh' }; }
        } return { say: 'LOST', lost: true }; }, height > width ? 140 : 112);
      await shot(v.say); if (v.tall) talls.push(v.tall); if (v.ok === false || v.tall < 40) { bad++; console.log(`${name}: ${v.say}: he is ${v.tall} px, ${v.ok ? '' : 'NOT all in the picture, clear of the hearts'}`); }
      if (v.lost) throw new Error('lost on the last climb'); done = !!v.done;
    }
    await mark('top'); await walk(3540); await shot('the-door');
    const w = await page.evaluate(() => ({ wrong: window.__s.hand.wrong, back: (window.__s.hand.back / 30).toFixed(1) }));
    console.log(`${name}${easy ? ' easy' : ''}: the whole road, ${n} stills; wrong ${w.wrong}, back at his question after ${w.back} s at the most; on the last climb he is ${Math.min(...talls)} to ${Math.max(...talls)} px; seconds: ${clock.join(', ')}`);
  } catch (e) { bad++; await shot('STUCK').catch(() => {}); console.log(`${name}: ${e.message.slice(0, 400)}`); }
  if (errors.length) { bad++; console.log(name, errors.slice(0, 3)); }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
