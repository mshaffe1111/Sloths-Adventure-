/**
 * ENG-36G round 2 (the lead 2:16 PM): the hollows' back walls on the wall hall (src/game/direct/fernHarness.ts WALLS, 3-87), the real
 * page at phone size, 390x844 and 844x390 at 2x (JPEG), Pokey pinned inside each hollow until its cover has gone:
 *   a-grotto-3-6box .. 3-6's last hollow's box (1700 x 300), the grotto     b-grotto-toybox .. 600 x 190, the grotto
 *   c-small-toybox ... 600 x 190, the small hollow
 * Each shot logs the camera (world px of its left and top, and the zoom) so wallmeasure.py can find each box's edges in the picture.
 *   node reference/qa-reports/ENG-36G/wallshoot.mjs <outDir> <tag> [port]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const [outDir, tag, portArg] = process.argv.slice(2);
const settingArg = 'normal';
if (!outDir) { console.error('usage: node reference/qa-reports/ENG-36G/wallshoot.mjs <outDir> <tag> [port]'); process.exit(2); }
const stage = '3-87';
const setting = settingArg || 'normal';
const port = Number(portArg || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

// (x of each piece: direct/fernHarness.ts FERNS)
const F = { y: 770 };
const SHOTS = [
  { id: 'a-grotto-3-6box', pin: 1250, when: `e.covers[0] === 0 && e.gameTime > 3` },
  { id: 'b-grotto-toybox', pin: 2800, when: `e.covers[1] === 0` },
  { id: 'c-small-toybox', pin: 3900, when: `e.covers[2] === 0` },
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
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.hollows?.length); }).catch(() => false);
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
      if (x !== null) { p.x = G.walk ?? G.pin; p.y = y; p.vy = 0; if (G.face) p.facing = G.face; }
      if (G.when && G.when(this)) { G.held = true; G.when = null; }
    };
  }, F.y);
  for (const sh of SHOTS) {
    if (sh.duck) await page.keyboard.down('ArrowDown');
    await page.evaluate(({ pin, walkFrom, when, init, face }) => {
      const G = window.__fern;
      if (init) new Function('e', init)(window.__engine());
      G.face = face ?? null;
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
      return { pokey: Math.round(e.player.x), cam: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map((v) => +v.toFixed(2)), zoom: e.zoom, css: [innerWidth, innerHeight], covers: e.covers.map((c) => +c.toFixed(2)), hollows: e.currentStage.hollows.map((h) => [h.x0, h.x1, h.top, h.floor]), lamp: !!e.veil?.lights?.some((l) => l.edge === 'lamp') };
    });
    const f = path.join(outDir, `wall-${tag}-${o.id}-${sh.id}.jpg`);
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
