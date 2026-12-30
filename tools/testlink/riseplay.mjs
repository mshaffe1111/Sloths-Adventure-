/**
 * EVERY HOLE LETS THE HEAT IN PLAYED ON THE BUILT PAGE WITH ONE FINGER (9-2; ENG-W5G; direct/riseHarness.ts), upright and sideways side by side, to the way out. Real touches, real time; a flick's thumb lifts
 * after 0.1 to 0.25 s. It reads where he is and where the holes are, so it proves a thumb can do it, not that a child will: `never` reads nothing but its clock (to and fro, a flick now and then).
 *   python3 tools/testlink/build.py --toy w92 && node tools/testlink/riseplay.mjs [out dir] [--upright | --sideways] [--two] (pictures at 2 px a point) [--paint] (the page in paint, --toy w92p) [--easy] [--split] (question by question) [--log] (all that happened) [--eager] (flicks into every stop) [--way one | two | ask | quick | down | friend | copy | rest | chick | last | mirror | seat] (none: the whole level) [--hand sure | slow | late | child | never] (slow and late: 0.3 to 1 s behind at every step, the thumb on its way meanwhile)
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { riseHand, riseState } from '../engine/risePilot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), game = argv.includes('--game') ? argv[argv.indexOf('--game') + 1] : null /* the game itself, built (BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <it>): 9-2 in its place, by Continue on the title */, BASE = game ? '/Sloths-Adventure-/' : '/', dist = game ? path.resolve(game) : path.join(here, argv.includes('--paint') ? 'dist-toy-w92p' : 'dist-toy-w92'), hand = argv.includes('--hand') ? argv[argv.indexOf('--hand') + 1] : 'sure';
const way = argv.includes('--way') ? argv[argv.indexOf('--way') + 1] : null;
const out = argv.find((a, i) => !a.startsWith('--') && !['--hand', '--way', '--cap', '--game'].includes(argv[i - 1])) ?? path.join(here, 'riseplay-out');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log('no page: python3 tools/testlink/build.py --toy w92'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(BASE, '/').replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f) || (game && /^(sw|registerSW|workbox)/.test(path.basename(f)))) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: argv.includes('--two') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const S = () => page.evaluate(`(${riseState})(window.__toy?.engine?.())`);
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.8;
  let on = 0, n = 0;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const slide = async (d) => { if (on === d) return; await lift(); if (!d) return; await page.waitForTimeout(30); await touch('touchStart'); on = d; if (sloppy) await slips(Math.random() * 20, Math.random() * 2 * Math.PI); for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  // (--sloppy: a thumb that lands anywhere, slips up to 40 px whichever way before it goes, and stays 0.2 to 0.35 s: the page of 12-29)
  const sloppy = argv.includes('--sloppy'), slips = async (px, way) => { for (const k of [0.5, 1]) { await touch('touchMove', tx + Math.cos(way) * px * k, ty + Math.sin(way) * px * k); await page.waitForTimeout(15); } };
  const flick = async (d = 0, slip = sloppy ? [Math.random() * 40, Math.random() * 2 * Math.PI] : null) => {
    if (slip) { await lift(); await page.waitForTimeout(20); await touch('touchStart'); on = 9; await slips(...slip); const x = tx + Math.cos(slip[1]) * slip[0], y = ty + Math.sin(slip[1]) * slip[0], off = sloppy ? (Math.random() - 0.5) * 50 : 0; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', x + d * k * 9 + (off * k) / 5, y - k * 15); await page.waitForTimeout(sloppy ? 100 + Math.random() * 150 : 120); await lift(); return; }
    await lift(); await page.waitForTimeout(20); await touch('touchStart'); on = 9; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 9, ty - k * 15); await page.waitForTimeout(120); await lift(); };
  const shot = async (what) => { await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const got = new Set(), once = async (what) => { if (!got.has(what)) { got.add(what); await shot(what); } };
  const wait = (ms) => page.waitForTimeout(ms);
  let split = () => {};
  try {
    if (game) {
      // (a save that stands before 9-2; then its engine, as the page keeps it, is what a toy's page hands out)
      await page.addInitScript((set) => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', set); for (let w = 1; w <= 10; w++) { for (let m = 1; m <= 10; m++) if (w < 9 || (w === 9 && m < 2)) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 })); L.setItem(`sloth_story_w${w}`, '1'); } for (const x of ['4-D', '5-M']) L.setItem(`sloth_lvl_${x}`, JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 })); addEventListener('sloth-stage-live', () => { window.__live = 1; }); }, argv.includes('--easy') ? 'easy' : 'normal');
      await page.goto(`http://127.0.0.1:${srv.address().port}${BASE}?lessons=off`); await page.waitForSelector('.ttl-play'); await wait(2500); await page.locator('.ttl-play').tap(); await wait(2500); await shot('card');
      for (let i = 0; i < 60 && !(await page.evaluate(() => !!window.__live)); i++) { if (i > 2 && i % 2) { const go = page.locator('[data-start="true"]:visible, button:has-text("Skip"):visible, button:has-text("Continue"):visible').first(); if (await go.count()) await go.tap().catch(() => {}); } await wait(500); }
      const id = await page.evaluate(() => { const c = document.querySelector('canvas'), k = Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) { window.__toy = { engine: () => e }; return e.currentStage.config.id; } } return null; });
      if (id !== '9-2') throw new Error(`he stands in ${id}`);
    } else await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    if (way) { await page.getByRole('button', { name: 'Switch' }).click(); await page.getByRole('button', { name: { one: 'One chimney', two: 'Which two?', ask: 'Where? Ask up there', quick: 'Quick!', down: 'Down to go up', friend: 'Who can?', copy: 'He copies me', rest: 'The rest', chick: 'Who first?', last: 'The last one', mirror: 'And no middle', seat: 'He keeps it open' }[way] }).click(); await page.waitForTimeout(200); }
    if (argv.includes('--easy') && !game) { await page.getByRole('button', { name: 'Switch' }).click(); await page.getByRole('button', { name: 'Normal', exact: true }).click(); await page.waitForTimeout(200); if (await page.getByText('Normal', { exact: true }).count()) await page.getByRole('button', { name: 'Switch' }).click(); }
    let q; for (const end = Date.now() + 60000; !(q = await S()) || !q.g || q.t < 0.4; await wait(20)) if (Date.now() > end) throw new Error('it never starts');
    let t0 = q.t; const hp = q.hp; await shot('start');
    if (argv.includes('--fallen')) {
      // (the lead's play, 12-28: the lid is gone, and he has fallen back to the last room's lowest floor, x 19, under black rock. The hand plays on from there; the pictures say what a player sees)
      await page.evaluate(() => { const e = window.__toy.engine(), R = e.pieces.find((k) => k.kind === 'rise'), T = R.ys.length - 1, q = R.run; R.ys.forEach((_, i) => R.looked.add(i)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; q.holes.fill(-1); q.weak.fill(-1); q.shuts = []; q.cold = -1; q.since = 0; q.holes[T - 3] = 2; q.holes[T - 2] = q.holes[T - 1] = q.holes[T] = 0; R.end = { c: 0, t: 0, phase: 'lifts' }; R.ask = R.copies = null; Object.assign(e.player, { x: R.laid.row.x + 19, y: R.ys[T - 4] - 2, vx: 0, vy: 0, grounded: false }); R.at = T - 4; R.thrown = false; });
      await wait(900); await shot('fallen'); q = await S(); t0 = q.t;
    }
    if (argv.includes('--sill')) {
      // (THE BALCONY: out, and up over the sill, by itself, 14 times: a sloppy thumb stood there 20 s, 12-29)
      const secs = []; for (let i = 0; i < 14; i++) {
        await lift(); await page.evaluate(() => { const e = window.__toy.engine(), R = e.pieces.find((q) => q.kind === 'rise'); R.ys.forEach((_, f) => R.looked.add(f)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; Object.assign(e.player, { x: R.laid.row.x + 90, y: R.ys[23] - 2, vx: 0, vy: 0, grounded: false }); R.at = 23; R.thrown = false; });
        await wait(300); q = await S(); const p0 = riseHand(q, { lift, slide, flick, wait, S, once: async () => {}, now: Date.now }, { hand }), from = q.t, path = [];
        while (q.t - from < 25 && !(q.g && q.at > 23)) { q = await S(); path.push(`${Math.round(q.x)},${Math.round(q.ys[23] - q.y)}${q.g ? '' : '^'}`); const g = p0.look(q); for (let r = g.next(); !r.done; ) r = g.next(await r.value); await wait(16); }
        secs.push(+(q.t - from).toFixed(1)); if (q.t - from > 12) console.log(`  ${name}: ${(q.t - from).toFixed(1)} s: ${path.filter((_, j) => j % 3 === 0).slice(0, 90).join(' ')}`);
      }
      console.log(`  ${name}: over the sill in ${secs.join(' ')} s`); return;
    }
    if (argv.includes('--sweep')) {
      // (A SLIP AS THE THUMB LANDS, 0 to 40 px in steps of 2, 8 ways: then the flick, and he is up; or then nothing, and it is no more than a step. On the lowest floor, under whole thin crust)
      let upN = 0, all = 0, far = 0, hops = 0; const put = () => page.evaluate(() => { const e = window.__toy.engine(), R = e.pieces.find((q) => q.kind === 'rise'), q = R.run; q.holes.fill(-1); q.weak.fill(-1); q.shuts = []; q.cold = -1; R.ys.forEach((_, f) => R.looked.add(f)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; Object.assign(R, { short: 0, tries: 0, hops: 0, alone: 0, tread: 0, lets: null }); R.thrown = false; R.ask = R.copies = R.flare = null; Object.assign(e.player, { x: R.laid.row.x + 210, y: R.ys[0], vx: 0, vy: 0, grounded: true }); R.at = 0; });
      for (let w = 0; w < 8; w++) for (let px = 0; px <= 40; px += 2) for (const goes of [true, false]) {
        await put(); await wait(120); const a = await S(); let up = 0, dx = 0;
        if (goes) await flick(0, [px, (w * Math.PI) / 4]); else { await touch('touchStart'); on = 9; await slips(px, (w * Math.PI) / 4); await wait(170); await lift(); }
        for (let j = 0; j < 14; j++) { await wait(25); const k = await S(); up = Math.max(up, a.ys[0] - k.y); dx = Math.max(dx, Math.abs(k.x - a.x)); if (k.holes[1] >= 0) up = 999; }
        if (goes) { all++; if (up > 40) upN++; else { bad++; console.log(`  ${name}: THE FLICK WAS LOST after a slip of ${px} px, way ${w * 45} degrees: ${Math.round(up)} px up`); } } else { far = Math.max(far, dx); if (up > 40) hops++; }
      }
      console.log(`  ${name}: after a slip ${upN} of ${all} flicks lifted him; a slip alone moved him ${Math.round(far)} px at most, and made him hop ${hops} times of ${all}`); return;
    }
    if (argv.includes('--shafts')) {
      // (ONE FLICK IN EVERY OPEN SHAFT, by a real finger: every room, every column a line can stand in, its roof whole and open, the steam 1 s and 6 s old; he stands, flicks once, and the finger is off the glass. READ-1, 12-28)
      const all = await page.evaluate(() => { const R = window.__toy.engine().pieces.find((k) => k.kind === 'rise'), F = R.laid.row.floors, out = []; for (let base = 0; base < F.length; ) { let roof = base + 1; while (roof < F.length && F[roof - 1].up < 300 && !/^p+$/.test(F[roof - 1].cells)) roof++; if (roof - base > 2) for (let c = 0; c < 3; c++) if (F[roof - 2].cells[c] === 't' && F[roof - 3].cells[c] === 't') for (const open of F[roof - 1].cells[c] === 'p' ? [false] : [false, true]) for (const age of [1, 6]) out.push({ base, roof, c, open, age }); base = roof; } return out; });
      let lifted = 0; const px = [-40, 0, 40];
      for (const [i, k] of all.entries()) {
        await page.evaluate(([k, dx]) => { const e = window.__toy.engine(), R = e.pieces.find((q) => q.kind === 'rise'), q = R.run; q.holes.fill(-1); q.weak.fill(-1); q.age.fill(0); q.shuts = []; q.above = 0; q.let = 0; q.cold = -1; q.grace = 99; q.since = 9 + k.age; q.holes[k.roof - 1] = q.holes[k.roof - 2] = k.c; if (k.open) q.holes[k.roof] = k.c; R.ys.forEach((_, f) => R.looked.add(f)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; R.cat.phase = 'none'; R.nth = 99; R.hung = 0; Object.assign(R, { base: k.base, short: 0, tries: 0, hops: 0, alone: 0, tread: 0, lets: null }); /* (three lifts under solid rock, and help opens the right line instead: each shaft here is asked alone) */ R.thrown = false; R.ask = R.copies = R.end = R.flare = null; R.seated = false; const at = k.roof - 3; Object.assign(e.player, { x: R.laid.row.x + (k.c + 0.5) * 140 + dx, y: R.ys[at], vx: 0, vy: 0, grounded: true }); R.at = at; }, [k, px[i % 3]]);
        let up = 0; const see = async (n) => { for (let j = 0; j < n; j++) { await wait(25); const s = await S(); up = Math.max(up, s.ys[k.roof - 3] - s.y); } }; /* (a shaft that begins on his floor takes him as he stands; under solid rock he bumps, and it is spent: that counts, he was up there) */ await see(6); await flick(); await see(30); if (up > 300) lifted++; else { bad++; console.log(`  ${name}: ONE FLICK DID NOT LIFT HIM: ${JSON.stringify(k)}, ${px[i % 3]} px off its middle: ${Math.round(up)} px up`); await shot(`flat-${k.base}`); }
      }
      console.log(`  ${name}${q.easy ? ', Easy' : ''}: one flick lifted him in ${lifted} of ${all.length} open shafts`); return;
    }
    if (argv.includes('--signs')) {
      // (what the ring's stone looks like while he stands under it, in the room that asks and in the mirror with no middle; and the ocelot's one shadow, from the floor he works it out on)
      const at = (f, c, more) => page.evaluate(([f, c, more]) => { const e = window.__toy.engine(), R = e.pieces.find((k) => k.kind === 'rise'); R.ys.forEach((_, i) => R.looked.add(i)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; Object.assign(e.player, { x: R.laid.row.x + (c + 0.5) * 140, y: R.ys[f] - 2, vx: 0, vy: 0, grounded: false }); if (more) R.ask = { t: 1.6, f, ...more }; }, [f, c, more]);
      for (const [f, c, roof] of [[13, 2, 16], [19, 0, 23]]) { await at(f, c, { c, roof }); await wait(1100); await shot(`ring-${f}-1`); await wait(1000); await shot(`ring-${f}-2`); await wait(900); await shot(`ring-${f}-3`); await wait(1500); await shot(`ring-${f}-4`); }
      await at(34, 0); await wait(900); await flick(); for (let i = 0; i < 12; i++) { await wait(250); if (i === 3 || i === 5 || i === 11) await shot(`shadow-${i}`); }
      // (and the last words, at the door)
      await at(q.ys.length - 1, 0); await wait(900); await slide(1); for (let i = 0; i < 80 && !(await page.evaluate(() => window.__toy.engine().exitOn)); i++) await wait(50); await lift(); await wait(500); await shot('door'); return;
    }
    if (argv.includes('--hot')) {
      // (he stands on hot ground beside a hole that blows, till he sits down, fans himself, and is up again)
      await page.evaluate(() => { const e = window.__toy.engine(), R = e.pieces.find((k) => k.kind === 'rise'); R.ys.forEach((_, i) => R.looked.add(i)); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; Object.assign(e.player, { x: R.laid.row.x + 168, y: R.ys[4] - 2, vx: 0, vy: 0, grounded: false }); R.run.holes[4] = 0; R.run.since = 9; R.run.last = 0; });
      for (const ms of [1200, 1200, 900, 700, 900, 1500]) { await wait(ms); const h = await page.evaluate(() => { const R = window.__toy.engine().pieces.find((k) => k.kind === 'rise'); return [R.hot, +R.heat.heat.toFixed(2), +R.heat.sits.toFixed(2)]; }); await shot(`hot-${h.join('_')}`); } return;
    }
    if (argv.includes('--heights')) {
      // (the land outside, floor by floor: does it sink as he climbs? He is set down on each and stands)
      for (const f of [0, 6, 12, 18, 23, 28, 34, 40, q.ys.length - 1]) { await page.evaluate((f) => { const e = window.__toy.engine(), R = e.pieces.find((k) => k.kind === 'rise'); R.ys.forEach((_, i) => R.looked.add(i)); R.first ??= { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; Object.assign(e.player, { x: R.laid.row.x + (f === R.laid.row.rest ? -110 : 210), y: R.ys[f] - 2, vx: 0, vy: 0, grounded: false }); }, f); await wait(1400); await shot(`h${f}`); }
      return;
    }
    if (argv.includes('--lines')) {
      // (what is said, and the note: he stands still at the start; is set down on the balcony, and stands; is set down over the hole of floor 36, and walks to the bell)
      const says = async (s, what) => { const words = page.getByText(what).first(), from = Date.now(); let a = 0, b = 0; while (Date.now() - from < s * 1000) { if (await words.isVisible().catch(() => false)) { if (!a) { a = Date.now(); await wait(350); await shot(what.replace(/\W+/g, '-').slice(0, 24)); } b = Date.now(); } await wait(80); } console.log(`  ${name}: "${what}" ${a ? `up from ${((a - from) / 1000).toFixed(1)} s, for ${((b - a) / 1000).toFixed(1)} s` : `NEVER SAID in ${s} s`}`); if (!a) bad++; };
      const put = (f, x) => page.evaluate(([f, x]) => { const e = window.__toy.engine(), R = e.pieces.find((k) => k.kind === 'rise'); Object.assign(e.player, { x: R.laid.row.x + x, y: R.ys[f] - 2, vx: 0, vy: 0, grounded: false }); }, [f, x]), left = () => page.evaluate(() => window.__toy.engine().collectibles.some((c) => c.findId === 'w9_note' && !c.collected));
      await says(9, 'Every hole lets the heat in!'); await put(23, -110); await says(12, 'That was a large oven'); await put(36, 60); await wait(1500); await shot('bell-far'); await slide(1); for (let i = 0; i < 60 && (await left()); i++) await wait(100); await wait(250); await lift(); await shot('bell-had'); if (await left()) { bad++; console.log(`  ${name}: he has not got the note`); } return;
    }
    const cap = argv.includes('--cap') ? Number(argv[argv.indexOf('--cap') + 1]) : 240, pilot = riseHand(q, { lift, slide, flick, wait, S, once, now: Date.now }, { hand, eager: argv.includes('--eager'), own: argv.includes('--own') }), { top, ends, section, eager } = pilot;
    // (each question by itself: when he first stood on its floor, and how much of what happened till then)
    const marks = [{ t: t0, n: q.log.length, f: 0 }]; let hpWas = q.hp;
    // (where the seconds go, room by room; also of a play that never got out)
    split = () => { const ev = (a, b, w) => q.log.slice(a.n, b.n).filter((k) => k === w).length; marks.push({ t: q.t, n: q.log.length, f: q.at }); for (let i = 1; i < marks.length; i++) { const a = marks[i - 1], b = marks[i], roof = section(a.f).roof, r = section(a.f).base === a.f ? roof : b.f; if (b.t - a.t > 0.5) console.log(`  ${name} floors ${a.f}-${r}${b.f < r ? ` (still at ${b.f})` : ''} ${q.cells[r - 1]}: ${(b.t - a.t).toFixed(0)} s, holes ${ev(a, b, 'hole')}, thrown ${ev(a, b, 'thrown')}, bumps ${ev(a, b, 'bump')}, fell ${ev(a, b, 'fell')}, grew shut ${ev(a, b, 'heals')}, sat ${ev(a, b, 'sits')}, helped ${ev(a, b, 'kind')}`); } };
    const outs = []; let newHoles = -1, newAt = -1, newT = 0, looks = 0, outside = 0, worst = 0, lastX = q.x, lastY = q.y, lastT = q.t, longest = 0, where = '', was = q.log.length, secs = [];
    for (const end = Date.now() + cap * 1000; ; await wait(16)) {
      q = await S();
      // (he has walked on to the note: it lies open over the picture, and he closes it)
      if (game && !got.has('note') && !(await page.evaluate(() => window.__toy.engine().collectibles.some((c) => c.findId === 'w9_note' && !c.collected)))) { const x = page.locator('button:has-text("Close"):visible').first(); if (await x.count()) { await lift(); await wait(600); await once('note'); await x.tap(); await wait(400); console.log(`  ${name}: he found the note, floor ${q.at}`); continue; } }
      if (q.g && Math.abs(q.y - q.ys[top]) < 4) break;
      // (nothing new for 20 s of the stage's clock, no floor and no hole: that is a player who is stuck, not one who is slow)
      { const holes = q.log.filter((k) => k === 'hole' || k === 'copy' || k === 'kind').length; if (holes !== newHoles || q.at !== newAt) { newHoles = holes; newAt = q.at; newT = q.t; } else if (q.t - newT > 20) throw new Error(`${name}: 20 s without a new floor or hole: ${JSON.stringify({ ...q, log: q.log.slice(-14) })}`); }
      if (Date.now() > end) throw new Error(`${name}: ${cap} s and still at ${JSON.stringify({ ...q, log: q.log.slice(-12) })}`);
      if (q.hp < hpWas) { console.log(`  ${name}: a heart at ${(q.t - t0).toFixed(1)} s, floor ${q.at}, x ${Math.round(q.x)}, after ${q.log.slice(-4).join(' ')}`); await once(`heart-${q.at}`); } hpWas = q.hp;
      if (q.seat >= 0) await once(`seat-${q.seat}`); if (q.log.at(-1) === 'wakes') await once('wakes');
      if (q.g && q.at > marks.at(-1).f && (q.at === top || ends(q.at))) marks.push({ t: q.t, n: q.log.length, f: q.at });
      // (how long nothing about him changed)
      if (Math.abs(q.x - lastX) > 6 || Math.abs(q.y - lastY) > 6) { lastX = q.x; lastY = q.y; lastT = q.t; } else if (q.t - lastT > longest) { longest = q.t - lastT; where = `floor ${q.at}, x ${Math.round(q.x)}, ${q.cat === 'none' ? '' : `cat ${q.cat}, `}chick ${q.chick}, ${q.sits ? 'sits, ' : ''}after ${q.log.slice(-4).join(' ')}`; }
      for (; was < q.log.length; was++) { const w = q.log[was]; if (w === 'thrown') secs.push(+(q.t - t0).toFixed(0)); if (['cork', 'pop', 'crack', 'ring', 'sits'].includes(w)) await once(w); }
      if (q.thrown && q.vy < -700) await once(`thrown-${q.at}`);
      for (const k of q.smoke) await once(k);
      if (q.end?.phase === 'lifts') await once('lifts');
      if (q.end?.phase === 'gone') await once('out');
      if (q.cat === 'waves') await once('waves');
      // (his thumb rests a moment, the first time: he cheers)
      if (q.g && q.cheers < 0.9 && !got.has('cheer')) { await lift(); await wait(70); await once('cheer'); }
      if (q.travels) await once(`looks-${q.at}`);
      if (q.ask?.f >= 0 && q.ask.t > 1.05 && q.ask.t < 1.5) await once('ask-falls'); if (q.ask?.t > 1.85) await once('ask-lies'); if (q.ask?.t > 7) await once('ask-late');
      if (q.log.at(-1) === 'copy') await once(`copy-${q.log.filter((k) => k === 'copy').length}`); if (q.chick && q.at >= q.chickRow.f - 2 && q.at <= q.chickRow.f) await once(`chick-${q.chick}`); if (q.at < q.rest) 0; else if (q.at >= (q.chickRow?.f ?? 99) && q.log.includes('nest')) await once('nest-gone');
      if (q.flare) await once(q.flare.burns ? 'burns' : 'growls'); if (q.log.at(-1) === 'sign') await once('sign'); if (q.gap && q.at === q.gap.f) await once(q.gap.open ? 'gone' : 'bears');
      if (q.log.at(-1) === 'heals') await once('grown'); if (q.log.at(-1) === 'gives') await once('gives'); if (q.cat === 'lid') await once('lid'); if (q.cat === 'friend' && q.age > 0.5) await once('aside'); if (q.age > 2.6) await once('grows');
      { const w = q.walls[0]; if (w && q.at === w.f && q.x < 170) await once('over-the-wall'); if (w && q.at === w.f - 1 && q.x > 170 && q.g) await once('down'); }
      if (q.first > 0.35 && q.first < 0.9) await once('his-puff'); if (q.first > 1.6 && q.first < 2.05) await once('answer-comes'); if (q.first > 2.15 && q.first < 50) await once('answer-lies');
      // (is all of him in the picture?)
      if (!q.travels) { looks++; const X0 = q.view.x - q.X0; if (q.y - 80 < q.view.y || q.y > q.view.y + q.view.h || q.x - 24 < X0 || q.x + 24 > X0 + q.view.w) { outside++; outs.push(`${q.t.toFixed(2)} floor ${q.at} y ${Math.round(q.y - q.view.y)} of ${Math.round(q.view.h)}`); worst = Math.max(worst, q.view.y - q.y + 80, q.y - q.view.y - q.view.h, X0 - q.x + 24, q.x + 24 - X0 - q.view.w); } }
      { const g = pilot.look(q); for (let r = g.next(); !r.done; ) r = g.next(await r.value); }
    }
    await lift(); await wait(60); await shot('up'); for (const k of pilot.flat) { bad++; console.log(`  ${name}: A FLICK THAT DID NOT LIFT: ${k}`); }
    if (!way) for (let i = 0; i < 60 && (q = await S()).cat !== 'home'; i++) await wait(20);
    if (!way) { await wait(180); await shot('comes-up'); }
    if (!way) for (let i = 0; i < 100 && (q = await S()).cat !== 'waves'; i++) await wait(30);
    if (!way) { await wait(400); await shot('waves'); }
    q = await S();
console.log(`${name}, hand ${hand}${{ slow: ' (runs on)', steps: ' (slow, judges and lifts)' }[hand] ?? ''}${q.easy ? ', Easy' : ''}: up in ${(q.t - t0).toFixed(1)} s; holes ${q.log.filter((w) => w === 'hole').length}, floated ${q.log.filter((w) => w === 'floats').length}, thrown at ${secs.join(', ')} s, fell ${q.log.filter((w) => w === 'fell').length}, sat in the heat ${q.log.filter((w) => w === 'sits').length}, petals ${q.petals}, helped ${q.kind}, out of the picture ${outside} of ${looks} looks (${Math.round(worst)} px), ${eager.size ? `flicks into a stop, off the ground after: ${[...eager].map((e) => e.join(' ')).join(', ')}; ` : ''}hearts lost ${hp - q.hp}; longest still ${longest.toFixed(1)} s (${where}); the view ${Math.round(q.view.w)} x ${Math.round(q.view.h)}`);
    if (outs.length) console.log(`  ${name}, out of the picture: ${outs.slice(0, 12).join('; ')}`);
    if (argv.includes('--log')) console.log(`  ${name}: ` + (await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'rise').log.filter((q) => q.what !== 'petal').map((q) => `${q.t.toFixed(1)}${q.what}${q.f}.${q.c}`).join(' '))));
    if (argv.includes('--split')) split();
  } catch (e) { bad++; console.log(`FAIL ${e.message}`); if (argv.includes('--split')) split(); await shot('fail'); }
  if (errs.length) { bad++; console.log(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? 'FAIL' : 'GOOD.');
process.exit(bad ? 1 : 0);
