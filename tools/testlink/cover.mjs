// tapeplay.mjs that also WRITES DOWN, every frame, where Dot's card, Dot and he are on the page (cov.json; ENG-W5T, 12-23): for "how many
// frames does a card lie on him". AT=1700,1736: a still at those frames. DOOR=1: a still each half second after the door. MAXF=n: stop there.
// TELE=900: put 900 px before the door with the goal met (a rolled stage whose tape does not fit). The counts: card-count.py in
// reference/qa-reports/ENG-W5T. A row: [frame, card box or null, Dot's box or null, his x, his feet y, zoom, state, words, door reached,
// his width, height, card on what is live, card on what it is about, his world x, y]
// TAPE-31: play a listed stage to the exit on the BUILT page, frame for frame as the engine proved it can be finished.
//   node tools/testlink/tapeplay.mjs <stage> <normal|easy> <layout N> <up|side> <dist folder> <out folder>
// 1. headless (tapeTrack.ts): the roll Play builds for ?layout=N, the way found by the finish probe, played from the spawn through the
//    game's own InputEngine: the tape (one Pad a frame) and the track (his x, y every 30 frames);
// 2. the built page (the dist folder served on a local port, as smoke.mjs does; relative paths, as build.py builds it), opened at
//    ?autostart=1&level=<stage>&layout=N&lessons=off on Playwright's fake clock, upright 390x844 or sideways 844x390. The game's own loop
//    runs (the fake clock moves it); each of the engine's own update steps is given the tape's next frame first, on the page's own
//    InputEngine (the one TouchController.tsx drives for a thumb: triggerTouchMove / triggerTouchUp / releaseTouchUp / triggerTouchClimb,
//    the same calls RealPlay.useRealInput made headless), so a frame the loop holds (a hitstop, a pause) takes no thumbs;
//    every 30 steps his x, y is held to the track: the first drift over 8 px stops the run, both tracks printed;
// 3. it ends at the exit door (the engine's own exitTotemReached): hearts and lives lost (the engine's statHeartsLost / statLivesLost),
//    (`CARDS=1`: also cards.json, Dot's card on the page frame by frame as it changes, with the one-screen room he is in; no stills. `SAVE=file`: a JSON
//    of localStorage keys to start on, e.g. a save that has played the levels before)
//    frames, game seconds, a still every ~3 game seconds and the last one, in the out folder (result.json). Exit 0 only at the door.
// The page's engine is found through React's own tree (the built page has no test hook; no game code is changed for this tool).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const [stage, setting, layoutArg, orient, distArg, outArg] = process.argv.slice(2);
if (!stage || !['normal', 'easy'].includes(setting) || !['up', 'side'].includes(orient) || !distArg || !outArg) {
  console.error('usage: node tools/testlink/tapeplay.mjs <stage> <normal|easy> <layout N> <up|side> <dist folder> <out folder>');
  process.exit(2);
}
const layout = Number(layoutArg);
const dist = path.resolve(distArg);
const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });
const DRIFT_MAX = 8;
const STILL_EVERY = 90; // (frames: ~3 game seconds)
const WORLD = Number(stage.split('-')[0]);

// 1. the tape (made once per stage, setting and layout; both orientations play the same one)
const tapeFile = path.join(path.dirname(out), `tape-${stage}-${setting}-${layout}.json`);
if (!fs.existsSync(tapeFile)) {
  const r = spawnSync('npx', ['tsx', path.join(here, 'tapeTrack.ts'), stage, setting, String(layout), tapeFile], { cwd: repo, stdio: 'inherit' });
  if (r.status !== 0) { console.error('tapeplay: no tape (headless run did not reach the door)'); process.exit(1); }
}
const tape = JSON.parse(fs.readFileSync(tapeFile, 'utf8'));
// (TELE=<px>: put this far before the door with the goal met, and he runs to it: a stage whose tape does not fit the page's layout)
const TELE = +(process.env.TELE ?? 0);
if (TELE) { tape.tape = Array(900).fill('R'); tape.frames = 900; tape.track = [{ f: 0, x: 0, y: 0 }]; }

// 2. the built page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html?autostart=1&level=${stage}&layout=${layout}&lessons=off`;

const viewport = orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
// (the setting, and the world's arrival scene seen: the stage opens straight into play, as a player who has met World `WORLD` gets it)
await ctx.addInitScript(({ setting, world, save }) => {
  try {
    localStorage.setItem('sloth_difficulty', setting);
    localStorage.setItem(`sloth_story_w${world}`, '1');
    for (const [k, v] of Object.entries(save)) localStorage.setItem(k, v);
  } catch { /* */ }
}, { setting, world: WORLD, save: process.env.SAVE ? JSON.parse(fs.readFileSync(process.env.SAVE, 'utf8')) : {} });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.UTC(2026, 11, 4, 12);
await page.clock.install({ time: T0 });
await page.clock.pauseAt(T0 + 1000);
await page.goto(url, { timeout: 120000 });

// the engine, found through React's tree: the ref whose current has a player, a stage and an update
const FIND = () => {
  const root = document.getElementById('root');
  const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$'));
  if (!key) return false;
  const seen = new Set();
  const stack = [root[key]];
  while (stack.length) {
    const f = stack.pop();
    if (!f || seen.has(f)) continue;
    seen.add(f);
    let h = f.memoizedState;
    for (let n = 0; h && typeof h === 'object' && n < 400; n++, h = h.next) {
      const v = h.memoizedState;
      const c = v && typeof v === 'object' && 'current' in v ? v.current : null;
      if (c && c.player && c.currentStage && typeof c.update === 'function' && c.input) { window.__tapeEngine = c; return true; }
    }
    stack.push(f.child, f.sibling);
  }
  return false;
};
// (load: the files arrive on the real clock, the game moves on the fake one)
let found = false;
for (let t0 = Date.now(); Date.now() - t0 < 180000 && !found; ) {
  await page.clock.runFor(250);
  await sleep(250);
  found = await page.evaluate(FIND);
}
if (!found) { console.error('tapeplay: no engine on the page'); await page.screenshot({ path: path.join(out, 'noengine.jpg'), type: 'jpeg', quality: 60 }); process.exit(1); }
// (his start: the stage live, Pokey at rest at the spawn, the start's steer pause over)
let ready = null;
for (let i = 0; i < 120; i++) {
  await page.clock.runFor(250);
  await sleep(100);
  ready = await page.evaluate(() => {
    const e = window.__tapeEngine;
    const p = e.player;
    return { running: !!e.isRunning, paused: !!e.isPaused, grounded: !!p.grounded, vx: p.vx, x: p.x, y: p.y, t: e.gameTime, grace: e.inputGrace, plays: e.currentStage?.gen2?.seed ?? null };
  });
  if (ready.running && !ready.paused && ready.grounded && Math.abs(ready.vx) < 1 && ready.t > 0.6 && ready.grace <= 0) break;
}
if (ready.t >= tape.startT) { console.error(`tapeplay: the page was ready only at game ${ready.t.toFixed(2)} s, past the tape's start ${tape.startT} s`); process.exit(1); }
const startDrift = Math.max(Math.abs(ready.x - tape.track[0].x), Math.abs(ready.y - tape.track[0].y));
console.log(`page ready at game ${ready.t.toFixed(2)} s: Pokey (${ready.x.toFixed(1)}, ${ready.y.toFixed(1)}), headless start (${tape.track[0].x}, ${tape.track[0].y}), drift ${startDrift.toFixed(1)} px`);

// the tape, given to the engine's own update steps
await page.evaluate(({ tape, track, put, every, max, startT, cards, tele, say }) => {
  const e = window.__tapeEngine;
  const inp = e.input;
  const T = (window.__tape = { started: false, f: 0, last: { dir: 0, climb: 0, jump: false }, track: [], drift: null, done: false, heart0: e.statHeartsLost ?? 0, life0: e.statLivesLost ?? 0, t0: e.gameTime, pauses: 0 });
  const at = new Map(track.map((q) => [q.f, q]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const upd = e.update.bind(e);
  e.update = (dt) => {
    // what the last frame showed: the card, Dot, him (screen px)
    { const p = e.player, c = e.camera, z = innerWidth / c.viewportWidth, S = (window.__cov ??= []), box = (q) => { if (!q || getComputedStyle(q).visibility === 'hidden' || +getComputedStyle(q).opacity < 0.3) return null; const b = q.getBoundingClientRect(); return b.width ? [b.left, b.top, b.right, b.bottom].map(Math.round) : null; };
      const root = document.querySelector('.dg-root'), on = root && !root.hasAttribute('data-off') || root?.dataset.off !== '1';
      const card = box(document.querySelector('.dg-bub.in')), perch = box(document.querySelector('.dg-perch.on')), dot = perch ?? (on && document.querySelector('.dg-dot.on') ? box(document.querySelector('.dg-dot .dg-spr')) : null);
      const over = (bs) => !!card && (bs ?? []).some((b) => (b.x0 - c.x) * z < card[2] && (b.x1 - c.x) * z > card[0] && (b.y0 - c.y) * z < card[3] && (b.y1 - c.y) * z > card[1]);
      const x = (p.x - c.x) * z, y = (p.y - c.y) * z;
      // (World 5's moonflowers: each head and each step but his own, a leap and a half round him: known here by the stage's data, on any build)
      const moon = []; for (const m of e.w5?.moon?.moons ?? []) { if (m.follow) continue; const k = m.size ?? 1; if (Math.abs(m.x - p.x) < 435) moon.push({ x0: m.x - 60 * k, x1: m.x + 60 * k, y0: m.y - 205 * k, y1: m.y - 75 * k }); for (const q of m.steps) { const d = Math.abs(q.x - p.x); if (d < 435 && !(d < q.w / 2 + 12 && Math.abs(q.y - p.y) < 48)) moon.push({ x0: q.x - q.w / 2, x1: q.x + q.w / 2, y0: q.y - 20, y1: q.y + 14 }); } }
      S.push([T.f, card, dot, Math.round(x), Math.round(y), +z.toFixed(3), p.climbing ? 'climb' : p.isVineSwinging ? 'swing' : p.hanging ? 'hang' : p.swim ? 'swim' : p.grounded ? 'ground' : 'air', card ? document.querySelector('.dg-bub.in').textContent.replace(/^(Dot|Pokey)(\+\d+)?|Tap here when.*$|Skip tips$/g, '').slice(0, 60) : '', !!e.exitTotemReached, Math.round(p.width), Math.round(p.height), over(e.guideDangers), over(e.guideWants) || over(e.guideKeep), Math.round(p.x), Math.round(p.y), over(moon)]); }
    if (T.done || T.drift) return upd(dt);
    // (the tape starts at the stage clock the headless run started at, tapeTrack.ts START_T; no thumbs before it)
    if (!T.started) {
      if (e.gameTime < startT - 1e-6) return upd(dt);
      T.started = true;
      if (tele) { const q = e.player, st = e.currentStage; st.config.targetCount = 0; q.x = st.exitTotemX - tele; q.y = st.exitTotemY; q.vx = q.vy = 0; if (say) e.sayHint ? e.sayHint(say) : 0; }
      T.t0 = e.gameTime;
      T.heart0 = e.statHeartsLost ?? 0;
      T.life0 = e.statLivesLost ?? 0;
    }
    const p = e.player;
    // (put past a puzzle room, as the player who made the tape was: botTape.ts `put`)
    for (const q of put) if (q.f === T.f) { Object.assign(p, { x: q.x, y: q.y, vx: 0, vy: 0, grounded: true }); e.checkpoint = { x: q.x, y: q.y }; T.put = (T.put ?? 0) + 1; }
    const h = at.get(T.f);
    if (T.f % every === 0 || h) {
      const pt = { f: T.f, x: r1(p.x), y: r1(p.y) };
      T.track.push(pt);
      if (h) {
        const d = Math.max(Math.abs(pt.x - h.x), Math.abs(pt.y - h.y));
        pt.d = r1(d);
        if (d > max) { T.drift = { f: T.f, page: pt, headless: h, d: r1(d) }; return upd(dt); }
      }
    }
    const s = tape[T.f] ?? '';
    const L = s.includes('L'), R = s.includes('R'), U = s.includes('U'), D = s.includes('D'), J = s.includes('J'), P = s.includes('P');
    const last = T.last;
    const dir = L && !R ? -1 : R && !L ? 1 : 0;
    if (dir !== last.dir) inp.triggerTouchMove(dir > 0 ? 'right' : dir < 0 ? 'left' : 'none');
    const climb = D ? 1 : U && !J && !P ? -1 : 0;
    if (climb !== last.climb) inp.triggerTouchClimb(climb);
    if (P) inp.triggerTouchUp(0);
    else if (last.jump && !J) inp.releaseTouchUp();
    T.last = { dir, climb, jump: J || P };
    upd(dt);
    T.f++;
    if (cards) {
      const q = document.querySelector('.dg-bub.in'), t = q ? q.textContent.trim() : '', room = e.w5?.rooms?.at ?? null, L = (T.cards ??= []), was = L[L.length - 1];
      if (!was || was.t !== t || was.room !== room) L.push({ f: T.f, t, room, x: Math.round(p.x), y: Math.round(p.y) });
    }
    if (e.exitTotemReached) { T.done = true; T.track.push({ f: T.f, x: r1(e.player.x), y: r1(e.player.y), door: true }); }
  };
}, { tape: tape.tape, track: tape.track, put: tape.put ?? [], every: 30, max: TELE ? 1e9 : DRIFT_MAX, tele: TELE, say: process.env.SAY ?? '', startT: tape.startT, cards: !!process.env.CARDS });

const state = () => page.evaluate(() => {
  const T = window.__tape, e = window.__tapeEngine;
  return { f: T.f, done: T.done, drift: T.drift, paused: !!e.isPaused, running: !!e.isRunning, hearts: (e.statHeartsLost ?? 0) - T.heart0, lives: (e.statLivesLost ?? 0) - T.life0, secs: e.gameTime - T.t0, x: e.player.x, y: e.player.y };
});
const stills = [];
const AT = (process.env.AT ?? '').split(',').filter(Boolean).map(Number);
const shoot = async (name) => { if (!process.env.STILLS && !AT.length) return; const f = path.join(out, name); await page.screenshot({ path: f, type: 'jpeg', quality: 55 }); stills.push(name); };
let s = await state();
let nextStill = 0, stuck = 0, lastF = -1;
const wall = Date.now();
while (!s.done && !s.drift) {
  // (a tape whose player did not get in, at a sealed door say, ends with it)
  if (!tape.reached && s.f >= tape.frames) break;
  if (process.env.STILLS && s.f >= nextStill) { await shoot(`f${String(s.f).padStart(5, '0')}.jpg`); nextStill = (Math.floor(s.f / STILL_EVERY) + 1) * STILL_EVERY; }
  // (near the end, a frame at a time, so the last still is the door's own frame)
  const left = tape.frames - s.f;
  const nx = AT.find((q) => q > s.f), gap = nx === undefined ? Infinity : nx - s.f;
  await page.clock.runFor(gap <= 45 ? 34 : left > 45 ? (gap < 90 ? 500 : 1000) : 34);
  s = await state();
  if (AT.includes(s.f)) await page.screenshot({ path: path.join(out, `at${String(s.f).padStart(5, '0')}.png`) });
  if (s.f === lastF) { if (++stuck > 40) break; } else stuck = 0;
  lastF = s.f;
  if (s.paused) {
    // (a pause the game made by itself: a find's note, a menu: counted and resumed as a thumb would)
    await page.evaluate(() => { window.__tape.pauses++; });
  }
  if (s.f > tape.frames + 300 || s.f > +(process.env.MAXF ?? 1e9)) break;
}
await shoot(`last-f${String(s.f).padStart(5, '0')}.jpg`);
// (and one game second after the door: where the camera has got to, the door frame's own camera may still be on its way)
for (let k = 0; s.done && k < 9; k++) { await page.clock.runFor(500); if (process.env.DOOR) await page.screenshot({ path: path.join(out, `door-${((k + 1) / 2).toFixed(1)}s.png`) }); }
const T = await page.evaluate(() => window.__tape);
fs.writeFileSync(path.join(out, 'hop.json'), JSON.stringify(await page.evaluate(() => window.__hop ?? [])));
fs.writeFileSync(path.join(out, 'cov.json'), JSON.stringify(await page.evaluate(() => window.__cov)));
const result = {
  stage, setting, layout, seed: tape.seed, orient, viewport, reached: !!s.done, frames: s.f, headlessFrames: tape.frames, gameSeconds: Math.round(s.secs * 10) / 10,
  heartsLost: s.hearts, livesLost: s.lives, maxDrift: Math.max(0, ...T.track.filter((q) => q.d !== undefined).map((q) => q.d)),
  drift: s.drift, sealed: !s.done && !s.drift && !tape.reached && s.f >= tape.frames, put: tape.put ?? [], hang: !s.done && !s.drift && (tape.reached || s.f < tape.frames) ? `stopped at frame ${s.f} of ${tape.frames} (${stuck > 40 ? 'no frames for 40 steps' : 'past the tape'}), paused ${s.paused}, running ${s.running}` : null,
  startDrift: Math.round(startDrift * 10) / 10, pageErrors: errors, stills, wallSeconds: Math.round((Date.now() - wall) / 1000), track: T.track,
};
if (T.cards) fs.writeFileSync(path.join(out, 'cards.json'), JSON.stringify(T.cards));
fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(result, null, 1));
console.log(`${stage} ${setting} layout ${layout} (seed ${tape.seed}) ${orient}: ${tape.put?.length ? `PUT PAST ${tape.put.length} puzzle rooms, not played; ` : ''}${result.reached ? 'DOOR REACHED' : 'NOT reached'} frame ${s.f}/${tape.frames}, ${result.gameSeconds} game s, hearts lost ${s.hearts}, lives lost ${s.lives}, max drift ${result.maxDrift} px${s.drift ? `, DRIFT ${s.drift.d} px at frame ${s.drift.f}: page (${s.drift.page.x}, ${s.drift.page.y}) headless (${s.drift.headless.x}, ${s.drift.headless.y})` : ''}${result.sealed ? ', the tape ends here: its player did not get in either' : ''}${result.hang ? `, HANG: ${result.hang}` : ''}${errors.length ? `, ${errors.length} page errors` : ''}`);
if (s.drift) {
  console.log('  frame   page x,y            headless x,y');
  const H = new Map(tape.track.map((q) => [q.f, q]));
  for (const q of T.track.slice(-8)) { const h = H.get(q.f); console.log(`  ${String(q.f).padStart(5)}   ${q.x}, ${q.y}`.padEnd(30) + (h ? `${h.x}, ${h.y}` : '')); }
}
await browser.close();
server.close();
process.exit(result.reached ? 0 : 1);
