/**
 * Stills of every beat of 5-2 "Manners" (DIRECT-52) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-52/tools/shoot52.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const port = Number(portArg || 5520);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-2';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-2, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  async level(h) {
    const { L, M } = await h.read(async (s) => { const q = await import('/src/game/direct/level52.ts'); return { L: q.LEVEL_52.layouts[0][s], M: q.MARKS_52[s] }; }, setting);
    // (the scenes' heights are written as level52.ts writes them; the level is laid SKY lower, and stand()/put() add it back)
    L.exit.floor -= 300;
    for (const q of [M.table, M.note, M.deadEnd, M.deadEnd.step, ...M.ponds, ...M.ledges]) for (const k of ['y', 'top']) if (k in q) q[k] -= 300;
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    const y = (n, i = 0) => beat(n).floors[i].y;
    const go = async (name, x, fy, walk = 300, wait = 0) => { await h.stand(x, fy, 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    const [b1, b2, b2b, b2c, b3, b4] = ['1 ', '2 one', '2b', '2c', '3 red', '4 the'].map(beat);
    const shots = [
      ['01-start', async (n) => { await h.step(500); await h.shot(n); }],
      ['01-table', async (n) => { await go(n + '-a-bow', b1.chairs[0].at[0] - 90, 900, 200, 200); await h.stand(M.table.x - 40, 900, 200); await h.key('ArrowRight', 250); await h.step(2700); await h.shot(n + '-b-behind-him'); await h.step(1700); await h.shot(n + '-c-nearer'); }],
      ['02-one', async (n) => { await go(n + '-a', b2.chairs[0].at[0] - 260, 850, 300); await h.stand(b2.chairs[0].at[0] - 110, 850, 200); await h.key('ArrowRight', 500); await h.step(700); await h.shot(n + '-b-sat'); }],
      ['02b-fork', async (n) => go(n, b2b.x0 + 150, 715, 100)],
      ['02b-over', async (n) => go(n, b2b.x0 + 480, 680, 200)],
      ['02b-under', async (n) => go(n, b2b.x0 + 420, 870, 250)],
      ['02c-pots', async (n) => go(n, b2c.x0 + 30, 745, 150)],
      ['03-three', async (n) => go(n, b3.x0 + 120, 740, 200)],
      // (played by thumb: past the three, still at the stump, then he looks round)
      ['03-queue', async (n) => { await h.stand(b3.x0 + 890, 740, 100); await h.key('ArrowRight', 720); await h.step(1200); await h.shot(n + '-a-still-for-the-sparkle'); await h.step(2400); await h.shot(n + '-b-behind-him'); await h.key('ArrowLeft', 60); await h.step(500); await h.shot(n + '-c-he-looks'); }],
      ['03-step', async (n) => { await h.stand(b3.x0 + 890, 740, 100); await h.key('ArrowRight', 720); await h.step(3000); await h.put(M.deadEnd.step.x - 30, 596); await h.key('ArrowRight', 60); await h.step(900); await h.shot(n + '-second'); await h.key('ArrowLeft', 60); await h.step(900); await h.shot(n + '-second-looks-back'); await h.put(M.deadEnd.x0 + 300, M.deadEnd.y); await h.key('ArrowLeft', 100); await h.step(400); await h.shot(n + '-dead-end'); }],
      ['03b-bank', async (n) => go(n, beat('3b').x0 + 20, 650, 150)],
      ['04-fork', async (n) => go(n, beat('3b').x1 - 60, 660, 150)],
      ['04-over', async (n) => go(n, b4.x0 + 300, 680, 200)],
      ['04-stump', async (n) => { await h.stand(b4.x0 + 480, 900, 100); await h.key('ArrowRight', 350); await h.step(2600); await h.shot(n + '-a-behind-him'); await h.key('ArrowLeft', 60); await h.step(700); await h.shot(n + '-b-facing-it'); await h.step(1200); await h.shot(n + '-c-petal'); }],
      ['04b-vine', async (n) => go(n, beat('4b').x0 + 30, 690, 150)],
      ['05-dining', async (n) => go(n, beat('5 the').x0 + 240, 420 - 56, 100)],
      ['05-drop', async (n) => go(n, beat('5 the').x0 + 800, 420 - 56, 60)],
      ['05b-stair', async (n) => go(n, beat('5b').x0 + 90, 360, 100)],
      ['05b-brave', async (n) => go(n, M.brave[0].x0 + 40 - 0, M.brave[0].y - 300, 0)],
      ['05b-note', async (n) => go(n, M.note.x - 60, M.note.y, 60)],
      ['05c-back-stairs', async (n) => go(n, beat('5c').x0 + 60, 460, 150)],
      ['05d-boughs', async (n) => go(n, beat('5d').x0 + 110, 615, 150)],
      ['05d-boughs2', async (n) => go(n, beat('5d').x0 + 660, 615, 40)],
      ['06-pond', async (n) => go(n, M.ponds[0].x0 - 160, M.ponds[0].y, 150)],
      ['06c-waiting', async (n) => go(n, beat('6c').x0 + 10, 820, 100)],
      ['06z-turning', async (n) => { await go(n + '-a', L.beats.find((b) => b.name.startsWith('7b')).x0 + 540, 655, 60); }],
      ['07-ledge', async (n) => { const g = M.ledges[0]; await h.stand(g.x - 420, g.y, 100); await h.shot(n + '-a-petals'); await h.key('ArrowRight', 1300); await h.step(1500); await h.shot(n + '-b-turned-away'); await h.step(1500); await h.shot(n + '-c-coming'); await h.step(1500); await h.key('ArrowLeft', 60); await h.step(300); await h.shot(n + '-d-there'); await h.put(g.x - 64 - 39 - 24, g.y - 84); await h.key('ArrowRight', 40); await h.step(200); await h.shot(n + '-e-on-its-back'); await h.put(g.x + 60, g.top); await h.key('ArrowRight', 300); await h.step(300); await h.shot(n + '-f-upstairs'); }],
      ['07g-above', async (n) => { const g = M.ledges[0]; await h.stand(g.x - 60, g.y, 100); await h.key('ArrowLeft', 40); await h.step(3500); await h.shot(n + '-a'); await h.step(4500); await h.shot(n + '-b-at-the-edge'); }],
      ['07b-down', async (n) => go(n, beat('7b').x0 + 110, 665 , 150)],
      ['07b-down2', async (n) => go(n, beat('7b').x0 + 540, 655, 200)],
      ['08-tables', async (n) => go(n, beat('8 the').x0 + 60, 740, 200)],
      ['08-tables-high', async (n) => go(n, beat('8 the').x0 + 920, 740 - 84, 40)],
      ['08b-pond', async (n) => go(n, M.ponds[1].x0 - 160, M.ponds[1].y, 100)],
      ['08b-island', async (n) => go(n, beat('8b the island').x0 + 60, 760, 100)],
      ['08c-crux', async (n) => { const b = beat('8c'), g = M.ledges[1]; await go(n + '-a-flag', b.x0 + 150, g.y, 100); await h.stand(b.x0 + 520, g.y, 60); await h.shot(n + '-b-crumble'); await h.stand(b.x0 + 840, g.y, 200); await h.shot(n + '-c-island'); await h.stand(g.x - 60, g.y, 200); await h.shot(n + '-d-at-the-ledge'); await h.key('ArrowLeft', 40); await h.step(3500); await h.shot(n + '-e-looks-back'); await h.key('ArrowRight', 40); await h.step(4000); await h.shot(n + '-f-brought'); }],
      ['08d-out', async (n) => { const b = beat('8d'); await go(n + '-a', b.x0 - 60, 680, 20); await go(n + '-b', b.x0 + 690, 680, 0); }],
      ['09-bows', async (n) => { const b = beat('9 the curtain'); await h.stand(b.x0 + 170, 800, 300); await h.key('ArrowRight', 750); await h.shot(n + '-a'); await h.key('ArrowRight', 800); await h.shot(n + '-b'); }],
      ['09-napkin', async (n) => go(n, M.napkin - 250, 860, 600, 900)],
      ['09-end', async (n) => go(n, L.exit.x - 200, L.exit.floor, 200, 200)],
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
      async stand(x, y0, settle = 1200) {
        const y = y0 + 300;
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
        await step(settle);
      },
      async put(x, y0) { const y = y0 + 300; await read(([x, y]) => { const p = window.__engine().player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false }); }, [x, y]); await step(300); },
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
