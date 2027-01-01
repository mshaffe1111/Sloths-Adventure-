/**
 * Perf harness: plays the same spots in one build of the game and records, for every frame, what the canvas was asked to do.
 *
 *   node tools/perf/run.mjs <name> <worktree dir> <port> <out dir> [scenario,scenario...] [port|land]
 *
 * Setup (one worktree per build, sharing node_modules):
 *   git worktree add --detach /home/user/perfwt/v6 192cd165 && ln -s $PWD/node_modules /home/user/perfwt/v6/node_modules
 * It starts `npx vite --port <port>` in the worktree itself and stops it at the end.
 *
 * Each scenario (the control test with ?ctest=1&mix=14 / &mix=8, and stages through window.__play) is opened upright 400x880 at
 * deviceScaleFactor 3 and sideways 880x400. Pokey is teleported to evenly spaced standing spots along the stage and pinned there;
 * at each spot, after a settle, three passes:
 *   time   nothing wrapped: render() CPU ms on the real clock, and render+flush (a 1-pixel read that waits for the raster)
 *   count  Canvas 2D wrapped (instrument.js): every call counted per call site and per layer of Engine.render
 * The game runs on Playwright's fake clock (frames only advance when told), so the frame governor never sees a slow frame and the
 * picture stays at q0; quality is forced to 0 at every spot anyway. Requests to script.google.com are blocked.
 * Writes <out dir>/<name>.json; call sites are mapped back to the .ts source through Vite's inline source maps.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { flightSpots, setAloft } from './flight.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
// (playwright is installed globally in the container: require() finds it through NODE_PATH, an ESM import does not)
const { chromium } = require('playwright');
const { SourceMapConsumer } = require(path.join(here, '..', '..', 'node_modules', 'source-map-js'));

const [name, dir, portStr, outDir, scenArg, orientArg] = process.argv.slice(2);
const port = Number(portStr);
const SCENARIOS = [
  { id: 'ctest-mix14', stage: '1-2', q: 'ctest=1&mix=14', spots: 14 },
  { id: 'ctest-mix8', stage: '1-2', q: 'ctest=1&mix=8', spots: 14 },
  ...['1-1', '1-3', '2-1', '3-2', '4-1', '5-1', '6-1', '7-1'].map((s) => ({ id: s, stage: s, q: '', spots: 8 })),
];
// (any other stage id given on the command line is played like the stages above, a secret one, S-1, too)
for (const id of (scenArg || '').split(',')) if (/^(\d+|S)-\d+$/.test(id) && !SCENARIOS.some((s) => s.id === id)) SCENARIOS.push({ id, stage: id, q: '', spots: 8 });
// '<stage>-sky' (R-165.649): the same stage with its glowworm SKY awake. The first spot is the sky's lip, held there until the sky has
// woken and the camera stands at its widest look (upright pulled out, sideways looking up: the frame where the art is drawn smallest);
// the rest are the footings on the way down under the woken roof (any stage whose dark names a sky; none: the scenario fails)
for (const id of (scenArg || '').split(',')) if (/^\d+-\d+-sky$/.test(id) && !SCENARIOS.some((s) => s.id === id)) SCENARIOS.push({ id, stage: id.replace(/-sky$/, ''), q: '', spots: 8, sky: true });
// '<stage>-falls' (ENG-47DRAW): the same stage played at each of its painted falls' feet (st.cascades: the middle of the fall, his feet on
// the floor nearest the fall's foot under it), where the fall, its spray and the basin are all in view; a stage with no falls fails
for (const id of (scenArg || '').split(',')) if (/^\d+-\d+-falls$/.test(id) && !SCENARIOS.some((s) => s.id === id)) SCENARIOS.push({ id, stage: id.replace(/-falls$/, ''), q: '', spots: 8, falls: true });
// '<stage>-wet' (ENG-W6A): the same stage once all that moves its sea is done: the sea at its last mark, clear, and he in it, along its whole length, a little under its
// top and half way down in turn. A tide's level played dry is half of it: 6-4's way home painted a third more than its way out and nothing said so. A stage with no sea fails
for (const id of (scenArg || '').split(',')) if (/^\d+-\d+-wet$/.test(id) && !SCENARIOS.some((s) => s.id === id)) SCENARIOS.push({ id, stage: id.replace(/-wet$/, ''), q: '', spots: 8, wet: true });
const RUN = SCENARIOS.filter((s) => !scenArg || scenArg.split(',').includes(s.id));
// PERF_Q=2 measures the lightest picture (q2, canvas at 1x CSS) instead of q0
const QUALITY = Number(process.env.PERF_Q || 0);
const ORIENTS = [
  { id: 'port', viewport: { width: 400, height: 880 } },
  { id: 'land', viewport: { width: 880, height: 400 } },
].filter((o) => !orientArg || o.id === orientArg);
const SETTLE_MS = 1500, COUNT_FRAMES = 8;
// PERF_TIME_FRAMES=0 skips the timing pass (the draw check only counts); PERF_SPOTS=n plays n spots per scenario
const TIME_FRAMES = Number(process.env.PERF_TIME_FRAMES ?? 20);
const SPOTS = Number(process.env.PERF_SPOTS || 0);
// PERF_LAYOUT=n plays a LISTED stage's n-th proven layout (its list's seed number n mod length) instead of the gate's (off by default:
// unset, the stage is started as window.__play(id) always was, which leaves the layout number unset, and a listed stage then builds its
// list's seed number 1, gen2/seedList.ts playSeedFor; the ?layout= in the address is not read by __play). The list is fetched first, on
// the real clock, so the play draws from it and not from the stand-in: `PERF_LAYOUT=5 DRAWCHECK_SCENARIOS=3-1-sky node tools/perf/drawcheck.mjs`
const LAYOUT = process.env.PERF_LAYOUT === undefined || process.env.PERF_LAYOUT === '' ? null : Math.abs(Number(process.env.PERF_LAYOUT) | 0);

const log = (...a) => console.log(`[${name} ${new Date().toISOString().slice(11, 19)}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startVite() {
  const p = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  for (let i = 0; i < 120; i++) {
    await sleep(500);
    if (/Local:|ready in/.test(out)) return p;
  }
  throw new Error('vite did not start: ' + out);
}

async function playOne(browser, scen, orient) {
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript({ path: path.join(here, 'instrument.js') });
  await ctx.addInitScript(`Object.assign(window.__perf, { flightSpots: ${flightSpots}, setAloft: ${setAloft} });`);
  // PERF_BOOT=/tools/engine/<boot>.ts [PERF_BOOT_GLOBALS='{"__X_SLOT":"3-3"}']: a toy row's page boot, imported before the game's entry
  // (the stills' route: tools/engine/rootshoot.mjs), so a piece's toy row is draw-checked under a lent slot before its level exists
  if (process.env.PERF_BOOT) {
    if (process.env.PERF_BOOT_GLOBALS) await ctx.addInitScript((gl) => Object.assign(globalThis, gl), JSON.parse(process.env.PERF_BOOT_GLOBALS));
    await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => {
      const resp = await r.fetch();
      r.fulfill({ response: resp, body: `import "${process.env.PERF_BOOT}";\n${await resp.text()}` });
    });
  }
  // PERF_SRCLOG=1: also name the image behind every draw and its largest drawn size (srclog.js; it changes no judged count)
  if (process.env.PERF_SRCLOG) await ctx.addInitScript({ path: path.join(here, 'srclog.js') });
  // PERF_SHOT_SPOTS=1: uncut.js, the base's draws put back on demand (the still's A/B, below)
  if (process.env.PERF_SHOT_SPOTS) await ctx.addInitScript({ path: path.join(here, 'uncut.js') });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const T0 = Date.UTC(2026, 9, 30, 12);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  const url = `http://127.0.0.1:${port}/?layout=1&lessons=off${scen.q ? '&' + scen.q : ''}${process.env.PERF_QUERY ? '&' + process.env.PERF_QUERY : ''}`; // (PERF_QUERY=paint: a builder's switch in the address, ENG-W6HERD)
  await page.goto(url, { timeout: 180000 });
  // (the first load of a worktree compiles ~800 modules: allow it minutes of real time)
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(1000);
  }
  // let the front screens settle first: a menu screen that comes up after __play lets go of the stage (screenFlow.ts releasesStage)
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
  // load: the sheets arrive on the real clock, the game moves on the fake one (and the stage waits for them: stageReady.ts)
  if (LAYOUT !== null) await page.evaluate(async (id) => (await import('/src/game/gen2/seedList.ts')).loadSeedList(id), scen.stage);
  for (let tries = 0; tries < 3; tries++) {
    await page.evaluate(({ id, layout }) => (layout === null ? window.__play(id) : window.__play(id, layout)), { id: scen.stage, layout: LAYOUT });
    for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
    if (await page.evaluate(() => !!window.__perf.engine())) break;
  }

  // the harness's render(): pin Pokey, then time, count or just draw
  const info = await page.evaluate(({ n, sky, falls, wet }) => {
    const e = window.__perf.engine();
    if (!e) return { error: 'no engine' };
    const S = window.__perf;
    const R = Object.getPrototypeOf(e).render;
    S.mode = 'plain';
    S.times = [];
    e.render = function () {
      const pin = S.pin;
      if (pin && this.player) {
        const p = this.player;
        p.x = pin.x; p.y = pin.y - (p.height || 40); p.vx = 0; p.vy = 0;
        try { if (this.lives < 5) this.lives = 9; } catch { /* */ }
      }
      if (S.mode === 'time') {
        const t0 = S.realNow();
        R.call(this);
        const t1 = S.realNow();
        this.ctx.getImageData(0, 0, 1, 1);
        S.times.push({ spot: S.spot, render: t1 - t0, flush: S.realNow() - t1 });
      } else if (S.mode === 'count') {
        S.beginFrame({ spot: S.spot });
        R.call(this);
        S.endFrame();
      } else if (!S.blind) R.call(this);
      if (S.hand) S.hand();
    };
    S.main = e.canvas;
    // the governor never changes the picture during a measurement (the quality is set by the harness at every spot)
    if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
    const st = e.currentStage;
    if (falls) {
      const cs = st.cascades || [];
      if (!cs.length) return { error: 'no painted falls on this stage' };
      const spots = cs.map((c) => {
        const x = Math.round((c.x0 + c.x1) / 2);
        const under = (e.platforms || []).filter((q) => q.type === 'solid' && !q.broken && q.x <= x && q.x + q.width >= x);
        const p = under.sort((a, b) => Math.abs(a.y - c.bottom) - Math.abs(b.y - c.bottom))[0];
        return { x, y: Math.round(p ? p.y : c.bottom) };
      });
      return { stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, falls: cs, spots };
    }
    if (sky) {
      // the sky's lip, then the footings under its roof, top to bottom (one per 100 px band), as the player meets them on the way down
      const z = (st.zones || []).find((q) => q.kind === 'dark' && q.sky);
      if (!z) return { error: 'no dark with a sky on this stage' };
      const k = z.sky, L = k.lip;
      const lv = [];
      for (const q of (e.platforms || []).filter((q) => !q.decorative && !q.soil && q.width >= 60 && q.x < k.x1 && q.x + q.width > k.x0 && q.y > L.y + 100 && q.y < k.bottom).sort((a, c) => a.y - c.y))
        if (!lv.length || q.y - lv[lv.length - 1].y > 100) lv.push(q);
      // (the lip: his FEET on it, as the sky's own stop reads them (engine.ts skyWake feet: p.y); the pin above sets y = spot.y - height)
      const spots = [{ x: Math.round((L.x0 + L.x1) / 2), y: L.y + (e.player.height || 40), lip: true }];
      for (let i = 1; i < n && lv.length; i++) { const q = lv[Math.min(lv.length - 1, Math.round(((i - 1) * (lv.length - 1)) / Math.max(1, n - 2)))]; spots.push({ x: Math.round(q.x + q.width / 2), y: q.y }); }
      return { stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, vertical: true, sky: { lip: L, x0: k.x0, x1: k.x1, top: k.top, bottom: k.bottom }, spots };
    }
    if (wet) {
      const tide = (e.pieces || []).find((q) => q.kind === 'tide');
      if (!tide) return { error: 'no sea on this stage' };
      // (all he has to do for it is taken as done; each move runs as it does in play, one after the other)
      const had = e.pieceHost.had;
      e.pieceHost.had = () => true;
      window.__seaIn = () => tide.tides.every((q) => q.done === q.row.moves.length && !q.move && q.clear >= q.clearTo) && ((e.pieceHost.had = had), true);
      return { stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, wet: true, spots: [] };
    }
    // (A GUARDIAN IS MET, pieces/guardianPiece.ts: no place on the floor says anything of him. He is played, below)
    const met = (e.pieces || []).find((q) => q.kind === 'guardian');
    if (met) return { stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, guardian: met.g.rounds.length, spots: [] };
    // (a boss of another make: spots on his floor say nothing of what he draws. bossHands.ts plays him, below; one it does not know is an error, never a pass)
    if (st.config && st.config.objectiveType === 'boss_lair') return { stageName: st.config.name, objective: st.config.objectiveType, nPlatforms: (st.platforms || []).length, boss: true, spots: [] };
    // (A LEVEL HE FLIES, pieces/swoopPiece.ts: no floor from its first crown to its last. In the air over crowns all along the way, twice as many as spots on a floor: its woods and its sky change)
    const flight = (e.pieces || []).find((q) => q.kind === 'swoop');
    if (flight) return { stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, spots: S.flightSpots(flight.crests, 2 * n) };
    const plats = (st.platforms || []).filter((p) => p.type === 'solid' && p.width >= 60 && !p.broken);
    const xs = plats.map((p) => p.x), ys = plats.map((p) => p.y);
    const spanX = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys);
    const vertical = spanY > spanX * 0.8;
    // along the stage (left to right, or bottom to top on a climb), evenly spaced by platform order, from the spawn on
    const sorted = [...plats].sort((a, b) => (vertical ? b.y - a.y : a.x - b.x));
    const spots = [];
    for (let i = 0; i < n; i++) {
      const p = sorted[Math.min(sorted.length - 1, Math.round((i * (sorted.length - 1)) / Math.max(1, n - 1)))];
      if (p) spots.push({ x: Math.round(p.x + p.width / 2), y: p.y });
    }
    return {
      stageName: st.config && st.config.name, objective: st.config && st.config.objectiveType, nPlatforms: (st.platforms || []).length, vertical,
      spawn: [st.spawnX, st.spawnY], exit: [st.exitTotemX, st.exitTotemY], spots,
      dotRun: !!e.dotRun, slideRun: !!e.slideRun, proto: !!e.proto,
    };
  }, { n: SPOTS || scen.spots, sky: !!scen.sky, falls: !!scen.falls, wet: !!scen.wet });
  if (info.wet) {
    let up = false;
    for (let k = 0; k < 120 && !up; k++) { await page.clock.runFor(500); await sleep(60); up = await page.evaluate(() => window.__seaIn()); }
    info.spots = await page.evaluate((n) => {
      const seas = window.__perf.engine().pieces.find((q) => q.kind === 'tide').tides.filter((q) => q.water.kind === 'clear' && q.y < q.row.bed - 200), out = [];
      const long = seas.reduce((a, q) => a + q.row.x1 - q.row.x0, 0);
      for (let i = 0; i < n && long; i++) {
        let at = ((i + 0.5) / n) * long, k = 0;
        while (at > seas[k].row.x1 - seas[k].row.x0) { at -= seas[k].row.x1 - seas[k].row.x0; k++; }
        const q = seas[k];
        out.push({ x: Math.round(q.row.x0 + at), y: Math.round(i % 2 ? (q.y + q.row.bed) / 2 : q.y + 90) });
      }
      return out;
    }, SPOTS || scen.spots);
    if (!up || !info.spots.length) info.error = up ? 'its sea is dry or gray at the end' : 'its sea never came to its last mark';
  }
  if (info.error) { await ctx.close(); return { scenario: scen.id, orient: orient.id, error: info.error, errors }; }
  // PERF_SPOT_AT=x:y[,x:y..]: these standing spots (his feet at y) in place of the stage's own, to read or shoot one place (a fall's basin)
  // PERF_SPOT_SPAWN=1: the stage's start (his spawn) in place of the stage's own spots (ENG-47DRAW's A/B at a stage start)
  if (process.env.PERF_SPOT_SPAWN && info.spawn) info.spots = [{ x: Math.round(info.spawn[0]), y: Math.round(info.spawn[1]) }];
  if (process.env.PERF_SPOT_AT) info.spots = process.env.PERF_SPOT_AT.split(',').map((s) => { const [x, y] = s.split(':').map(Number); return { x, y }; });

  // A STAGE WITH CARVED PICTURES (pieces/picturePiece.ts) is counted with each of them OPEN too, a spot each after its own: the plain spots pin him in the air, so none ever opened, and a PASS said nothing about the
  // dearest moment of the level (DIRECT-61 and the lead, 12-23). One that does not open is an error, never a pass
  info.spots.push(...await page.evaluate(() => { const p = (window.__perf.engine().pieces || []).find((q) => q.kind === 'picture'); return p ? p.walls.map((w, i) => ({ x: Math.round(w.row.x), y: Math.round(w.row.floor), picture: i })) : []; }));

  const spotsOut = [];
  // A GUARDIAN (W8-PITCH-2, 12-30: S-1 drew 477 pictures a frame with two thorns out, and nothing said so; the plain spots hold him in the air before round one). The hand that knows it (GuardianCast.knows) plays
  // every round through, and the end; twice a second a few frames are counted, each time a spot of its own, so that the dearest moment is judged and not the mean. A round it does not get through is an error, never a pass
  if (info.guardian) {
    await page.evaluate((q) => {
      const S = window.__perf, e = S.engine(), G = e.pieces.find((k) => k.kind === 'guardian'), g = G.g, inp = e.input, p = e.player; let dir = 0, t = 0, hit = -9, down = 0, up = 0;
      S.pin = null; if (e.quality !== q) { e.quality = q; e.resizeCanvas(); }
      S.hand = () => {
        t += 1 / 30; p.hp = p.maxHp || 5; if (e.lives < 5) e.lives = 9; inp.touchesDown = 1; if (g.part !== 'plays') { if (dir) inp.triggerTouchMove('none'); dir = 0; return; }
        const d = G.cast.knows(g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0, hangs: !!p.hanging, still: p.clawStill ?? 0 }), to = d.goes || 0;
        if (to !== dir) { inp.triggerTouchMove(to > 0 ? 'right' : to < 0 ? 'left' : 'none'); dir = to; }
        if (d.punch && t - hit > 0.5) { hit = t; inp.triggerTouchPunch(); }
        if (d.jump && p.grounded && t - up > 0.5) { up = t; inp.triggerTouchUp(0, d.holds ? 900 : 200); }
        const low = d.ducks || (d.pull && p.grounded && Math.floor(t * 3) % 2) ? 1 : 0; if (low !== down) { inp.triggerTouchClimb(low); down = low; }
      };
    }, QUALITY);
    const at = () => page.evaluate(() => { const e = window.__perf.engine(), g = e.pieces.find((k) => k.kind === 'guardian').g; return { i: g.i, part: g.part, canvas: `${e.canvas.width}x${e.canvas.height}`, x: Math.round(e.player.x), y: Math.round(e.player.y) }; });
    for (let round = 0; round < info.guardian; round++) {
      if (round) await page.evaluate((i) => { const e = window.__perf.engine(), G = e.pieces.find((k) => k.kind === 'guardian'); if (G.g.i !== i) G.resume(e.pieceHost, [i]); }, round);
      let a = await at(), k = 0; const last = round === info.guardian - 1, on = () => a.i === round && a.part !== 'over' && (last || a.part !== 'seam');
      for (; k < 180 && on(); k++) {
        // (what is not counted is played and not drawn, but for the last few frames, so that what is baked on first sight is baked)
        await page.evaluate(() => { window.__perf.blind = true; }); await page.clock.runFor(267); if (k % 8 === 0) await sleep(20);
        await page.evaluate(() => { window.__perf.blind = false; }); await page.clock.runFor(100);
        await page.evaluate((si) => { const S = window.__perf; S.spot = si; S.install(); S.mode = 'count'; }, spotsOut.length);
        await page.clock.runFor(4 * 33.4);
        await page.evaluate(() => { window.__perf.mode = 'plain'; window.__perf.uninstall(); });
        a = await at(); spotsOut.push({ ...a, round: round + 1 });
      }
      if (on()) { await ctx.close(); return { scenario: scen.id, orient: orient.id, error: `its guardian's round ${round + 1}: the hand that knows it did not get through in 90 s`, errors }; }
    }
  }
  // A BOSS OF ANOTHER MAKE (ENG-W6LEAF, 12-31: 7-10, 8-10 and the old fights had no hand here). tools/perf/bossHands.ts plays him on the page's own engine, frame by frame, in one go, so nothing can arrive while it plays:
  // once through to fetch every picture he ever shows, then from the start again, and now it counts: twice a second four frames, after two drawn ones for what is baked on first sight
  if (info.boss) {
    const plays = (count) => page.evaluate(async ({ count, q }) => {
      const S = window.__perf, e = S.engine(), H = await import('/tools/perf/bossHands.ts'), R = Object.getPrototypeOf(e).render, spots = [], parts = [];
      if (!H.knows(e)) return { through: false, at: 'no hand here knows this boss (tools/perf/bossHands.ts), so nothing would be counted of him', spots };
      S.main = e.canvas; if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
      if (e.quality !== q) { e.quality = q; e.resizeCanvas(); }
      let n = 0;
      const p = H.play(e, (part) => {
        const k = n++ % 15;
        if (!count) { if (k % 7 === 0) R.call(e); return; }
        if (k < 9) return;
        if (k < 11) { R.call(e); return; }
        if (k === 11) { S.spot = spots.length; S.install(); }
        S.beginFrame({ spot: S.spot }); R.call(e); S.endFrame();
        if (k < 14) return;
        S.uninstall(); if (!parts.includes(part)) parts.push(part);
        spots.push({ i: spots.length, part, round: parts.indexOf(part) + 1, canvas: `${e.canvas.width}x${e.canvas.height}`, x: Math.round(e.player.x), y: Math.round(e.player.y) });
      });
      if (n % 15 > 11) S.uninstall();
      return { ...p, frames: n, spots };
    }, { count, q: QUALITY });
    const fetched = await plays(false);
    for (let i = 0; i < 20; i++) { await page.clock.runFor(250); await sleep(250); }
    for (let tries = 0; tries < 4; tries++) {
      await page.evaluate((id) => window.__play(id), scen.stage); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate((id) => { const e = window.__perf.engine(); return !!e && e.currentStage.config.id === id && e.gameTime < 6 && !e.exitOn && !e.fightWon; }, scen.stage)) break;
    }
    const late = await page.evaluate(async () => (await import('/src/game/atlasLoader.ts')).pendingSheets()), r = fetched.through && !late.length ? await plays(true) : fetched;
    log(scen.id, orient.id, 'his boss:', r.at, `${r.spots.length} times counted`);
    if (!r.through || late.length || !r.spots.length) { await ctx.close(); return { scenario: scen.id, orient: orient.id, error: late.length ? `pictures still on their way: ${late.slice(0, 5).join(', ')}` : `its boss is not played through: ${r.at}`, errors }; }
    spotsOut.push(...r.spots);
  }
  for (let si = 0; si < info.spots.length; si++) {
    const spot = info.spots[si];
    await page.evaluate(({ spot, si, q }) => {
      const S = window.__perf, e = window.__perf.engine();
      S.pin = spot.flight === undefined ? spot : null; S.spot = si; S.mode = 'plain';
      if (e.quality !== q) { e.quality = q; e.resizeCanvas(); }
    }, { spot, si, q: QUALITY });
    for (let k = 0; k < 3; k++) { await page.clock.runFor(SETTLE_MS / 3); await sleep(200); }
    // (a flight: up in the air over that crown with his leaf open, and on he flies; the picture has a moment to come after him)
    if (spot.flight !== undefined) {
      await page.evaluate((i) => { const S = window.__perf; S.setAloft(S.engine().pieces.find((q) => q.kind === 'swoop'), i); }, spot.flight);
      await page.clock.runFor(400);
      const flies = await page.evaluate((i) => { const q = window.__perf.engine().pieces.find((z) => z.kind === 'swoop'); return q.part === 'flies' && !q.back && q.crest >= Math.min(i, q.crests.length - 2); }, spot.flight);
      if (!flies) { await ctx.close(); return { scenario: scen.id, orient: orient.id, error: `he does not fly over crown ${spot.flight + 1}`, errors }; }
    }
    // (a picture: his paw on it, then played a while with a thumb that goes round and round, so there is something dug or crossed in it)
    if (spot.picture !== undefined) {
      const opened = await page.evaluate((i) => {
        const e = window.__perf.engine(), P = e.pieces.find((q) => q.kind === 'picture'), w = P.walls[i];
        if (P.run) { P.run = null; e.closePicture(); }
        w.stood = null;
        for (let k = 0; k < 60 && !P.run; k++) { Object.assign(e.player, { x: w.row.x, y: w.row.floor, vx: 0, vy: 0, grounded: true }); P.step(1 / 30, e.pieceHost); }
        return !!P.run && P.runs.at(-1).wall === i;
      }, spot.picture);
      for (let k = 0; k < 6; k++) { await page.clock.runFor(300); await sleep(60); }
      const plays = opened && await page.evaluate(() => {
        const P = window.__perf.engine().pieces.find((q) => q.kind === 'picture'), g = P.run && P.run.game;
        for (let k = 0; g && k < 240 && !g.done; k++) g.step(1 / 30, ['right', 'down', 'left', 'down', 'right', 'up'][Math.floor(k / 20) % 6]);
        return !!P.run && P.run.phase === 'play' && !g.done;
      });
      if (!plays) { await ctx.close(); return { scenario: scen.id, orient: orient.id, error: `its carved picture ${spot.picture + 1} did not open`, errors }; }
      await page.clock.runFor(200);
    }
    // (the sky's lip: stand still until it wakes and the look is at its widest: the zoom at its floor upright, the look-up full sideways)
    if (spot.lip) {
      for (let k = 0; k < 40; k++) {
        const at = await page.evaluate(() => { const e = window.__perf.engine(); let woke = false; for (const [z, st] of e.skyWoke) if (z.sky && st.at !== undefined) woke = true; return woke && (e.viewCssW > e.viewCssH ? e.skyLookPull >= 0.999 : e.skyZ <= 0.7001); });
        if (at) break;
        await page.clock.runFor(250); await sleep(100);
      }
    }
    const state = await page.evaluate((q) => {
      const e = window.__perf.engine();
      if (e.quality !== q) { e.quality = q; e.resizeCanvas(); }
      let skyAwake = null;
      for (const [z, st] of e.skyWoke || []) if (z.sky) skyAwake = st.at !== undefined;
      return { skyAwake, skyZ: e.skyZ, skyLook: e.skyLookPull, quality: e.quality, canvas: `${e.canvas.width}x${e.canvas.height}`, cam: [Math.round(e.camera.x), Math.round(e.camera.y)], paused: !!e.isPaused, running: !!e.isRunning, px: Math.round(e.player.x), py: Math.round(e.player.y) };
    }, QUALITY);
    await page.evaluate(() => { window.__perf.mode = 'time'; });
    if (TIME_FRAMES) await page.clock.runFor(TIME_FRAMES * 33.4);
    await page.evaluate(() => { window.__perf.install(); window.__perf.mode = 'count'; });
    await page.clock.runFor(COUNT_FRAMES * 33.4);
    await page.evaluate(() => { window.__perf.mode = 'plain'; window.__perf.uninstall(); });
    // PERF_BY_SPOT=1: what each call site (and, with PERF_SRCLOG, each image) had drawn by the end of this spot, running totals in the
    // recorder's own order, so tools/perf/byspot.mjs can name what ONE spot draws (the judged numbers are a spot's; the sites' are the run's)
    const by = process.env.PERF_BY_SPOT ? await page.evaluate(() => ({
      sites: [...window.__perf.sites.values()].map((s) => [s.area.drawImage || 0, s.n.drawImage || 0]),
      srcs: window.__srclog ? Object.fromEntries(Object.entries(window.__srclog.dump()).map(([k, v]) => [k, v.n])) : undefined,
    })) : undefined;
    // PERF_SHOT_SPOTS=1: the canvas as it stands at the end of this spot, outDir/spots/<scenario>-<orient>-<spot>.png. The clock is the
    // harness's own, so two builds shot this way draw the same frame at the same spot: tools/perf/spotdiff.mjs compares them pixel for
    // pixel (a cut that leaves out only what is never seen must change none: ENG-FALLDRAW)
    if (process.env.PERF_SHOT_SPOTS) {
      // (drawn once more at a set time: the water, the mist and the sway all move with the stage's clock, which stands at a different
      //  time in each run; a still drawn at the same time in both shows only what the builds draw differently)
      // (and in this page, from this state, the frame drawn three times: as this build draws it (A), again (A2: the control, nothing
      //  changed), and with every draw ENG-FALLDRAW cut put back as the base drew it (B, uncut.js). A = B: the cuts change no pixel)
      const shot = await page.evaluate(([si, shakeT]) => {
        const e = window.__perf.engine(), was = e.gameTime;
        const g = e.canvas.getContext('2d');
        // (PERF_SHAKE=t: the camera's trauma held at t for every draw, the frame shaken as after a fall or a hit: ENG-47DRAW)
        const shake = () => { if (shakeT) e.camera.trauma = shakeT; };
        const grab = () => { e.gameTime = 40 + si; shake(); e.render(); return g.getImageData(0, 0, e.canvas.width, e.canvas.height).data; };
        window.__uncutCanvas = e.canvas;
        // (settled first: a frame still making its ground squares or backdrop fits within its per-frame budget changes from one draw to
        //  the next with nothing cut, and the control then reads it: 1-1 and 2-1 upright, ENG-FALLDRAW)
        for (let k = 0; k < 6; k++) { e.gameTime = 40 + si; shake(); e.render(); }
        const A = grab();
        const u = e.canvas.toDataURL('image/png');
        const A2 = grab();
        window.__uncut = true;
        window.__uncutCount = 0;
        const B = grab();
        const back = window.__uncutCount;
        const ub = e.canvas.toDataURL('image/png');
        window.__uncut = false;
        e.gameTime = was;
        const diff = (x, y) => { let n = 0, m = 0; for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); if (d) { n++; if (d > m) m = d; } } return [n, m]; };
        const [nc, mc] = diff(A, A2), [nb, mb] = diff(A, B);
        return { u, ub, uncut: { control: nc, controlMax: mc, differs: nb, differsMax: mb, putBack: back } };
      }, [si, Number(process.env.PERF_SHAKE || 0)]);
      const f = path.join(outDir, 'spots', `${scen.id}-${orient.id}-${si}.png`);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, Buffer.from(shot.u.split(',')[1], 'base64'));
      if (shot.uncut.differs) fs.writeFileSync(f.replace('.png', '-uncut.png'), Buffer.from(shot.ub.split(',')[1], 'base64'));
      state.uncut = shot.uncut;
      log(`uncut spots: ${scen.id} ${orient.id} spot ${si} (x ${spot.x}): cut vs uncut ${shot.uncut.differs} channel values differ (largest ${shot.uncut.differsMax}), ${shot.uncut.putBack} draws put back; control ${shot.uncut.control}`);
    }
    // PERF_PROBE='<js body of (e) => ...>': its value at each spot, logged (a look at the engine's state where a spot is judged)
    if (process.env.PERF_PROBE) log(`probe: ${scen.id} ${orient.id} spot ${si}: ${JSON.stringify(await page.evaluate((src) => new Function('e', src)(window.__perf.engine()), process.env.PERF_PROBE))}`);
    // PERF_COVER=1: what this spot's frame draws and then covers (ENG-47DRAW). The frame is settled and drawn once (A); then drawn again
    // once per drawImage onto the game's canvas with that ONE draw left out, and compared with A pixel for pixel: a draw whose pixels are
    // all covered by what is drawn later changes none. Each row: the draw's site, its area on screen (device px, cut to the canvas) and
    // how many pixels it changes, with the box they lie in. Printed by tools/perf/covered.mjs
    if (process.env.PERF_COVER) {
      state.cover = await page.evaluate(([si, wantCost]) => {
        const e = window.__perf.engine(), was = e.gameTime;
        const g = e.canvas.getContext('2d'), W = e.canvas.width, H = e.canvas.height;
        const P = CanvasRenderingContext2D.prototype, orig = P.drawImage;
        let n = 0, skip = -1, skipSet = null;
        const rows = [];
        const where = () => {
          const old = Error.prepareStackTrace; Error.prepareStackTrace = (_e, cs) => cs; const cs = new Error().stack; Error.prepareStackTrace = old;
          for (const c of cs) { const f = c.getFileName() || ''; if (f.includes('/src/')) return { site: `${f.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '')}:${c.getLineNumber()}:${c.getColumnNumber()}`, fn: c.getFunctionName() || '' }; }
          return { site: '?', fn: '' };
        };
        const box = (ctx, a) => {
          const [dx, dy, dw, dh] = a.length >= 8 ? a.slice(4, 8) : a.length >= 4 ? a.slice(0, 4) : [a[0], a[1], NaN, NaN];
          const m = ctx.getTransform();
          const xs = [], ys = [];
          for (const [x, y] of [[dx, dy], [dx + dw, dy], [dx, dy + dh], [dx + dw, dy + dh]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
          const x0 = Math.max(0, Math.min(...xs)), x1 = Math.min(W, Math.max(...xs)), y0 = Math.max(0, Math.min(...ys)), y1 = Math.min(H, Math.max(...ys));
          return x1 > x0 && y1 > y0 ? Math.round((x1 - x0) * (y1 - y0)) : 0;
        };
        let record = false;
        P.drawImage = function (img, ...a) {
          if (this.canvas === e.canvas) {
            const k = n++;
            if (record) rows.push({ ...where(), area: Number.isFinite(a[2]) || a.length === 2 ? box(this, a.length === 2 ? [a[0], a[1], img.width, img.height] : a) : 0, w: img.width, h: img.height });
            if (k === skip || (skipSet && skipSet.has(k))) return;
          }
          return orig.call(this, img, ...a);
        };
        const draw = () => { n = 0; e.gameTime = 40 + si; e.render(); return g.getImageData(0, 0, W, H).data; };
        for (let k = 0; k < 6; k++) draw();
        record = true; const A = draw(); record = false;
        const A2 = draw();
        let control = 0; for (let i = 0; i < A.length; i++) if (A[i] !== A2[i]) control++;
        for (let k = 0; k < rows.length; k++) {
          skip = k; const B = draw(); skip = -1;
          let c = 0, bx0 = W, by0 = H, bx1 = -1, by1 = -1;
          for (let i = 0; i < A.length; i += 4) if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) { c++; const p = i >> 2, x = p % W, y = (p / W) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
          rows[k].changed = c; rows[k].bbox = c ? [bx0, by0, bx1 + 1, by1 + 1] : null;
        }
        // (and each call site's draws left out together: two draws that cover each other (a strip's foot under the next strip's) each
        //  change nothing alone; left out together they show what the site adds to the frame)
        const sites = {};
        rows.forEach((w, k) => { (sites[w.site] = sites[w.site] || []).push(k); });
        const groups = [];
        for (const [site, ks] of Object.entries(sites)) {
          skipSet = new Set(ks); const B = draw(); skipSet = null;
          let c = 0, bx0 = W, by0 = H, bx1 = -1, by1 = -1;
          for (let i = 0; i < A.length; i += 4) if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) { c++; const p = i >> 2, x = p % W, y = (p / W) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
          groups.push({ site, changed: c, bbox: c ? [bx0, by0, bx1 + 1, by1 + 1] : null });
        }
        // PERF_COST=1: the frame's TIME with each site's draws left out (flushed by a one-pixel read each time; the median of `reps`), against
        // the whole frame's: what each call site costs to raster here, where the draw's area does not say (ENG-47DRAW, 4-5's fall foot)
        let cost = null;
        if (wantCost) {
          const reps = 15, med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
          // (the page's clock is the harness's fake one: the real one is __perf.realNow)
          const now = window.__perf.realNow;
          const timed = () => { const t = []; for (let r = 0; r < reps; r++) { const t0 = now(); n = 0; e.gameTime = 40 + si; e.render(); g.getImageData(0, 0, 1, 1); t.push(now() - t0); } return med(t); };
          const base0 = timed();
          cost = { base: base0, sites: [] };
          for (const [site, ks] of Object.entries(sites)) { skipSet = new Set(ks); cost.sites.push({ site, ms: base0 - timed() }); skipSet = null; }
          cost.base2 = timed();
        }
        P.drawImage = orig;
        e.gameTime = was;
        return { W, H, control, rows, groups, cost };
      }, [si, !!process.env.PERF_COST]);
      log(`cover: ${scen.id} ${orient.id} spot ${si} (x ${spot.x}): ${state.cover.rows.length} draws, control ${state.cover.control}`);
    }
    spotsOut.push({ ...spot, ...state, by });
  }
  const dump = await page.evaluate(() => {
    const d = window.__perf.dump();
    return { ...d, times: window.__perf.times, srclog: window.__srclog ? window.__srclog.dump() : undefined };
  });
  const shot = path.join(outDir, 'shots', `${name}-${scen.id}-${orient.id}.png`);
  fs.mkdirSync(path.dirname(shot), { recursive: true });
  await page.screenshot({ path: shot, scale: 'css' }).catch(() => {});
  await ctx.close();
  return { scenario: scen.id, orient: orient.id, layout: LAYOUT, info, spots: spotsOut, ...dump, errors };
}

// ---- source maps: generated /src/x.ts:line:col -> x.ts:line (and the line's text) ----------------------------------------------
async function mapSites(results) {
  const files = new Set();
  for (const r of results) for (const s of r.sites || []) for (const k of ['site', 'caller', 'layer']) if (s[k] && s[k].startsWith('/src/')) files.add(s[k].replace(/:\d+:\d+$/, ''));
  for (const r of results) for (const sp of r.spots || []) for (const c of (sp.cover && sp.cover.rows) || []) if (c.site.startsWith('/src/')) files.add(c.site.replace(/:\d+:\d+$/, ''));
  const maps = {};
  for (const f of files) {
    try {
      const code = await (await fetch(`http://127.0.0.1:${port}${f}`)).text();
      const m = code.match(/sourceMappingURL=data:application\/json;(?:charset=utf-8;)?base64,([A-Za-z0-9+/=]+)/);
      if (m) maps[f] = new SourceMapConsumer(JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')));
    } catch { /* unmapped */ }
  }
  const srcLines = {};
  const lineText = (f, line) => {
    if (!srcLines[f]) { try { srcLines[f] = fs.readFileSync(path.join(dir, f), 'utf8').split('\n'); } catch { srcLines[f] = []; } }
    return (srcLines[f][line - 1] || '').trim().slice(0, 140);
  };
  const cache = new Map();
  const map = (s) => {
    if (!s || !s.startsWith('/src/')) return s;
    if (cache.has(s)) return cache.get(s);
    const mm = s.match(/^(.*):(\d+):(\d+)$/);
    let out = s;
    if (mm && maps[mm[1]]) {
      const o = maps[mm[1]].originalPositionFor({ line: Number(mm[2]), column: Number(mm[3]) - 1 });
      if (o && o.line) out = `${mm[1].slice(1)}:${o.line}`;
    }
    cache.set(s, out);
    return out;
  };
  for (const r of results) for (const sp of r.spots || []) for (const c of [...((sp.cover && sp.cover.rows) || []), ...((sp.cover && sp.cover.groups) || []), ...((sp.cover && sp.cover.cost && sp.cover.cost.sites) || [])]) c.site = map(c.site);
  for (const r of results) for (const s of r.sites || []) {
    s.site = map(s.site); s.caller = map(s.caller); s.layer = map(s.layer);
    const m = s.site.match(/^(.*):(\d+)$/);
    s.siteText = m ? lineText('/' + m[1], Number(m[2])) : '';
    const l = s.layer.match(/^(.*):(\d+)$/);
    s.layerText = l ? lineText('/' + l[1], Number(l[2])) : '';
  }
}

const vite = await startVite();
log('vite up on', port);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
// a first page that only loads the game: a fresh dev server optimizes its dependencies on the first load and then reloads the page,
// which wiped a scenario's window.__play mid-start (the draw check's first runs, 2026-10-30)
{
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await sleep(4000);
  await page.close();
}
const results = [];
try {
  for (const scen of RUN) for (const orient of ORIENTS) {
    const t = Date.now();
    try {
      let r = await playOne(browser, scen, orient).catch((e) => ({ scenario: scen.id, orient: orient.id, error: e.message.slice(0, 500) }));
      // (one retry: a cold dev server can miss the first page)
      if (r.error) { log(scen.id, orient.id, 'retrying after', r.error.slice(0, 120)); r = await playOne(browser, scen, orient); }
      results.push(r);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, `${name}.partial.json`), JSON.stringify({ build: name, quality: QUALITY, results }));

      log(scen.id, orient.id, `${((Date.now() - t) / 1000).toFixed(0)}s`, r.error || `${r.spots.length} spots, ${r.frames.length} counted frames, ${r.sites.length} sites`, r.errors.length ? `errors: ${r.errors.slice(0, 2).join(' / ')}` : '');
    } catch (e) {
      log(scen.id, orient.id, 'FAILED', e.message.slice(0, 300));
      results.push({ scenario: scen.id, orient: orient.id, error: e.message.slice(0, 500) });
    }
  }
  await mapSites(results);
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
fs.mkdirSync(outDir, { recursive: true });
const gitRev = (() => { try { return fs.readFileSync(path.join(dir, '.git'), 'utf8').trim(); } catch { return ''; } })();
fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify({ build: name, quality: QUALITY, dir, gitRev, settleMs: SETTLE_MS, timeFrames: TIME_FRAMES, countFrames: COUNT_FRAMES, results }));
log('wrote', path.join(outDir, `${name}.json`));
