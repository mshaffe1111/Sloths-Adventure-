/**
 * Stills of the outflow parade and the friends' chimney (ENG-39C; src/game/direct/friendsHarness.ts: `window.__play('3-77')`) on the real
 * page at phone size, upright 390x844 and sideways 844x390, 2x, JPG q85: node tools/engine/friendsshoot.mjs <out dir> [port]
 * (wantshoot.mjs's harness: a fake clock stepped a frame at a time.) The bat is calmed as its own test calms it (ENG-39A's), then each
 * moment is reached by the engine's own step from a place set as the game sets it; each shot's line names the chimney's state.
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
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [outDir = path.join(root, 'reference/qa-reports/ENG-39C/pics'), portArg] = args;
const port = Number(portArg || 5402);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 11, 12, 16);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const clear = async () => {
      for (let i = 0; i < 4; i++) {
        const t = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await t.count()) || !(await t.first().isVisible().catch(() => false))) break;
        await t.first().click({ force: true }).catch(() => {});
        await step(400);
      }
    };
    const state = () => read(() => {
      const e = window.__engine(); const f = e.pieces.find((q) => q.kind === 'friends')?.chimneys?.[0]; const pa = e.pieces.find((q) => q.kind === 'parade');
      return { chimney: f ? f.run.pieces.map((q) => q.phase).join(',') : null, parades: pa ? pa.runs.map((r) => r.runners.map((q) => q.phase[0]).join('')).join('|') : null, roots: e.ropes.filter((q) => q.look === 'root').length, px: Math.round(e.player.x), py: Math.round(e.player.y), hanging: !!e.player.hanging };
    });
    const shot = async (name) => {
      await clear();
      const file = path.join(outDir, `${name}-${orient.id}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
      console.log('shot', path.basename(file), JSON.stringify(await state()));
    };
    const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; }, [x, y, facing]);
    const open = async (id) => {
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((id) => window.__play(id), id);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate((id) => window.__engine?.()?.currentStage?.config?.id === id, id)) break;
      }
      const info = await read(() => { const e = window.__engine(); return { stage: e.currentStage.config.id, pieces: e.pieces.map((q) => q.kind) }; });
      console.log(orient.id, JSON.stringify(info));
      if (!info.pieces.includes('friends')) throw new Error(`no friends on ${id}`);
      await step(6000);
      await clear();
    };

    // ---- 3-77
    await open('3-77');
    // 1: beat 1, the wrong way: the crowd pours past him out of the dark (past its trigger 2 s)
    await stand(200, 1070);
    await step(300);
    await stand(330, 1070);
    await step(4300);
    await shot('parade-1-wrong-way');
    await step(1500);
    await shot('parade-2-crowd-passing');
    // its wants calmed (the bat, the mum, the salamander: their own tests are ENG-39A's and ENG-39B's): their walls lifted
    await read(() => { const e = window.__engine(); for (const w of e.wants.runs) { w.s.phase = 'calm'; w.calmAt = e.gameTime; if (w.wall) w.wall.broken = true; } });
    // 2: before the foot: the chimney alone (the cliff, nothing come yet)
    await stand(7060, 1070);
    await step(400);
    await shot('chimney-0-alone');
    // the pangolins roll in
    await stand(7080, 1070);
    await step(400);
    await stand(7170, 1070);
    await step(500);
    await shot('chimney-1-pangolins-roll-in');
    await step(700);
    await shot('chimney-2-step-curled');
    // 3: on the step, the bats bring the root
    await stand(7279, 1016);
    await step(250);
    await shot('chimney-3-bats-bring-root');
    await step(900);
    // 4: on the cliff, hanging on the root
    await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root' && q.x0 === 7420); const p = e.player; p.x = 7640; p.y = r.y + 86; p.vx = 0; p.vy = 0; p.grounded = false; p.hanging = true; p.facing = 1; e.ropeId = r.id; });
    await step(400);
    await shot('chimney-4-hanging-the-root');
    // 5: on the far ledge in the dark: the salamander climbs into its crack (a fresh look: stand there first, lights not yet)
    await stand(7930, 820);
    await step(600);
    await shot('chimney-5-salamander-lights');
    await step(1200);
    await shot('chimney-6-ledge-lit');
    // 6: on the lit ledge, the top over him
    await stand(8150, 725);
    await step(500);
    await shot('chimney-7-on-lit-ledge');
    // 7: beat 10: on the top floor, everyone he helped runs out past him, each looking back once
    await stand(8330, 590);
    await step(300);
    await stand(8420, 590);
    await step(3200);
    await shot('parade-3-helped-ones-out');
    await step(2600);
    await shot('parade-4-looks-back');
    await step(3000);
    await shot('parade-5-more');
    // 8: the Prowler's hall mouth, far back, its eyes in it
    await stand(8900, 590);
    await step(1500);
    await shot('hall-1-mouth');
    await stand(9250, 590);
    await step(800);
    await shot('hall-2-walks-in');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
