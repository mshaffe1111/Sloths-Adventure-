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
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, argv.includes('--paint') ? 'dist-toy-w92p' : 'dist-toy-w92'), hand = argv.includes('--hand') ? argv[argv.indexOf('--hand') + 1] : 'sure';
const way = argv.includes('--way') ? argv[argv.indexOf('--way') + 1] : null;
const out = argv.find((a, i) => !a.startsWith('--') && !['--hand', '--way', '--cap'].includes(argv[i - 1])) ?? path.join(here, 'riseplay-out');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log('no page: python3 tools/testlink/build.py --toy w92'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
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
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: argv.includes('--two') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const S = () => page.evaluate(() => {
    const e = window.__toy?.engine?.(), h = e?.pieces?.find((q) => q.kind === 'rise'); if (!h) return null;
    const p = e.player, v = e.pieceHost.view;
    return { X0: h.laid.row.x, gap: h.breath?.map((k) => ({ f: k.f, c: k.c, open: !!k.open })).sort((x, y) => Math.abs(x.f - h.at) - Math.abs(y.f - h.at))[0], beat: h.beat, flare: h.flare && { ...h.flare }, rest: h.laid.row.rest ?? -1, chick: h.chick?.phase, chickRow: h.laid.row.chick, age: Math.max(...h.run.age.filter((_, i) => h.run.holes[i] >= 0 && h.laid.row.heals), 0), ask: h.ask && { ...h.ask }, walls: h.laid.row.walls ?? [], cheers: h.cheers, easy: e.pieceHost.easy, t: e.gameTime, x: p.x - h.laid.row.x, y: p.y, g: p.grounded, vy: p.vy, hp: p.hp, ys: h.ys, at: h.at, holes: h.run.holes, steer: e.pieceHost.steer ?? 0, vx: Math.round(p.vx), stops: h.stops(), since: h.run.since, cold: h.run.cold, seat: h.seated && h.cat.phase === 'lid' ? h.cat.c : h.seated ? -2 : -1, kept: !!h.kept, comes: !!h.copies, weak: h.run.weak, thrown: h.thrown, cat: h.cat.phase, catX: h.cat.x - h.laid.row.x, end: h.end && { ...h.end }, sits: h.heat.sits > 0, watches: h.stops() && !(h.heat.sits > 0), first: h.first ? h.first.t : -1, petals: h.log.filter((k) => k.what === 'petal').length, travels: !!e.travelLook, pink: h.heat.heat, smoke: h.smokes.map((k) => k.kind), kind: h.log.filter((k) => k.what === 'kind').length, cells: h.laid.row.floors.map((f) => f.cells), ups: h.laid.row.floors.map((f) => f.up), log: h.log.map((q) => q.what), view: { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom } };
  });
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.8;
  let on = 0, n = 0;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const slide = async (d) => { if (on === d) return; await lift(); if (!d) return; await page.waitForTimeout(30); await touch('touchStart'); on = d; for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  const flick = async (d = 0) => { await lift(); await page.waitForTimeout(20); await touch('touchStart'); on = 9; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 9, ty - k * 15); await page.waitForTimeout(120); await lift(); };
  const shot = async (what) => { await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const got = new Set(), once = async (what) => { if (!got.has(what)) { got.add(what); await shot(what); } };
  const wait = (ms) => page.waitForTimeout(ms), mid = (c) => (c + 0.5) * 140;
  let split = () => {};
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    if (way) { await page.getByRole('button', { name: 'Switch' }).click(); await page.getByRole('button', { name: { one: 'One chimney', two: 'Which two?', ask: 'Where? Ask up there', quick: 'Quick!', down: 'Down to go up', friend: 'Who can?', copy: 'He copies me', rest: 'The rest', chick: 'Who first?', last: 'The last one', mirror: 'And no middle', seat: 'He keeps it open' }[way] }).click(); await page.waitForTimeout(200); }
    if (argv.includes('--easy')) { await page.getByRole('button', { name: 'Switch' }).click(); await page.getByRole('button', { name: 'Normal', exact: true }).click(); await page.waitForTimeout(200); if (await page.getByText('Normal', { exact: true }).count()) await page.getByRole('button', { name: 'Switch' }).click(); }
    let q; for (const end = Date.now() + 60000; !(q = await S()) || !q.g || q.t < 0.4; await wait(20)) if (Date.now() > end) throw new Error('it never starts');
    const t0 = q.t, hp = q.hp; await shot('start');
    const top = q.ys.length - 1, W = q.cells[0].length * 140, n = q.cells[0].length, shots = new Set(), slow = hand === 'late' || hand === 'slow' ? 700 : hand === 'child' ? 260 : 0, cap = argv.includes('--cap') ? Number(argv[argv.indexOf('--cap') + 1]) : 240;
    const ends = (f) => q.ups[f - 1] >= 300 || /^p+$/.test(q.cells[f - 1]), section = (f) => { let roof = f + 1, base = f; while (roof < top && !ends(roof)) roof++; while (base > 0 && !ends(base)) base--; return { base, roof }; };
    // (each question by itself: when he first stood on its floor, and how much of what happened till then)
    const marks = [{ t: t0, n: q.log.length, f: 0 }]; let hpWas = q.hp, own = 0; const eager = new Map(), told = new Map();
    // (where the seconds go, room by room; also of a play that never got out)
    split = () => { const ev = (a, b, w) => q.log.slice(a.n, b.n).filter((k) => k === w).length; marks.push({ t: q.t, n: q.log.length, f: q.at }); for (let i = 1; i < marks.length; i++) { const a = marks[i - 1], b = marks[i], roof = section(a.f).roof, r = section(a.f).base === a.f ? roof : b.f; if (b.t - a.t > 0.5) console.log(`  ${name} floors ${a.f}-${r}${b.f < r ? ` (still at ${b.f})` : ''} ${q.cells[r - 1]}: ${(b.t - a.t).toFixed(0)} s, holes ${ev(a, b, 'hole')}, thrown ${ev(a, b, 'thrown')}, bumps ${ev(a, b, 'bump')}, fell ${ev(a, b, 'fell')}, grew shut ${ev(a, b, 'heals')}, sat ${ev(a, b, 'sits')}, helped ${ev(a, b, 'kind')}`); } };
    let looks = 0, outside = 0, worst = 0, dir = 1, still = 0, lastX = q.x, lastY = q.y, lastT = q.t, longest = 0, where = '', was = q.log.length, first = NaN, secs = [];
    for (const end = Date.now() + cap * 1000; ; await wait(16)) {
      q = await S();
      if (q.g && Math.abs(q.y - q.ys[top]) < 4) break;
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
      if (q.ask?.f >= 0 && q.ask.t > 1.25 && q.ask.t < 1.85) await once('ask-falls'); if (q.ask?.t > 2.2) { await once('ask-lies'); told.set(q.ask.roof, q.ask.c); } if (q.ask?.t > 7) await once('ask-late');
      if (q.log.at(-1) === 'copy') await once(`copy-${q.log.filter((k) => k === 'copy').length}`); if (q.chick && q.at >= q.chickRow.f - 2 && q.at <= q.chickRow.f) await once(`chick-${q.chick}`); if (q.at < q.rest) 0; else if (q.at >= (q.chickRow?.f ?? 99) && q.log.includes('nest')) await once('nest-gone');
      if (q.flare) await once(q.flare.burns ? 'burns' : 'growls'); if (q.log.at(-1) === 'sign') await once('sign'); if (q.gap && q.at === q.gap.f) await once(q.gap.open ? 'gone' : 'bears');
      if (q.log.at(-1) === 'heals') await once('grown'); if (q.log.at(-1) === 'gives') await once('gives'); if (q.cat === 'lid') await once('lid'); if (q.cat === 'friend' && q.age > 0.5) await once('aside'); if (q.age > 2.6) await once('grows');
      { const w = q.walls[0]; if (w && q.at === w.f && q.x < 170) await once('over-the-wall'); if (w && q.at === w.f - 1 && q.x > 170 && q.g) await once('down'); }
      if (q.first > 0.35 && q.first < 0.9) await once('his-puff'); if (q.first > 1.6 && q.first < 2.05) await once('answer-comes'); if (q.first > 2.15 && q.first < 50) await once('answer-lies');
      // (is all of him in the picture?)
      if (!q.travels) { looks++; const X0 = q.view.x - q.X0; if (q.y - 80 < q.view.y || q.y > q.view.y + q.view.h || q.x - 24 < X0 || q.x + 24 > X0 + q.view.w) { outside++; worst = Math.max(worst, q.view.y - q.y + 80, q.y - q.view.y - q.view.h, X0 - q.x + 24, q.x + 24 - X0 - q.view.w); } }
      if (hand === 'never') {
        // (never still, reads nothing)
        if (Math.random() < 0.5) dir = -dir; if (q.x < (q.at === q.rest ? -290 : 20)) dir = 1; if (q.x > W + 30) dir = -1;
        if (Math.random() < 0.6) { await flick(dir); if (Math.random() < 0.6) { await wait(120); await flick(dir); } }
        await slide(dir); await wait(250 + Math.random() * 600); continue;
      }
      // (the rest: out where the wall is open, and up over the sill)
      if (q.at === q.rest) {
        await once('rest'); if (q.x < -60) await once('balcony');
        if (!q.g) { await slide(q.x < 40 ? 1 : 0); continue; }
        if (q.x > -112) { await slide(-1); continue; }
        await lift(); if (slow) await wait(slow); await flick(1); await wait(110); await flick(1); await slide(1); await wait(350); continue;
      }
      if (q.x < 24 || q.at >= top) { await slide(1); continue; }
      // (more than two low floors under the roof: the line's own first floor is two under it; till then he only goes up)
      const sec = section(q.at), roof = sec.roof, base = Math.max(sec.base, roof - 3), climbs = q.at < base, c = Math.floor(q.x / 140), f = q.at, hid = /[hq]/.test(q.cells[roof - 1]), little = q.chickRow && q.chickRow.f === roof - 1 && q.chick !== 'home', fits = [...q.cells[roof - 1]].flatMap((k, i) => ((little ? i === q.chickRow.c : k === 'm' ? (q.cells[roof - 2][1] === 't' ? i === 1 : i === 0) : hid ? (told.has(roof) ? told.get(roof) === i : true) : k !== 'p') && q.cells[roof - 2][i] === 't' && q.cells[roof - 3][i] === 't' ? [i] : []));
      const by = q.holes[base + 1] >= 0 ? q.holes[base + 1] : c, L = fits.sort((a, b) => Math.abs(a - by) - Math.abs(b - by))[0], h1 = q.holes[base + 1], h2 = q.holes[base + 2];
      // (--eager: he flicks into every stop there is, once: is it done, and how soon?)
      if (argv.includes('--eager') && (q.watches || q.travels) && !eager.has(`${q.travels ? 'look' : 'answer'} ${q.at}`)) {
        await wait(250); const t0 = Date.now(); let k; await flick(); while ((k = await S()).g && Date.now() - t0 < 1500) await wait(8);
        eager.set(`${q.travels ? 'look' : 'answer'} ${q.at}`, k.g ? 'LOST' : `${Date.now() - t0} ms`); continue;
      }
      if (q.sits || q.watches || q.travels) { await lift(); continue; }
      // (crust that breathes on his way: he waits till it bears. A child looks once and goes; a sure hand sees that it has just come)
      const period = q.easy ? [3.2, 0.9] : [1.9, 1.2], into = q.beat % (period[0] + period[1]);
      const go = async (x, near = 20) => {
        // (`slow`: as late as `late`, but he flicks as soon as he is under the right slab, which breaks all along; `late` only within 24 px of its middle, and past it he has run before he looks again)
        if (hand === 'slow' && near >= 14) near = 52;
        if (q.gap && q.at === q.gap.f && q.g && (q.x - (q.gap.c + 0.5) * 140) * (x - (q.gap.c + 0.5) * 140) < 0 && Math.abs(q.x - (q.gap.c + 0.5) * 140) < 130 && Math.abs(q.x - (q.gap.c + 0.5) * 140) > 70 && (q.gap.open || (hand === 'sure' && into > period[0] - 0.9))) { await lift(); return false; } const d = x - q.x; await slide(Math.abs(d) > near ? Math.sign(d) : 0); return Math.abs(d) <= near; };
      // (no place looks thin: he has made a puff, and waits for what comes down; and a wall on his way: over it, and on, and down he goes)
      if (hid && q.ask && !told.has(roof) && q.g) { await lift(); continue; }
      // (--own: SCOUT-W7's way: he stood in his own draft and it blew: up, a bump, down again, and over to the mark)
      if (argv.includes('--own') && hid && f === base && h1 >= 0 && h1 !== L && !own) { if (h2 !== h1) { if (await go(mid(h1), 14)) { await lift(); await flick(); await wait(500); } } else { own = 1; await lift(); await wait(1500); } continue; }
      // (fire: away from it, at once; a child a little later)
      if (q.flare && Math.abs(q.x - mid(q.flare.c)) < 74) { if (slow) await wait(slow * 0.6); await slide(q.flare.c === 0 ? 1 : q.flare.c === n - 1 ? -1 : q.x < mid(q.flare.c) ? -1 : 1); continue; }
      // (he keeps it open: his first hole says where the ocelot sits down, and it must be the one on the right; then the line at the left. A child and a slow hand first do what the picture asks: left)
      if (q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && roof - sec.base === 3) {
        const g = sec.base, low = q.holes[g + 1], up = q.holes[g + 2], W = (hand === 'child' || hand === 'slow') && !q.log.includes('wakes') ? 0 : 2;
        if (!q.g) { if (q.thrown) await slide(q.vy > -650 && q.y < q.ys[roof] + 40 ? 1 : 0); continue; }
        if (slow) await wait(slow * (0.4 + Math.random()));
        if (q.comes || q.seat === -2) { await lift(); continue; }
        const built = up === 0 && low === 0, sits = q.kept || q.seat >= 0, down = q.holes[f] >= 0 ? q.holes[f] : q.weak[f] >= 0 ? q.weak[f] : 0;
        if (f === g) {
          if (!sits) { if (await go(mid(W), 24)) { await lift(); await flick(); await wait(300); } continue; }
          if (built) { await go(mid(0), 8); continue; }
          if (up === 0 || low < 0) { if (await go(mid(up === 0 ? 0 : 2), 24)) { await lift(); await flick(); await wait(300); } continue; }
          if (await go(mid(low), 16)) { await lift(); await flick(); await wait(70); await flick(low ? -1 : 1); await slide(low ? -1 : 1); await wait(330); } continue;
        }
        if (f === g + 1 && sits && up !== 0) { if (await go(mid(0), 24)) { await lift(); await flick(); await wait(300); } continue; }
        await go(mid(down), 6); continue;
      }
      // (the mirror with no middle: the line stands at the left; then down to the floor that is left over, and a hole in it at the right: the roof opens over the line; up again, and in)
      if (q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && q.g) {
        const g = sec.base, low = q.holes[g + 1], made = q.holes[g + 2] === 0 && q.holes[g + 3] === 0, ready = made && q.holes[roof] === 0; await once(ready ? 'mirror-open' : made ? 'mirror-made' : 'mirror');
        if (ready || !made) {
          if (f === g) { if (low < 0) { if (await go(mid(1), 24)) { await lift(); await flick(); await wait(240); } } else if (await go(mid(low), 16)) { await lift(); await flick(); await wait(70); await flick(low ? -1 : 1); await slide(low ? -1 : 1); await wait(330); } continue; }
          if (f === g + 1) { if (!(await go(mid(0), ready ? 6 : 20))) continue; if (!ready) { await lift(); await flick(); await wait(300); } continue; }
          if (await go(mid(q.holes[f] >= 0 ? q.holes[f] : 0), 10)) { await lift(); await wait(120); } continue;
        }
        if (f > g) { const h = q.holes[f]; if (h >= 0) await go(mid(h), 8); continue; }
        if (low === 2) { if (await go(mid(1), 14)) { await lift(); await flick(); await wait(300); } } else if (await go(mid(2), 14)) { await lift(); await flick(); await wait(300); } continue;
      }
      const wall = q.walls.find((w) => w.f === base + 1), near0 = (wall && f === base && q.x < wall.c * 140) || climbs;
      if (wall && f === base + 1 && h1 !== L) { await slide(q.x > (wall.c + 1) * 140 ? -1 : 1); continue; }
      if (hand === 'child' && Math.random() < 0.02) { await slide(Math.random() < 0.5 ? 1 : -1); await wait(400); }
      const B = climbs ? [...q.cells[f]].flatMap((k, i) => (k === 't' ? [i] : [])).sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0] : near0 ? 0 : L, side = climbs ? (L < B ? -1 : 1) : near0 || L < n - 1 ? 1 : -1, hB = climbs ? q.holes[f + 1] : h1;
      if (q.end) { await go(mid(q.end.c), 16); if (q.end.phase === 'gone') await slide(1); continue; }
      if (!q.g && !q.thrown && q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && q.holes[sec.base + 2] === 0 && q.holes[sec.base + 3] === 0 && q.holes[roof] !== 0) { await slide(0); continue; }
      if (!q.g) {
        // (in the air: thrown, he lets it carry him and steers off over the new floor; floated to a crust that has just opened, off to the side)
        if (q.thrown) await slide(q.vy > -650 && q.y < q.ys[roof] + 40 ? side : 0);
        else if (h1 === L && h2 === L && f > base) await slide(side);
        else if (f === base || climbs) await slide(q.holes[f + 1] === c && q.y < q.ys[base] - 60 ? side : 0);
        else await go(mid(L), 12);
        continue;
      }
      if (slow) await wait(slow * (0.4 + Math.random()));
      if (f === base || climbs) {
        // (the first hole, where the roof over it all is thin; and up through it)
        if (!(await go(mid(B), 24))) continue;
        await lift(); if (hB !== B && f === 0) await once('sees'); await flick();
        if (hB === B) { await wait(70); await flick(side); await slide(side); await wait(330); } else await wait(240);
        continue;
      }
      if (q.cat === 'comes' || q.cat === 'stuck' || q.cat === 'lid') { if (f === base + 2) await go(mid(L), 20); else await lift(); continue; }
      if (q.since < 1.15) { if (c === L) await slide(side); else await lift(); continue; }
      // (the floor under him has shut, and the roof is open already, the ocelot's hole: his next one belongs right under it)
      const open = q.holes[roof];
      // (a line he has ridden himself, and bumped, is cold: no steam. He does not wait for it, he goes down and makes it again)
      if (little && h1 === L && h2 === L && q.cold === L) { await go(mid(L), 6); continue; }
      if (little && h1 === L && h2 === L) { await slide(c === L ? side : 0); continue; }
      if (h1 < 0 && f === base + 1) { const to = open >= 0 ? open : h2 >= 0 ? h2 : L; if (!(await go(mid(to), 18))) continue; await lift(); await flick(); await wait(200); continue; }
      // (his line stands under plain rock: into it all the same; it bumps his head, and lets him down to where he can begin again)
      // (or the floor he is on has shut and the line stands over it: into the rush)
      const at = h1 >= 0 && h1 !== L ? h1 : h1 < 0 && h2 >= 0 ? h2 : L;
      await once(h2 === at ? `line-${base}` : `steam-${base}`);
      // (up on the top one, with no line: down again by the hole he came up by)
      if (f === base + 2 && h2 >= 0 && h1 !== h2) { await go(mid(h2), 6); continue; }
      await go(mid(at), 6);
    }
    await lift(); await wait(60); await shot('up');
    if (!way) for (let i = 0; i < 60 && (q = await S()).cat !== 'home'; i++) await wait(20);
    if (!way) { await wait(180); await shot('comes-up'); }
    if (!way) for (let i = 0; i < 100 && (q = await S()).cat !== 'waves'; i++) await wait(30);
    if (!way) { await wait(400); await shot('waves'); }
    q = await S();
console.log(`${name}, hand ${hand}${q.easy ? ', Easy' : ''}: up in ${(q.t - t0).toFixed(1)} s; holes ${q.log.filter((w) => w === 'hole').length}, floated ${q.log.filter((w) => w === 'floats').length}, thrown at ${secs.join(', ')} s, fell ${q.log.filter((w) => w === 'fell').length}, sat in the heat ${q.log.filter((w) => w === 'sits').length}, petals ${q.petals}, helped ${q.kind}, out of the picture ${outside} of ${looks} looks (${Math.round(worst)} px), ${eager.size ? `flicks into a stop, off the ground after: ${[...eager].map((e) => e.join(' ')).join(', ')}; ` : ''}hearts lost ${hp - q.hp}; longest still ${longest.toFixed(1)} s (${where}); the view ${Math.round(q.view.w)} x ${Math.round(q.view.h)}`);
    if (argv.includes('--log')) console.log(`  ${name}: ` + (await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'rise').log.filter((q) => q.what !== 'petal').map((q) => `${q.t.toFixed(1)}${q.what}${q.f}.${q.c}`).join(' '))));
    if (argv.includes('--split')) split();
  } catch (e) { bad++; console.log(`FAIL ${e.message}`); if (argv.includes('--split')) split(); await shot('fail'); }
  if (errs.length) { bad++; console.log(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? 'FAIL' : 'GOOD.');
process.exit(bad ? 1 : 0);
