/**
 * 7-7'S ROOMS PLAYED ON THE BUILT PAGE WITH ONE THUMB (ENG-W6HERD), upright and sideways side by side: rooms 1 to 6 (room 2 with the wrong push first, for its laugh), then the
 * slope and the arms, to the way out. Real touches (slides and flicks), real time. It looks where the stones lie, does what is next from there (rooms77.ts `next`) and finds its
 * way over the room's map (tools/difficulty/brinkMap.ts), so a slip costs it a look, not the play. It knows the answers: it proves that a thumb can do it, not that a child will.
 *   python3 tools/testlink/build.py --toy lean && npx tsx tools/testlink/leanplay.mjs [out dir for pictures] [easy] [--rooms 3,6,arms] [--upright | --sideways] [--say]
 * --road: THE WHOLE LEVEL on one thumb instead (DIRECT-62's 7-57, build.py --toy heavy): from its first door on foot through every room, the rest, the slope and the arms, to the
 * way out (app=<port>: in the REAL GAME on a dev server there, `npx vite --port <port>`, with its HUD and its lines, and no toy page needed), never put anywhere; with one wrong push in rooms 1, 3 and 5. --wrong 1,2 names other rooms; --from 3 begins at that room's door.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { TOY_ROOMS } from '../../src/game/direct/brinkHarness.ts';
import { HEAVY_ROOMS } from '../../src/game/direct/heavyHarness.ts';
import { LEAN, NAP } from '../../src/game/roller.ts';
import { lain, pushed, roomMap, route } from '../difficulty/brinkMap.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), road = argv.includes('--road'), toy = road ? 'heavy' : 'lean', dist = path.join(here, `dist-toy-${toy}`), ALL = road ? HEAVY_ROOMS : TOY_ROOMS, ROOMS = ALL.filter((r) => r.hollow), say = argv.includes('--say'), easy = argv.includes('easy'), app = argv.find((q) => q.startsWith('app='))?.slice(4);
const list = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1].split(',') : null), only = list('--rooms'), from = Math.max(0, ROOMS.findIndex((r) => r.n === list('--from')?.[0])), wrong = list('--wrong') ?? (road ? ['1', '3', '5'] : ['2']), out = argv[0] && !argv[0].startsWith('--') && argv[0] !== 'easy' && !argv[0].startsWith('app=') ? argv[0] : path.join(os.tmpdir(), 'leanplay');
if (app && !road) { console.log('app=<port> plays the whole level: --road (with --from 6 he is set down at that room\'s door)'); process.exit(1); }
if (!app && !fs.existsSync(path.join(dist, 'index.html'))) { console.log('no page: python3 tools/testlink/build.py --toy ' + toy); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const lessons = app ? execFileSync('npx', ['tsx', '-e', "import './src/game/headlessDom.ts'; import('./src/game/lessons.ts').then((l) => console.log(JSON.stringify(Object.keys(l.LESSONS))))"], { cwd: path.join(here, '../..') }).toString().trim() : '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  page.on('pageerror', (e) => errs.push(e.message));
  // (whoever comes to World 7 has had the first-time lessons. As ENG-W7DIG's level76play.mjs)
  if (app) await page.addInitScript(([set, had]) => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : null) }; localStorage.setItem('sloth_difficulty', set); localStorage.setItem('sloth_lessons', had); }, [easy ? 'easy' : 'normal', lessons]);
  // (in the real game: every line that stood on the screen, and for how long; his thumb never taps one away)
  if (app) await page.addInitScript(() => { const L = (window.__lines = []); let now = null; setInterval(() => { const b = document.querySelector('.dg-root:not([data-off="1"]) .dg-bub'), s = b && +getComputedStyle(b).opacity > 0.5 ? b.textContent.trim() : ''; if (s !== (now?.s ?? '')) { now = s ? { s, at: performance.now(), n: 0 } : null; if (now) L.push(now); } if (now) now.n = performance.now() - now.at; }, 100); });
  let row = 0;
  /** he and the stones of this room, px from its left end and over its floor */
  const S = () => page.evaluate((row) => {
    const e = window.__toy.engine(), p = e.player, f = e.pieces.find((q) => q.kind === 'roller'), n = row; row = f.rows.findIndex((q, i) => q.hollow && f.rows.slice(0, i).filter((z) => z.hollow).length === n); // (a room of big ones only is none to be done)
    const l = f.rows[row], X = l.edges.bounds[0], F = l.edges.base, a = l.edges.arms, o = f.arms[row];
    const st = f.stones.filter((q) => q.row === row).map((q) => ({ id: q.s.id, k: q.r.phase, loose: q.r.loose, gone: q.r.gone, lost: q.r.lost >= 0, mid: q.r.x + q.s.size / 2 - X, up: F - q.r.y - q.s.size, size: q.s.size }));
    return { gt: e.gameTime, x: p.x - X, up: F - p.y, g: p.grounded, c: !!p.climbing, v: p.vx, st, L: st.find((q) => q.id === 'little'), open: f.ways[row].k >= 1, laughs: f.log.filter((q) => q.what === 'laugh').length, arms: a && { x: a.x - X, up: F - a.floor, lift: o.lift, shut: o.shut, k: o.k }, done: !!document.querySelector('.ft-again') || !!e.exitOn, hp: e.player.hp, set: e.easy };
  }, row);
  const until = async (fn, s, what) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(12)) { q = await S(); if (fn(q)) return q; } if (what) throw new Error(`${what}: ${JSON.stringify(q).slice(0, 420)}`); return q; };
  // ── one thumb
  const cdp = await ctx.newCDPSession(page), tx = width * 0.45, ty = height * 0.8;
  let on = false;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = false; };
  const slide = async (d) => { await lift(); await page.waitForTimeout(40); await touch('touchStart'); on = true; for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  const flick = async (d) => { await lift(); await page.waitForTimeout(40); await touch('touchStart'); on = true; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 13, ty - k * 15); };
  /** along the floor to x: he lifts his thumb a little before, and looks */
  const walk = async (x, tol = 12) => {
    for (let n = 0; n < 6; n++) {
      const q = await S(), d = Math.sign(x - q.x); if (Math.abs(q.x - x) < tol || !q.g) return;
      await slide(d); await until((z) => (x - z.x) * d < 10 + Math.abs(z.v) * 0.03 || !z.g && Math.abs(z.up - q.up) > 30, 4); await lift(); await until((z) => Math.abs(z.v) < 4, 1); await page.waitForTimeout(60);
    }
  };
  const still = () => until((q) => q.st.every((z) => (z.k === 'sleep' && !z.lost) || z.k === 'in') && (q.g || q.c), 14);
  const key = (q) => lain(q.st.map((z) => ({ mid: Math.round(z.mid), up: Math.round(z.up), size: z.size })), q.st.findIndex((z) => z.id === 'little'));
  /** to a spot of the room, one step of its map at a time, looking again after each */
  const go = async (room, x, up) => {
    for (let n = 0; n < 40; n++) {
      const q = await until((z) => (z.g || z.c) && (z.L.k !== 'in' || z.open), 4), asleep = q.st.filter((z) => !(z.k === 'in' && room.hollow[1] === 0)).map((z) => ({ mid: Math.round(z.mid), up: Math.round(z.up), size: z.size - (z.k === 'in' ? LEAN.hollow + NAP.sinks : 0) })), m = roomMap(room, asleep, q.open);
      // (on the back of the one that sleeps in a floor he is as good as on that floor: he walks on)
      if (q.L?.k === 'in' && room.hollow[1] === 0 && Math.abs(q.L.mid - q.x) < 50 && q.up < 30) q.up = 0;
      if (q.c) {
        // (on a vine he did not mean to take: on up it, or a brisk slide off it)
        const v = room.vines.reduce((a, b) => (Math.abs(b[0] - q.x) < Math.abs(a[0] - q.x) ? b : a));
        if (up >= v[1]) { await flick(0); await until((z) => z.g && !z.c, 8); } else { await slide(Math.sign(x - q.x) || 1); await until((z) => !z.c, 2.5); }
        await lift(); await until((z) => z.g || z.c, 3); continue;
      }
      const a = m.spots.filter((z) => Math.abs(z.up - q.up) < 14).sort((u, v) => Math.abs(u.x - q.x) - Math.abs(v.x - q.x))[0], b = m.spots.find((z) => z.x === x && z.up === up);
      if (!a || !b) throw new Error(`room ${room.n}: no spot ${a ? `at ${x},${up}` : `where he stands, ${Math.round(q.x)},${Math.round(q.up)}`}, ${key(q)}`);
      if (a === b) return;
      let step = route(m, a, b)?.[0]; if (!step) throw new Error(`room ${room.n}: no way from ${a.x},${a.up} to ${x},${up}, ${key(q)}`);
      // (where he can walk the two cells he walks them: a hop past a vine takes him up it)
      const mid = m.spots.find((z) => Math.abs(step.to.x - a.x) > 80 && z.x === (a.x + step.to.x) / 2 && m.next.get(a).some((k) => k.to === z && k.how === 'walk') && m.next.get(z).some((k) => k.to === step.to && k.how === 'walk'));
      if (step.how === 'hop' && mid) step = { to: step.to, how: 'walk' };
      const d = Math.sign(step.to.x - a.x); if (say) console.log(name, room.n, `${a.x},${a.up} ${step.how} ${step.to.x},${step.to.up}`, 'he', Math.round(q.x), Math.round(q.up), `@${q.gt.toFixed(2)}`);
      if (step.how === 'walk') await walk(step.to.x);
      else if (step.how === 'vine') { await walk(step.vine, 18); await flick(0); await until((z) => z.up >= step.to.up - 4 && z.g && !z.c, 9); await lift(); }
      else if (step.how === 'drop') { await slide(d); await until((z) => z.up < a.up - 4, 3); await lift(); await until((z) => z.g || z.c, 3); }
      else { await walk(a.x + (Math.abs(step.to.x - a.x) > 80 ? d * 22 : 0), 10); await flick(d); await until((z) => (step.to.x - z.x) * d < 14 && z.up >= step.to.up - 4, 1.4); await lift(); await until((z) => z.g || z.c, 3); }
      await page.waitForTimeout(80);
    }
    throw new Error(`room ${room.n}: forty steps, and not there`);
  };
  const push = async (room, stone, d) => {
    const q = await S(), z = q.st.find((s) => s.id === stone), mid = Math.round(z.mid), up = Math.round(z.up);
    await go(room, mid - d * 80, up); if (say) console.log(name, room.n, `${mid},${up} behind-it ${d}`, `@${(await S()).gt.toFixed(2)}`); await walk(mid - d * (z.size / 2 + 28), 9); if (key(await S()) !== key(q)) return;
    if (say) console.log(name, room.n, `${mid},${up} leans ${d}`, `@${(await S()).gt.toFixed(2)}`); await slide(d); await until((w) => { const s = w.st.find((k) => k.id === stone); return (s.mid - mid) * d > (room.next ? 46 : Infinity) || // (one push and no choice: he leans on till it goes over)
      ['tip', 'fall', 'in'].includes(s.k); }, 9); await lift(); if (say) console.log(name, room.n, `${mid},${up} let-go ${d}`, `@${(await S()).gt.toFixed(2)}`); await still(); if (say) console.log(name, room.n, `${mid},${up} lies ${d}`, `@${(await S()).gt.toFixed(2)}`);
  };
  const flat = (q) => q.st.map((z) => ({ mid: Math.round(z.mid), up: Math.round(z.up), size: z.size }));
  /** the fewest pushes from here to one the room can't be done from, each from a place he can get to: [stone, way] */
  const wrongWay = (room, q) => {
    const at = (m, x, up) => m.spots.filter((z) => Math.abs(z.up - up) < 14).sort((u, v) => Math.abs(u.x - x) - Math.abs(v.x - x))[0], seen = new Set(), line = [{ stones: flat(q), x: q.x, up: q.up, did: [] }];
    for (let s = line.shift(); s; s = line.shift()) {
      const m = roomMap(room, s.stones), him = at(m, s.x, s.up); if (!him) continue;
      for (const [i, z] of s.stones.entries()) for (const d of [1, -1]) {
        const from = m.spots.find((k) => k.x === z.mid - d * 80 && k.up === z.up), to = pushed(room, s.stones, i, d); if (!from || !to || to.won || !(from === him || route(m, him, from))) continue;
        const did = [...s.did, [q.st[i].id, d]]; if (to.undone) return did;
        const k = `${JSON.stringify(to.stones)}${i}${d}`; if (!seen.has(k)) { seen.add(k); line.push({ stones: to.stones, x: z.mid, up: z.up, did }); }
      }
    }
    throw new Error(`room ${room.n}: no wrong push`);
  };
  const setEasy = async () => { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(400); };
  /** on foot to this room's door, over whatever lies before it: a step he can't walk up he hops */
  const toDoor = async () => {
    for (let n = 0; n < 30; n++) {
      const q = await S(); if (q.x > -60 && q.g) return;
      await slide(1); let last = q.x, at = Date.now();
      await until((z) => { if (Math.abs(z.x - last) > 6) { last = z.x; at = Date.now(); } return z.x > -58 || (z.g && Date.now() - at > 500); }, 12);
      if ((await S()).x < -60) { await flick(1); await page.waitForTimeout(700); }
      await lift(); await until((z) => z.g, 3);
    }
    throw new Error('he does not come to the door');
  };
  const pick = async (i) => {
    await lift(); await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText(easy ? 'Easy' : 'Normal', { exact: true }).tap(); await page.waitForTimeout(400);
    await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByLabel(`Rooms, ${TOY_ROOMS[i].n}`, { exact: true }).tap(); row = i; await page.waitForTimeout(500); await until((q) => q.g && q.x < 10, 10, 'he is not at the door');
  };
  const began = Date.now();
  for (const [i, room] of ROOMS.entries()) {
    if (only && !only.includes(room.n) || road && i < from) continue;
    try {
      if (!road || i === from) { await page.goto(app ? `http://127.0.0.1:${app}/?fixture=heavy` : `http://127.0.0.1:${srv.address().port}/`, { timeout: 180000 }); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 120000 }); if (app) await page.waitForTimeout(1500); }
      if (app && from && i === from) { await page.evaluate(([n, up]) => { const e = window.__toy.engine(), E = e.pieces.find((q) => q.kind === 'roller').rows[n].edges; Object.assign(e.player, { x: E.bounds[0] - 44, y: E.base - up, vx: 0, vy: 0, grounded: true }); }, [ALL.indexOf(room), room.enter]); await page.waitForTimeout(1200); }
      if (!road) await pick(i); else { if (i === from && easy && !app) await setEasy(); if (i === from && from && !app) { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.locator('.ft-pick > button').nth(ALL.indexOf(ROOMS[from])).tap(); await page.waitForTimeout(500); } row = i; await toDoor(); await page.screenshot({ path: `${out}/door-${room.n}-${name}.png` }); }
      const q0 = await S(), laughed = q0.laughs, t = Date.now(), sec = () => `${((Date.now() - t) / 1000).toFixed(0)} s`; let pushes = 0;
      if (!room.arms) {
        if (wrong.includes(room.n)) {
          const did = wrongWay(room, await S()); for (const [stone, d] of did.slice(0, -1)) await push(room, stone, d);
          const at = key(await S()), [stone, d] = did.at(-1); await push(room, stone, d); await until((q) => q.laughs > laughed, 4); await page.screenshot({ path: `${out}/laugh-${room.n}-${name}.png` });
          const q = await still(); if (q.laughs !== laughed + 1 || key(q) !== at) throw new Error(`the wrong push: ${q.laughs - laughed} laughs, ${at}, now ${key(q)}`); pushes += did.length;
        }
        for (; pushes < 24; pushes++) {
          const q = await still(); if (q.L.k === 'in') break;
          const next = room.next?.[key(q)] ?? (!room.next && room.way?.length === 1 && [`L${Math.round(q.L.mid)},${Math.round(q.L.up)}`, room.way[0].to]); if (!next) throw new Error(`nothing is next from ${key(q)}`);
          await push(room, q.st.find((z) => `${z.id === 'little' ? 'L' : 'S'}${Math.round(z.mid)},${Math.round(z.up)}` === next[0]).id, next[1]);
        }
        await until((q) => q.open, 6, 'the wall is shut'); await go(room, room.w + 40, room.out);
        const q = await S(); console.log(`${name.padEnd(8)} room ${room.n}: out in ${sec()}, ${pushes} pushes, ${q.laughs - laughed} laughed at; by the game's own clock ${(q.gt - q0.gt).toFixed(0)} s`);
      } else {
        // the slope: lean, over it, and be behind the hollow
        for (let n = 0; n < 5 && (await S()).L.k !== 'in'; n++) {
          await until((q) => q.L.k === 'sleep' && q.L.mid < 200, 8); await walk(66, 9); await slide(1); await until((q) => q.L.loose, 9, 'it does not roll'); await flick(1); await page.waitForTimeout(260); await touch('touchMove', tx + 72, ty); await until((q) => q.x > 800, 6); await lift(); await until((q) => q.L.k === 'in' || q.L.k === 'wake', 9);
        }
        await until((q) => q.open, 5, 'the slope is shut'); const slope = sec(); await page.screenshot({ path: `${out}/slope-${name}.png` });
        // once more: round to its other side, over it with a hop
        await flick(-1); await until((q) => q.x < 700, 2); await lift(); await until((q) => q.g, 2); await walk(710, 9); await slide(1); await until((q) => q.L.loose && q.L.gone, 14, 'it does not roll again'); await page.waitForTimeout(100); await flick(1); await page.waitForTimeout(260); await touch('touchMove', tx + 72, ty);
        const H = (await S()).arms.x; await until((q) => q.x > H - 80, 9, 'he does not get down'); await flick(1); await until((q) => q.x > H + 90, 3); await lift(); await page.screenshot({ path: `${out}/taken-${name}.png` });
        const before = await S(); await until((q) => q.L.k === 'in', 9, 'it does not come'); const bump = Date.now(); await until((q) => q.arms.lift > 0.5, 5, 'the hand does not move'); await page.screenshot({ path: `${out}/hand-${name}.png` });
        await until((q) => q.arms.shut > 0.6, 4, 'no word'); await page.screenshot({ path: `${out}/word-${name}.png` }); const word = (Date.now() - bump) / 1000; await until((q) => q.arms.k >= 1, 5, 'the wall is shut'); await page.screenshot({ path: `${out}/lit-${name}.png` }); await slide(1); await until((q) => q.done, 6, 'no way out'); await lift();
        console.log(`${name.padEnd(8)} the slope in ${slope}; the arms: he was ${before.L.k === 'roll' ? 'there before it' : 'late'}, the word ${word.toFixed(1)} s after the bump; out in ${sec()}; by the game's own clock ${((await S()).gt - q0.gt).toFixed(0)} s`);
      }
    } catch (e) { bad++; console.log(`${name.padEnd(8)} room ${room.n} FAILED: ${e.message.slice(0, 600)}`); await page.screenshot({ path: `${out}/failed-${room.n}-${name}.png` }).catch(() => {}); await lift().catch(() => {}); if (road) break; }
    if (road && i === ROOMS.length - 1) { const z = await S(); console.log(`${name.padEnd(8)} THE WHOLE ROAD, first door to the way out: ${((Date.now() - began) / 1000).toFixed(0)} s, ${z.set ? 'Easy' : 'Normal'}${app ? ', in the real game' : ''}, ${z.hp} hearts at the end`); }
  }
  if (app) for (const q of await page.evaluate(() => window.__lines)) console.log(`${name.padEnd(8)} said, ${(q.n / 1000).toFixed(1)} s: ${q.s}`);
  if (errs.length) { bad++; console.log(name, 'page errors:', errs.join(' | ').slice(0, 400)); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? `leanplay: ${bad} FAILED (pictures in ${out})` : 'leanplay: all done, no page errors');
process.exit(bad ? 1 : 0);
