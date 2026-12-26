/**
 * 8-5's MOTH PLAYED ON THE BUILT PAGE, by touch (ENG-W5F; the page's clock held, as crownsplay.mjs): python3 tools/testlink/build.py --toy w85, then
 *   node tools/testlink/mothplay.mjs <out dir> [--wide] [--paint (the page w85p)] [--react 300] [--stays] [--seed 1] [--way whole|stairs|last] [--off] [--mash] [--stay] [--easy] [--on | --back] [--twice (a second flick after each that brought him to her)] [--petals] [--finds] [--limit 140] [--shots [--every 9] [--from s]]
 * `--url http://127.0.0.1:5785/`: a dev server (`TOY=w85 npx vite -c tools/testlink/vite.testlink.config.ts --port 5785`), while no page can be built.
 * `--game http://127.0.0.1:3000/`: the REAL game on a dev server (`npx vite --port 3000`), 8-5 from its goal card to its end card; stills of both always, every tip as it comes.
 * One thumb: it leans by dragging, flicks up to jump and to kick off, stays on the glass to hold the leaf, and lifts to flick again. It acts on what it saw `react` ms ago, and never aims truer than some px.
 * Where he brings her along (oneMothPiece.ts) it walks her over; `--petals`: it goes for the four on the way.
 * Prints every take, kick and miss. Exit 1: not over in time, or the page threw.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, process.argv.includes('--paint') ? 'dist-toy-w85p' : 'dist-toy-w85'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), limit = Number(arg('limit', 140)) * 1000, [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: Number(arg('dpr', 1)) }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
const game = arg('game', ''), still = (n) => page.screenshot({ path: path.join(out, `${n}.png`) });
if (game) await page.addInitScript((easy) => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', easy ? 'easy' : 'normal'); }, has('easy'));
// (who comes to World 8 has the lessons of seven worlds behind him; `--new`: a phone that has heard none)
await page.goto(game || arg('url', '') || `http://127.0.0.1:${server.address().port}/index.html`, { timeout: 180000 });
if (game) {
  for (let i = 0; i < 600 && !(await page.evaluate(() => typeof window.__play === 'function')); i++) { await page.clock.runFor(200); await sleep(300); }
  for (let i = 0; i < 20; i++) { await page.clock.runFor(100); await sleep(50); }
  if (!has('new')) await page.evaluate(async () => { const m = await import('/src/game/lessons.ts'); for (const id of m.LESSON_IDS) m.markLessonSeen(id); });
  await page.evaluate(() => { window.__play('8-5', 1); window.__toy = { engine: () => { const e = window.__engine; return typeof e === 'function' ? e() : e; } }; });
  // (the goal card, as he sees it; it goes by itself)
  for (let i = 0; i < 14; i++) { await page.clock.runFor(100); await sleep(150); } await still('goal-card');
  for (let i = 0; i < 400 && !(await page.evaluate(() => window.__toy.engine()?.gameTime > 0.1)); i++) { await page.clock.runFor(100); await sleep(80); if (i % 20 === 19) await page.evaluate(() => [...document.querySelectorAll('[data-start="true"]')].at(-1)?.click()); }
}
for (let i = 0; i < 900 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); }
for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); }
const way = arg('way', 'whole'), NAME = { whole: 'The whole toy', stairs: 'The stairs', last: 'The last gap, and the moon' }[way];
if (way !== 'whole') { await page.evaluate(() => document.querySelector('.ft-chip').click()); await page.clock.runFor(200); if (!(await page.evaluate((w) => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent === w); b?.click(); return !!b; }, NAME))) throw new Error(`no button '${NAME}'`); for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); } }
if (has('easy') && !game) { await page.evaluate(() => { if (!document.querySelector('.ft-pick')) document.querySelector('.ft-chip').click(); }); await page.clock.runFor(200); await page.evaluate(() => [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent === 'Normal').click()); for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); } }
let last = null;
const see = async () => (last = (await look()) ?? { ...last, done: true }); // (the game takes its engine away as he goes in at the door)
const look = () => page.evaluate(() => {
  if (!window.__toy.engine()) return null;
  const e = window.__toy.engine(), p = e.player, q = e.pieces.find((z) => z.kind === 'moth'), ends = e.platforms.map((z) => z.x + z.width).sort((a, b) => a - b);
  let i = q.moths.findIndex((m) => p.x < m.row.x1 + 20); if (q.on) i = q.moths.indexOf(q.on); const m = q.moths[i] ?? q.moths[q.moths.length - 1];
  return { acts: !!q.carries?.() || !!q.on, high: (72 * innerWidth) / e.camera.viewportWidth, keep: e.collectibles.some((z) => z.findId === 'w8_keepsake' && z.collected), t: e.gameTime, x: p.x, y: p.y, vx: p.vx, g: !!p.grounded, on: !!q.on, petalsGot: q.got.flat().filter((z) => z > 0).length, stand: q.stand ? q.stand.t : -1, petals: m.row.lift?.petals ?? [], got: (q.got[q.moths.indexOf(m)] ?? []).filter((z) => z > 0).length, hung: q.on ? m.t : 0, i, mx: m.x, my: m.y, mv: m.vx, mode: m.mode, bud: m.row.buds[m.bud] ?? null, kicks: m.kicks, enough: m.row.enough ?? 99, buds: m.row.buds.map((b, k) => ({ x: b.x, near: b.near ?? 42, spent: m.spent[k] })),
    far: m.row.x1 + 40, edge: ends.find((z) => z > p.x) ?? ends[ends.length - 1], stands: !!q.stops?.(), waits: !!q.holdsHim?.(), me: q.leg?.kind === 'mothMeet' ? { wall: q.leg.row.x1, roof: q.leg.row.meets.roof, has: q.leg.carries(), f: e.platforms.map((z) => [z.x, z.x + z.width, z.y]) } : null, qu: q.leg?.kind === 'mothQuiet' ? { has: q.leg.carries(), mode: q.leg.mode, mid: (q.leg.row.quiet.bough.x0 + q.leg.row.quiet.bough.x1) / 2, up: p.y < q.leg.row.quiet.floor - 100, fern: q.leg.row.quiet.ferns, at: q.leg.row.quiet.x0 + 760, stump: e.platforms.filter((z) => !z.broken && z.height < 120 && z.height > 44 && z.x > p.x && z.x - p.x < 62 && z.y < p.y - 44 && z.y + z.height > p.y - 6).length > 0, rode: q.leg.log.some((l) => l.what === 'take'), found: e.collectibles.some((z) => z.findId === 'w8_keepsake' && z.collected) } : null, al: q.legs && q.along ? { has: q.along.has, t: q.along.m.t, mx: q.along.m.x, mode: q.along.m.mode, row: q.along.m.row.x, petals: q.along.m.row.petals.map((z, k) => ({ x: z.x, y: z.y, got: q.along.got[k] > 0 })), f: e.platforms.map((z) => [z.x, z.x + z.width, z.height]) } : null, all: (q.got ?? []).flat().filter((z) => z > 0).length, which: (q.got ?? []).flat().map((z) => (z > 0 ? 1 : 0)).join(''), home: q.log.some((l) => l.what === 'home'), moon: q.moon ? q.moon.t : NaN, li: q.light ? { jar: q.light.jar, throws: !!q.light.lamps[q.light.at]?.jar, jarX: q.light.lamps[q.light.at]?.jar?.x, foot: !!q.light.lamps[q.light.at]?.foot, hookX: q.light.lamps[q.light.at]?.x, until: q.light.lamps[q.light.at]?.until, mx: q.light.m.x, mode: q.light.m.mode, waits: q.light.holdsHim(), dark: q.light.dark, under: q.light.dark && q.light.has && q.light.under < 0.05, has: q.light.has, at: q.light.at, got: q.light.got.map((z) => z > 0), round: Number.isNaN(q.light.a) ? null : (Math.abs(q.light.a - Math.PI) * 180) / Math.PI, other: q.light.lamps[q.light.at]?.dir === -1, last: q.light.log.at(-1)?.what, fell: q.light.log.filter((l, i, all) => l.what === 'fell' && all.slice(0, i).findLast((z) => z.what === 'after' || z.what === 'over')?.what === 'after').length } : null, fl: q.flight ? { has: q.flight.has, slow: q.flight.slow, sx: q.flight.row.fly.x, ready: q.flight.m.mode === 'wait' && q.flight.fly.is === 'waits' } : null, hearts: p.hp, lives: e.lives, log: q.log.map((l) => [l.what, +l.t.toFixed(1), Math.round(l.x), Math.round(l.y)]), done: !!document.querySelector('.ft-again') };
});
let r = Number(arg('seed', 1)) * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
let r2 = Number(arg('seed', 1)) * 104729 + 7; const dice = () => (r2 = (Math.imul(r2, 1664525) + 1013904223) >>> 0) / 4294967296; // (the finger's own dice)
const cdp = await ctx.newCDPSession(page), T = { x: W * 0.5, y: H * 0.74, home: W * 0.5, down: false };
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: T.x, y: T.y, id: 1 }] });
let played = 0, shot = 0; const seen = [];
let words = ''; // (`--game`: what is said to him, as it is on the page)
const wait = async () => { await page.clock.runFor(STEP); played += STEP; const s = await see(); seen.push(s); if (game && seen.length % 6 === 0) { if (has('finds')) await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Close')?.click()); const w = await page.evaluate(() => [...document.querySelectorAll('[class*="dot"],[class*="dg"]')].filter((q) => q.children.length < 8 && q.checkVisibility?.({ opacityProperty: true }) !== false).map((q) => q.textContent.trim()).filter((t) => t.length > 6).sort((a, b) => a.length - b.length)[0] ?? ''); if (w !== words) { words = w; console.log(`${(played / 1000).toFixed(1).padStart(5)} s  SAID '${w}' at ${Math.round(s.x)}`); } } if (has('shots') && played >= 1000 * Number(arg('from', 0)) && seen.length % Number(arg('every', 9)) === 0 && shot < 170) await page.screenshot({ path: path.join(out, `${String(++shot).padStart(3, '0')}.png`) }); return s; };
const old = () => seen[Math.max(0, seen.length - 1 - Math.round(react / STEP))];
const lean = async (d) => { if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 36 * d; if (Math.abs(T.x - to) > 2) { T.x = to; } T.x += seen.length % 2 ? 0.5 : -0.5; await send('touchMove'); };
const lift = async () => { if (T.down) { T.down = false; await send('touchEnd'); await wait(); } };
/** after a straight flick the thumb rests where it ended, then slides that way, as a thumb does (touchGestures.ts: a spent finger's push counts from where it rested) */
const slide = async (d) => { if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 64 * d, by = to - T.x; T.x += Math.sign(by) * Math.min(9, Math.abs(by)); await send('touchMove'); };
/** a flick up, leaning that way, and the thumb stays where it ends */
const flick = async (d) => { const began = played; await stroke(d); if (!has('twice')) return;
  // (a child's second flick, 0.3 to 0.7 s after the first, wherever something has hold of him by then: READ-1's childrens-hands.md)
  const at = began + 300 + dice() * 400; while (played < at) await wait(); const q = seen.at(-1); if (q && (q.on || q.al?.has === 'hangs' || q.li?.has || q.me?.has || q.qu?.has)) { twice++; await stroke(0); const z = seen.at(-1); if (!(z.on || z.al?.has === 'hangs' || z.al?.has === 'walks' || z.li?.has || z.me?.has || z.qu?.has)) { lost++; console.log(`${(played / 1000).toFixed(1).padStart(5)} s  a second flick ${((began ? at - began : 0) / 1000).toFixed(2)} s after the first let go: ${z.bud ? 'she drops on to a lit flower' : `${z.li ? `the light, at ${Math.round(q.li?.round ?? 0)}` : z.al ? 'the walk' : z.me ? 'the way in' : `the gap, ${Math.round(z.far - z.x)} px before the ledge`}`}`); } } };
let twice = 0, lost = 0;
const stroke = async (d) => { await lift(); T.down = true; T.x = T.home; T.y = H * 0.76; await send('touchStart'); await wait(); if (d) { T.x += 30 * d; await send('touchMove'); await wait(); } for (let k = 0; k < 3; k++) { T.y -= 20; T.x += 2 * d; await send('touchMove'); await wait(); }
  // (an ordinary flick: the finger is off again 0.1 to 0.25 s after it began, and his leaf stays shut; DIRECT-64. `--stays`: it stays down, and he glides)
  if (!has('stays')) { for (let ms = 90; ms < 100 + dice() * 150; ms += STEP) await wait(); await lift(); await wait(); await wait(); } };
/** he brings her along (as alongplay.mjs `knows`) */
const J = { home: false, back: false };
async function along(s, o, late) {
  const a = s.al, big = a.f.filter((q) => q[2] > 120).sort((x, y) => x[0] - y[0]), i = big.findIndex((q) => a.row > q[0] && a.row < q[1]), e0 = big[i][1], e1 = big[i + 1][1], P = a.petals, all = has('petals'), next = async (d) => { await lean(d); await wait(); };
  const at = big.find((q) => s.x > q[0] - 12 && s.x < q[1] + 12), step = a.f.find((q) => q[2] <= 120 && q[0] > e0), near = step ? step[0] - s.x : 1e9, edge = at ? at[1] - s.x : 1e9, soon = s.x + s.vx * 0.11;
  if (J.home && !s.g && a.has === 'no') { await slide(s.x > e0 - 90 ? -1 : 0); await wait(); return; }
  // (in the air on the way back to her: on that way, not the other)
  if (s.g || a.has !== 'no') J.back = false;
  if (J.back) { await next(-1); return; }
  if (J.home) { J.home = false; await lift(); await wait(); return; }
  // (the firefly has her: he hangs on, or, for the petal over its rounds, sees himself swing up past it and pushes off toward it)
  if (a.has === 'tows') { const C = P[0]; if (all && !C.got && o.al?.has === 'tows' && s.y < C.y + 330 && o.y < C.y + 380 && Math.abs(s.x - C.x) < 130 && Math.abs(s.x - C.x) > 40 && s.vx * (C.x - s.x) < 0) { await flick(Math.sign(C.x - s.x)); for (let k = 0; k < 28; k++) await wait(); return; } await wait(); return; }
  if (a.has === 'hangs' && s.x > e1 - 20) { if (o.al?.has === 'hangs' && o.al.t > 1.35 - late * 0.5) { await flick(1); return; } await next(1); return; }
  if (a.has === 'no' && s.g) { if (s.x > e1 + 100) { await next(1); return; } if ((o.al ?? a).mode !== 'wait') { if (T.down && a.mx < s.x + 400) { await lift(); } else if (a.mx > s.x + 60 && edge > 90) { await next(1); return; } await wait(); return; } const d = a.mx - s.x; if (Math.abs(d) < 20) { await lift(); await wait(); return; } if (d > 0 && ((edge > 0 && edge < 34) || (near > 0 && near < 50))) { await flick(1); return; } if (d < 0 && at && s.x - at[0] < 40) { await flick(-1); J.back = true; return; } await next(Math.sign(d)); return; }
  await next(1);
}
/** up out of the wood, on to her, and off her on to the bank (as wayplay.mjs) */
const E = { since: -1, when: 0, second: -1 };
async function wayIn(s, o) {
  const a = s.me;
  if (a.has) { if (!o.me?.has) { E.since = -1; await lift(); await wait(); return; } if (E.since < 0) { E.since = played; E.when = 200 + rnd() * 1000; } if (played - E.since > E.when) { E.since = -1; await flick(1); } else await wait(); return; }
  E.since = -1;
  if (s.g) { E.second = -1; const up = s.y > a.roof + 20 ? a.f.filter((q) => q[2] < s.y - 20 && q[1] > s.x + 20).sort((x, y) => y[2] - x[2])[0] : null; if (up && s.x > up[0] - 50 + rnd() * 30) { if (s.y - up[2] > 96) E.second = played + 330; await flick(1); return; } if (T.y < H * 0.72) await lift(); }
  else if (E.second > 0 && played > E.second) { E.second = -1; await flick(1); return; }
  await lean(1); await wait();
}
/** the quiet place: through it; `--finds`: he stands still, takes her feet, and crouches by the ferns up there (as quietplay.mjs) */
let offered = -1;
async function quiet(s, o) {
  const a = s.qu;
  if (a.has) { if (o.qu?.has && Math.abs(a.mid - o.x) > 30) await lean(Math.sign(a.mid - o.x)); else await lift(); await wait(); return; }
  if (has('finds') && s.g && a.up && !a.found) { if (Math.abs(a.fern - s.x) > 16) { await lean(Math.sign(a.fern - s.x)); await wait(); } else { await lift(); T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); for (let k = 0; k < 5; k++) { T.y += 14; await send('touchMove'); await wait(); } for (let k = 0; k < 40 && !(await see()).qu?.found; k++) await wait(); await lift(); } return; }
  if (s.g && a.stump) { await flick(1); return; }
  if (!has('finds') || a.rode || s.x < a.at) { if (T.y < H * 0.72) await lift(); await lean(1); await wait(); return; }
  await lift();
  if (o.qu?.mode === 'offers') { if (offered < 0) offered = played + 500 + rnd() * 700; if (played > offered && s.g) { offered = -1; await flick(0); return; } }
  await wait();
}
/** she flies round a light with him (as lightplay.mjs `sees`) */
const Q = { held: false, aim: 0 };
async function light(s, o, late) {
  const a = s.li;
  // (lamp, flower, lamp: in the dark he hangs on till he sees the flower under her open wide, and pushes off)
  if (a.dark && a.has) { Q.held = false; if (o.li?.under) { await flick(rnd() < 0.5 ? 1 : 0); return; } await lift(); await wait(); return; }
  if (a.dark && !s.g && a.last === 'flower') { if (rnd() < 0.5) await lean(1); await wait(); return; }
  if (a.has) {
    if (!Q.held) { Q.held = true; Q.aim = (a.throws ? (a.foot ? 118 : 115) : a.other ? 175 - 25 * Math.min(2, a.fell) : a.at === 2 || a.at === 4 ? 95 : has('petals') && a.at === 1 && !a.got[0] ? 45 : 115) + (rnd() - 0.5) * 32; await lift(); }
    const at = (a.round ?? 0) % 360, from = Q.aim + (360 / 2.2) * (late / 2 - 0.1);
    if (a.round !== null && o.li?.has && at >= from && at < Q.aim + 70) { await flick(has('petals') && a.at === 1 && !a.got[0] && !a.throws ? 0 : 1); return; }
    await wait(); return;
  }
  Q.held = false;
  // (he throws the light, then leaps as she passes over him: lightplay.mjs)
  if (a.throws && s.x < a.until) {
    const stand = a.foot ? a.hookX - 20 : s.edge - 95, b = o.li ?? a;
    if (s.g && a.waits) { await lift(); await wait(); return; }
    if (a.jar === 'paws' && s.g) { if (s.x < stand) { if (T.y < H * 0.72) await lift(); await lean(1); await wait(); } else if (Math.abs(s.vx) > 20 || b.jar !== 'paws' || a.mode !== 'wait') { await lift(); await wait(); } else { await flick(0); Q.leapt = false; } return; }
    if (a.jar === 'flies' || a.jar === 'back') { await lift(); await wait(); return; }
    if (a.jar === 'hooked') { if (s.g && !Q.leapt && b.jar === 'hooked' && Math.abs(b.mx - o.x) < 150) { await flick(0); Q.leapt = true; } else { await lift(); await wait(); } return; }
    // (the jar has swung home: back to it)
    Q.leapt = false;
    if (a.jar === 'lies' && s.g && a.jarX < s.x - 45) { await lean(-1); await wait(); return; }
  }
  if (!s.g && a.last === 'after') { await lift(); await wait(); return; }
  if (s.g && T.y < H * 0.72) await lift();
  await lean(1); await wait();
}
/** the light flies away over the last gap: he hangs on, and pushes off once he has seen it all grow slow (`--early`: on the first wave, the first time) */
const V = { at: -1, tries: 0 };
async function flight(s, o) {
  const a = s.fl;
  if (a.has) {
    if (V.at < 0 && (o.fl?.slow || (has('early') && !V.tries && o.fl?.has))) V.at = played + 150 + rnd() * 450;
    if (V.at >= 0 && played > V.at) { V.at = -1; V.tries++; await flick(1); return; }
    if (T.down && V.at < 0 && !o.fl?.has) await lift(); await wait(); return;
  }
  V.at = -1;
  if (!s.g) { await lean(1); await wait(); return; }
  if (T.y < H * 0.72) await lift();
  if (Math.abs(s.x - a.sx) > 24) await lean(Math.sign(a.sx - s.x)); else await lift(); await wait();
}
let s = await see(), wish = 0.35 + rnd() * 0.5, err = (rnd() - 0.5) * 44, told = 0; const missed = {};
while (played < limit && !s.done) {
  s = seen.at(-1) ?? s; const o = seen.length ? old() : s, late = react / 1000;
  for (; told < s.log.length; told++) { console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`); if (s.log[told][0] === 'miss') missed[s.i] = (missed[s.i] ?? 0) + 1; }
  if (s.home) { if (s.stands) await lift(); else await lean(1); await wait(); continue; }
  if (s.moon >= 0 || s.stands) { await lift(); await wait(); continue; }
  if (s.g && s.waits && o.waits) { await lift(); await wait(); continue; }
  if (s.me && !has('mash')) { await wayIn(s, o); continue; }
  if (s.qu && !has('mash')) { await quiet(s, o); continue; }
  if (s.al && !has('mash')) { await along(s, o, late); continue; }
  if (s.fl && !has('mash')) { await flight(s, o); continue; }
  if (s.li && !has('mash')) { await light(s, o, late); continue; }
  if (s.g && s.waits && o.waits) { await lift(); await wait(); continue; }
  if (s.g) {
    wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 44;
    if (o.i >= 0 && o.mode !== 'wait' && s.mode !== 'friend' && s.x > s.edge - 90) { await lift(); await wait(); continue; }
    if (s.x > s.edge - 60 - rnd() * 14) { await flick(1); for (let k = 0; k < 8; k++) { await lean(1); await wait(); } } else { if (T.y < H * 0.72) await lift(); await lean(1); await wait(); }
    continue;
  }
  // (she is shut in the bud under him: he looks, and pushes off it; and then she has him: he swings to the petals)
  if (s.stand >= 0) { await lift(); if (has('mash') || (s.stand > late + 0.4 + wish * 0.5 && !(has('stay') && s.stand < 7))) await flick(0); else await wait(); continue; }
  // (his thumb rests where the flick ended till he has seen it, as a thumb does: touchGestures.ts restMs)
  if (s.mode === 'lifts' && o.mode !== 'lifts') { await wait(); continue; }
  if (s.mode === 'lifts') { const q = s.petals.find((z) => z.y < o.y - 60); await slide(q ? (q.x > o.mx ? 1 : -1) : has('leans') ? (Math.floor(played / 1100) % 2 ? 1 : -1) : 0); await wait(); continue; }
  if (s.on) {
    // (the nearest open bud, where she will be when the flick comes; once she has had enough, and it has cost a try, he looks which way she flies first)
    const will = o.mx + o.mv * late * 0.6, over = o.buds.some((q) => !q.spent && Math.abs(will - q.x + err * 0.8) < 30 * q.near / 42), looks = s.kicks + 1 >= s.enough && missed[s.i] ? late + 0.15 : 0.12, last = !s.buds.some((q) => !q.spent && q.x > o.mx - 10) && o.mx > s.far - 250 && s.hung > late;
    const kick = has('mash') ? s.hung > 0.05 : has('off') ? s.hung > Math.max(late, wish) : o.on && s.hung > looks && (over || last || will > s.far - 110);
    if (kick) { await flick(1); wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 44; } else { await lean(1); await wait(); }
    continue;
  }
  if (has('mash')) { await flick(1); continue; }
  if (s.bud?.shuts && (s.mode === 'drop' || s.mode === 'shut')) { const d = s.bud.x + err * 0.6 - o.x - s.vx * 0.25; await lean(d > 14 ? 1 : d < -20 ? -1 : 0); await wait(); continue; }
  const ahead = s.buds.some((q) => !q.spent && q.x > s.x - 20);
  if (s.i < 0 || (!ahead && o.x > s.far - 300) || (!s.bud && s.mode === 'drop' && s.x > s.far - 470)) { await lean(1); await wait(); continue; }
  // (W8-PITCH-1's two thumbs: one stays pushed on while she drops, one leans back to stay over her)
  if (has('on') && (o.mode === 'drop' || o.mode === 'bud')) { await lean(1); await wait(); continue; }
  if (has('back') && !o.on) { const d = o.mx + err - o.x - s.vx * 0.12; await lean(d > 14 ? 1 : d < -14 ? -1 : 0); await wait(); continue; }
  if (o.on) { await lean(0); await wait(); continue; }
  const b = s.bud, goes = b && (o.mode === 'drop' || o.mode === 'bud') ? b.on * 0.55 : o.mode === 'thrown' ? o.mv * 0.25 : o.mv * (late + 0.15), to = (b && o.mode === 'drop' ? b.x : o.mx) + goes + err - o.x - s.vx * 0.12;
  await lean(to > 14 ? 1 : to < -34 ? -1 : 0); await wait();
}
if (game) { await lift(); let card = false; for (let i = 0; i < 200 && !card; i++) { await page.clock.runFor(100); await sleep(60); card = await page.evaluate(() => !!document.querySelector('.clr-hero')); if (i === 25) await still('story'); if (i > 25) await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /skip scene/i.test(b.textContent))?.click()); } for (let i = 0; i < 60; i++) { await page.clock.runFor(100); await sleep(60); } await still('end-card'); console.log(`petals only she brings him to: ${last.petalsGot} (${last.which}); stars ${await page.evaluate(() => document.querySelectorAll('.clr-hero [class*=star].on, .clr-hero [class*=star].lit, .clr-hero [class*=star].got').length)}`); console.log(card ? 'the end card is up: ' + (await page.evaluate(() => document.querySelector('.clr-hero').parentElement.innerText.replace(/\s+/g, ' ').slice(0, 260))) : 'NO END CARD'); await browser.close(); server.close(); process.exit(card && !errors.length ? 0 : 1); }
s = await see();
for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
if (has('small')) { let was = ''; for (const q of seen) { const k = q.acts && !(q.moon >= 0) && !q.home && q.high < 44 ? `${q.mode} ${q.li ? `lamp ${q.li.at}${q.li.dark ? ' dark' : ''} round ${q.li.round === null ? '-' : Math.round(q.li.round / 45) * 45}` : ''}` : ''; if (k && k !== was) console.log(`small: ${q.t.toFixed(1)} s ${q.high.toFixed(0)} px ${k}`); was = k; } }
{ const by = {}; for (const q of seen) if (!(q.moon >= 0) && !q.home && (q.acts)) { const k = q.me ? 'in the wood' : q.al ? 'on the walk' : q.qu ? 'where it is quiet' : q.li ? 'at the lights' : q.fl ? 'after the firefly' : `gap ${q.i + 1}`; (by[k] ??= []).push(q.high); } console.log('... while she has him: ' + Object.entries(by).map(([k, v]) => `${k} ${Math.min(...v).toFixed(0)} (${((v.filter((h) => h < 44).length * STEP) / 1000).toFixed(1)} s)`).join(', ')); }
{ const by = {}; for (const q of seen) if (!(q.moon >= 0) && !q.home) { const k = q.me ? 'in the wood' : q.al ? 'on the walk' : q.qu ? 'where it is quiet' : q.li ? 'at the lights' : q.fl ? 'after the firefly' : `gap ${q.i + 1}`; (by[k] ??= []).push(q.high); } console.log('he is so tall (px, at least; and under 44 px so long): ' + Object.entries(by).map(([k, v]) => `${k} ${Math.min(...v).toFixed(0)} (${((v.filter((h) => h < 44).length * STEP) / 1000).toFixed(1)} s)`).join(', ')); }
const L = s.log.map((l) => l[0]).filter((w) => w !== 'push' && w !== 'comes'), over = s.done;
if (has('twice')) console.log(`second flicks while he was held: ${twice}, of them ${lost} let him go`);
console.log(`${way} ${has('mash') ? 'MASH' : `react ${react}`} ${has('wide') ? 'sideways' : 'upright'}${has('easy') ? ' EASY' : ''}${has('back') ? ' LEANS BACK' : has('on') ? ' STAYS ON' : ''}: ${over ? 'OVER' : 'NOT over'}${s.petalsGot ? `, ${s.petalsGot} petals` : ''} in ${(played / 1000).toFixed(1)} s, petals ${s.all}${has('petals') ? ` (${s.which})` : ''}${has('finds') ? `, the find ${s.keep ? 'yes' : 'NO'}` : ''}, misses ${L.filter((q) => q === 'miss').length} (${Object.entries(missed).map(([k, v]) => `moth ${Number(k) + 1}: ${v}`).join(', ') || 'none'})${errors.length ? `, ERRORS ${errors[0]}` : ''}`);
await browser.close(); server.close(); process.exit(over && !errors.length ? 0 : 1);
