/**
 * 7-3 PLAYED ON THE BUILT PAGE, by touch, from the bird to the door (DIRECT-61; the page's clock held as in DIRECT-52's climbplay.mjs, the finger in the carvings from DIRECT-54's road73.mjs):
 * build it first (`python3 tools/testlink/build.py --toy crowns`), then
 *   node tools/testlink/crownsplay.mjs <out dir> [--wide] [--easy] [--react 300] [--order 42608] [--wrong 3] [--corner] [--snail]
 * `--url http://...`: a dev server instead of the built page (`TOY=crowns npx vite -c tools/testlink/vite.testlink.config.ts`), while no page can be built.
 * `--react`: how long the thumb looks before each move (ms; 300 an ordinary one, 100 in a hurry, 700 a slow child's); `--order`: which chair he fills first, second ... in both carvings, by its square
 * (0 2 4 6 8); `--wrong 3`: every third "who sat down next" answered wrong on purpose.
 * A thumb, not a bot: it drags, flicks and lifts, sees only what stands where, misses, falls and goes on. The clock is run step by step, so a slow machine plays the same.
 * It prints when he is where, every miss and the hearts, and leaves pictures in <out dir>. Exit 1: he did not get to the door, or the page threw.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-crowns'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), wrongN = Number(arg('wrong', 0)), CHAIRS = [...arg('order', '42608')].map(Number), [W, H] = has('wide') ? [844, 390] : [390, 844];
if (!out || out.startsWith('--') || !(react >= 0) || [...CHAIRS].sort().join('') !== '02468') { console.error('node tools/testlink/crownsplay.mjs <out dir> [--wide] [--easy] [--react ms] [--order 42608] [--wrong n]'); process.exit(2); }
const live = arg('url', '');
if (!live && !fs.existsSync(path.join(dist, 'index.html'))) { console.error(`no page at ${dist}: python3 tools/testlink/build.py --toy crowns`); process.exit(2); }
// (a toy page swaps every picture it is not told to keep for a clear pixel: played to the door on 12-23 with no stone on it at all)
if (!live && !fs.readdirSync(path.join(dist, 'assets')).some((f) => /^chairs.*\.webp$/.test(f))) { console.error('the page lacks its carved stone (TOY_PAINTED in vite.testlink.config.ts)'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), STEP = 17;
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(live || `http://127.0.0.1:${server.address().port}/index.html`);
const tick = async (ms) => { for (let t = 0; t < ms; t += STEP) await page.clock.runFor(Math.min(STEP, ms - t)); };
const settle = async () => { for (let i = 0; i < (live ? 1200 : 200) && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); } for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); } };
await settle();
const press = (words) => page.evaluate((w) => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent === w); b?.click(); return !!b; }, words);
if (has('easy')) { await page.evaluate(() => document.querySelector('.ft-chip').click()); await tick(100); if (!(await press('Normal'))) throw new Error("the page has no button 'Normal'"); await settle(); } // (the button says what it is now)
if ((await page.evaluate(() => window.__toy.engine().easy)) !== has('easy')) throw new Error('the page is not on the setting asked for');

/** what he sees: himself, the carving he is in, every wall's chairs (where they stand and whether they are out), the chairs alone, whether he is through the door */
const see = () => page.evaluate(() => {
  const e = window.__toy.engine(), p = e.player, pic = e.pieces.find((q) => q.kind === 'picture'), cw = e.pieces.find((q) => q.kind === 'chairWall'), g = pic.run?.game.game, plat = (id) => { const q = e.platforms.find((z) => z.id === id); return q && { x: q.x + q.width / 2, y: q.y, out: !q.broken }; };
  return {
    x: p.x, y: p.y, g: !!p.grounded, vx: p.vx, hp: p.hp, lives: e.lives, on: e.standingOnId ?? -1, door: !!document.querySelector('.ft-again'), snail: (() => { const c = e.currentStage.collectibles.find((q) => q.type === 'find'); return c && { x: c.x, got: !!c.collected }; })(), t: e.gameTime, phase: pic.run?.phase ?? null, look: !!e.travelLook,
    pics: pic.walls.map((w) => ({ x: w.row.x, floor: w.row.floor, done: w.done })),
    walls: cw.walls.map((w) => ({ x: w.laid.row.x, floor: w.laid.row.floor, down: w.laid.row.way === 'down', phase: w.run.phase, ask: w.run.ask ? { at: w.run.ask.at, other: w.run.ask.other } : null, seats: w.seats.map((q) => ({ x: q.x + q.width / 2, y: q.y, out: !q.broken })), guest: w.guest && !w.guest.broken ? { x: w.guest.x + w.guest.width / 2, y: w.guest.y } : null })),
    flags: e.currentStage.checkpoints.map((c) => ({ x: c.x, y: c.y })), lone: e.currentStage.loneChairs.map((l) => ({ animal: l.animal, ...plat(l.seat) })),
    c: g && g.lanes && {
      x: g.him.x, y: g.him.y, free: g.him.state === 'in' && g.him.hop >= 1, chips: g.hurt, filled: g.squares.length, open: [0, 2, 4, 6, 8].filter((x) => !g.filled(x)), shut: [0, 2, 4, 6, 8].filter((x) => g.turned(x)), stood: g.stood, still: g.still, done: g.done, lands: [...(g.landings ?? [])], water: g.lanes.filter((l) => l.water).map((l) => [l.y, l.way]),
      dark: g.lanes.map((l) => [l.y, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((x) => (l.water ? !g.holds(l, x) || (l.t >= g.beat(l) - g.spec.shadow && !g.foot(l, x, 1)) : g.foot(l, x) || g.shadow(l, x)))]),
    },
  };
});

// ── the thumb ──
const cdp = await ctx.newCDPSession(page), touch = { x: 0, y: 0, down: false };
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: touch.x, y: touch.y, id: 1 }] });
let played = 0, misses = 0, hearts = 0, shot = 0, was = await see();
const say = (s) => console.log(`${(played / 1000).toFixed(1).padStart(6)} s  ${s}`), LIMIT = 10 * 60_000, going = () => played < LIMIT && misses < 25;
const wait = async (ms) => { await tick(ms); played += ms; const s = await see(); if (s.hp < was.hp || s.lives < was.lives) { hearts++; say(`A HEART: ${was.hp} to ${s.hp}${s.lives < was.lives ? ', and a life' : ''}, at ${Math.round(was.x)}, ${Math.round(was.y)}`); } was = s; return s; };
const down = async () => { touch.x = W * 0.5; touch.y = H * 0.72; touch.down = true; await send('touchStart'); return wait(STEP); };
const drag = async (dx, dy, ms) => { const n = Math.max(1, Math.round(ms / STEP)); let s = was; for (let i = 0; i < n; i++) { touch.x += dx / n; touch.y += dy / n; await send('touchMove'); s = await wait(STEP); } return s; };
const lift = async () => { if (touch.down) { touch.down = false; await send('touchEnd'); } return wait(STEP); };
const picture = async (name) => page.screenshot({ path: path.join(out, `${String(++shot).padStart(2, '0')}-${name.replace(/\W+/g, '-')}.png`) });
/** the thumb steers him in the air: held off the middle he goes that way, brought back to it he drops straight. (Lifted, he keeps his speed: no way to land on a seat.) He leans by where he will be */
async function steer(x, half, stop) {
  let s = was, lean = Math.sign(touch.x - touch.home);
  for (let k = 0; k < 170; k++) {
    const x0 = s.x; s = await wait(STEP); half?.(k);
    const off = x - s.x - (s.x - x0) * 3, want = Math.abs(off) < 9 ? 0 : Math.sign(off);
    // (a thumb on the glass never lies quite still: a move every step, or one lost event leaves him leaning the wrong way)
    touch.x = touch.home + 34 * want + (k % 2) * 0.5; await send('touchMove'); lean = want;
    if (stop(s, k)) break;
  }
  touch.x = touch.home; await send('touchMove'); await wait(STEP);
  return lift();
}
/** one hop to x, y: a short drag that way, a flick up; again in the air where it is far or high */
async function hop(x, y) {
  let s = await see(); const d = x > s.x ? 1 : -1, dist = Math.abs(x - s.x), far = dist > 14, twice = dist > (y > s.y + 10 ? 190 : 150) || s.y - y > 90;
  await down(); touch.home = touch.x;
  if (far) await drag(30 * d, 0, 34);
  await drag(far ? 4 * d : 0, -56, 51);
  // (the second one is a new flick: the thumb lifts, comes down where it was, and goes up again, leaning the same way)
  if (twice) { for (let k = 0; k < (s.y - y > 90 ? 13 : 7); k++) await wait(STEP); await lift(); await down(); touch.home = touch.x; if (far) await drag(30 * d, 0, 34); await drag(far ? 4 * d : 0, -56, 51); }
  return steer(x, null, (q, k) => q.g && k > 4);
}
/** down to a seat close by: off the edge, and back over it */
async function stepOff(x) {
  const s = await see(), d = x > s.x + 4 ? 1 : x < s.x - 4 ? -1 : 1, y0 = s.y;
  await down(); touch.home = touch.x; await drag(34 * d, 0, 34);
  for (let k = 0; k < 90 && was.g && Math.abs(was.y - y0) < 3; k++) await wait(STEP);
  return steer(x, null, (q) => q.g && q.y > y0 + 2);
}
async function walk(x, near = 14, until = () => false) {
  let s = await see(), stuck = 0; if (Math.abs(x - s.x) < near) return s;
  const d = x > s.x ? 1 : -1; await down(); await drag(40 * d, 0, 34);
  for (let i = 0; i < 900; i++) { const x0 = s.x; s = await wait(STEP); stuck = Math.abs(s.x - x0) < 0.2 ? stuck + 1 : 0; if ((x - s.x) * d < near || s.phase || until(s)) break; if (stuck > 40) break; }
  await lift(); return wait(68);
}
const stands = async (ms = 6000) => { let s = await see(); for (let t = 0; t < ms && !s.g; t += STEP) s = await wait(STEP); return s; };
const at = (s, q) => s.g && Math.abs(s.y - q.y) < 5 && Math.abs(s.x - q.x) < 60;

const V = { left: [-36, 0], right: [36, 0], up: [0, -36], down: [0, 36] };
/** one carving, square by square: he goes only where no foot stands or is about to, and on what will hold him */
async function carving(k, name) {
  let s = await walk(was.pics[k].x, 20), t0 = null, outs = 0, chips = 0, believes = -1, rode = 0;
  for (; going();) {
    s = await wait(STEP * 2);
    if (s.pics[k].done && !s.phase) break;
    if (!s.phase) { if (t0 !== null && s.g && !s.pics[k].done) { outs++; t0 = null; say('put out of it; he goes in again'); await walk(s.pics[k].x - 150); await walk(s.pics[k].x, 20); } continue; }
    const c = s.c; if (s.phase !== 'play' || !c) continue;
    if (t0 === null) { t0 = played; await picture(`${name}`); }
    chips = Math.max(chips, c.chips);
    if (c.done || !c.free) continue;
    // (the first he wishes that is open. The second carving's corner chair keeps its back to him till the others are filled: `--corner`, he rides over to it all the same, once for each he carries, before he believes it)
    const wish = CHAIRS.filter((q) => c.open.includes(q)); if (has('corner') && c.shut.includes(wish[0]) && c.y === 1 && c.x === wish[0] && believes !== c.filled) { believes = c.filled; rode++; }
    const chair = wish.find((q) => !(c.shut.includes(q) && (!has('corner') || believes === c.filled))) ?? wish[0], L = c.lands.find((q) => q.y === 4), lo = c.lands.find((q) => q.y === 6), dark = (x, y) => x < 0 || x > 8 || c.lands.some((q) => y === q.y && (x < q.x0 || x > q.x1)) || !!c.dark.find((l) => l[0] === y)?.[1][x], side = c.x === chair ? null : chair > c.x ? 'right' : 'left', wet = (y) => c.water.find((l) => l[0] === y), w = wet(c.y), to = (q) => c.x + (q === 'right' ? 1 : q === 'left' ? -1 : 0), want = [];
    if (c.still) want.push('right');
    // (with a landing he reads which way the rows carry him: to it first, up from it; the row going left, only while he is well right of his chair; the row going right, till he is under it)
    else if (L && c.y > 1) {
      if (c.y === 2) { if (c.x >= chair) want.push('up', 'left'); else { want.push('right'); if (c.x >= 7) want.push('up', 'left', 'down'); } }
      else if (c.y === 3) { want.push(c.x > chair + 1 ? 'left' : 'up'); if (c.x <= 1) want.push('up', 'right', 'down'); }
      else if (c.y === L.y) { want.push('up'); if (side && !(L.x0 === 0 && to(side) === 0)) want.push(side); }
      else if (lo) { // (two landings: on to the lower one, along it to the end nearest the upper, beside the feet to that)
        const aim = Math.max(L.x0 + 1, Math.min(L.x1, chair)), near = Math.max(lo.x0, Math.min(lo.x1, aim)), on = c.x >= lo.x0 && c.x <= lo.x1, dir = (x) => (x > c.x ? 'right' : x < c.x ? 'left' : null);
        if (c.y === 8 && !on) want.push(dir(near)); else if (c.y >= 7) { if (on) want.push('up'); want.push(dir(near)); if (c.y === 7) want.push('down', 'left', 'right'); } else if (c.y === 6) want.push(dir(near), 'up');
        else { if (c.x > L.x0 && c.x <= L.x1) want.push('up'); want.push(dir(aim)); if (dark(c.x, c.y)) want.push(on ? 'down' : null, 'left', 'right'); }
      }
      else { const aim = Math.max(L.x0 + 1, Math.min(L.x1, chair)), s2 = c.x === aim ? null : aim > c.x ? 'right' : 'left'; if (c.y === L.y + 2 && s2 && (c.x <= L.x0 || c.x > L.x1)) want.push(s2); else want.push('up', s2); if (dark(c.x, c.y)) want.push('down'); }
    }
    else if (w && c.y === 1) { if (!side) want.push('up'); else { want.push(side); if (c.stood > 0.9 || c.x < 1 || c.x > 7) want.push('down', side === 'left' ? 'right' : 'left'); } }
    else if (w) { const edge = c.x + w[1] * 2 < 0 || c.x + w[1] * 2 > 8, against = w[1] > 0 ? 'left' : 'right'; want.push('up'); if (edge || (c.x - chair) * w[1] > 0) want.push(against); if (edge) want.push('down'); }
    else if (wet(c.y - 1)) { if (Math.abs(chair - c.x) > 1 && !(c.y === 4 && to(side) === 0)) want.push(side); want.push('up'); }
    else if (c.water.length) { const aim = Math.max(1, chair), s2 = c.x === aim ? null : aim > c.x ? 'right' : 'left'; want.push('up'); if (s2) want.push(s2); if (dark(c.x, c.y)) want.push('down'); }
    else if (c.y === 2 && side) want.push(side);
    else { if (c.y > 1 || !side) want.push('up'); if (side) want.push(side); if (dark(c.x, c.y)) want.push('down'); }
    const go = want.find((q) => q && !dark(to(q), c.y + (q === 'up' ? -1 : q === 'down' ? 1 : 0))); if (!go) continue;
    await down(); await drag(V[go][0], V[go][1], 68); await lift(); await wait(Math.min(190, react * 0.6));
  }
  say(`${name}: done, ${t0 === null ? '?' : ((played - t0) / 1000).toFixed(0)} s in the last go, ${chips} chips, put out ${outs} times${rode ? `, rode to the closed chair ${rode} times` : ''}  (${s.hp} hearts)`);
}

let s = await see(), ok = true; await picture('the start');
// 1 the chair on its back: he pushes it, steps aside, and it gets up
s = await walk(470, 10); await wait(500); say(`he pushes the chair, at ${Math.round(s.x)}`); s = await walk(s.x - 100); await wait(2600); await picture('it is up'); s = await see(); await hop(s.x + 190, s.y);
// 2, 3 the first carving, and his stair
await carving(0, 'the first carving');
const stair = async () => {
  const w = () => was.walls[0]; for (let i = 0; i < 200 && !w().seats[0].out; i++) await wait(50);
  await picture('his stair');
  for (let i = 0; i < 5 && going();) {
    for (let t = 0; t < 120 && !w().seats[i].out; t++) await wait(34);
    const q = w().seats[i]; if (i === 0) await walk(q.x + (q.x > w().x + 125 ? -70 : 70), 10); await wait(react); s = await hop(q.x, q.y);
    if (Math.abs(s.y - (w().floor - 480)) < 5) return true; // (a strong hop off the fourth goes straight up onto it)
    if (at(s, q)) i++; else { misses++; say(`missed step ${i + 1}: at ${Math.round(s.x)}, ${Math.round(s.y)}`); const on = w().seats.findIndex((z) => at(s, z)); i = on + 1; }
  }
  await wait(react); s = await hop(w().x + 275, w().floor - 480); return Math.abs(s.y - (w().floor - 480)) < 5;
};
for (let i = 0; i < 4 && !(ok = await stair()); i++) misses++;
say(`on the terrace  (${s.hp} hearts)`);
// the dry dip: the toucan's chair stands before its far side, the one way up out of it
{
  const q = was.lone.find((z) => z.animal !== null && z.x < s.flags[1].x);
  s = await walk(q.x - 80, 8); s = await stands(); if (Math.abs(s.x - (q.x - 80)) > 20) s = await walk(q.x - 80, 8); await wait(react); await picture('the dip');
  for (let i = 0; i < 6 && !(s.y < s.flags[1].y + 5 && s.x > q.x + 40); i++) {
    s = await hop(q.x, q.y); if (!at(s, q)) { misses++; say(`missed the chair in the dip: at ${Math.round(s.x)}, ${Math.round(s.y)}`); s = await walk(q.x - 80, 8); continue; }
    await picture('it feels him'); await wait(react); s = await hop(q.x + 110, s.flags[1].y);
  }
}
// 4, 5 the look from the flag, then the channel: chair, chair, his five, the bank
const flag = s.flags[1], edge = flag.x + 110, bankX = () => was.walls[1].x + 250 + 60, bankY = () => was.walls[1].floor; let tries = 0;
for (; ok && going(); tries++) {
  if (tries > 12) { ok = false; break; }
  s = await walk(flag.x, 10); await wait(400); if (was.look) { await wait(1200); await picture('the look along'); } for (let t = 0; t < 200 && was.look; t++) await wait(34);
  s = await walk(edge - 26, 10); await wait(react);
  const lone = s.lone.filter((q) => q.animal !== null && q.x > edge && q.x < s.walls[1].x), row = [...lone, ...[4, 3, 2, 1, 0].map((i) => ({ i }))]; let went = true;
  for (const [n, r] of row.entries()) {
    const q = r.i === undefined ? r : was.walls[1].seats[r.i];
    if (n) await wait(react); if (n === 1 || n === row.length - 3) await picture('the channel');
    if (r.i !== undefined && !was.walls[1].seats[r.i].out) { went = false; say(`his chair ${r.i + 1} is gone before he is on it`); }
    if (!was.g) { went = false; break; }
    s = Math.abs(q.x - was.x) > 105 || q.y <= was.y + 10 ? await hop(q.x, q.y) : await stepOff(q.x);
    if (!at(s, q)) { went = false; say(`missed chair ${n + 1} of ${row.length}: at ${Math.round(s.x)}, ${Math.round(s.y)}`); break; }
  }
  if (went) { await wait(react); s = await hop(bankX(), bankY()); }
  s = await stands(); await wait(700); s = await stands();
  if (s.x > s.walls[1].x + 240 && s.y > s.walls[1].floor - 5) break;
  misses++;
}
say(`on the bank, after ${tries + 1} ${tries ? 'tries' : 'try'}  (${s.hp} hearts)`); await picture('the bank');
// 7, 8, 9 the second carving, the ten, the eleventh, the door
if (ok) {
  await carving(1, 'the second carving');
  const w = () => was.walls[2], sill = () => w().floor - 480, eleventh = was.lone.find((q) => q.animal === null); let asked = 0, wrongs = 0; const seen = new Set();
  // (--snail: the curious one, who goes and looks who sits there at the foot of the wall)
  const snail = async () => { if (!has('snail')) return; await stands(); await picture('the snail'); s = await walk(was.snail.x - 12, 12, (q) => q.snail.got); await wait(300); say(was.snail.got ? 'the snail' : `NOT THE SNAIL: at ${Math.round(was.x)}, ${Math.round(was.y)}`); if (!was.snail.got) ok = false; };
  for (let i = 0; i < 200 && !w().seats[0].out; i++) await wait(50); await picture('the ten');
  for (let i = 0; i < 10 && going();) {
    for (let t = 0; t < 200 && !w().seats[i].out; t++) await wait(34);
    if (!w().seats[i].out) { say(`chair ${i + 1} does not come`); ok = false; break; }
    const q = w().seats[i]; s = was; if (i % 5 === 0) await walk(q.x + (q.x > w().x + 125 ? -70 : 70), 10); await wait(react);
    const a = w().ask, other = a && a.at === i && w().guest;
    if (other && !seen.has(i)) { seen.add(i); asked++; if (asked === 1) await picture('who sat down next'); if (wrongN && asked % wrongN === 0) { wrongs++; await hop(other.x, other.y); say(`wrong on purpose at ${i + 1}`); await wait(1500); s = await stands(); } else s = await hop(q.x, q.y); } else s = await hop(q.x, q.y);
    if (at(s, q)) { if (++i === 5) { await wait(react); s = await hop(w().x + 125, sill()); await snail(); } continue; }
    if (i === 4 && Math.abs(s.y - sill()) < 5) { i = 5; await snail(); continue; }
    misses++; s = await stands(); const on = w().seats.findIndex((z) => at(s, z)); if (!wrongs) say(`missed chair ${i + 1}: at ${Math.round(s.x)}, ${Math.round(s.y)}`);
    i = on >= 0 ? on + 1 : Math.abs(s.y - sill()) < 5 ? 5 : s.y > w().floor - 5 ? 0 : i;
  }
  say(`on the tenth; asked ${asked} times, ${wrongs} wrong on purpose  (${was.hp} hearts)`); await picture('the tenth');
  for (let i = 0; i < 3 && ok; i++) { await wait(react); s = await hop(eleventh.x, eleventh.y); if (at(s, eleventh)) break; }
  if (at(s, eleventh)) { say('on his own chair'); await picture('his own chair'); const y0 = was.y; for (let i = 0; i < 400 && was.y < y0 + 300; i++) { await wait(34); if (i === 20) await picture('all ten look'); if (i === 90) await picture('down it goes'); } s = await stands(); await wait(300); await picture('the room'); if (was.y < y0 + 300) { say('IT DID NOT GO DOWN'); ok = false; } else say(`it has gone down ${Math.round(was.y - y0)} with him`); } else { say(`missed the eleventh: at ${Math.round(s.x)}, ${Math.round(s.y)}`); ok = false; }
  await down(); await drag(40, 0, 34); for (let i = 0; i < 400 && !was.door; i++) await wait(STEP); await lift(); ok = ok && was.door;
}
s = await see(); say(ok ? `THE DOOR. Missed ${misses}, lost ${hearts} hearts` : `NOT AT THE DOOR: at ${Math.round(s.x)}, ${Math.round(s.y)}, missed ${misses}, lost ${hearts} hearts`); await picture('the end');
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 5));
await browser.close(); server.close();
process.exit(ok && !errors.length ? 0 : 1);
