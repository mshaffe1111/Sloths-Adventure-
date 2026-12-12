/**
 * Stills of the want kit (ENG-39A; src/game/direct/wantHarness.ts: `window.__play('3-81')` the bat, `window.__play('3-80')` the cub) on
 * the real page at phone size, upright 390x844 and sideways 844x390, 2x: node tools/engine/wantshoot.mjs <out dir> [port] [--easy]
 * (beadshoot.mjs's harness: a fake clock stepped a frame at a time.) Each want's moment is reached by the engine's own step from a
 * position set as the game sets it (Pokey stood, or hung on the hook's rope); each shot's line names the want's state.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-39A/pics'), portArg] = args;
const port = Number(portArg || 5398);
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
      const e = window.__engine(); const r = e.wants?.runs?.[0]; const b = r?.body?.kit;
      return r ? { want: r.s.phase, wrong: r.s.wrong, rounds: r.s.rounds, progress: +r.s.progress.toFixed(2), part: r.part, wall: r.wall ? { broken: !!r.wall.broken, risen: Math.round(r.risen) } : null, body: b ? { phase: b.phase, x: Math.round(b.x), y: Math.round(b.y) } : null, px: Math.round(e.player.x), py: Math.round(e.player.y), hanging: !!e.player.hanging } : null;
    });
    const shot = async (name) => {
      await clear();
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await state()));
    };
    const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; }, [x, y, facing]);
    const open = async (id) => {
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((id) => window.__play(id), id);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate((id) => window.__engine?.()?.currentStage?.config?.id === id, id)) break;
      }
      const info = await read(() => { const e = window.__engine(); return { stage: e.currentStage.config.id, wants: e.wants?.runs?.length ?? 0 }; });
      console.log(orient.id, JSON.stringify(info));
      if (!info.wants) throw new Error(`no wants on ${id}`);
      await step(6000);
      await clear();
    };

    // ---- 3-81, the bat that wants company
    await open('3-81');
    // 1: the bat in its gap, the empty hook before it, Pokey walking up
    await stand(1000, 770);
    await step(600);
    await shot('bat-1-want');
    // 1b: beside the gap's post (its height read against his: the lead's check, 12-12)
    await read(() => { const e = window.__engine(); const w = e.wants.runs[0].wall; const p = e.player; p.x = w.x - 22; p.y = 770; p.vx = 0; p.vy = 0; p.grounded = true; p.facing = 1; });
    await step(500);
    await shot('bat-0-beside-post');
    // 2: its tell: it looks at the empty hook
    await read(() => { const r = window.__engine().wants.runs[0]; r.s.phase = 'want'; r.s.t = r.def.tell.every - 0.05; });
    await step(300);
    await shot('bat-2-tell');
    // 3: walked into the gap: the flap and the push back (the not-that)
    await stand(1158, 770);
    await step(130);
    await shot('bat-3-not-that');
    // 4: again: Dot points at the hook
    await step(1200);
    await stand(1158, 770);
    await step(500);
    await shot('bat-4-dot-points');
    // 5: hanging on the hook, still (a second in)
    await read(() => {
      const e = window.__engine(); const r = e.wants.runs[0]; const k = r.row.hook; const rope = e.ropes.find((q) => q.x0 === k.x0 && q.x1 === k.x1);
      const p = e.player; p.x = (k.x0 + k.x1) / 2; p.y = rope.y + 86; p.vx = 0; p.vy = 0; p.grounded = false; p.climbing = false; p.hanging = true; p.facing = 1; e.ropeId = rope.id;
    });
    await step(1000);
    await shot('bat-5-hanging');
    // 6: calmed: it flips the right way up, the bloom, the gap open
    await step(2200);
    await shot('bat-6-calmed');

    // ---- 3-80, the cub's endure arena
    await open('3-80');
    // 7: the walk in: the cub on its bough, the fruit under it, the bar, the dark ring
    await stand(1300, 770);
    await step(500);
    await shot('cub-1-arena');
    // 7b: beside the bar (its height read against his; out of the cub's sight, past its bough)
    await read(() => { const e = window.__engine(); const w = e.wants.runs[0].wall; const p = e.player; p.x = w.x - 22; p.y = 770; p.vx = 0; p.vy = 0; p.grounded = true; p.facing = 1; });
    await step(500);
    await shot('cub-0-beside-bar');
    await stand(1300, 770);
    await step(300);
    // 8: its taught drop, landing on the fruit (he is past its line, CUB_ROW.teachAt, out of reach; the drop hurts nobody)
    await stand(1575, 770);
    for (let i = 0; i < 40; i++) { await step(50); const s = await state(); if (s.body.phase === 'act' && s.body.y > 700) break; }
    await shot('cub-2-taught-drop');
    await step(1500);
    await shot('cub-3-fruit-squashed');
    // 9: walked in under it (a still sloth is hidden from it, the world's stillness: he walks in), its tell (the '!')
    await step(4000);
    await stand(1690, 770, 1);
    for (let i = 0; i < 60; i++) {
      // (walked in a few px a frame: moving, so the world's stillness does not hide him)
      await read(() => { const p = window.__engine().player; if (p.x < 1785) { p.x += 6; p.vx = 180; p.facing = 1; } else p.vx = 0; });
      await step(34);
      const s = await state();
      if (s.body.phase === 'tell') break;
    }
    await step(250);
    await shot('cub-4-tell');
    await stand(1620, 770, -1);
    await step(900);
    await shot('cub-5-drop-dodged');
    // 10: sitting beside it after two rounds: the ring half lit
    await step(3500);
    await read(() => { const r = window.__engine().wants.runs[0]; r.s.rounds = 2; r.s.progress = 0.5; r.s.acts = r.acts; });
    await stand(1650, 560, 1);
    await step(800);
    await shot('cub-6-sit-half-ring');
    // 11: the last round: calmed, lying down, the ring whole, the bloom
    await read(() => { const r = window.__engine().wants.runs[0]; const need = r.def.test.rounds[window.__engine().easy ? 'easy' : 'normal']; r.s.rounds = need - 1; r.s.progress = (need - 1) / need; r.acts = r.s.acts + 1; });
    await stand(1650, 560, 1);
    await step(1900);
    await shot('cub-7-calmed-lies-down');
    await step(1400);
    await shot('cub-8-shows-collar');
    for (let i = 0; i < 80; i++) { await step(50); const s = await state(); if (s.part === 'lift' && s.wall && s.wall.risen > 30) break; }
    await shot('cub-9-lifts-bar');
    // 12: it walks him across
    await stand(2000, 770, 1);
    await step(1500);
    await stand(2150, 770, 1);
    await step(800);
    await shot('cub-10-walks-across');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
