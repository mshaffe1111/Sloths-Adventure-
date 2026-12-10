/**
 * Stills of THE FERNS (ENG-36F; src/game/fernPiece.ts, fernArt.ts) on their toy (src/game/direct/fernHarness.ts, 3-88): the game's own
 * stage on the real page at phone size, upright 390x844 and sideways 844x390 at 2x (JPEG). Pokey is PINNED where a shot wants him (the
 * engine's update runs, his place is set around it) and the frame a shot asks for is HELD (update not called), so each still is a frame
 * the game drew:
 *   0a-lamp-edge ........ (ENG-36Z, the join) walking in under Dot's lamp: the wrong fern at the edge of her light (its heart 0.35-0.65),
 *                         no glowworm woken, its dew flashing as her light comes over it
 *   0b-lamp-glint ....... walking on: the right (door) fern glinting in her light, its glowworm still asleep (her light alone shows it)
 *   1-dew-and-glint ..... a stop wakes the glowworms over the wrong ferns: the rude fern's dew mid-flash, the door fern's gold glint
 *   2-glint-steady ...... a moment later: the dew gone, the glint as it was
 *   3-rude-sneeze ....... crouched at the rude fern: its sneeze puff
 *   4-door-parting ...... crouched at the door fern: found, the fern half parted
 *   5-door-open ......... the fern parted, the passage open, the count chip "Grandma's things 1 of 2"
 *   6-hollow-entering ... stepping into the hollow: its cover still up
 *   7-hollow-inside ..... inside: the cover gone
 *   node tools/engine/fernshoot.mjs <outDir> [normal|easy] [port]
 * Lessons and the wayside off so no card covers the art.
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
if (!outDir) { console.error('usage: node tools/engine/fernshoot.mjs <outDir> [normal|easy] [port]'); process.exit(2); }
const stage = '3-88';
const setting = settingArg || 'normal';
const port = Number(portArg || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

// (x of each piece: direct/fernHarness.ts FERNS)
const F = { wrong: 780, rude: 1010, door: 1236, x0: 1300, y: 770, lampFrom: 400 };
const run = (x) => `e.fernRuns[e.currentStage.searchFerns.findIndex((f) => f.x === ${x})]`;
const SHOTS = [
  // (ENG-36Z: her light alone: walking, so no stop wakes a glowworm; the hall's put back to sleep first)
  { id: '0a-lamp-edge', walkFrom: F.lampFrom + 20, init: 'e.glowWake.clear(); for (const r of e.fernRuns) r.lit = false;', when: `e.glowWake.size === 0 && e.lightAt(${F.wrong}, ${F.y - 40}) > 0.35 && e.lightAt(${F.wrong}, ${F.y - 40}) < 0.65` },
  { id: '0b-lamp-glint', walkFrom: F.door - 420, init: 'e.glowWake.clear();', when: `e.glowWake.size === 0 && ${run(F.door)}.glint > 0.99` },
  // (the stop at the start wakes the hall's glowworms out of view: put them back to sleep first, so the shot sees one wake)
  { id: '1-dew-and-glint', pin: F.rude + 70, init: 'e.glowWake.clear(); for (const r of e.fernRuns) r.lit = false;', when: `e.gameTime - ${run(F.rude)}.dewAt > 0.04 && e.gameTime - ${run(F.rude)}.dewAt < 0.12 && ${run(F.door)}.glint > 0.9` },
  { id: '2-glint-steady', pin: F.rude + 70, when: `e.gameTime - ${run(F.rude)}.dewAt > 1.2` },
  { id: '3-rude-sneeze', pin: F.rude - 30, duck: true, when: `e.gameTime - ${run(F.rude)}.puffAt > 0.1 && e.gameTime - ${run(F.rude)}.puffAt < 0.2` },
  { id: '4-door-parting', pin: F.door - 48, duck: true, when: `${run(F.door)}.part > 0.4 && ${run(F.door)}.part < 0.65` },
  { id: '5-door-open', pin: F.door - 110, when: `${run(F.door)}.part >= 1 && e.covers[0] > 0.99` },
  { id: '6-hollow-entering', walkFrom: F.x0 - 60, when: `e.player.x > ${F.x0 + 6} && e.covers[0] > 0.75` },
  { id: '7-hollow-inside', pin: F.x0 + 260, when: `e.covers[0] === 0` },
];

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
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.searchFerns?.length); }).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'no engine, or no ferns on the built stage'); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  await page.evaluate((y) => {
    const e = window.__engine();
    const G = (window.__fern = { pin: null, walk: null, when: null, held: false });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      if (G.walk !== null) G.walk += 110 * dt;
      const x = G.walk ?? G.pin;
      if (x !== null) { p.x = x; p.y = y; p.vy = 0; p.vx = G.walk !== null ? 110 : 0; p.grounded = true; if (this.lives < 5) this.lives = 9; }
      U.call(this, dt);
      if (x !== null) { p.x = G.walk ?? G.pin; p.y = y; p.vy = 0; }
      if (G.when && G.when(this)) { G.held = true; G.when = null; }
    };
  }, F.y);
  for (const sh of SHOTS) {
    if (sh.duck) await page.keyboard.down('ArrowDown');
    await page.evaluate(({ pin, walkFrom, when, init }) => {
      const G = window.__fern;
      if (init) new Function('e', init)(window.__engine());
      G.pin = pin ?? null;
      G.walk = walkFrom ?? null;
      G.when = new Function('e', `return ${when};`);
      G.held = false;
    }, sh);
    let held = false;
    for (let t = Date.now(); Date.now() - t < 60000 && !held; ) {
      held = await page.evaluate(() => window.__fern.held);
      if (!held) await sleep(50);
    }
    if (sh.duck) await page.keyboard.up('ArrowDown');
    // (Dot's card: tapped away, as a player reads it and taps)
    for (let k = 0; k < 3; k++) {
      const card = page.getByText(/Tap here when you/);
      if (!(await card.count().catch(() => 0))) break;
      const box = await card.first().boundingBox().catch(() => null);
      if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2).catch(() => {});
      await sleep(600);
    }
    await sleep(300);
    const at = await page.evaluate(() => {
      const e = window.__engine();
      return { pokey: Math.round(e.player.x), view: [Math.round(e.camera.x), Math.round(e.camera.x + e.camera.viewportWidth)], glint: e.fernRuns.map((r) => +r.glint.toFixed(2)), light: e.currentStage.searchFerns.map((f) => +e.lightAt(f.x, f.y - 40).toFixed(2)), woke: e.glowWake.size, part: e.fernRuns.map((r) => +r.part.toFixed(2)), covers: e.covers.map((c) => +c.toFixed(2)), found: e.player.relicsFound };
    });
    const f = path.join(outDir, `fern-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (60 s)', JSON.stringify(at));
    if (!held) bad++;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad} shot(s) or build(s) wrong` : `PASS: ${SHOTS.length * ORIENTS.length} stills, ${setting}`);
process.exit(bad ? 1 : 0);
