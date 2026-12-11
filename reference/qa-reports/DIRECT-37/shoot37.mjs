/**
 * DIRECT-37's stills of 3-7 (from DIRECT-35's shoot35.mjs) on the real page (huntedshoot.mjs's harness: a fake clock stepped a frame at a time; walking is the real arrow
 * key), upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-37/shoot37.mjs <out dir> [port] [easy|both]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(here, 'stills'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5398);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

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
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 9, 20);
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
        await page.evaluate(() => window.__play('3-7'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const L36 = '/src/game/direct/level37.ts';
      const { X, Y } = await page.evaluate(async (m) => { const q = await import(m); return { X: q.X, Y: q.Y }; }, L36);
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        const st = await read(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), py: Math.round(e.player.y), hp: e.player.hp, hang: !!e.player.hanging, down: e.pieces?.find?.((q) => q.kind === 'letDown')?.runs?.[0]?.down ?? null, said: (e.dotGuide?.current?.text ?? e.dotCard?.text ?? '').slice(0, 40) }; });
        console.log('shot', path.basename(file), JSON.stringify(st));
      };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      /** stand him at x, on the path's floor there (or the floor y given) */
      const stand = async (x, settle = 2000, y) => {
        await read(async ([x, y, m]) => { const q = await import(m); const e = window.__engine(); const p = e.player; p.hanging = false; p.climbing = false; e.ropeId = -1; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, L36]);
        await step(settle);
      };
      const want = (b) => !process.env.ONLY || process.env.ONLY.split(',').includes(b);
      /** Dot's card from an earlier line, tapped away as a player reads it and taps (a line's own shot keeps its card) */
      const LINES = await page.evaluate(async (m) => Object.values((await import(m)).LINES_37), L36);
      const clear = async () => { for (let k = 0; k < 4; k++) { let hit = false; for (const t of [...LINES, "Tap here when you"]) { const c = page.getByText(t, { exact: false }).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 2000 }).catch(() => {}); hit = true; await step(500); } } if (!hit) break; } };
      const crouch = async (ms) => { await page.keyboard.down('ArrowDown'); await step(ms); await page.keyboard.up('ArrowDown'); };
      const left = async (toX, n = 300) => { await page.keyboard.down('ArrowLeft'); await until((x) => window.__engine().player.x <= x, n, toX); await page.keyboard.up('ArrowLeft'); };
      const walk = async (toX, n = 300) => { await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, n, toX); await page.keyboard.up('ArrowRight'); };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, lamp: !!e.currentStage.lamp, door: !!e.currentStage.riverDoors, easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-7' || !info.lamp || !info.door) throw new Error('3-7 did not load with its lamp and door');

      // FIX (12-11, the lead's ruling C): the roof walk close where a ditch was (now one plain shelf), and the shelf from below, from the
      // crawl's island under it
      if (want('F')) {
      await stand(5200, 1500, Y.roof); await clear(); await step(300); await shot('F1-roof-walk-close');
      await stand(X.islands[3][0] + 100, 2000, Y.hub); await clear(); await step(300); await shot('F2-roof-shelf-from-the-crawl');
      }
      // FLAGS (12-11, REL-1211): the three flags added in met order: on the 2400-2600 island, on the roof walk before the lip, in the river room
      if (want('G')) {
      await stand(2500 - 100, 1500, Y.hub); await clear(); await step(300); await shot('G1-flag-crawl-island');
      await stand(7300 - 100, 1500, Y.roof); await clear(); await step(300); await shot('G2-flag-roof-before-the-lip');
      }
      // THE RIVER ROOM'S END (12-11, the lead's 5:21 PM): the world ends at the river picture's right edge: no hard edge anywhere he stands
      if (want('H')) {
      await stand(12450, 1800, Y.far); await clear(); await step(300); await shot('H0-the-longer-tunnel');
      await stand(13700, 1500, Y.far); await clear(); await step(300); await shot('H1-river-room-middle');
      await stand(X.exit - 150, 1500, Y.far); await clear(); await step(300); await shot('H2-river-room-end-by-the-shrine');
      await stand(X.width - 40, 1500, Y.far); await clear(); await step(300); await shot('H3-river-room-world-edge');
      }
      // 1 the hub: the spawn beside the big knot, the start line
      if (want('01')) {
      await step(3500); await shot('01a-hub-knot-start-line');
      await clear(); await stand(X.knot + 250, 1500, Y.hub); await shot('01b-hub-knot');
      }
      // 2 the Sleeping Hall's end: the chasm, the far ledge and the river's mouth across it and high, the chasm threads' glints
      if (want('02')) {
      await stand(X.say.dead - 100, 600, Y.hub); await walk(X.say.dead + 40); await step(1200); await shot('02a-dead-end-line');
      await clear(); await stand(X.chasm[0] - 120, 2500, Y.hub); await clear(); await step(300); await shot('02b-dead-end-mouth-across');
      }
      // 3 the Root Crawl: an island, a root over soft water
      if (want('03')) {
      await stand(X.islands[2][0] + 120, 2000, Y.hub); await clear(); await step(300); await shot('03-root-crawl');
      }
      // 4 the first dark thread: its glints from the crawl, then plain in her light, and her line (going west)
      if (want('04')) {
      await stand(X.firstIsland[1] + 300, 1500, Y.hub); await shot('04a-first-thread-glints');
      await stand(X.firstIsland[1] - 20, 600, Y.hub); await left(X.thread0 + 80); await step(1500); await shot('04b-first-thread-her-light-line');
      }
      // 5 the Thread Stair; 6 the fork and the nook's heart
      if (want('05')) {
      await clear(); await stand(X.flags[5].x, 2000, Y.l1); await clear(); await step(300); await shot('05-thread-stair');
      await stand(X.thread3 + 120, 2000, Y.roof); await clear(); await step(300); await shot('06a-fork');
      await stand(X.heart + 100, 2000, Y.nook); await clear(); await step(300); await shot('06b-nook-heart');
      }
      // 7 the roof walk; the root over the hub caught at the lip, the knot, the root letting down; the view over the hub (her line)
      if (want('07')) {
      await stand(4600, 2000, Y.roof); await clear(); await step(300); await shot('07a-roof-walk');
      await stand(X.roofW[1] - 30, 1500, Y.roof); await clear(); await step(300); await shot('07b-roof-lip-rolled-root');
      await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowUp'); await step(400); await page.keyboard.up('ArrowUp');
      await until(() => window.__engine().player.hanging, 60);
      await step(700); await page.keyboard.up('ArrowRight'); await shot('07c-root-letting-down');
      await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, 600, X.say.knot + 60); await page.keyboard.up('ArrowRight');
      await step(1500); await shot('07d-over-the-hub-knot-line');
      }
      // 8 over the dead end (her line), the east ledge and the thread down; on the far ledge, across from where he turned back
      if (want('08')) {
      await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x || !window.__engine().player.hanging, 900, X.roofM[0] + 60); await page.keyboard.up('ArrowRight');
      await clear(); await stand(X.roofM[1] - 30, 800, Y.roof);
      await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowUp'); await step(400); await page.keyboard.up('ArrowUp');
      await until((x) => window.__engine().player.x >= x, 600, X.say.above + 60); await page.keyboard.up('ArrowRight');
      await step(1500); await shot('08a-over-the-dead-end-line');
      await clear(); await stand(X.roofE[1] - 60, 2000, Y.roof); await clear(); await step(300); await shot('08b-east-ledge-thread-down');
      await stand(X.flags[12].x + 60, 2500, Y.far); await clear(); await step(300); await shot('08c-far-side-of-the-dead-end');
      }
      // 9 the hidden door: the mouth; the glowworms waking down the tunnel; the river; her two cards, then Pokey's
      if (want('09')) {
      await stand(X.mouth - 150, 1500, Y.far); await clear(); await step(300); await shot('09a-river-mouth');
      await stand(X.mouth + 20, 600, Y.far); await step(1200); await shot('09b-tunnel-waking'); await step(2500); await shot('09c-tunnel-awake');
      await stand(X.say.river - 150, 600, Y.far); await walk(X.say.river + 40); await step(1500); await shot('09d-river-line');
      await clear(); await stand(X.say.pokey - 150, 600, Y.far); await walk(X.say.pokey + 40); await step(1500); await shot('09e-pokey-line');
      }
      if (want('10')) {
      await clear(); await stand(X.exit - 220, 600, Y.far);
      await page.keyboard.down('ArrowRight');
      await until(() => !window.__engine() || window.__engine().player.x > window.__engine().currentStage.exitTotemX, 300);
      await page.keyboard.up('ArrowRight');
      await step(5000); await page.screenshot({ path: path.join(outDir, `10-card-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`) }); console.log('shot 10-card');
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
