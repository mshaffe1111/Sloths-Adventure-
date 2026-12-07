/**
 * Stills of the walking giant's toy row (ENG-33B; src/game/direct/gaitHarness.ts, the row gaitRow.test.ts and the bots play): real game
 * frames at phone size, upright 390x844 and sideways 844x390 at 2x (JPEG), of the giant WALKING, STOPPED (head up), TURNING ITS HEAD
 * (the tell), STAMPING, LOOKING BACK, and its closing: standing, sniffing, the wall broken.
 *   node tools/engine/gaitshoot.mjs <outDir> <slot id> [normal|easy] [port] [rest]
 * `rest`: the rest-and-wake row instead (one body: walking, settling down, asleep, getting up, walking on).
 * `dark`: the dark row instead (three bodies of one creature: it walks off into the dark, it comes back out of it, the closing).
 * `nose`: the nose row instead (the closing nose to nose: it comes from behind him, the hold, a miss, its sniff, it walks on over him).
 * `follow`: the first row again, him kept a pace BEHIND its hindmost foot as a follower is (the upright follow view: walking, stopped,
 * a hind foot's shadow on the next print).
 * The toy's id is no stage the page can start, so the page lends it a slot: tools/engine/gaitBoot.ts, imported before /src/main.tsx,
 * lists the row as a direct level under <slot>. Prints what the page BUILT against what the boot laid. Pokey is pinned where the shot
 * wants him; the world runs on the engine's own steps and is HELD on the frame a shot asks for (its update is not called while held),
 * so every still is a frame the game drew. Lessons and the borrowed slot's own story asides off so no card covers the art. No stage is named in this file: it is handed one.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const [outDir, slot, settingArg, portArg, rowArg] = process.argv.slice(2);
if (!outDir || !slot) { console.error('usage: node tools/engine/gaitshoot.mjs <outDir> <slot id> [normal|easy] [port]'); process.exit(2); }
const setting = settingArg || 'normal';
const port = Number(portArg || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

/**
 * the shots, in the order the row plays: where he is pinned, whether his thumb is down (he "moves": the giant hears it in a stop),
 * which giant (0 the walker, 1 the closing) and the frame to hold on (read in the page from that giant's state `s`)
 */
const SHOTS = [
  { id: '1-walking', pin: 1230, run: 0, when: 's.phase === "walk" && s.feet >= 2 && s.t > 0.38' },
  { id: '2-stopped', pin: 1400, run: 0, when: 's.phase === "stop" && s.t > 0.9' },
  { id: '3-head-turn', pin: 1400, thumb: true, run: 0, when: 's.phase === "tell" && s.t > 0.3' },
  { id: '4-stamp', pin: 1400, run: 0, when: 's.phase === "stamp" && s.t > 0.12' },
  // (the frogs in its prints behind it, his place in their line the print left empty between them: its newest print is the fifth
  //  stride's, the frogs sit five and seven prints behind it, he stands six behind)
  { id: '4b-frogs-in-its-prints', pin: 812, run: 0, when: 's.phase === "walk" && s.feet === 6 && s.t > 0.5' },
  { id: '5-look-back', pin: 1900, run: 0, when: 's.phase === "stop" && s.beat % 4 === 2 && s.t > 1.6' },
  { id: '6-under-foot-shadow', pin: 4420, run: 1, when: 's.phase === "walk" && s.feet >= 4 && (piece.landing(piece.runs[1])?.left ?? 9) < 0.25' },
  { id: '7-closing-stand', pin: 6850, run: 2, when: 's.phase === "stand" && s.held > 1.5' },
  { id: '8-closing-sniff', pin: 6850, run: 2, when: 's.phase === "sniff" && s.t > 0.7' },
  { id: '9-wall-broken', pin: 6850, run: 2, when: 's.broke && s.t > 0.1' },
];
/** the rest-and-wake row's shots (run 0 its first stretch, 1 its second: one body). Pinned past its first stretch he ends its script:
 *  it walks home, lies down and sleeps; pinned past its second stretch's start he wakes it */
const REST_SHOTS = [
  { id: 'r1-walking', pin: 1230, run: 0, when: 's.phase === "walk" && s.feet >= 2 && s.t > 0.38' },
  { id: 'r2-settling', pin: 2500, run: 0, when: 's.phase === "settle" && s.t > 0.8' },
  { id: 'r3-asleep', pin: 2500, run: 0, when: 's.phase === "asleep" && (window.__asleepAt ??= window.__engine().gameTime) + 1.1 < window.__engine().gameTime' },
  { id: 'r4-getting-up', pin: 2600, run: 1, when: 's.phase === "rise" && s.t > 0.7' },
  { id: 'r5-walking-on', pin: 2600, run: 1, when: 's.phase === "walk" && s.feet >= 2 && s.t > 0.38' },
];
/** the follow view's shots: he is kept `behind` px behind its hindmost foot, wherever that foot is (a follower's place) */
const FOLLOW_SHOTS = [
  { id: 'f1-follow-walking', behind: 95, run: 0, when: 's.phase === "walk" && s.feet >= 5 && s.t > 0.45' },
  { id: 'f2-follow-stopped', behind: 95, run: 0, when: 's.phase === "stop" && s.t > 1.2 && s.beat % 4 === 0' },
  { id: 'f3-follow-shadow-on-next-print', behind: 95, run: 0, when: 's.phase === "walk" && s.foot % 2 === 1 && s.t > 0.45 && (piece.landing(piece.runs[0])?.left ?? 9) < 0.3' },
];
/** the dark row's shots (ENG-33J: three bodies of one creature, run 0 the one he follows, 1 the one that comes back, 2 the closing).
 *  He follows the first to the end of its stretch and there lets it walk off: walking away, its rump at the view's edge, then gone
 *  (its prints alone);
 *  pinned on the second's stretch it walks in from past the view's edge; pinned by the wall the third comes for the closing */
const VIEW = 'window.__engine().camera.x + window.__engine().camera.viewportWidth', WIDE = 'window.__engine().camera.viewportWidth';
/** how far the dark has closed over the first body (gait.ts darkOf, read in the page from its state) */
const DIM = '((s.moved - piece.runs[0].def.far) / piece.runs[0].def.stride * piece.runs[0].set.stepS + s.t) / 1.8';
const DARK_SHOTS = [
  { id: 'd1-following', pin: 1230, run: 0, when: 's.phase === "walk" && s.feet >= 2 && s.t > 0.38' },
  // (he follows it, a pace behind its hindmost foot, to the end of its stretch: there it walks on; then he stands and lets it go)
  { id: 'd2-it-walks-off', behind: 95, run: 0, when: 's.phase === "home" && s.t > 0.38' },
  // (THE DARK CLOSES OVER IT: he goes on following, 200 px behind its hindmost foot, and keeps it in his view; past its path's end it
  //  dims away as it walks on: three frames of that, a third, two thirds and nearly all the way, then gone)
  { id: 'd3a-the-dark-closes', behind: 200, run: 0, when: `s.phase === "home" && ${DIM} >= 0.33` },
  { id: 'd3b-the-dark-closes', behind: 200, run: 0, when: `s.phase === "home" && ${DIM} >= 0.6` },
  { id: 'd3c-the-dark-closes', behind: 200, run: 0, when: `s.phase === "home" && ${DIM} >= 0.85` },
  { id: 'd4-gone', behind: 200, run: 0, when: 's.phase === "gone" && (window.__goneAt ??= window.__engine().gameTime) + 0.6 < window.__engine().gameTime' },
  { id: 'd5-nothing-ahead-yet', pin: 5600, run: 1, when: 's.phase === "wait" && (window.__waitAt ??= window.__engine().gameTime) + 1.2 < window.__engine().gameTime' },
  { id: 'd6-out-of-the-dark', pin: 5800, run: 1, when: `s.phase === "walk" && s.t > 0.38 && piece.runs[1].def.x - s.moved - 0.4 * piece.runs[1].tall < ${VIEW} - 0.22 * ${WIDE}` },
  { id: 'd7-it-comes-on', pin: 5800, run: 1, when: 's.phase === "walk" && s.t > 0.38 && piece.runs[1].def.x - s.moved - 5800 < 520' },
  { id: 'd8-the-closing-stands', pin: 10650, run: 2, when: 's.phase === "stand" && s.held > 1.5' },
];
/** the nose row's shots (ENG-33I: the closing nose to nose). He is pinned on the mark: it comes from behind him, stands with its nose
 *  over him, he holds; then a move in the hold (his thumb down once it listens: the first is spared, the next turns its head and it
 *  stamps); then the whole hold, its sniff, and it walks on over him to the wall */
const MARK = 'piece.runs[0].def.x + piece.runs[0].def.far + piece.runs[0].def.stride';
// (his thumb goes down once it listens: a little after the setting's grace)
const TAP = 'window.__gait.thumb = s.phase === "stand" && s.held > piece.runs[0].set.grace + 0.2';
const NOSE_SHOTS = [
  { id: 'n1-it-comes-from-behind', pinAt: MARK, run: 0, when: `s.phase === "walk" && s.t > 0.38 && piece.runs[0].def.x + s.moved > ${MARK} - 300` },
  { id: 'n2-the-hold-nose-to-nose', pinAt: MARK, run: 0, when: 's.phase === "stand" && s.held > 2' },
  { id: 'n3-a-move-its-head-turns', pinAt: MARK, run: 0, when: `(${TAP}, s.phase === "tell" && s.t > 0.3)` },
  { id: 'n4-its-stamp-a-stride-short-of-him', pinAt: MARK, run: 0, when: '(window.__gait.thumb = false, s.phase === "stamp" && s.t > 0.12)' },
  { id: 'n5-its-sniff', pinAt: MARK, run: 0, when: 's.phase === "sniff" && s.t > 0.8' },
  { id: 'n6-it-walks-on-over-him', pinAt: MARK, run: 0, when: 's.phase === "off" && s.step === 5 && s.t > 0.4' },
  { id: 'n7-the-wall-broken-it-has-passed-him', pinAt: MARK, run: 0, when: 's.broke && s.t > 0.1' },
];
const SHOTS_NOW = rowArg === 'rest' ? REST_SHOTS : rowArg === 'follow' ? FOLLOW_SHOTS : rowArg === 'dark' ? DARK_SHOTS : rowArg === 'nose' ? NOSE_SHOTS : SHOTS;

const browser = await chromium.launch();
const ORIENTS = [
  { id: 'port', viewport: { width: 390, height: 844 } },
  { id: 'land', viewport: { width: 844, height: 390 } },
];
let bad = 0;
for (const o of ORIENTS) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([s, d, row]) => { globalThis.__GAIT_SLOT = s; if (row === 'rest' || row === 'dark' || row === 'nose') globalThis.__GAIT_ROW = row; try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, [slot, setting, rowArg ?? '']);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => {
    const resp = await r.fetch();
    r.fulfill({ response: resp, body: `import "/tools/engine/gaitBoot.ts";\n${await resp.text()}` });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(1000);
  }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    // (vite's first load of a new import can reload the page: every read here tolerates a page whose hooks are not up yet)
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), slot).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage && e.currentStage.gaits?.length && e.pieces?.some((q) => q.kind === 'gait')); }).catch(() => false);
  }
  if (!ok) { console.log(slot, setting, o.id, 'no engine, or no giant on the built stage'); bad++; await ctx.close(); continue; }
  const info = await page.evaluate(() => {
    const e = window.__engine();
    const piece = e.pieces.find((q) => q.kind === 'gait');
    const G = (window.__gait = { piece, pin: null, thumb: false, when: null, held: false });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      // (`behind`: a pace behind its hindmost foot, wherever that foot stands now, the way it walks)
      const at = () => (G.behind ? (piece.runs[G.run].def.dir > 0 ? Math.min(...piece.runs[G.run].feet) - G.behind : Math.max(...piece.runs[G.run].feet) + G.behind) : G.pin);
      if (G.pin !== null) {
        p.x = at(); p.y = piece.runs[0].def.y; p.vy = 0; p.grounded = true; p.vx = G.thumb ? 120 : 0;
        if (this.lives < 5) this.lives = 9;
      }
      U.call(this, dt);
      if (G.pin !== null) { p.x = at(); p.y = piece.runs[0].def.y; p.vy = 0; }
      if (G.when && G.when(piece)) { G.held = true; G.when = null; }
    };
    return { laid: globalThis.__GAIT_TOY, built: { setting: e.easy ? 'easy' : 'normal', gaits: e.currentStage.gaits.map((d) => ({ x: d.x, from: d.from, to: d.to, wall: d.closing?.wall ?? null })), platforms: e.currentStage.platforms.length } };
  });
  const same = JSON.stringify(info.laid) === JSON.stringify(info.built);
  console.log(`${setting} ${o.id}: LAID ${JSON.stringify(info.laid)}; BUILT ${JSON.stringify(info.built)} ${same ? 'SAME' : 'DIFFERS'}`);
  if (!same) { bad++; await ctx.close(); continue; }
  // (the borrowed slot's own opening card is no part of the toy: it leaves by itself; the shots wait for it)
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  for (const sh of SHOTS_NOW) {
    await page.evaluate(({ pin, pinAt, thumb, run, when, behind }) => {
      const G = window.__gait;
      // (`pinAt`: a place read from the giant's own row, in the page)
      G.pin = pinAt ? new Function('piece', `return ${pinAt};`)(G.piece) : pin ?? 0; G.thumb = !!thumb; G.behind = behind ?? 0; G.run = run;
      G.when = new Function('piece', `const s = piece.runs[${run}].s; return ${when};`);
      G.held = false;
    }, sh);
    let held = false;
    for (let t = Date.now(); Date.now() - t < 120000 && !held; ) {
      held = await page.evaluate(() => window.__gait.held);
      if (!held) await sleep(100);
    }
    // (a card of the borrowed slot's own is no part of the toy: tapped away, as a player does, before the shot)
    for (let k = 0; k < 3; k++) {
      const card = page.getByText(/Tap here when you/);
      if (!(await card.count().catch(() => 0))) break;
      await card.first().click({ timeout: 3000 }).catch(() => {});
      await sleep(600);
    }
    await sleep(350);
    const at = await page.evaluate((run) => {
      const e = window.__engine(), r = window.__gait.piece.runs[run];
      return { phase: r.s.phase, t: +r.s.t.toFixed(2), feet: r.s.feet, lead: Math.round(r.def.x + r.def.dir * r.s.moved), pokey: Math.round(e.player.x), misses: r.s.misses, spared: r.s.sparedN, stamps: r.s.stamps, broke: r.s.broke, hp: e.player.hp, zoom: +e.zoom.toFixed(3), wide: +e.frameWide.toFixed(3) };
    }, sh.run);
    const f = path.join(outDir, `gait-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (120 s)', JSON.stringify(at));
    if (!held) bad++;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad} shot(s) or build(s) wrong` : `PASS: ${SHOTS_NOW.length * ORIENTS.length} stills, ${setting}`);
process.exit(bad ? 1 : 0);
