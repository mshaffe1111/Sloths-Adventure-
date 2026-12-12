/**
 * DIRECT-36's stills of 3-6 (from DIRECT-35's shoot35.mjs) on the real page (huntedshoot.mjs's harness: a fake clock stepped a frame at a time; walking is the real arrow
 * key), upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-36/shoot36.mjs <out dir> [port] [easy|both]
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
        await page.evaluate(() => window.__play('3-6'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const L36 = '/src/game/direct/level36.ts';
      const { X, Y } = await page.evaluate(async (m) => { const q = await import(m); return { X: q.X, Y: q.Y }; }, L36);
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        const st = await read(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), py: Math.round(e.player.y), found: e.currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length, hp: e.player.hp }; });
        console.log('shot', path.basename(file), JSON.stringify(st));
      };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      /** stand him at x, on the path's floor there (or the floor y given) */
      const stand = async (x, settle = 2000, y) => {
        await read(async ([x, y, m]) => { const q = await import(m); const e = window.__engine(); const p = e.player; p.x = x; p.y = y ?? q.pathY(x); p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, L36]);
        await step(settle);
      };
      const want = (b) => !process.env.ONLY || process.env.ONLY.split(',').includes(b);
      /** Dot's card from an earlier line, tapped away as a player reads it and taps (a line's own shot keeps its card) */
      const LINES = await page.evaluate(async (m) => Object.values((await import(m)).LINES_36), L36);
      const clear = async () => { for (let k = 0; k < 4; k++) { let hit = false; for (const t of [...LINES, "Tap here when you"]) { const c = page.getByText(t, { exact: false }).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 2000 }).catch(() => {}); hit = true; await step(500); } } if (!hit) break; } };
      const crouch = async (ms) => { await page.keyboard.down('ArrowDown'); await step(ms); await page.keyboard.up('ArrowDown'); };
      const walk = async (toX, n = 300) => { await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, n, toX); await page.keyboard.up('ArrowRight'); };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, ferns: e.currentStage.searchFerns?.length ?? 0, lamp: !!e.currentStage.lamp, easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-6' || !info.ferns || !info.lamp) throw new Error('3-6 did not load with its ferns and lamp');

      // 1 the boot-dark doorway: before she has the light; then her light, and her line
      if (want('01')) {
      await stand(X.dark + 100, 3000); await shot('01a-doorway-dark');
      await stand(X.lampFrom - 60, 4000); await stand(X.sayLamp - 60, 600); await walk(X.sayLamp + 40); await step(2500); await shot('01b-doorway-her-light');
      }
      // 2 the clearing: six ferns alike, the thimble glints in her light
      if (want('02')) {
      await stand(X.thimble - 260, 1500); await walk(X.thimble - 120); await step(1500); await clear(); await step(300); await shot('02-clearing-glint');
      // a ditch on a plain walk (the doorway walk): he drops in and hops out; it must not read as a pit
      await stand(X.ditches[1] - 170, 1500); await clear(); await step(300); await shot('02b-ditch-plain-walk');
      // the thimble found with Dot's card up (the wrong fern's line): the find's box comes in and her card eases down under it (ENG-36H):
      // upright, a strip of 6 frames 0.1 s apart from the find; then the find still (the box up, the plaque 1 of 2)
      // the wrong fern's crouch line on the page, 3 s after the crouch
      await stand(X.wrong1 - 30, 600); await crouch(1500); await step(1500); await shot('02e-wrong-fern-line');
      { const up = await page.getByText(LINES.find((t) => t.startsWith('Nope')), { exact: false }).first().isVisible().catch(() => false); console.log('wrong fern line on screen:', up); }
      console.log('wrong fern run:', JSON.stringify(await read((x) => { const e = window.__engine(); const i = e.currentStage.searchFerns.findIndex((f) => f.x === x); return { i, run: e.fernRuns?.[i], ducking: e.player.ducking ?? e.player.crouching }; }, X.wrong1)));
      // her card up (the dew line, laid as a says row: stand past it), then the thimble found under it
      await clear(); await stand(X.sayDew + 20, 300);
      { const words = LINES.find((t) => t.startsWith('That was just dew')); let up = false; for (let k = 0; k < 40 && !up; k++) { up = await page.getByText(words, { exact: false }).first().isVisible().catch(() => false); if (!up) await step(200); } console.log('her card up before the find:', up); }
      await stand(X.thimble - 30, 2000);
      await page.keyboard.down('ArrowDown');
      await until(() => window.__engine().currentStage.collectibles.some((c) => c.type === 'relic' && c.collected), 150);
      await page.keyboard.up('ArrowDown');
      for (let i = 0; i < 6; i++) { await shot(`02d-find-strip-${i}`); await step(100); }
      await step(600); await shot('02c-thimble-find');
      }
      // 3 the first fern door: crouched at it, found (the second find: the plaque 2 of 2 and its tick, no goal line); it parts, the way on
      if (want('03')) {
      // door 03: closed (he stands before it), parting (0.3 s after its thing is found), parted (1.8 s after)
      await stand(X.door1 - 200, 1500); await clear(); await step(300); await shot('03a-door-closed');
      await stand(X.door1, 600);
      { const n0 = await read(() => window.__engine().currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length);
        await page.keyboard.down('ArrowDown');
        await until((n) => window.__engine().currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length > n, 150, n0);
        await page.keyboard.up('ArrowDown'); }
      await step(300); await shot('03b-door-parting');
      await step(1500); await shot('03c-door-parted');
      await stand(X.hollow1.x0 + 60, 600); await walk(X.sayDoorPokey + 40); { let up = false; for (let k = 0; k < 40 && !up; k++) { up = await page.getByText("It's a door.", { exact: false }).first().isVisible().catch(() => false); if (!up) await step(150); } console.log('pokey door card up:', up); } await step(300); await shot('03d-door-line');
      }
      // 4 the trail off the path to the nook, and the nook's fern (the brooch)
      if (want('04')) {
      await stand(X.cliff2 + 40, 1500); await walk(X.trail[0]); await step(1200); await clear(); await step(300); await shot('04a-trail');
      await stand(X.brooch - 120, 2500, Y.nook); await clear(); await step(300); await shot('04b-nook-fern');
      }
      // 5 the dew decoy: her light comes over it, its dew flashes; her line past it
      if (want('05')) {
      await stand(X.dew - 500, 1000); await walk(X.dew - 180); await step(300); await shot('05a-dew-flash');
      await walk(X.sayDew + 40); await step(2500); await shot('05b-dew-line');
      }
      // 6 the ferns run; the first rude fern's sneeze and her line
      if (want('06')) {
      await stand(X.sayPokey + 40, 3000); await clear(); await step(300); await shot('06a-ferns-run');
      // a ditch at the foot of a step down in the ferns run
      await stand(X.ditches[5] - 190, 1500); await clear(); await step(300); await shot('06e-ditch-ferns-run');
      await stand(X.rude1, 1000); await crouch(1500); await step(1200); await shot('06b-rude-fern');
      }
      // 6 the curtain over the hollow's mouth, and the hollow inside (the locket)
      if (want('06')) {
      await stand(X.curtain + 160, 2500); await clear(); await step(300); await shot('06c-root-curtain');
      await stand(X.locket + 90, 2500, Y.mid); await clear(); await step(300); await shot('06d-hollow-locket');
      }
      // 7 the root bridge
      if (want('07')) {
      await stand(X.gap[0] - 150, 2000); await clear(); await step(300); await shot('07-root-bridge');
      }
      // 8 the crumble taught over solid floor; the crumbling climb; the landing's pit
      if (want('08')) {
      await stand(X.teach[0] - 150, 2000); await clear(); await step(300); await shot('08a-crumble-teach');
      await stand(X.pit[0] - 120, 2000); await clear(); await step(300); await shot('08b-crumbling-climb');
      await stand(X.highPit[0] - 160, 2000); await clear(); await step(300); await shot('08c-landing-pit');
      }
      // 9 the last fern door, and the grotto behind it
      if (want('09')) {
      // the foot of the HIGH to MID drop, its awake glowworm over the landing (her light does not reach 300 px down)
      await stand(X.drop2 - 120, 1500); await walk(X.drop2 + 80); await step(800); await clear(); await step(300); await shot('09f-drop-foot');
      // door 09: closed (he stands before it), parting (0.3 s after its thing is found), parted (1.8 s after)
      await stand(X.door2 - 200, 1500); await clear(); await step(300); await shot('09a-door-closed');
      await stand(X.door2, 600);
      { const n0 = await read(() => window.__engine().currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length);
        await page.keyboard.down('ArrowDown');
        await until((n) => window.__engine().currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length > n, 150, n0);
        await page.keyboard.up('ArrowDown'); }
      await step(300); await shot('09b-door-parting');
      await step(1500); await shot('09c-door-parted');
      // the grotto's mouth before he goes in, then inside
      await stand(X.hollow3.x0 - 120, 2000); await clear(); await step(300); await shot('09d-grotto-mouth');
      await stand(X.hollow3.x0 + 700, 3000); await clear(); await step(300); await shot('09e-grotto');
      }
      // 10 out: her last line; the shrine and the card
      if (want('10')) {
      await stand(X.sayExit - 200, 600); await walk(X.sayExit + 40); await step(3000); await shot('10a-exit-line');
      await stand(X.exit - 220, 600); await walk(X.exit - 40, 300);
      }
      if (want('11')) {
      await page.keyboard.down('ArrowRight');
      await until(() => !window.__engine() || window.__engine().player.x > window.__engine().currentStage.exitTotemX, 300);
      await page.keyboard.up('ArrowRight');
      await step(5000); await page.screenshot({ path: path.join(outDir, `11-card-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`) }); console.log('shot 11-card');
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
