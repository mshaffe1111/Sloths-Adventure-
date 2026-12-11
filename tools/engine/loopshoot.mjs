/**
 * Stills of 3-7's loop toy (ENG-37A; src/game/direct/loopHarness.ts, `window.__play('3-86')`) on the real page at phone size, upright 390x844
 * and sideways 844x390, 2x (lampshoot.mjs's harness: a fake clock stepped a frame at a time; walking, climbing and creeping are the real
 * arrow keys). Each shot's line reads the glints drawn (pieces/glintPiece.ts glintsShown: how many in view show, how many her light put out)
 * and the light query at the point the shot is about.
 *   node tools/engine/loopshoot.mjs <out dir> [port] [easy|both]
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-37A/stills'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5399);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
// (loopHarness.ts LOOP: the heights and the places the shots stand at)
const L = { hub: 1600, mid: 1150, roof: 700, far: 1300, threadA: 452, threadB: 900, threadC: 3400, knot: 2500, letDown: 2576, hall: 3000 };

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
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
  for (const setting of settings) {
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      // (Dot on Quiet: her toy line about the fireflies (3-2's config) would sit over every shot)
      await ctx.addInitScript(() => { try { localStorage.setItem('sloth_dot_help', 'quiet'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 11, 16);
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
        await page.evaluate(() => window.__play('3-86'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, pieces: e.pieces.map((p) => p.kind), easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-86' || !info.pieces.includes('glint') || !info.pieces.includes('letDown')) throw new Error('no loop toy');
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      const state = (at) => read(async (at) => {
        const e = window.__engine(); const g = (await import('/src/game/pieces/glintPiece.ts')).glintsShown;
        const ld = e.pieces.find((p) => p.kind === 'letDown');
        return { glints: g.length, showing: g.filter((q) => q.a > 0.01).length, putOut: g.filter((q) => q.a <= 0.01).length, at: at ? +e.lightAt(at.x, at.y).toFixed(3) : undefined, px: Math.round(e.player.x), py: Math.round(e.player.y), cam: [Math.round(e.camera.x), Math.round(e.camera.y)], climbing: e.player.climbing, hanging: !!e.player.hanging, root: ld ? (ld.runs[0].down ? 'down' : 'rolled') : '-', flag: [e.checkpoint.x, e.checkpoint.y], bar: e.routeBar ? +e.routeBar.ratio().toFixed(3) : null, zoom: +(e.zoom || 1).toFixed(3) };
      }, at);
      const shot = async (name, at) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        console.log('shot', path.basename(file), JSON.stringify(await state(at)));
      };
      const stand = async (x, y, settle = 1800, facing = 1) => {
        await read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, facing]);
        await step(settle);
      };
      const onVine = async (vx, y) => read(([vx, y]) => { const e = window.__engine(); const p = e.player; const v = e.vines.find((q) => Math.abs(q.x - vx) < 3 && !q.off); p.x = v.x; p.y = y; p.grounded = false; p.climbing = true; p.hanging = false; p.climbingVineId = v.id; p.vx = 0; p.vy = 0; }, [vx, y]);
      const onRoot = async (x) => read((x) => { const e = window.__engine(); const p = e.player; const r = e.ropes.find((q) => q.x0 < x && q.x1 > x); p.x = x; p.y = r.y + 86; p.grounded = false; p.climbing = false; p.hanging = true; e.ropeId = r.id; p.vx = 0; p.vy = 0; }, x);
      // 1 P1 FROM AFAR (from below): on the hub floor under the shaft: the dark ledge 450 px over him and the thread up from it show as
      //   their glints (upright: over him; sideways the view is too short for the ledge, so 1b is sideways' far shot)
      await stand(700, L.hub, 1800, -1);
      await shot('1-glints-far', { x: L.threadB, y: L.mid - 120 });
      // 1b P1 FROM AFAR (from the top): on the east roof facing the chasm: the far thread (500 px off) and the chasm's hanging threads
      await stand(2900, L.roof, 1800, 1);
      await shot('1b-glints-far-roof', { x: L.threadC, y: L.roof + 120 });
      // 2 P1 IN HER LIGHT: at the foot of the first thread, the strand in her light shows plainly (no glints there), the rest glints on
      await stand(L.threadA + 40, L.hub, 1800, -1);
      await shot('2-thread-in-light', { x: L.threadA, y: L.hub - 60 });
      // 3 P1 on the dark ledge: its lip in her light (plain, no glints), the rest of it and the thread up from it glinting
      await stand(560, L.mid, 1800, 1);
      await shot('3-ledge-in-light', { x: 600, y: L.mid + 3 });
      // 4 P1 FROM BELOW: the hall's end; the chasm's threads hang out of reach, the far ledge high across (the way on is not from here)
      await stand(L.hall - 60, L.hub, 1800, 1);
      await shot('4-chasm-from-below', { x: 3200, y: 1180 });
      // 5 P2 ROLLED: hanging from the roof root, short of the knot; the rolled root on the east roof's lip
      await onRoot(L.knot - 160);
      await step(900);
      await shot('5-root-rolled', { x: L.letDown, y: L.roof - 17 });
      // 6 P2 LET DOWN: he creeps over the knot (the real right key); a second on, it hangs to the hub floor
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().player.x >= 2520, 200);
      await page.keyboard.up('ArrowRight');
      await step(300);
      await shot('6-root-unrolling', { x: L.letDown, y: 1000 });
      await step(1200);
      await shot('7-root-down', { x: L.letDown, y: 1200 });
      // 7b P2 DOWN, from the hub floor: it hangs from the roof's lip to the floor, a climb (straight up always climbs)
      await stand(2470, L.hub, 1500, 1);
      await shot('7b-root-down-from-hub', { x: L.letDown, y: 1400 });
      // 8 P1 DOWN THE THREAD: from the east roof's end, climbing down to the far ledge (the real down key)
      await onVine(L.threadC, L.roof + 20);
      await page.keyboard.down('ArrowDown');
      await until(() => window.__engine().player.y >= 1000, 200);
      await page.keyboard.up('ArrowDown');
      await step(200);
      await shot('8-down-the-thread', { x: L.threadC, y: 1100 });
      // 9 P5 THE DEAD END FROM THE OTHER SIDE: on the far ledge facing back west, the hall he turned back from across the chasm
      await stand(3560, L.far, 1800, -1);
      await shot('9-far-ledge-looking-back', { x: L.hall, y: L.hub });
      // 10 P5 THE CAMERA GOING WEST: running west across the hub (the real left key), the view leads west (and the HUD bar, P5b)
      await stand(1700, L.hub, 900, -1);
      await page.keyboard.down('ArrowLeft');
      await until(() => window.__engine().player.x <= 1150, 200);
      await shot('10-camera-going-west', { x: 900, y: L.hub });
      await page.keyboard.up('ArrowLeft');
      // 11 THE HUB'S ROOT KNOT (painted): at its foot, facing east, the landmark over him (upright's narrow view holds it from here)
      await stand(1760, L.hub, 1500, 1);
      await shot('11-root-knot-hub', { x: 1950, y: L.hub - 200 });
      // 12 P5b THE BAR ON THE WEST LEG, a fresh run: from the start west to the shaft (the real left key): the bar rises going west
      await page.evaluate(() => window.__play('3-86'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(200); }
      await page.keyboard.down('ArrowLeft');
      await until(() => window.__engine().player.x <= 800, 300);
      await page.keyboard.up('ArrowLeft');
      await step(300);
      await shot('12-bar-west-leg', { x: 600, y: L.hub });
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
