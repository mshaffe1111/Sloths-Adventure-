/**
 * Stills of THE BREATHING VALLEY and THE ONE-SCREEN ROOMS (ENG-W5H) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/w5hshoot.mjs <out dir> <toy: moon|wave|walkon|rooms|crowd> [port] [easy]
 * (w5bshoot.mjs's harness.) Each shot's line: his place and the piece's state.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir, toyName = 'moon', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5583);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const TOYS = { moon: '5-55', wave: '5-56', walkon: '5-57', walkclip: '5-57', rooms: '5-58', crowd: '5-59' };
const toyId = TOYS[toyName];

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each toy's scenes: (h) => shots, h the page helpers */
// (a breath set to a moment of its own: 's' the shade's middle, 'c' the light coming, 'l' the light, 'g' it going; Normal's lengths)
const AT = { s: 1.3, c: 2.6 + 0.7, l: 4.0 + 1.5, g: 7.0 + 0.6 };
const breath = (h, k, less = 0.1) => h.read((t) => { const m = window.__engine().w5.moon; m.t = t; m.from.clear(); }, AT[k] - less);
const state = (h) => () => h.read(() => {
  const e = window.__engine(), w = e.w5;
  return { breath: w.moon ? w.moon.moons.map((m) => (m.dark ? `dark ${w.moon.dark[w.moon.moons.indexOf(m)].lit}` : m.follow ? `lit ${w.moon.follow[w.moon.moons.indexOf(m)].opened.filter((o) => o >= 0).length}` : `${w.moon.breath(m).phase} ${w.moon.breath(m).u.toFixed(2)}`)) : null, stare: +w.stare.toFixed(2), soft: w.softNow.phase, room: w.rooms?.at, tries: w.rooms?.count, zoom: +e.zoom.toFixed(3) };
});
const NAME = { s: 'shade', c: 'light-coming', l: 'light', g: 'light-going' };
const SCENES = {
  async moon(h) {
    const st = state(h);
    for (const k of ['s', 'c', 'l', 'g']) {
      await h.stand(700, 900, 700);
      await breath(h, k, 0.6);
      await h.step(600);
      await h.shot(`1-first-breath-${NAME[k]}`, st);
    }
    // over the real gap, him on the first step (petal over bark), the breath gone round once
    for (const k of ['s', 'c', 'l', 'g']) {
      await breath(h, 's', 0.6);
      await h.stand(1590, 895, 200);
      await breath(h, k, 0.3);
      await h.key('ArrowRight', 60);
      await h.key('ArrowLeft', 60);
      await h.step(180);
      await h.shot(`2-over-the-gap-${NAME[k]}`, st);
    }
    // sat on a petal, over the drop
    await breath(h, 's', 0.6);
    await h.stand(1590, 895, 100);
    await breath(h, 'l', 1.2);
    await h.key('ArrowRight', 60);
    for (let i = 0; i < 20 && (await h.read(() => window.__engine().w5.softNow.phase)) !== 'held'; i++) await h.step(100);
    await h.step(200);
    await h.shot('3-sat-on-a-petal', st);
  },
  async wave(h) {
    const st = state(h);
    for (const [i, k] of ['l', 'g', 's', 'c'].entries()) {
      await breath(h, 's', 0.6);
      await h.stand(1600, 895, 100);
      await breath(h, k, 0.3);
      await h.key('ArrowRight', 60);
      await h.key('ArrowLeft', 60);
      await h.step(180);
      await h.shot(`${i + 1}-the-wave-near-flower-${NAME[k]}`, st);
    }
    await h.stand(3090, 900, 200);
    await breath(h, 'l', 3.6);
    await h.step(3600);
    await h.shot('5-the-stare', st);
  },
  async walkon(h) {
    const st = state(h);
    const x = () => h.read(() => window.__engine().player.x);
    await h.stand(600, 900, 900);
    await h.shot('1-the-dark-flower', st);
    await h.stand(930, 900, 1500);
    await h.shot('2-the-firefly-at-his-face', st);
    await h.step(1300);
    await h.shot('3-it-lights-the-steps', st);
    await h.step(1700);
    await h.shot('4-three-steps', st);
    // the great flower: he stands and looks; nothing comes
    await h.stand(2130, 900, 100);
    await h.read(() => { window.__engine().player.facing = -1; });
    await h.step(2500);
    await h.shot('5-he-looks-nothing-comes', st);
    await h.stand(1900, 900, 100);
    await h.step(900);
    await h.shot('5b-where-she-waited-the-strand', st);
    await h.stand(2130, 900, 100);
    await h.step(2500);
    // he turns his back and walks: the light comes after him, steps ahead of his feet
    await h.page.keyboard.down('ArrowRight');
    for (const [n, to] of [['6-he-turns-and-walks', 2370], ['7-the-steps-open-ahead', 2600], ['8-the-light-with-him', 3000]]) {
      for (let i = 0; i < 120 && (await x()) < to; i++) await h.step(50);
      await h.shot(n, st);
    }
    await h.page.keyboard.up('ArrowRight');
    await h.step(1600);
    await h.shot('9-he-stops-and-is-held', st);
    await h.page.keyboard.down('ArrowRight');
    for (let i = 0; i < 160 && (await x()) < 3800; i++) await h.step(50);
    await h.page.keyboard.up('ArrowRight');
    await h.step(400);
    await h.shot('10-the-far-side', st);
  },
  /** HE WALKS ON as it plays: he looks, turns, walks, stops, walks on: a frame every 100 ms (made into a clip by the caller) */
  async walkclip(h) {
    const st = state(h), x = () => h.read(() => window.__engine().player.x);
    let n = 0;
    const roll = async (ms) => { for (let t = 0; t < ms; t += 100) { await h.step(100); await h.shot(`f${String(n++).padStart(3, '0')}`, st); } };
    await h.stand(2110, 900, 100);
    await h.read(() => { window.__engine().player.facing = -1; });
    await h.step(2200);
    await roll(900);
    await h.page.keyboard.down('ArrowRight');
    while ((await x()) < 2900 && n < 60) await roll(100);
    await h.page.keyboard.up('ArrowRight');
    await roll(1200);
    await h.page.keyboard.down('ArrowRight');
    while ((await x()) < 3300 && n < 95) await roll(100);
    await h.page.keyboard.up('ArrowRight');
    await roll(400);
  },
  async rooms(h) {
    const st = state(h), doors = [[660, 900, 'soft'], [1100, 860, 'crumble'], [1525, 730, 'moon'], [1980, 660, 'climb']];
    for (const [i, [x, y, n]] of doors.entries()) {
      await h.stand(x, y, 1800);
      await h.shot(`${i + 1}-room-${n}`, st);
    }
    await h.step(2600);
    await breath(h, 'l', 0.3);
    await h.step(300);
    await h.shot('5-room-climb-light', st);
    // a miss: off the ledge, and the frame he is back
    await h.read(() => { const p = window.__engine().player; Object.assign(p, { x: 2222, y: 640, vx: 0, vy: 300, grounded: false }); });
    for (let i = 0; i < 20 && !(await h.read(() => window.__engine().w5.rooms.missed)); i++) await h.step(34);
    await h.step(100);
    await h.shot('6-a-miss-back-at-the-door', st);
  },
  async crowd(h) {
    const st = state(h);
    // (his tries, as he made them: walked and hopped by a script of keys is slow; the kept paths are set as a run of misses and one made)
    await h.read(async () => {
      const R = await import('/src/game/w5Rooms.ts');
      const run = window.__engine().w5.rooms, r = run.row.rooms[3];
      const path = [[1980, 660], [2060, 655], [2110, 570], [2150, 605], [2200, 590], [2260, 520], [2290, 550], [2250, 540], [2200, 450], [2150, 495], [2110, 490], [2070, 400], [2020, 430], [2060, 410], [2095, 375], [2130, 397], [2170, 350], [2200, 335], [2225, 362], [2260, 310], [2300, 335], [2340, 335]];
      const mk = (n, len, end, jit) => {
        const pts = [];
        for (let k = 0; k < (len - 1) * 4 + 1; k++) { const i = Math.floor(k / 4), f = (k % 4) / 4, a = path[i], b = path[Math.min(path.length - 1, i + 1)]; pts.push([a[0] + (b[0] - a[0]) * f + jit, a[1] + (b[1] - a[1]) * f]); }
        return { n, xy: Int16Array.from(pts.flatMap(([x, y]) => [Math.round(x - r.x0), Math.round(y - r.top)])), doing: Uint8Array.from(pts.map((_, k) => (k % 4 === 0 ? 0 : 1))), end, secs: (pts.length - 1) / R.TRY.rate };
      };
      const lens = [3, 5, 6, 9, 9, 12, 13, 15, 17, 18, 19, 5, 8];
      run.tries[3] = [...lens.map((l, i) => mk(i + 1, l, i % 5 === 2 ? 'sit' : 'fall', (i % 4) * 5 - 8)), mk(14, path.length, 'made', 0)];
      run.count[3] = 14;
      run.misses = 13;
    });
    await h.stand(2700, 335, 600);
    await h.page.keyboard.down('ArrowRight');
    for (let i = 0; i < 40 && !(await h.read(() => !!window.__engine().w5.rooms.crowd)); i++) await h.step(50);
    await h.page.keyboard.up('ArrowRight');
    for (const [i, ms] of [700, 900, 1100, 1300, 1100].entries()) {
      await h.step(ms);
      await h.shot(`${i + 1}-every-try-at-once`, st);
    }
    await h.step(2500);
    await h.shot('6-and-back-where-he-stood', st);
  },
};

try {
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
    const T0 = Date.UTC(2026, 11, 21, 22);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate((id) => window.__play(id), toyId);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const stage = await read(() => window.__engine()?.currentStage.config.id);
    console.log(orient.id, setting, stage);
    if (stage !== toyId) throw new Error(`no toy ${toyId}`);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const h = {
      page, read, step,
      async stand(x, y, settle = 1200) {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
        await step(settle);
      },
      async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
      async shot(name, state) {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first)
    await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
