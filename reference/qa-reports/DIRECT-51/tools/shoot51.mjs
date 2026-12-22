/**
 * Stills of every beat of 5-1 "Don't Sit" (DIRECT-51) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-51/tools/shoot51.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-1';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-1, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  async level(h) {
    const L = await h.read(async (s) => (await import('/src/game/direct/level51.ts')).LEVEL_51.layouts[0][s], setting);
    const M = await h.read(async (s) => (await import('/src/game/direct/level51.ts')).MARKS_51[s], setting);
    const beat = (n) => L.beats.find((b) => b.name === n);
    const floors = L.beats.flatMap((b) => b.floors ?? []);
    /** the road's height at x (its lowest floor), or the bough's over it */
    const at = (x, up) => { const q = floors.filter((f) => x >= f.x0 && x < f.x1).map((f) => f.y).sort((a, b) => b - a); if (!q.length) throw new Error(`no floor at x ${x}: a gap`); return up ? q[q.length - 1] : q[0]; };
    const go = async (name, x, walk = 300, wait = 0, up = false) => { await h.stand(x, at(x, up), 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    let cupT = 0;
    const only = process.env.ONLY?.split(',');
    const shots = [
      ['01-landed', (n) => go(n, 420, 0, 300)],
      ['02-roots', (n) => go(n, beat('2 the roots').x0 - 120, 300)],
      ['02-read', (n) => go(n, M.read.x + 180, 0, 500)],
      ['02b-orchids-or-bough', (n) => go(n, beat('2b the orchids, and the boughs over them').x0 - 30, 0, 300)],
      ['02b-on-the-bough', (n) => go(n, M.shy[0], 200, 200, true)],
      ['02b-orchids', (n) => go(n, M.shy[0] - 200, 500, 300)],
      ['02d-gives', (n) => go(n, M.crumbles[0][0] - 130, 0, 200)],
      ['03a-plank', (n) => go(n, M.dip[0] - 130, 100)],
      ['03a-in-the-dip', (n) => go(n, M.dip[1] - 30, 0, 200)],
      ['03b-boughs', (n) => go(n, beat('2 three boughs up').x0 + 60, 0, 200)],
      ['03b-step-pot', (n) => go(n, M.steps[0] - 220, 200)],
      ['03c-rug', (n) => go(n, M.rug.x - 200, 200)],
      ['03d-bridge', (n) => go(n, beat('3d the moss under the bridge').x0 + 30, 0, 200)],
      ['04e-islands', (n) => go(n, beat('4d the two islands').x0 + 120, 0, 200)],
      ['04-stump', (n) => go(n, M.stumps.road.x - 150, 500, 400)],
      ['04-stump-out', (n) => go(n, M.stumps.road.x - 30, 0, 900)],
      ['04b-vine', (n) => go(n, beat('4b up the vine').climbs[0].x - 150, 200)],
      ['04b-ledge', (n) => go(n, M.stumps.vine.x - 40, 0, 900, true)],
      ['04c-climb', (n) => go(n, beat('4c the old tree').climbs[0].x - 200, 200)],
      ['04d-bough', (n) => go(n, M.old.x + 170, 0, 200)],
      ['05-hollow', (n) => go(n, M.hollow[0] - 100, 100)],
      ['05-bed', async (n) => { await h.stand(M.bed.x - 60, M.bed.y - 36, 250); await h.shot(n); }],
      ['06-boughs', (n) => go(n, beat('6 the boughs down to the water').x0 + 60, 0, 200)],
      ['06b-high', (n) => go(n, beat('6b the bloom to the high road').x0 + 120, 0, 200)],
      ['06-pond', (n) => go(n, M.ponds[0].x0 - 150, 200)],
      ['06c-pond', (n) => go(n, M.ponds[1].x0 - 150, 150)],
      ['06d-bank', (n) => go(n, M.ponds[1].x1 + 180, 200)],
      ['07-two-roads', (n) => go(n, beat('7b two of them, the first, and the boughs over it').x0 + 20, 0, 300)],
      ['07-trolley-0s', (n) => go(n, M.trolleys[0].x0 - 130, 0, 0)],
      ['07-trolley-3s', async (n) => { await h.step(2500); await h.shot(n); }],
      ['07-over-its-head', (n) => go(n, M.trolleys[1].x0 + 40, 0, 1500, true)],
      ['07b-two', (n) => go(n, M.trolleys[1].x0 - 130, 0, 2500)],
      ['07c-two', (n) => go(n, M.trolleys[2].x0 - 130, 0, 2500)],
      ['07d-last-tree', (n) => go(n, beat('7d to the last tree').climbs[0].x - 130, 100)],
      ['08-top', (n) => go(n, M.evening.x + 380, 0, 400)],
      ['08-stairs', (n) => go(n, beat('8 stair one').x0 + 90, 0, 400)],
      ['08-firefly', (n) => go(n, M.dusk - 60, 400, 1500)],
      ['08-across', (n) => go(n, beat('8 the boughs across').x0 - 90, 0, 300)],
      ['08-stairs-low', (n) => go(n, beat('8 stair six').x0 + 40, 100, 300)],
      ['08-sparkle', (n) => go(n, beat('8 one sparkle more').x0 + 60, 200)],
      ['08-ledge', (n) => go(n, M.stumps.dusk.x - 60, 0, 300, true)],
      ['08-brave', (n) => go(n, M.brave[0] - 130, 0, 200)],
      ['09-bank', (n) => go(n, M.crux[0] - 150, 0, 200)],
      ['09-island', (n) => go(n, M.trolleys[3].x0 - 130, 0, 1500)],
      ['09-lip', (n) => go(n, beat('9 the boughs that give').x0 - 40, 0, 300)],
      ['09-on-the-first', async (n) => { const [a, b, y] = M.crumbles.at(-2); await h.stand((a + b) / 2, y, 300); await h.shot(n); }],
      ['09-pier', (n) => go(n, M.pier.x + 90, 0, 100)],
      // (line A, 12-22: the narrow banks between two gaps; a cup as he lands on it; Dot after a fall)
      ...[4540, 5220, 5800].map((x) => [`11-bank-${x}`, (n) => go(n, x, 0, 200)]),
      ['12-cup', async (n) => { const c = L.beats.flatMap((b) => b.props ?? []).find((q) => q.rocks); await h.stand(c.x - 90, c.floor, 2500); await h.read((x) => { const p = window.__engine().player; Object.assign(p, { x: x - 34, vx: 150, vy: -300, y: p.y - 40, grounded: false }); }, c.x); for (const t of [200, 100, 100, 100, 100, 100, 100, 100, 100, 300]) { await h.step(t); await h.shot(`${n}-${(cupT += t)}ms`, () => h.read(() => window.__engine().w5?.cupSt ?? null)); } }],
      ['13-fall', async (n) => { const d = M.drops[0]; for (let k = 1; k <= 2; k++) { await h.stand(d.x0 - 30, d.y, 300); await h.key('ArrowRight', 500); for (const t of [900, 1500, 2000]) { await h.step(t); await h.shot(`${n}${k}-${t}`, () => h.read(() => ({ hp: window.__engine().player.hp }))); } await h.step(58000); } }],
      ['10-last-stairs', (n) => go(n, beat('10 the last stairs').x0 + 200, 200)],
      ['10-table', (n) => go(n, M.end[0] - 260, 300, 300)],
      ['10-end', (n) => go(n, M.exit.x - 90, 0, 200)],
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
