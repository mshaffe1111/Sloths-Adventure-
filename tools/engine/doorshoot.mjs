/**
 * Stills of 3-7's DOOR PIECES (ENG-37B) on their toy (src/game/direct/doorHarness.ts, 3-85): the game's own stage on the real page at phone
 * size, upright 390x844 and sideways 844x390 at 2x (JPEG). Pokey is PINNED where a shot wants him (the engine's update runs, his place is
 * set around it) and the frame a shot asks for is HELD (update not called), so each still is a frame the game drew:
 *   1-mouth ........... the river's mouth (painted arch) at the hall's end, the tunnel dark behind it
 *   2-tunnel-waking ... a stop at the lip: the glowworm line waking down the tunnel, the near end lit, the far end not yet (P4)
 *   3-tunnel-lit ...... a moment later: the whole line lit along the tunnel wall's specks
 *   4-river ........... the glowing river room past the tunnel
 *   5-lost-rung1 ...... lost in the hall (the watch's quiet clock wound to its rung, ground already seen): Dot's card names the arch (P6)
 *   6-lost-rung2 ...... still lost: she flies a little way toward the arch with rung 2's words
 *   node tools/engine/doorshoot.mjs <outDir> [normal|easy] [port]
 * The lost watch's clock is WOUND (its quiet time set just under the rung) so the shot does not wait 20 s; the rung itself, its words, the
 * queue and her flight are the game's. Lessons and the wayside off. The places' words are the toy's TEST WORDS.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const [outDir, settingArg, portArg] = process.argv.slice(2);
if (!outDir) { console.error('usage: node tools/engine/doorshoot.mjs <outDir> [normal|easy] [port]'); process.exit(2); }
const stage = '3-85';
const setting = settingArg || 'normal';
const port = Number(portArg || 5198);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

// (direct/doorHarness.ts DOOR; lostWatch.ts LOST)
const D = { y: 770, mouth: 1650, tunnel: 2800, river: 3600 };
const RUNG1 = setting === 'easy' ? 12 : 20, RUNG2 = setting === 'easy' ? 8 : 12;
const lost = `e.pieces.find((p) => p.kind === 'lost')`;
const lineIds = `e.currentStage.zones.find((z) => z.kind === 'dark').lights.filter((l) => l.sleep).map((l) => l.id)`;
// (the lost shots FIRST, while the arch is still the next place; each scene shot holds once the camera and the dark have settled there)
const settle = (t) => `(e.__t0 ??= e.gameTime, e.gameTime - e.__t0 > ${t})`;
const SHOTS = [
  // (lost in the hall: back on ground he has stood on; the quiet clock wound just under rung 1, then rung 2)
  { id: '5-lost-rung1', pin: 560, init: `${lost}.watch.quiet = ${RUNG1 - 0.5}; ${lost}.watch.seen.add(Math.floor(560 / 200) * 100003 + Math.floor(${D.y} / 150));`, dom: 'humming is past that big arch', wait: 1800 },
  { id: '6-lost-rung2', pin: 560, init: `${lost}.watch.quiet = ${RUNG2 - 0.5};`, dom: 'this way, to the arch', wait: 2600 },
  { id: '1-mouth', pin: D.mouth - 140, init: 'e.glowWake.clear(); e.__t0 = undefined;', when: settle(2.5) },
  // (the stop at the lip: held while the line is part lit, then once it is all lit)
  { id: '2-tunnel-waking', pin: D.mouth - 20, face: 1, init: 'e.glowWake.clear();', when: `(() => { const ids = ${lineIds}; const lit = ids.filter((i) => e.glowWake.has(i) && e.glowWake.get(i) <= e.gameTime).length; return lit >= 3 && lit <= ids.length - 3; })()` },
  { id: '3-tunnel-lit', pin: D.mouth + 330, face: 1, when: `${lineIds}.every((i) => e.glowWake.has(i) && e.gameTime - e.glowWake.get(i) > 1.2)` },
  { id: '4-river', pin: D.river - 200, init: 'e.__t0 = undefined;', when: `e.darkShow < 0.02 && ${settle(2.5)}` },
];

// (DOORSHOOT_ONLY=5,6 a few shots by their number; DOORSHOOT_ORIENT=land one orientation: a re-shoot)
const only = process.env.DOORSHOOT_ONLY?.split(',');
if (only) for (let i = SHOTS.length - 1; i >= 0; i--) if (!only.includes(SHOTS[i].id.split('-')[0])) SHOTS.splice(i, 1);
const browser = await chromium.launch();
const ORIENTS = [
  { id: 'port', viewport: { width: 390, height: 844 } },
  { id: 'land', viewport: { width: 844, height: 390 } },
];
let bad = 0;
for (const o of ORIENTS.filter((q) => !process.env.DOORSHOOT_ORIENT || q.id === process.env.DOORSHOOT_ORIENT)) {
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
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.riverDoors?.length); }).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'no engine, or no river door on the built stage'); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  await page.evaluate((y) => {
    const e = window.__engine();
    const G = (window.__door = { pin: null, face: 1, when: null, held: false });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      const x = G.pin;
      if (x !== null) { p.x = x; p.y = y; p.vy = 0; p.vx = 0; p.grounded = true; p.facing = G.face; if (this.lives < 5) this.lives = 9; }
      U.call(this, dt);
      if (x !== null) { p.x = G.pin; p.y = y; p.vy = 0; }
      if (G.when && G.when(this)) { G.held = true; G.when = null; }
    };
  }, D.y);
  for (const sh of SHOTS) {
    await page.evaluate(({ pin, face, when, init, dom }) => {
      const G = window.__door;
      G.pin = pin ?? null;
      G.face = face ?? 1;
      if (init) new Function('e', init)(window.__engine());
      G.when = dom ? null : new Function('e', `return ${when};`);
      G.held = false;
    }, sh);
    let held = false;
    for (let t = Date.now(); Date.now() - t < 60000 && !held; ) {
      held = sh.dom ? (await page.getByText(new RegExp(sh.dom)).count().catch(() => 0)) > 0 : await page.evaluate(() => window.__door.held);
      if (!held) await sleep(50);
    }
    // (a scene shot lets the camera settle on the pinned place; a card shot lets her flight land)
    await sleep(sh.wait ?? 300);
    if (sh.dom) await page.evaluate(() => { window.__door.held = true; });
    const at = await page.evaluate(() => {
      const e = window.__engine();
      const z = e.currentStage.zones.find((q) => q.kind === 'dark');
      const ids = z.lights.filter((l) => l.sleep).map((l) => l.id);
      const lp = e.pieces.find((p) => p.kind === 'lost');
      const spr = document.querySelector('.dg-spr.main'); const r = spr?.getBoundingClientRect(); let op = 1; for (let n = spr; n && n !== document.body; n = n.parentElement) op *= Number(getComputedStyle(n).opacity); const dot = r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), op: +op.toFixed(2) } : null;
      return { dot, pokey: Math.round(e.player.x), view: [Math.round(e.camera.x), Math.round(e.camera.x + e.camera.viewportWidth)], lit: ids.filter((i) => e.glowWake.has(i) && e.glowWake.get(i) <= e.gameTime).length, of: ids.length, hum: +(e.pieces.find((p) => p.kind === 'hum')?.level ?? 0).toFixed(2), rungs: lp ? lp.said.map((r) => r.key) : [] };
    });
    const f = path.join(outDir, `door-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (60 s)', JSON.stringify(at));
    if (!held) bad++;
    // (a card is tapped away after its shot, as a player reads it and taps)
    for (let k = 0; k < 4; k++) {
      // (her card's own words or its "tap here" line: a card with the Skip tips button carries no tap line, and is tapped on its words)
      const card = page.getByText(/Tap here when you|Test words:|Too dark\?/);
      if (!(await card.count().catch(() => 0))) break;
      const box = await card.first().boundingBox().catch(() => null);
      if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2).catch(() => {});
      await sleep(600);
    }
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad} shot(s) or build(s) wrong` : `PASS: ${SHOTS.length * ORIENTS.length} stills, ${setting}`);
process.exit(bad ? 1 : 0);
