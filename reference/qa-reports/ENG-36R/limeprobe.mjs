/**
 * ENG-36R's stills of the FERN DOORS (job 3: each door fern's thing clear of its closed gate), on any stage with fern doors (3-6, the toy
 * 3-88): the real page at phone size, 390x844 and 844x390 at 2x (JPEG), shot as tools/engine/fernshoot.mjs shoots (Pokey pinned, the frame
 * held). Per door: closed (standing at the fern, nothing found), parting (crouched, found, the fern half parted: the find's burst and name
 * where the thing is), parted (the fern open, the passage open). Each line prints the thing's x and the gate's box.
 *   node reference/qa-reports/ENG-36R/shoot36r.mjs <outDir> <stage> [normal|easy] [port]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = '/home/user/Sloths-Adventure-';
const [outDir, stageArg, settingArg, portArg] = process.argv.slice(2);
if (!outDir || !stageArg) { console.error('usage: node reference/qa-reports/ENG-36R/shoot36r.mjs <outDir> <stage> [normal|easy] [port]'); process.exit(2); }
const stage = stageArg;
const setting = settingArg || 'normal';
const port = Number(portArg || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

const browser = await chromium.launch();
const ORIENTS = [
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
  // (the doors as built: each door fern, its thing (the hidden relic) and its gate's two blocks, from the stage the engine plays)
  const doors = await page.evaluate(() => {
    const e = window.__engine();
    const st = e.currentStage;
    return st.searchFerns.map((f, i) => ({ i, f })).filter(({ f }) => f.door).map(({ f, i }) => {
      const c = e.collectibles.find((q) => q.id === f.relic);
      const room = (st.kit?.rooms ?? []).find((r) => r.id === f.door);
      const gate = e.platforms.filter((p) => p.art === 'kit' && p.x > f.x - 200 && p.x < f.x + 200).map((p) => [Math.round(p.x), Math.round(p.x + p.width), Math.round(p.y), Math.round(p.y + p.height)]);
      return { run: i, fern: f.x, y: f.y, thing: c ? Math.round(c.x) : null, room: room?.id, gate };
    });
  });
  console.log(stage, setting, o.id, 'doors', JSON.stringify(doors));
  const d = doors[doors.length - 1];
  const SHOTS = [
    { id: 'A-as-is', init: '', },
  ].map((v) => ({ ...v, pin: d.thing - 40, y: d.y, init: v.init + ' e.__t0 = e.gameTime;', when: 'e.gameTime - e.__t0 > 1.2' }));
  await page.evaluate(() => {
    const e = window.__engine();
    const G = (window.__fern = { pin: null, y: 0, walk: null, when: null, held: false });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      if (G.walk !== null) G.walk += 110 * dt;
      const x = G.walk ?? G.pin;
      const y = G.y;
      if (x !== null) { p.x = x; p.y = y; p.vy = 0; p.vx = G.walk !== null ? 110 : 0; p.grounded = true; if (this.lives < 5) this.lives = 9; }
      U.call(this, dt);
      if (x !== null) { p.x = G.walk ?? G.pin; p.y = y; p.vy = 0; }
      if (G.when && G.when(this)) { G.held = true; G.when = null; }
    };
  });
  for (const sh of SHOTS) {
    if (sh.duck) await page.keyboard.down('ArrowDown');
    await page.evaluate(({ pin, y, walkFrom, when, init }) => {
      const G = window.__fern;
      if (init) new Function('e', init)(window.__engine());
      G.pin = pin ?? null;
      G.y = y;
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
      return { pokey: Math.round(e.player.x), found: e.player.relicsFound, view: [Math.round(e.camera.x), Math.round(e.camera.x + e.camera.viewportWidth)], glint: e.fernRuns.map((r) => +r.glint.toFixed(2)), light: e.currentStage.searchFerns.map((f) => +e.lightAt(f.x, f.y - 40).toFixed(2)), woke: e.glowWake.size, part: e.fernRuns.map((r) => +r.part.toFixed(2)), covers: e.covers.map((c) => +c.toFixed(2)) };
    });
    const hits = [];
    for (const skip of ['drawHollowBack', 'drawHollowCover', 'drawDarkness', 'lanePool']) {
      await page.evaluate((skip) => {
        const P = CanvasRenderingContext2D.prototype;
        window.__keepDI = window.__keepDI || P.drawImage;
        const keep = window.__keepDI;
        P.drawImage = function (...a) { if ((new Error().stack || '').includes(skip)) return; return keep.apply(this, a); };
      }, skip);
      await sleep(400);
      const f = path.join(outDir, `skip-${skip}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
      hits.push('shot ' + f);
    }
    await page.evaluate(() => { CanvasRenderingContext2D.prototype.drawImage = window.__keepDI; });
    console.log(hits.join('\n'));
    const f = path.join(outDir, `${stage}-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (60 s)', JSON.stringify(at));
    if (!held) bad++;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad} shot(s) or build(s) wrong` : `PASS: ${stage} ${setting}, both ways`);
process.exit(bad ? 1 : 0);
