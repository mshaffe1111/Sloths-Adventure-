/**
 * Stills of every beat of 6-1 "The Root Maze" (DIRECT-61) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-61/tools/shoot61.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
 * (tools/engine/w5bshoot.mjs's harness.)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir, toyName = 'level', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5461);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '6-1';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 6-1, in order; places read from the level's own layout and marks */
const SCENES = {
  async level(h) {
    const { L, M, SEA } = await h.read(async (s) => { const m = await import('/src/game/direct/level61.ts'); return { L: m.build61(s), M: m.MARKS_61[s], SEA: m.SEA }; }, setting);
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    const go = async (name, x, up, walk = 300, wait = 0) => { await h.stand(x, SEA - up, 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const swim = async (name, x, deep, walk = 500) => { await h.read(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 200, vy: 0, grounded: false, climbing: false, hanging: false, facing: 1 }); e.lives = 9; }, [x, SEA + deep]); await h.key('ArrowRight', walk); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    const b = (n) => beat(n).x0, f3 = beat('3').flags[0].x, W = M.walk[0], f4 = beat('4').flags.at(-1).x, f6 = beat('6a').flags[0].x, w7 = M.pools[1][0];
    const shots = [
      ['1-gate', async (n) => go(n, 160, 60, 900)], ['1-pool', async (n) => go(n, 420, -40, 300)], ['1-hollow', async (n) => go(n, 1560, -40, 200)],
      ['2-otter', async (n) => { await h.stand(2110, SEA - 150, 300); await h.key('ArrowRight', 800); await h.step(700); await h.shot(n); }], ['2-second', async (n) => { await h.stand(2440, SEA - 150, 300); await h.key('ArrowRight', 300); for (let i = 1; i <= 4; i++) { await h.step(500); await h.shot(`${n}-${i}`); } }],
      ['3-gray', async (n) => go(n, f3 - 20, 100, 200, 400)], ['3-stumps', async (n) => go(n, 3800, 60, 200, 1200)], ['3-high', async (n) => go(n, 4200, 200, 60, 300)],
      ['4-stairs', async (n) => go(n, b('4') + 200, 40, 100, 1400)], ['4-top', async (n) => go(n, f4 + 100, 712, 100)],
      ['5-boards', async (n) => go(n, W + 60, 485, 200)],
      ['5-fall', async (n) => { await h.stand(W - 60, SEA - 712, 500); await h.key('ArrowRight', 500); await h.shot(n + '0'); await h.key('ArrowRight', 1500); await h.shot(n + '1'); await h.step(300); await h.shot(n + '2'); await h.step(500); await h.shot(n + '3'); await h.step(700); await h.shot(n + '4'); await h.step(1000); await h.shot(n + '5'); }],
      // (THE DROP, eight pictures half a second apart, from the ledge on, his thumb on the way)
      ['drop', async (n) => { await h.stand(W - 90, SEA - 712, 700); await h.page.keyboard.down('ArrowRight'); for (let i = 1; i <= 8; i++) { await h.step(500); await h.shot(`${n}-${i}`); if (i === 5) await h.page.keyboard.up('ArrowRight'); } }],
      ['5-arch', async (n) => swim(n, 1560 + W, 120)], ['5-nap', async (n) => { await swim(n + '-1', 3120 + W, 150, 300); await h.shot(n + '-2'); await swim(n + '-3', 3260 + W, 170, 300); }], ['5-arch2', async (n) => swim(n, 4400 + W, 90)],
      ['6a-1', async (n) => go(n, beat('6a').floors[1].x0 + 40, 128, 0, 900)], ['6a-2', async (n) => go(n, beat('6a').floors[2].x0 + 90, 208, 0, 900)], ['6a-crown', async (n) => { const f = beat('6a').floors[3]; await go(n, (f.x0 + f.x1) / 2, SEA - f.y, 0, 900); }], ['6a-low', async (n) => go(n, beat('6a').water[0].roots[1].x0 + 80, 22, 0, 1300)],
      ['6b-sat', async (n) => { await h.stand(M.softWall.x + 240, SEA - 110, 300); await h.page.keyboard.down('ArrowRight'); for (let i = 1; i <= 8; i++) { await h.step(400); if (i === 4) await h.page.keyboard.up('ArrowRight'); await h.shot(`${n}-${i}`); } }], ['6a-mound', async (n) => { await h.stand(M.softWall.x - 130, SEA - 40, 500); await h.shot(n + '-1'); await h.key('ArrowRight', 900); await h.shot(n + '-2'); await h.key('ArrowRight', 1500); await h.shot(n + '-3'); }], ['6c-fork', async (n) => go(n, beat('6c').floors[0].x1 - 160, 60, 200, 500)], ['6c-high', async (n) => go(n, beat('6c').floors[2].x0 + 60, 215, 0, 900)],
      ['5-rest', async (n) => { for (const [i, d] of [[1, 2170], [2, 3708]]) { await h.stand(d + W, SEA - 20, 700); await h.shot(`${n}-${i}`); await swim(`${n}-${i}-by`, d + W - 160, 130, 500); } }], ['7-rest', async (n) => { await go(n, beat('8a').x0 + 40, 60, 100, 700); const f = beat('9').flags.at(-1); await go(`${n}-last`, f.x - 60, SEA - f.floor, 0, 700); }],
      ['6c-end', async (n) => { const x = beat('6c').flags.at(-2).x; await go(n + '-1', x - 330, 205, 200); await go(n + '-2', x - 60, 50, 200); await go(n + '-3', x + 110, 50, 200); }],
      ['7-boards', async (n) => { await h.stand(w7 + 40, SEA - 112, 600); await h.shot(n + '-before'); await h.key('ArrowRight', 480); await h.shot(n + '-on'); for (let i = 1; i <= 4; i++) { await h.step(500); await h.shot(`${n}-${i}`); } }], ['7-end', async (n) => go(n, w7 + 600, 200, 200)], ['7b-mud', async (n) => { const [m0] = M.pools[2]; await h.stand(m0 - 60, SEA - 60, 500); await h.key('ArrowRight', 900); for (let i = 1; i <= 9; i++) { await h.step(700); await h.shot(`${n}-${i}`); } }],
      ['8a-in', async (n) => go(n, b('8a') + 60, 60, 300, 600)], ['8b-flag', async (n) => { await go(n, M.crux.flag - 60, 60, 200, 1300); await h.step(1700); await h.shot(n + '2'); }], // (THE PAIR: from the stump before them, half a second apart)
      ['8b-pair', async (n) => { const q = M.crux.roots[2]; await h.stand((q.x0 + q.x1) / 2, SEA - q.up, 300); for (let i = 1; i <= 8; i++) { await h.step(400); await h.shot(`${n}-${i}`); } }],
      // (THE END as one who makes it: his thumb on the way, a leap off each walk's end, two and the leaf off the last)
      ['9-last', async (n) => { const L = M.last; await h.stand(L.walks[0][0] - 60, SEA - 225, 600); await h.page.keyboard.down('ArrowRight'); let k = 0, shot = 0; for (let t = 0; t < 110; t++) { const p = await h.read(() => { const p = window.__engine().player; return { x: p.x, g: p.grounded }; }); if (k < 3 && p.g && p.x > L.walks[k][1] - 46) { await h.key('Space', 200); if (k === 2) { await h.key('Space', 700); } k++; } else await h.step(100); if (t % 6 === 0 && shot < 14) await h.shot(`${n}-${String(++shot).padStart(2, '0')}`); } await h.page.keyboard.up('ArrowRight'); }],
    ];
    for (const [n, f] of shots) if (!only || only.some((o) => n.startsWith(o))) await f(n);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ORIENT || o.id === process.env.ORIENT)) {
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
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first; the glide-in replays its stage itself)
    if (toyName !== 'glide') await step(5500);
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
