/**
 * SHOOT33T (ENG-33T): stills of 3-3's PAINTED giant on the real page (vite dev server), each a frame the game drew, HELD on the moment
 * a shot asks for (the engine's update is not called while held; tools/engine/gaitshoot.mjs's way, on the real stage instead of the
 * toy row). Pokey is pinned where the shot wants him: `pin` a world x, `under` the middle of that giant's four feet (under its belly),
 * `behind` px behind its hindmost foot. `thumb`: his thumb is down (he moves: a stop hears it). Phone size, 2x, upright 390x844 and
 * sideways 844x390.
 *   node reference/qa-reports/ENG-33T/shoot33t.mjs <outDir> <normal|easy> <port> [shot ids, comma-separated] [upright|sideways]
 * `walk`: no pin, his thumb holds right (he walks up to the wall and stops where it stops him). `strip`: after the held frame the
 * game runs two frames at a time, a still after each (one step of its legs, the lead's proof that they walk, not skate).
 * Prints what the page BUILT (the stage id, the setting, the giants' x) with each shot, and where the giant was when held.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const { chromium } = createRequire(root + '/package.json')('playwright');
const [outDir, setting = 'normal', portArg = '5311', only = '', orientArg = ''] = process.argv.slice(2);
const port = Number(portArg);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MEAN = (run) => `piece.runs[${run}].feet.reduce((a, b) => a + b, 0) / 4`;
/** the shots: run 0 body 1 walking (it lies down at its end), 1 body 1 waking, 2 body 2 (out of the dark, walking left), 3 the closing */
const SHOTS = [
  // (he WALKS up to the whole wall, thumb on right, and stops where it stops him: the closing is still far behind him in the dark)
  { id: '0-he-walks-up-to-the-whole-wall', walk: true, walkFrom: 13150, run: 3, when: 'window.__engine().player.x > 13250 && Math.abs(window.__engine().player.vx) < 1 && (window.__stopAt ??= window.__engine().gameTime) + 0.8 < window.__engine().gameTime' },
  // (THE STRIP: one step of body 1, every 2nd frame from a foot's lift to its landing, him under it)
  { id: 'S-one-step', under: 0, run: 0, strip: 14, when: 's.phase === "walk" && s.feet >= 9 && s.t < 0.04' },
  // (THE CYCLE: four steps, every 3rd frame, each leg's lean printed with each still: its widest is marked on the sheet)
  { id: 'C-four-steps', under: 0, run: 0, strip: 32, every: 3, when: 's.phase === "walk" && s.feet >= 9 && s.t < 0.04' },
  { id: '1-walking-him-under-it', under: 0, run: 0, when: 's.phase === "walk" && s.feet >= 8 && s.t > 0.45' },
  { id: '2-it-lifts-its-head', under: 0, run: 0, when: 's.phase === "stop" && s.t > 0.9' },
  { id: '3-the-turn-to-him-the-sign', under: 0, run: 0, thumbAfter: 'stop', when: 's.phase === "tell" && s.t > 0.35' },
  { id: '4-its-stamp', under: 0, run: 0, when: '(window.__G.thumb = false, s.phase === "stamp" && s.t > 0.12)' },
  { id: '5-lying-asleep', pin: 6000, run: 0, when: 's.phase === "asleep" && (window.__asleepAt ??= window.__engine().gameTime) + 1.4 < window.__engine().gameTime' },
  { id: '6-getting-up', pin: 6150, run: 1, when: 's.phase === "rise" && s.t > 0.6' },
  { id: '6b-up-and-walking-on', pin: 6150, run: 1, when: 's.phase === "walk" && s.feet >= 1 && s.t > 0.3' },
  { id: '7-out-of-the-dark', pin: 10900, run: 2, when: 's.phase === "walk" && s.feet >= 3 && s.t > 0.4' },
  { id: '7b-it-comes-on-to-him', pin: 10900, run: 2, when: 's.phase === "walk" && s.t > 0.4 && piece.runs[2].def.x - s.moved - 10900 < 520' },
  { id: '8-the-hold-over-him-the-ring', pin: 13000, run: 3, when: 's.phase === "stand" && s.held > 2' },
  { id: '9-its-sniff', pin: 13000, run: 3, when: 's.phase === "sniff" && s.t > 0.8' },
  { id: '10-it-walks-over-him', pin: 13000, run: 3, when: 's.phase === "off" && s.step === 3 && s.t > 0.4' },
  { id: '11-the-stamp-the-wall-breaks-him-under-it', pin: 13360, run: 3, when: 's.broke && piece.runs[3].s.phase !== "stand" && s.t >= 0.05' },
  { id: '12-the-broken-wall-after', pin: 13360, run: 3, when: 's.broke && s.t > 0.6' },
  { id: '13-prints-on-the-floor', pin: 13360, run: 3, when: 's.broke && s.t > 0.6 && (window.__G.pin = 12950, true)' },
];
const want = only ? new Set(only.split(',')) : null;
// (an id's number, '6b', or its first part, '6': a list of '6' takes 6 and 6b)
const SHOTS_NOW = SHOTS.filter((s) => !want || want.has(s.id.split('-')[0]) || want.has(s.id.split('-')[0].replace(/b$/, '')) || want.has(s.id));

// (its own process group, so the whole server goes when the shoot ends: killing npx alone left vite running and eating memory)
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopVite = () => { try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ } };
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

const browser = await chromium.launch();
const ORIENTS = [
  { id: 'upright', viewport: { width: 390, height: 844 } },
  { id: 'sideways', viewport: { width: 844, height: 390 } },
].filter((o) => !orientArg || o.id === orientArg);
let bad = 0;
for (const o of ORIENTS) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=3-3&layout=1&lessons=off`, { timeout: 300000 });
  let ok = false;
  for (let t = Date.now(); Date.now() - t < 300000 && !ok; ) {
    await sleep(1000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.config?.id === '3-3' && e.pieces?.some((q) => q.kind === 'gait')); }).catch(() => false);
  }
  if (!ok) { console.log(setting, o.id, 'no engine on 3-3'); bad++; await ctx.close(); continue; }
  const info = await page.evaluate(() => {
    const e = window.__engine();
    const piece = e.pieces.find((q) => q.kind === 'gait');
    const G = (window.__G = { piece, pin: null, under: -1, behind: 0, run: 0, thumb: false, thumbAfter: '', when: null, held: false, steps: 0 });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held && !(G.steps > 0)) return;
      // (`walkFrom`: set down there once, then he walks on his own thumb)
      if (G.walkFrom != null) { this.player.x = G.walkFrom; this.player.y = piece.runs[G.run].def.y; this.player.vy = 0; G.walkFrom = null; }
      if (G.held) G.steps--;
      const p = this.player;
      const R = piece.runs[G.run];
      // (`under`: under its belly, MIDWAY BETWEEN TWO PRINTS (its feet land on every second stride's place, def.x + an odd number of
      //  strides): the middle of its feet is where a hind foot lands, and a foot coming down on him puts him back and blinks him
      //  (heroBlink.ts). Held still where he was once the shot holds, so a strip's frames do not move him)
      const mid = (U) => { const q = piece.runs[U], m = q.feet.reduce((a, b) => a + b, 0) / 4, s2 = 2 * q.def.stride; return q.def.x + Math.round((m - q.def.x) / s2) * s2; };
      const at = () => (G.heldX != null ? G.heldX : G.under >= 0 ? mid(G.under) : G.behind ? (R.def.dir > 0 ? Math.min(...R.feet) - G.behind : Math.max(...R.feet) + G.behind) : G.pin);
      if (G.pin !== null || G.under >= 0) {
        if (G.thumbAfter && R.s.phase === G.thumbAfter && R.s.t > R.set.grace + 0.25) G.thumb = true;
        p.x = at(); p.y = R.def.y; p.vy = 0; p.grounded = true; p.vx = G.thumb ? 120 : 0;
        if (this.lives < 5) this.lives = 9;
      }
      U.call(this, dt);
      if (G.pin !== null || G.under >= 0) { p.x = at(); p.y = R.def.y; p.vy = 0; }
      if (G.when && G.when(piece)) { G.held = true; G.when = null; G.heldX = p.x; }
    };
    return { id: e.currentStage.config.id, setting: e.easy ? 'easy' : 'normal', gaits: e.currentStage.gaits.map((d) => d.x) };
  });
  console.log(`${setting} ${o.id}: BUILT ${JSON.stringify(info)}`);
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  for (const sh of SHOTS_NOW) {
    await page.evaluate(({ pin, under, behind, run, when, thumbAfter, walkFrom }) => {
      const G = window.__G;
      G.walkFrom = walkFrom ?? null;
      G.heldX = null;
      G.pin = pin ?? null; G.under = under ?? -1; G.behind = behind ?? 0; G.run = run; G.thumb = false; G.thumbAfter = thumbAfter ?? '';
      G.when = new Function('piece', `const s = piece.runs[${run}].s; return ${when};`);
      G.held = false;
    }, sh);
    if (sh.walk) await page.keyboard.down('ArrowRight');
    let held = false;
    for (let t = Date.now(); Date.now() - t < 150000 && !held; ) {
      held = await page.evaluate(() => window.__G.held);
      if (!held) {
        // (a card is tapped away, as a player does)
        const card = page.getByText(/Tap here when you|Tap to go on|Tap to continue/);
        if (await card.count().catch(() => 0)) await card.first().click({ timeout: 2000 }).catch(() => {});
        await sleep(150);
      }
    }
    await sleep(350);
    const at = await page.evaluate((run) => {
      const e = window.__engine(), r = window.__G.piece.runs[run];
      return { phase: r.s.phase, t: +r.s.t.toFixed(2), feet: r.s.feet, lead: Math.round(r.def.x + r.def.dir * r.s.moved), pokey: Math.round(e.player.x), broke: r.s.broke, zoom: +e.zoom.toFixed(3) };
    }, sh.run);
    if (sh.walk) await page.keyboard.up('ArrowRight');
    const f = path.join(outDir, `33-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', path.basename(f), held ? 'HELD' : 'NOT REACHED', JSON.stringify(at));
    if (!held) bad++;
    // (the strip: let the game run two frames at a time, a still after each)
    for (let k = 1; held && k <= (sh.strip ?? 0); k++) {
      await page.evaluate((n) => { window.__G.steps = n; }, sh.every ?? 2);
      for (let w = 0; w < 50 && (await page.evaluate(() => window.__G.steps)) > 0; w++) await sleep(60);
      await sleep(200);
      const a2 = await page.evaluate((run) => { const r = window.__G.piece.runs[run], p = window.__engine().player; return { blink: +(p.invincibleTimer > 0), trod: r.trod, knocks: window.__G.piece.knocks.length, phase: r.s.phase, t: +r.s.t.toFixed(2), feet: r.s.feet, lean: r.look.lean.map((x) => Math.round((x * 180) / Math.PI)), lift: r.look.lift.map((x) => Math.round(x)) }; }, sh.run);
      const f2 = path.join(outDir, `33-${setting}-${o.id}-${sh.id}-${String(k).padStart(2, '0')}.jpg`);
      await page.screenshot({ path: f2, type: 'jpeg', quality: 86 });
      console.log('strip', path.basename(f2), JSON.stringify(a2));
    }
  }
  await ctx.close();
}
await browser.close();
stopVite();
console.log(`EXIT ${bad ? 1 : 0} (${bad} not reached)`);
process.exit(bad ? 1 : 0);
