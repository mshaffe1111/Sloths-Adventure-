/**
 * Stills of a stage's walking giant from where a FOLLOWER stands (ENG-33Q; gait.ts hushOf, gaitDraw.ts drawHush: the sign over him
 * that says it walks or listens): the game's own stage on the real page at phone size, upright 390x844 and sideways 844x390 at 2x
 * (JPEG). Pokey is kept `behind` px behind its hindmost foot (a follower's place) and the frame a shot asks for is HELD (the engine's
 * update is not called while held), so every still is a frame the game drew:
 *   walking ............ a foot in the air, mid-step
 *   announce ........... its last step before a stop, its head lifting
 *   stopped ............ a second into a listen
 *   waits .............. (with `waits`) he is pinned far behind it: it walks on out of his view, then stands for him; the shot is as he
 *                        comes up and its rump is back in view (gait.ts KEEP_IN). On a build without it: the frame it stops out of view
 *   card ............... (with `card=<words>`) no pin: his thumb holds the way on (the keys) from the start until Dot's card with those
 *                        words is up, then lets go; the shot is the card on the screen
 *   node tools/engine/hushshoot.mjs <outDir> <stage id> [normal|easy] [port] [waits|card=<words>]
 * Lessons and the wayside off so no card covers the art. No stage is named in this file: it is handed one.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const [outDir, stage, settingArg, portArg, extra] = process.argv.slice(2);
if (!outDir || !stage) { console.error('usage: node tools/engine/hushshoot.mjs <outDir> <stage id> [normal|easy] [port] [waits]'); process.exit(2); }
const setting = settingArg || 'normal';
const port = Number(portArg || 5198);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

/** the beat it is on, read in the page from its own state */
const B = 'piece.runs[0].set.beats[s.beat % piece.runs[0].set.beats.length]';
const SHOTS = [
  // (mid-walk with no stop coming within the announce: nothing over him)
  { id: '1-walking', behind: 95, when: `s.phase === "walk" && !s.kept && s.feet >= 3 && s.t > 0.4 && (${B}.steps - s.step) * piece.runs[0].set.stepS - s.t > piece.runs[0].set.announce + 0.15` },
  { id: '2-announce', behind: 95, when: `s.phase === "walk" && !s.kept && ${B}.stop > 0 && (${B}.steps - s.step) * piece.runs[0].set.stepS - s.t < piece.runs[0].set.announce * 0.45` },
  { id: '3-stopped-listening', behind: 95, when: 's.phase === "stop" && s.t > 1.0' },
];
// (he is pinned 700 px behind its hindmost foot's first place: it walks on out of his view; then he walks up toward it)
const WAITS = [
  { id: '4a-out-of-his-view', pinAt: 'piece.runs[0].feet.reduce((a, b) => Math.min(a, b)) - 0', fixed: true, when: 's.kept ? s.t > 1.2 : (s.phase === "stop" && (piece.runs[0].feet.reduce((a, b) => Math.min(a, b)) > window.__engine().camera.x + window.__engine().camera.viewportWidth + 40))' },
  { id: '4b-it-waits-for-him', walkUp: true, when: 's.kept && (piece.runs[0].link.shown ?? 0) > 60' },
];
const CARD = extra?.startsWith('card=') ? extra.slice(5) : null;
const SHOTS_NOW = extra === 'waits' ? WAITS : CARD ? [] : SHOTS;

const browser = await chromium.launch();
const ORIENTS = [
  { id: 'port', viewport: { width: 390, height: 844 } },
  { id: 'land', viewport: { width: 844, height: 390 } },
];
let bad = 0;
for (const o of ORIENTS) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage && e.currentStage.gaits?.length && e.pieces?.some((q) => q.kind === 'gait')); }).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'no engine, or no giant on the built stage'); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  if (CARD) {
    // (his thumb on the way on, the keys, until the card is up)
    await page.keyboard.down('ArrowRight');
    let up = false;
    for (let t = Date.now(); Date.now() - t < 90000 && !up; ) {
      up = !!(await page.getByText(CARD).count().catch(() => 0));
      if (!up) await sleep(100);
    }
    await page.keyboard.up('ArrowRight');
    await sleep(900);
    const f = path.join(outDir, `hush-${stage}-${setting}-${o.id}-card.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    const px = await page.evaluate(() => Math.round(window.__engine().player.x));
    console.log('shot', f, up ? 'CARD UP' : 'NO CARD (90 s)', 'pokey', px);
    if (!up) bad++;
    await ctx.close();
    continue;
  }
  await page.evaluate(() => {
    const e = window.__engine();
    const piece = e.pieces.find((q) => q.kind === 'gait');
    const r0 = piece.runs[0];
    const G = (window.__gait = { piece, pin: null, when: null, held: false, behind: 0, walkUp: false });
    const U = Object.getPrototypeOf(e).update;
    const rear = () => (r0.def.dir > 0 ? Math.min(...r0.feet) : Math.max(...r0.feet));
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      // (`walkUp`: he walks toward it at a walk, 120 px/s, from where he was pinned)
      if (G.walkUp) G.pin += r0.def.dir * 120 * dt;
      const at = () => (G.behind ? rear() - r0.def.dir * G.behind : G.pin);
      if (G.pin !== null || G.behind) {
        p.x = at(); p.y = r0.def.y; p.vy = 0; p.grounded = true; p.vx = G.walkUp ? 120 * r0.def.dir : 0;
        if (this.lives < 5) this.lives = 9;
      }
      U.call(this, dt);
      if (G.pin !== null || G.behind) { p.x = at(); p.y = r0.def.y; p.vy = 0; }
      if (G.when && G.when(piece)) { G.held = true; G.when = null; }
    };
    // (he steps onto its stretch so it sets off, then is kept where the shots want him)
    G.pin = r0.def.from + r0.def.dir * 60;
  });
  await sleep(1500);
  for (const sh of SHOTS_NOW) {
    await page.evaluate(({ pinAt, fixed, walkUp, when, behind }) => {
      const G = window.__gait;
      if (pinAt && G.fixedAt === undefined) G.fixedAt = new Function('piece', `return ${pinAt};`)(G.piece) - G.piece.runs[0].def.dir * 700;
      if (fixed) G.pin = G.fixedAt;
      G.walkUp = !!walkUp;
      G.behind = behind ?? 0;
      G.when = new Function('piece', `const s = piece.runs[0].s; return ${when};`);
      G.held = false;
    }, sh);
    let held = false;
    for (let t = Date.now(); Date.now() - t < 120000 && !held; ) {
      held = await page.evaluate(() => window.__gait.held);
      if (!held) await sleep(100);
    }
    for (let k = 0; k < 3; k++) {
      const card = page.getByText(/Tap here when you/);
      if (!(await card.count().catch(() => 0))) break;
      await card.first().click({ timeout: 3000 }).catch(() => {});
      await sleep(600);
    }
    await sleep(350);
    const at = await page.evaluate(() => {
      const e = window.__engine(), r = window.__gait.piece.runs[0];
      return { phase: r.s.phase, kept: !!r.s.kept, t: +r.s.t.toFixed(2), feet: r.s.feet, lead: Math.round(r.def.x + r.def.dir * r.s.moved), pokey: Math.round(e.player.x), view: [Math.round(e.camera.x), Math.round(e.camera.x + e.camera.viewportWidth)], unseen: r.link.unseen ?? null, shown: r.link.shown === undefined ? null : Math.round(r.link.shown) };
    });
    const f = path.join(outDir, `hush-${stage}-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (120 s)', JSON.stringify(at));
    if (!held) bad++;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad} shot(s) or build(s) wrong` : `PASS: ${(CARD ? 1 : SHOTS_NOW.length) * ORIENTS.length} stills, ${setting}`);
process.exit(bad ? 1 : 0);
