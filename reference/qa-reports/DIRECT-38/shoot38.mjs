/**
 * DIRECT-38's stills of 3-8 "Throw the Light" (from tools/engine/beadshoot.mjs and DIRECT-36's shoot36.mjs) on the real page at phone
 * size, upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-38/shoot38.mjs <out dir> [port] [easy|both]
 * (a fake clock stepped a frame at a time). The bead's state is set through the kit as the game sets it (held, lying on a floor or a
 * ledge, flying from his hands on the game's own throw, puzzleKit.ts throwStart); a bead set down in a cradle's mouth latches it as the
 * game does (puzzlePlay.ts). Every place is read from direct/level38.ts (X, Y, SHAFT_LEDGES). Each shot's line names the bead and the lit ledges.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.ROOT ?? path.join(here, '..', '..', '..');
const require = createRequire(path.join(root, 'package.json'));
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
const L38 = '/src/game/direct/level38.ts';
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
      const T0 = Date.UTC(2026, 11, 11, 20);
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
        await page.evaluate(() => window.__play('3-8'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const { X, Y, SL } = await read(async (m) => { const q = await import(m); return { X: q.X, Y: q.Y, SL: q.SHAFT_LEDGES }; }, L38);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, rooms: e.kit?.rooms?.length } : null; });
      console.log(setting, orient.id, JSON.stringify(info));
      if (!info || info.stage !== '3-8') throw new Error('not 3-8');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const state = () => read(() => {
        const e = window.__engine(); const room = e.kit.rooms.find((r) => r.items.some((q) => q.variant === 'bead')); const b = room.items.find((q) => q.variant === 'bead');
        return { bead: b.mode, x: Math.round(b.x), y: Math.round(b.y), lit: room.ledges.map((l) => (l.lit ? 1 : 0)).join(''), cradles: (room.cradles ?? []).map((c) => (c.lit ? 1 : 0)).join(''),
          eyes: (e.eyeRuns ?? []).map?.((r) => r.phase[0]).join?.('') ?? '', px: Math.round(e.player.x), py: Math.round(e.player.y) };
      });
      /** Dot's line waits for a tap: tapped away, so the shot shows the room (a line's own shot keeps its card: `keep`) */
      const clear = async () => {
        for (let i = 0; i < 4; i++) {
          const t = page.getByText("Tap here when you've read it", { exact: false });
          if (!(await t.count()) || !(await t.first().isVisible().catch(() => false))) break;
          await t.first().click({ force: true }).catch(() => {});
          await step(400);
        }
      };
      const want = (b) => !process.env.ONLY || process.env.ONLY.split(',').includes(b);
      const shot = async (name, keep = false) => {
        if (!keep) await clear();
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        console.log('shot', path.basename(file), JSON.stringify(await state()));
      };
      const stand = async (x, y, facing = 1) => {
        await read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.facing = f; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, facing]);
      };
      /** the bead: 'held', or lying at x on the platform under (x, y), or on ledge k (its middle) */
      const bead = (how) => read((how) => {
        const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.items.some((q) => q.variant === 'bead')); const room = k.rooms[ri];
        const ii = room.items.findIndex((q) => q.variant === 'bead'); const b = room.items[ii];
        if (how.held) { k.held = { room: ri, item: ii }; b.mode = 'held'; return; }
        if (k.held && k.held.room === ri && k.held.item === ii) k.held = null;
        const pl = how.ledge !== undefined ? room.ledges[how.ledge].plat : e.platforms.find((q) => q.x <= how.x && q.x + q.width >= how.x && Math.abs(q.y - how.y) < 2);
        b.mode = 'rest'; b.plat = pl.id; b.x = how.ledge !== undefined ? pl.x + pl.width / 2 : how.x; b.y = pl.y;
      }, how);
      /** from his hands on the game's own throw ('up' a toss, 'fwd' a throw) */
      const send = (kind, facing = 1) => read(async ([kind, facing]) => {
        const e = window.__engine(); const { throwStart } = await import('/src/game/puzzleKit.ts');
        const k = e.kit; const ri = k.held.room; const b = k.rooms[ri].items[k.held.item]; k.held = null;
        b.body = throwStart(kind, e.player.x, e.player.y, facing); b.mode = 'fly'; b.acc = 0; b.knocked = new Set(); b.flipped = new Set(); b.thrown = true;
      }, [kind, facing]);
      // (the ledges in the room's order, as level38.ts lays them)
      const LI = { toss: 0, soft1: 1, pitA: 2, pitB: 4, pitD: 5, pitJ: 8, soft2: 10, pitC: 11, toss2: 12, pitE: 13, shaft: 16, pitH: 24, pitF: 25 };
      await step(6000);
      await clear();
      if (want('1')) { await stand(X.dark + 300, Y.low); await step(1500); await shot('01-lights-out'); }
      if (want('2')) { await bead({ x: X.drip, y: Y.low }); await stand(X.drip - 170, Y.low); await step(900); await shot('02-drip'); }
      if (want('3')) { await stand(X.cradle1 - 300, Y.low); await bead({ held: true }); await step(900); await shot('03-carried-dim'); }
      if (want('4')) {
        await stand(X.cradle1 - 40, Y.low); await bead({ held: true }); await step(600); await shot('04-cradle-before');
        await bead({ x: X.cradle1, y: Y.low }); await step(500); await shot('05-cradle-latched'); await step(1200); await shot('06-gate-up-bead-home');
      }
      if (want('5')) {
        await stand(X.tossLedge.x - 111, Y.low); await bead({ held: true }); await step(300); await send('up');
        await step(330); await shot('07-toss-up-flying'); await step(900); await shot('08-toss-up-landed-lit');
      }
      if (want('6')) {
        await stand(X.soft1Ledge - 286, Y.sh1); await bead({ held: true }); await step(300); await send('fwd');
        await step(250); await shot('09-throw-flying'); await step(900); await shot('10-throw-landed-lit');
      }
      if (want('7')) {
        // (a throw from too far back at pit A: it falls in and rolls home to his feet)
        await stand(X.pitA[0] - 200, Y.sh1); await bead({ held: true }); await step(300); await send('fwd');
        await step(700); await shot('11-miss-falling'); await step(500); await shot('12-miss-rolling-home'); await step(900); await shot('13-miss-home');
      }
      if (want('8')) {
        await stand(X.pitD[0] - 110, Y.sh1); await bead({ held: true }); await step(300); await send('fwd');
        await step(1100); await shot('14-pitD-throw-up-landed');
      }
      if (want('17')) {
        // (pit J, the climb over the pit: a toss up from the lip onto the hung ledge, then from it onto the higher one)
        await stand(X.pitJLedges[0].x - 111, Y.sh2); await bead({ held: true }); await step(300); await send('up');
        await step(330); await shot('14b-pitJ-toss-flying'); await step(900); await shot('14c-pitJ-first-ledge-lit');
        await stand(X.pitJLedges[0].x, X.pitJLedges[0].y); await bead({ ledge: LI.pitJ + 1 }); await step(1200); await shot('14d-pitJ-second-ledge');
      }
      if (want('18')) {
        // (the petals reading in the dark: the first row on the drip's floor, and the breather's reward)
        await stand(560, Y.low); await bead({ x: X.drip, y: Y.low }); await step(1500); await shot('30-petals-start');
        await stand(9560, Y.sh2b); await bead({ held: true }); await step(1500); await shot('31-petals-breather');
      }
      if (want('9')) {
        await stand(X.soft2Ledge - 286, Y.sh2b); await bead({ held: true }); await step(1500); await shot('15-eyes-watching');
        await step(300); await send('fwd'); await step(900); await shot('16-eyes-leaving'); await step(1500); await shot('17-eyes-gone');
      }
      if (want('10')) {
        await stand(X.pitC[0] - 8, Y.sh2b); await bead({ held: true }); await step(600); await shot('18-cradle-across-pitC');
        await send('fwd'); await step(600); await shot('19-cradle2-latched'); await step(1300); await shot('20-gate2-up');
      }
      if (want('11')) {
        await stand(X.pitE[0] - 280, Y.sh3); await bead({ held: true }); await step(600); await shot('21-pitE');
      }
      if (want('12')) {
        await stand(SL[0].x - 120, Y.sh3); await bead({ ledge: LI.shaft }); await step(1200); await shot('22-shaft-from-below');
        await stand(SL[3].x, SL[3].y); await bead({ ledge: LI.shaft + 4 }); await step(1200); await shot('23-shaft-mid-climb');
        await stand(SL[6].x, SL[6].y); await bead({ ledge: LI.shaft + 7 }); await step(1200); await shot('24-shaft-near-top');
      }
      if (want('13')) { await stand(X.shelf0 + 40, Y.top, -1); await bead({ held: true }); await step(1500); await shot('25-look-down'); }
      if (want('14')) {
        await stand(X.pitFLedge - 111, Y.top); await bead({ held: true }); await step(300); await send('up'); await step(1300); await shot('26-pitF-toss-up-landed');
        await stand(X.cradle3 - 40, Y.top2); await bead({ held: true }); await step(600); await shot('27-cradle3');
      }
      if (want('15')) { await stand(X.sayOut - 20, Y.top2); await bead({ held: true }); for (let i = 0; i < 30; i++) await step(100); await shot('28-out-line', true); }
      if (want('16')) {
        await stand(X.exit - 160, Y.top2);
        for (let i = 0; i < 60; i++) { await page.keyboard.down('ArrowRight'); await step(100); }
        await page.keyboard.up('ArrowRight'); await step(2500);
        for (let i = 0; i < 20 && !(await read(() => !!window.__engine()?.stageComplete || !!document.querySelector('[data-end-card], .end-card'))); i++) await step(500);
        await step(1500); await shot('29-card', true);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
