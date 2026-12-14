/**
 * DIRECT-41's stills of 4-1 "Out of the Gorge" from the real game at phone size, upright 390x844 and sideways 844x390, 2x
 * (clawshoot.mjs's harness, ENG-41A): node reference/qa-reports/DIRECT-41/shoot41.mjs <out dir> [port] [normal|easy|both]
 * Each beat: the hang and its panel; the first rock's shadow, the tug, him under the overhang, the rock landing; the ledge panel; the creep
 * under the lip; a catch ledge; the crumble; the master with two rocks; the top's panels; the clear's card (the leaf); the exit.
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
const [outDir = path.join(here, 'pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5441);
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
let shots = 0;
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
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.SHOOT_ONLY || o.id === process.env.SHOOT_ONLY)) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      page.on('console', (m) => { if (m.type() === 'error' || /draw|render|frame/i.test(m.text()) && m.type() === 'warning') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
      const T0 = Date.UTC(2026, 11, 14, 20);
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
        await page.evaluate(() => window.__play('4-1'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const L = await read(async () => { const m = await import('/src/game/direct/level41.ts'); return { X: m.X, Y: m.Y, LEDGES: m.LEDGES, MASTER: m.MASTER, TOP: m.TOP }; });
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, direct: !!e.currentStage.direct } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '4-1') throw new Error('no 4-1');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const where = () => read(() => {
        const e = window.__engine(); const p = e.player;
        const panel = document.querySelector('[class*="panel" i]')?.textContent?.slice(0, 80) ?? null;
        return { cam: [Math.round(e.camera.x), Math.round(e.camera.y), e.camera.viewportWidth, e.camera.viewportHeight], px: Math.round(p.x), py: Math.round(p.y), climbing: !!p.climbing, hanging: !!p.hanging, held: e.panelHolding, hearts: e.player.hp ?? null, panel };
      });
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        console.log('shot', path.basename(file), JSON.stringify(await where()));
      };
      const stand = async (x, y, settle = 1600) => {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; }, [x, y]);
        await step(settle);
      };
      const walk = async (key, until, n = 120) => { await page.keyboard.down(key); for (let i = 0; i < n && !(await read(until)); i++) await step(100); await page.keyboard.up(key); };
      /** a rock's phase now, and set its clock so its warning starts `inS` s from now */
      const rockPhase = (rx) => read((rx) => { const e = window.__engine(); const r = e.proto.w4.rocks.find((q) => q.x === rx); const fallT = (r.land - r.top) / 620; const warnAt = r.every - r.warn - fallT - 0.5; const s = (((e.gameTime + r.offset) % r.every) + r.every) % r.every; return s < warnAt ? 'idle' : s < warnAt + r.warn ? 'warn' : s < warnAt + r.warn + fallT ? 'fall' : 'shatter'; }, rx);
      const waitPhase = async (rx, ph, n = 120) => { for (let i = 0; i < n && (await rockPhase(rx)) !== ph; i++) await step(100); };
      const holdThrough = async () => { for (let i = 0; i < 400 && (await read(() => !!window.__engine().panelHolding)); i++) await step(250); };
      // (the intro card has its few seconds first)
      await step(5500);
      // 1 the hang: at the start, Dot on his claw, the white below; then up the vine into the panel
      await shot('01-the-hang');
      await walk('ArrowRight', () => window.__engine().player.x >= 520, 30);
      await page.keyboard.down('ArrowUp');
      for (let i = 0; i < 40 && !(await read(() => !!window.__engine().panelHolding)); i++) await step(100);
      await page.keyboard.up('ArrowUp');
      await step(1500);
      await shot('02-hang-panel');
      await holdThrough();
      // 2 the teach line, said as he climbs on
      await page.keyboard.down('ArrowUp');
      for (let i = 0; i < 30 && (await read(() => !window.__engine().player.grounded || window.__engine().player.climbing)); i++) await step(100);
      await page.keyboard.up('ArrowUp');
      await step(600);
      await shot('03-teach-line');
      // (read, then tapped away, as a player does: the card waits for a tap)
      await step(2500);
      await page.getByText('Tap here when', { exact: false }).first().click({ timeout: 3000 }).catch(() => console.log('no teach card to tap'));
      await step(400);
      // 3 the first rock: its shadow as he reaches the tug
      await stand(L.X.tug - 200, L.Y.r1, 800);
      await read((rx) => { const e = window.__engine(); const r = e.proto.w4.rocks.find((q) => q.x === rx); const fallT = (r.land - r.top) / 620; const warnAt = r.every - r.warn - fallT - 0.5; r.offset = ((warnAt - e.gameTime - 0.4) % r.every + r.every) % r.every; }, L.X.rockA);
      await walk('ArrowRight', () => window.__engine().player.x >= window.__engine().currentStage.claw.tugs[0].x, 30);
      await step(300);
      await shot('04-first-rock-shadow-tug');
      await stand(L.X.over1[0] + 60, L.Y.r1, 300);
      await waitPhase(L.X.rockA, 'fall');
      await step(250);
      await shot('05-under-overhang-rock-falling');
      await waitPhase(L.X.rockA, 'shatter');
      await step(100);
      await shot('06-rock-landed');
      // shelter 1's middle (x 1996: the lead's card check), standing still under it
      await stand(Math.round((L.X.over1[0] + L.X.over1[1]) / 2), L.Y.r1, 1500);
      await shot('06b-shelter1-middle');
      // the crack climbs (a rest ledge with its rock)
      // (the first crack ledge with a rock on this setting: Easy keeps the second of the two)
      const rockXs = await read(() => window.__engine().proto.w4.rocks.map((r) => r.x));
      const c1 = L.LEDGES.cracks.find((c) => rockXs.includes(Math.round((c.x0 + c.x1) / 2)));
      const r1 = Math.round((c1.x0 + c1.x1) / 2);
      await stand(c1.x0 + 60, c1.y, 600);
      await waitPhase(r1, 'warn');
      await step(500);
      await shot('07-crack-ledge-rock-warning');
      // 3 the first ledge: its panel
      await stand(L.X.ledgePanel - 160, L.Y.r2, 800);
      await walk('ArrowRight', () => !!window.__engine().panelHolding, 30);
      await step(1500);
      await shot('08-ledge-panel');
      await holdThrough();
      // 4 the curb at the cut ledge's end, from the walk-up; then him hanging from the root's start, the curb under him
      await stand(L.X.pit[0] - 320, L.Y.r2, 1400);
      await shot('09a-curb-walkup');
      await read((px) => {
        const e = window.__engine(); const p = e.player; const r = e.ropes.find((q) => q.look === 'root');
        e.ropeId = r.id; e.ropeGrace = 0.25;
        Object.assign(p, { x: px, y: r.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true, isVineSwinging: false, facing: 1, invincibleTimer: 0 });
      }, L.X.pit[0] - 20);
      await step(1000);
      await shot('09b-root-start-over-curb');
      // 4 the creep under the lip
      await read((px) => {
        const e = window.__engine(); const p = e.player; const r = e.ropes.find((q) => q.look === 'root');
        e.ropeId = r.id; e.ropeGrace = 0.25;
        Object.assign(p, { x: px, y: r.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true, isVineSwinging: false, facing: 1, invincibleTimer: 0 });
      }, L.X.pit[0] + 300);
      await step(1000);
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 20; i++) await step(100);
      await page.keyboard.up('ArrowRight');
      await step(300);
      await shot('09-creep-under-lip');
      // the lips' break, mid-creep
      await read((mx) => { const e = window.__engine(); e.player.x = mx; }, (L.X.pit[0] + L.X.pit[1]) / 2);
      await step(400);
      await shot('10-creep-broken-lip');
      // 4 a MISS at the creep: let go of the root mid-creep, the fall into the white, him on the catch ledge, the stair back
      // (Down drops him from a root: engine.ts updateRope)
      await page.keyboard.down('ArrowDown');
      await step(200);
      await page.keyboard.up('ArrowDown');
      await step(150);
      await shot('11a-creep-miss-falling');
      for (let i = 0; i < 30 && !(await read(() => window.__engine().player.grounded)); i++) await step(100);
      await step(600);
      await shot('11b-creep-miss-on-catch');
      await walk('ArrowLeft', () => false, 12);
      await step(300);
      await shot('11c-creep-miss-stair-back');
      // 5 a hop gap's catch ledge (stood in it)
      const h0 = L.LEDGES.hops[0];
      await stand(h0.x0 - 60, h0.y + 100, 1400);
      await shot('12-hop-catch');
      await stand(L.LEDGES.hops[2].x0 + 80, L.LEDGES.hops[2].y, 1200);
      await shot('13-hop-gaps');
      // 5 the crumble, from its near lip, then on it
      await stand(L.X.crumble[0] - 140, L.LEDGES.hops.at(-1).y, 1200);
      await shot('14-crumble');
      // 6 the master: two rocks on the half-way ledge, the overhang
      const half = L.LEDGES.master.find((l) => l.x0 <= L.MASTER.over[0] && l.x1 >= L.MASTER.over[1]);
      await stand(L.MASTER.over[0] + 40, half.y, 600);
      await step(1500);
      await shot('15-master-overhang');
      const m1 = L.LEDGES.master[0];
      await stand(m1.x0 + 40, m1.y, 600);
      await waitPhase(rockXs.find((x) => x > m1.x0 && x < m1.x1), 'warn');
      await step(300);
      await shot('16-master-two-rocks');
      // 7 the top: its panels
      await stand(L.TOP.panel - 200, L.Y.top, 800);
      await walk('ArrowRight', () => !!window.__engine().panelHolding, 30);
      await step(1500);
      await shot('17-top-panel');
      for (let i = 0; i < 6 && (await read(() => window.__engine().panelHolding === 'cost.top')); i++) await step(2500);
      for (let i = 0; i < 40 && !(await read(() => window.__engine().panelHolding === 'cost.sorry')); i++) await step(250);
      await step(1200);
      await shot('18-sorry-panel');
      await holdThrough();
      await walk('ArrowRight', () => !!window.__engine().panelHolding, 40);
      await step(1500);
      await shot('19-horn-panel');
      await holdThrough();
      // the exit, then the clear's cards (the leaf's)
      await stand(L.X.exit - 300, L.Y.top, 800);
      await shot('20-exit');
      await walk('ArrowRight', () => window.__engine().isGameOver || !!document.querySelector('[class*="skill" i], [class*="clear" i]'), 60);
      for (let i = 0; i < 30; i++) await step(200);
      await shot('21-clear-card');
      for (let i = 0; i < 30; i++) await step(200);
      await shot('22-after-clear');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
