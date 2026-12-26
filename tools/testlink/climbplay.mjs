/**
 * 7-2 CLIMBED ON THE BUILT PAGE, by touch, from the path to the door (DIRECT-52): build it first (`python3 tools/testlink/build.py --toy climb`), then
 *   node tools/testlink/climbplay.mjs <out dir> [--wide] [--easy] [--react 300] [--from foot|nose|garden|second|crux|last] [--stair] [--ride] [--wrong]
 * `--react`: how long the thumb looks before each move (ms; 300 an ordinary one, 100 in a hurry, 700 a slow child's); `--stair`: up behind the walls instead of by the stones.
 * `--ride`: and then away with the great bird, a picture every half second, and of her turns every other frame.
 * `--wrong`: at a fork whose cross stone hides what it is he takes that one, till the right one stirs: what he sees, and how long until he is right again.
 * A thumb, not a bot: it drags, flicks and lifts, sees only what stands where, misses, falls and goes on. The page's clock is held and run step by step, so a slow machine plays the same.
 * It prints when he is where, every miss and the hearts, and leaves pictures in <out dir>. Exit 1: he did not get to the top, or the page threw.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-climb'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), from = arg('from', 'foot'), [W, H] = has('wide') ? [844, 390] : [390, 844];
if (!out || out.startsWith('--') || !(react >= 0)) { console.error('node tools/testlink/climbplay.mjs <out dir> [--wide] [--easy] [--react ms] [--from start] [--stair]'); process.exit(2); }
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error(`no page at ${dist}: python3 tools/testlink/build.py --toy climb`); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const WAYS = { foot: 'From the start', nose: 'The first nose', garden: 'The garden', second: 'The second wall', crux: 'The gap over the nose', last: 'The last storey' };
if (!WAYS[from]) { console.error(`--from: one of ${Object.keys(WAYS).join(', ')}`); process.exit(2); }

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), STEP = 17;
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
const tick = async (ms) => { for (let t = 0; t < ms; t += STEP) await page.clock.runFor(Math.min(STEP, ms - t)); };
const settle = async () => { for (let i = 0; i < 200 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); } for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); } };
await settle();
const press = (words) => page.evaluate((w) => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent === w); b?.click(); return !!b; }, words);
const pick = async (words) => { await page.evaluate(() => document.querySelector('.ft-chip').click()); await tick(100); if (!(await press(words))) throw new Error(`the page has no button '${words}'`); await settle(); };
if (has('easy')) await pick('Normal'); // (the button says what it is now)
if (from !== 'foot') await pick(WAYS[from]);

/** where everything stands, read from the stage the page plays */
const M = await page.evaluate(() => {
  const st = window.__toy.engine().currentStage, P = st.platforms.filter((q) => !q.broken).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y, h: q.height, id: q.id })), stones = new Set(st.climbStones.flatMap((c) => c.ids)), noses = new Set(st.noses.map((n) => n.id));
  const still = P.filter((q) => !stones.has(q.id) && !noses.has(q.id));
  return {
    walls: st.climbStones.map((c, row) => ({
      row, x0: c.x0, x1: c.x1, floors: [...new Set(still.filter((q) => q.x0 < c.x0 + 40 && q.h !== 26 && (q.x1 >= c.x1 - 1 || still.some((r) => r.y === q.y && r.x0 === q.x1 && r.x1 >= c.x1 - 1))).map((q) => q.y))].sort((a, b) => b - a), // (or in two pieces end to end: the first wall's own)
      places: c.stones.flatMap((s, stone) => (s.home ? [] : s.places).map((q, at) => ({ x: q.x, y: q.y, stone, at }))).sort((a, b) => b.y - a.y),
      noses: st.noses.filter((n) => n.x > c.x0 && n.x < c.x1).map((n) => ({ x: n.x, y: n.y })),
      cross: c.stones.map((s, stone) => ({ ...s, stone })).filter((s) => s.home && s.sly).map((s) => ({ x: s.places[0].x, y: s.places[0].y, stone: s.stone, right: s.rival })),
      steps: still.filter((q) => q.x1 <= c.x0 - 25 && q.x0 >= c.x0 - 26 - 700 && q.h <= 30),
    })),
    sills: still.filter((q) => q.h === 26 && q.x1 - q.x0 < 140).sort((a, b) => a.x0 - b.x0), easy: window.__toy.engine().easy,
  };
});
if (M.easy !== has('easy')) throw new Error('the page is not on the setting asked for');
const see = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, q = e.pieces.find((r) => r.kind === 'climbStones'); return { x: Math.round(p.x), y: Math.round(p.y), g: !!p.grounded, climbs: !!p.climbing, hp: p.hp, runs: q.runs.map((r) => r.map((s) => [s.phase, s.at])) }; });

// ── the thumb ──
const cdp = await ctx.newCDPSession(page), touch = { x: 0, y: 0, down: false };
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: touch.x, y: touch.y, id: 1 }] });
let played = 0, misses = 0, shot = 0;
const wait = async (ms) => { await tick(ms); played += ms; return see(); };
const down = async () => { touch.x = W * 0.5; touch.y = H * 0.72; touch.down = true; await send('touchStart'); await wait(STEP); };
const drag = async (dx, dy, ms) => { const n = Math.max(1, Math.round(ms / STEP)); for (let i = 0; i < n; i++) { touch.x += dx / n; touch.y += dy / n; await send('touchMove'); await wait(STEP); } };
const lift = async () => { if (touch.down) { touch.down = false; await send('touchEnd'); } await wait(STEP); };
const picture = async (name) => page.screenshot({ path: path.join(out, `${String(++shot).padStart(2, '0')}-${name.replace(/\W+/g, '-')}.png`) });
const say = (s) => console.log(`${(played / 1000).toFixed(1).padStart(6)} s  ${s}`);
const lands = async () => { let s = await see(); for (let i = 0; i < 180 && !s.g; i++) s = await wait(STEP); return s; };
/** one hop to x: a short drag that way, a flick up, let go when his drift will do the rest; `twice`: and again in the air */
async function hop(x, twice = false) {
  let s = await see();
  const d = x > s.x ? 1 : -1, far = Math.abs(x - s.x) > 14;
  await down();
  if (far) await drag(24 * d, 0, 34);
  await drag(far ? 4 * d : 0, -56, 51);
  for (let k = 0; k < 120; k++) {
    const was = s.x; s = await wait(STEP);
    if (twice && k === 11) { await drag(0, 30, STEP); await drag(0, -56, 51); }
    if (far && k > 0 && (x - s.x - ((s.x - was) / 0.017) * 0.06) * d < 6) break;
    if (s.g && k > 8) break;
  }
  await lift();
  return lands();
}
// (a stone in his way, or a hollow's edge: he stops at it, looks, and hops)
async function walk(x, near = 16, over = 0) {
  let s = await see(), stuck = 0;
  if (Math.abs(x - s.x) < near) return s;
  const d = x > s.x ? 1 : -1;
  await down(); await drag(40 * d, 0, 34);
  for (let i = 0; i < 900; i++) { const was = s.x; s = await wait(STEP); stuck = s.x === was ? stuck + 1 : 0; if ((x - s.x) * d < near) break; if (stuck === 6 && over < 4) { await lift(); await wait(react); await hop(s.x + 90 * d); return walk(x, near, over + 1); } if (stuck > 60) { say(`STUCK at ${s.x}, ${s.y} on the way to ${x}`); break; } }
  await lift();
  return wait(68);
}
const LIMIT = 8 * 60_000;

/** the cross stone's mood and whether the right one stirs, as the page has them */
const minds = (row, cross, right) => page.evaluate(([row, cross, right]) => { const q = window.__toy.engine().pieces.find((r) => r.kind === 'climbStones'), a = q.runs[row][cross], b = q.runs[row][right], u = b.stir - 0.35; return { mood: a.mood ?? 'asleep', phase: a.phase, stirs: u > 0 && u < 0.9 }; }, [row, cross, right]);
async function fooled(w, lie, stone, at) {
  const t0 = played, since = () => ((played - t0) / 1000).toFixed(1), tries = has('easy') ? 1 : 2, side = lie.x > (w.x0 + w.x1) / 2 ? -90 : 90, floor = (await see()).y, hp = (await see()).hp;
  let s, m, lows = 0;
  say(`${at}: two stones, one to each side of him. The cross one: ${(await minds(w.row, lie.stone, lie.right.stone)).mood}`);
  for (let n = 1; n <= tries; n++) {
    s = await walk(lie.x + side); await wait(react); m = await minds(w.row, lie.stone, lie.right.stone);
    say(`  +${since()} s  he stands by the wrong one, try ${n}: it is ${m.mood}`); await picture(`${at} try ${n} near`);
    for (let k = 0; k < 6; k++) { s = await hop(lie.x); if (Math.abs(s.y - lie.y) <= 5) break; }
    if (Math.abs(s.y - lie.y) > 5) { say('  he does not get up on it'); return s; }
    await wait(250); m = await minds(w.row, lie.stone, lie.right.stone); say(`  +${since()} s  he is on it: ${m.mood}, ${m.phase}`); await picture(`${at} try ${n} on it`);
    // (he looks for the next one, sees there is none, and gets down again; or it goes from under him)
    await wait(700); s = await see(); if (Math.abs(s.y - lie.y) <= 5) await hop(lie.x + side * 1.6);
    s = await lands(); lows = Math.max(lows, s.y - lie.y); say(`  +${since()} s  down again, ${s.y - lie.y} px, ${s.hp} hearts`); await wait(350); await picture(`${at} try ${n} down`);
  }
  for (let i = 0; i < 100 && !(m = await minds(w.row, lie.stone, lie.right.stone)).stirs; i++) await wait(50);
  await wait(250); say(`  +${since()} s  the right one ${m.stirs ? 'stirs' : 'DOES NOT STIR within 5 s'}`); await picture(`${at} the right one stirs`);
  await wait(react);
  for (let k = 0; k < 8; k++) { s = await walk(stone.x + (stone.x > (w.x0 + w.x1) / 2 ? -90 : 90)); await wait(react / 2); s = await hop(stone.x); if (Math.abs(s.y - stone.y) <= 5) break; }
  say(`  +${since()} s  RIGHT AGAIN: on the right stone, ${hp - s.hp} hearts lost, never further down than ${lows} px${s.y > floor + 5 ? ', and a storey lower' : ''}`); await picture(`${at} right again`);
  return s;
}

/** up one wall by its stones; where the next is out of a hop's reach, by the nose */
async function stones(w, name) {
  let s = await see(), storey = -1;
  const top = w.floors[w.floors.length - 1];
  while (s.y > top + 4) {
    if (played > LIMIT) return false;
    const k = w.floors.findIndex((y, i) => s.y <= y + 4 && s.y > (w.floors[i + 1] ?? -1e9) + 4), over = w.floors[k + 1], foot = Math.abs(s.y - w.floors[k]) < 5;
    if (k > storey && foot) { storey = k; say(`${name}, storey ${k + 1}  (${s.hp} hearts)`); if (k % 3 === 0) await picture(`${name} storey ${k + 1}`); }
    await wait(react);
    const nose = w.noses.find((n) => n.y < w.floors[k] && n.y > over), onNose = nose && Math.abs(s.y - nose.y) < 5 && Math.abs(s.x - nose.x) < 90;
    if (onNose) {
      const next = w.places.filter((q) => q.y > over && q.y < nose.y - 200)[0], x = next ? next.x : nose.x + (nose.x - w.x0 < 250 ? 120 : -140);
      for (let i = 0; i < 260 && (s = await wait(STEP)).g; i++) if (i === 80) await picture(`${name} nose`);
      const d = x > s.x ? 1 : -1;
      await down(); await drag(34 * d, 0, 34);
      for (let i = 0; i < 150; i++) { s = await wait(STEP); if (touch.down && (x - s.x) * d < 8) await lift(); if (s.g && i > 3) break; }
      await lift(); s = await lands();
      if (s.y > (next ? next.y : over) + 5) { misses++; say(`the sneeze: down at ${s.x}, ${s.y}`); }
      continue;
    }
    const up = w.places.filter((q) => q.y < s.y - 8 && q.y > over)[0], stone = up && s.y - up.y <= 95 ? up : null;
    let to = stone ? { x: stone.x, y: stone.y } : s.y - over <= 95 ? { x: Math.min(Math.max(s.x, w.x0 + 45), w.x1 - 45), y: over } : nose;
    if (!to) { say(`nothing over him at ${s.x}, ${s.y}`); return false; }
    // (`--wrong`: he is fooled at a stone that hides what it is, as often as it takes for the right one to stir; and only then goes the right way)
    const lie = has('wrong') && foot && stone && (w.cross ?? []).find((q) => q.right.stone === stone.stone && q.right.place === stone.at && !q.done);
    if (lie) { lie.done = true; s = await fooled(w, lie, stone, `storey ${k + 1 + (w.row ? 6 : 0)}`); continue; }
    if (foot && to.y !== over) { const side = [to.x - 90, to.x + 90].filter((x) => x > w.x0 + 34 && x < w.x1 - 34).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x)); if (side.length) s = await walk(side[0]); }
    if (stone) for (let i = 0; i < 90 && s.g; i++) { const [phase, at] = s.runs[w.row][stone.stone]; if (phase === 'rest' && at === stone.at) break; s = await wait(50); }
    if (!s.g) { s = await lands(); misses++; say(`it went from under him: down at ${s.x}, ${s.y}`); continue; }
    s = await hop(to.x);
    if (Math.abs(s.y - to.y) > 5) { misses++; say(`missed ${to.x}, ${to.y}: down at ${s.x}, ${s.y} (${s.hp} hearts)`); }
  }
  return true;
}
/** up behind one wall by its stair, a storey at a time; where there is none, by the stones' side */
async function stair(w, name) {
  const wall = w.x0 - 26, left = Math.min(...w.steps.map((q) => q.x0));
  let s = await see();
  for (let k = 0; k + 1 < w.floors.length; k++) {
    const pegs = w.steps.filter((q) => q.x1 - q.x0 === 44 && q.y < w.floors[k] && q.y > w.floors[k + 1]).sort((a, b) => b.y - a.y);
    if (!pegs.length) { s = await walk(w.x0 + 100); if (!(await stones({ ...w, floors: w.floors.slice(k, k + 2) }, name))) return false; s = await see(); if (k + 2 < w.floors.length) s = await walk(wall - 40); continue; }
    say(`${name}, stair of storey ${k + 1}  (${s.hp} hearts)`);
    for (const [i, q] of pegs.entries()) {
      const mid = (q.x0 + q.x1) / 2, far = mid < (left + wall) / 2, y = pegs[i + 1] ? (q.y - (pegs[i + 1].y - q.y) * -0.5) : w.floors[k + 1];
      for (let t = 0; ; t++) {
        if (t > 6 || played > LIMIT) { say(`the stair: he does not get past ${mid}, ${q.y}`); return false; }
        if (Math.abs(s.y - q.y) > 5) { s = await walk(mid + (far ? 8 : -8), 12); await wait(react); s = await hop(mid); if (Math.abs(s.y - q.y) > 5) { misses++; continue; } }
        await wait(react); s = await hop(far ? mid + 70 : i + 1 < pegs.length ? mid - 75 : wall - 40);
        if (s.y < q.y - 20 && Math.abs(s.y - y) < 12) break;
        misses++;
      }
    }
  }
  return true;
}

const [A, B] = M.walls, climb = has('stair') ? stair : stones, yA = B.floors[0], topB = B.floors[B.floors.length - 1];
let s = await see(), ok = true;
await picture('start');
if (from === 'foot') {
  s = await walk(A.x0 + 60); say('in under the wall'); await picture('under the wall');
  for (let i = 0; i < 6 && s.y > A.floors[0] + 4; i++) { await wait(react); s = await hop(A.x0 + 122); }
}
if (from === 'foot' || from === 'nose') { if (has('stair') && from === 'foot') await walk(A.x0 - 100); ok = await climb(from === 'nose' ? { ...A, floors: A.floors.slice(-2) } : A, 'the first wall'); }
if (ok && (from === 'foot' || from === 'nose' || from === 'garden')) {
  say('out in the garden'); s = await walk(M.sills[0].x0 - 270); await picture('the garden');
  const last = M.sills[M.sills.length - 1];
  for (let i = 0; i < 40 && played < LIMIT; i++) {
    s = await see();
    const on = M.sills.findIndex((q) => s.x >= q.x0 - 12 && s.x <= q.x1 + 12);
    if (s.y > yA + 300) {
      say('down in the garden, on to the vine'); s = await walk(last.x1 + 185, 10); const vine = await page.evaluate((x) => window.__toy.engine().currentStage.vines.map((v) => v.x).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0], s.x);
      s = await walk(vine, 10); await down(); await drag(0, -50, 51); for (let k = 0; k < 400 && (s = await wait(STEP)).y > yA + 2; k++); await lift(); await hop(vine + 90); continue;
    }
    if (s.y <= yA + 60 && s.x > last.x1 + 60) break;
    s = await walk((on >= 0 ? M.sills[on].x1 : M.sills[0].x0 - (M.sills[1].x0 - M.sills[0].x1)) - 16, 12); await wait(react);
    const next = M.sills[on + 1]; s = await hop(next ? (next.x0 + next.x1) / 2 : last.x1 + 300, true);
    if (on === 2) await picture('the sills');
    if (s.y > yA + 100) { misses++; }
  }
}
if (ok) {
  say('the second wall'); s = await see();
  if (!has('stair') && s.x < B.x0) s = await walk(B.x0 + 60);
  ok = await climb({ ...B, floors: B.floors.filter((y) => y <= s.y + 5) }, 'the second wall');
}
s = await see(); ok = ok && s.y <= topB + 4;
say(ok ? `THE TOP. Missed ${misses}, ${s.hp} hearts` : `NOT AT THE TOP: at ${s.x}, ${s.y}, missed ${misses}, ${s.hp} hearts`); await picture('the end');
if (ok && has('ride')) {
  // (up to the gate, and the bird does the rest: a picture every half second of its way, and how long it was)
  const bird = await page.evaluate(() => window.__toy.engine().currentStage.greatBird?.x ?? window.__toy.engine().currentStage.exit.x);
  const phase = () => page.evaluate(() => { const q = window.__toy.engine().pieces.find((r) => r.kind === 'greatBird'); return q?.exitHolds() ? 'flies' : 'waits'; });
  s = await walk(bird - 210); await wait(700); await picture('ride asleep');
  await down(); await drag(40, 0, 34);
  let t0 = -1; for (let i = 0; i < 400 && t0 < 0; i++) { s = await wait(STEP); if ((await phase()) === 'flies') t0 = played; }
  await lift();
  if (t0 < 0) { say(`the bird does not take him: he is at ${s.x}, ${s.y}`); ok = false; }
  // (every half second; and while she turns, every other frame the game draws, or a flicker is never seen)
  const turning = () => page.evaluate(() => { const n = window.__toy.engine().pieces.find((r) => r.kind === 'greatBird')?.now; return !!n && n.phase === 'fly' && n.side > 0 && n.side < 1; });
  for (let last = -1e9; t0 >= 0 && played - t0 < 12_000; ) {
    const at = played - t0, turn = await turning();
    if (turn || at - last >= 500) { await picture(`${turn ? 'turn' : 'ride'} ${(at / 1000).toFixed(2)}`); if (!turn) last = at; }
    s = await wait(turn ? 68 : 34);
  }
  if (t0 >= 0) say(`the ride: ${((played - t0) / 1000).toFixed(1)} s on, he is at ${s.x}, ${s.y}`);
}
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 5));
await browser.close(); server.close();
process.exit(ok && !errors.length ? 0 : 1);
