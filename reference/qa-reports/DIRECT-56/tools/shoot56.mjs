/**
 * Stills of every beat of 5-6 "No Tea, Thank You" (DIRECT-56) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-56/tools/shoot56.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const port = Number(portArg || 5563);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-6';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-6: he is stood a little before it and walks on, so what moves is moving; places from the level's own marks */
const SCENES = {
  async level(h) {
    const L = await h.read(async (s) => (await import('/src/game/direct/level56.ts')).LEVEL_56.layouts[0][s], setting);
    const M = await h.read(async (s) => (await import('/src/game/direct/level56.ts')).MARKS_56[s], setting);
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    const cl = (id) => M.cloths.find((c) => c.id === id);
    const floors = L.beats.flatMap((b) => b.floors ?? []);
    const at = (x, up) => { const q = floors.filter((f) => x >= f.x0 && x < f.x1).map((f) => f.y).sort((a, b) => b - a); return up ? q[q.length - 1] : q[0]; };
    const go = async (name, x, walk = 300, wait = 0, up = false) => { await h.stand(x, at(x, up), 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    /** step till the page says so (or `max` ms) */
    const until = async (fn, arg, max = 9000) => { for (let t = 0; t < max; t += 100) { if (await h.read(fn, arg)) return true; await h.step(100); } console.log('  (never came)'); return false; };
    const phase = (k, want) => until(([k, want]) => window.__engine().w5.rude.view.pourers[k].phase === want, [k, want]);
    /** under a cloth, creeping from its near mouth until he is `into` px in */
    const creep = async (c, into) => { await h.stand(c.x0 - 60, c.y, 300); await h.page.keyboard.down('ArrowDown'); await h.page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, c.x0 + into); };
    const letGo = async () => { await h.page.keyboard.up('ArrowRight'); await h.page.keyboard.up('ArrowDown'); };
    const only = process.env.ONLY?.split(',');
    const shots = [
      ['01-read', (n) => go(n, M.read.x - 60, 150, 900)],
      ['01-carving', (n) => go(n, M.tree.x - 90, 0, 600)],
      ['02-first-cloth', (n) => go(n, cl('one').x0 - 190, 0, 900)],
      ['02-under-it', async (n) => { await creep(cl('one'), 150); await h.shot(n); await letGo(); }],
      ['02b-bough-or-dip', (n) => go(n, beat('2 the broken').x0 - 60, 0, 400)],
      ['02c-on-the-bough', (n) => go(n, beat('2 the broken').x0 + 300, 0, 300, true)],
      ['03-butler', (n) => go(n, cl('two').x0 - 110, 0, 700)],
      ['03-he-pours-late', async (n) => { await creep(cl('two'), 160); await letGo(); await phase(0, 'rest'); await phase(0, 'lift'); await h.step(300); await h.page.keyboard.down('ArrowRight'); await phase(0, 'pour'); await h.step(150); await h.shot(n); await letGo(); }],
      ['04-ribbon', (n) => go(n, M.drawers[0].x - 60, 0, 500)],
      ['04-drawer-out', async (n) => { await until(() => ['back', 'out'].includes(window.__engine().w5.rude.view.tugs[0].phase)); await h.step(500); await h.shot(n); }],
      ['05-in-the-way', (n) => go(n, beat('5 the butler').x0 + 170, 0, 400)],
      ['05-the-cup', (n) => go(n, M.cups[0].x - 150, 0, 600, true)],
      ['05-under-his-feet', (n) => go(n, M.cups[0].x - 60, 0, 500)],
      ['05b-first-dash', (n) => go(n, cl('pair').x0 - 110, 0, 600)],
      ['05b-in-the-open', async (n) => { await h.stand(cl('pair').x1 + 60, cl('pair').y, 0); await phase(1, 'tip'); await h.key('ArrowRight', 350); await phase(1, 'pour'); await h.step(150); await h.shot(n); }],
      ['06-the-china', (n) => go(n, cl('china').x0 - 90, 0, 200)],
      ['06-whipped-off', async (n) => { await until(() => window.__engine().w5.rude.view.cloths[4].off); await h.step(400); await h.shot(n); }],
      ['06b-the-water', (n) => go(n, M.rides[0].x0 - 130, 0, 900)],
      ['06b-on-the-tray', async (n) => { await h.stand(M.rides[0].x0 - 46, M.rides[0].y - 57, 0); await until((x) => window.__engine().player.x > x, M.rides[0].x0 + 330, 12000); await h.shot(n); }],
      ['06d-broken-boughs', (n) => go(n, M.boughs[0][0] - 50, 0, 300)],
      ['06d-the-widest', (n) => go(n, M.boughs[1][0] - 40, 0, 200, true)],
      ['06d-in-the-air', async (n) => { await h.stand(M.boughs[1][0] - 90, at(M.boughs[1][0] - 90, true), 100); await h.page.keyboard.down('ArrowRight'); await h.step(250); await h.page.keyboard.down('ArrowUp'); await h.step(400); await h.shot(n); await letGo(); await h.page.keyboard.up('ArrowUp'); await h.step(1500); }],
      ['06d-the-cup-over-water', (n) => go(n, M.cups[1].x - 170, 0, 700, true)],
      ['06e-two-tables', (n) => go(n, cl('peek').x0 - 100, 0, 600)],
      ['06e-in-the-open', async (n) => { await h.stand(cl('peek').x1 + 110, at(cl('peek').x1 + 110), 0); await phase(2, 'tip'); await h.shot(n); }],
      ['07-the-flower', (n) => go(n, M.flowers[0].x - 150, 0, 600)],
      ['07-peek', async (n) => { await h.stand(M.flowers[0].x - 10, M.flowers[0].y, 0); await phase(4, 'rest'); await phase(4, 'tip'); await h.shot(n); }],
      ['07-ducked-back', async (n) => { const c = cl('flowercloth'); await h.key('ArrowLeft', 350); await h.page.keyboard.down('ArrowDown'); await h.page.keyboard.down('ArrowLeft'); await phase(4, 'pour'); await h.step(250); await h.shot(n); await letGo(); await h.page.keyboard.up('ArrowLeft'); }],
      ['07-it-stands', async (n) => { await h.read(() => { window.__engine().w5.rude.view.thirsty[0].drunk = 2; }); await h.stand(M.flowers[0].x, M.flowers[0].y, 0); await phase(4, 'rest'); await phase(4, 'tip'); await h.key('ArrowLeft', 300); await phase(4, 'pour'); await h.step(1100); await h.shot(n); }],
      ['07b-second-water', (n) => go(n, M.rides[1].x0 - 130, 0, 900)],
      ['07b-ducked-under-the-pour', async (n) => {
        await h.stand(M.rides[1].x0 - 46, M.rides[1].y - 57, 0);
        const mid = (M.rides[1].x0 + M.rides[1].x1) / 2;
        await until((x) => window.__engine().player.x > x, mid - 150, 12000);
        await h.page.keyboard.down('ArrowDown');
        await until((x) => window.__engine().player.x > x, mid - 12, 6000);
        await h.shot(n); await h.page.keyboard.up('ArrowDown'); await h.step(1500);
      }],
      ['07b2-last-boughs', (n) => go(n, M.last[0][0] - 60, 0, 300)],
      ['07b2-in-the-air', async (n) => { await h.stand(M.last[1][0] - 60, at(M.last[1][0] - 60, true), 0); await h.page.keyboard.down('ArrowRight'); await h.step(150); await h.page.keyboard.down('ArrowUp'); await h.step(350); await h.shot(n); await letGo(); await h.page.keyboard.up('ArrowUp'); await h.step(1500); }],
      ['07c-far-flower', (n) => go(n, cl('flower2cloth').x0 - 90, 0, 600)],
      ['07c-out-by-it', async (n) => { await h.stand(M.flowers[1].x - 20, M.flowers[1].y, 0); await phase(6, 'tip'); await h.shot(n); }],
      ['08-the-door', (n) => go(n, beat('8 the door').x0 + 200, 0, 500)],
      ['08-first-table', (n) => go(n, cl('long').x0 - 100, 0, 500)],
      ['08-the-dash', async (n) => { await h.stand(cl('long').x1 + 70, cl('long').y, 0); await phase(7, 'pour'); await h.step(150); await h.shot(n); }],
      ['08-the-drawer', async (n) => { await h.stand(M.drawers[1].x - 80, M.drawers[1].y, 0); await phase(8, 'tip'); await h.shot(n); }],
      ['08-the-brave-way', async (n) => { await h.stand(cl('long2').x0 + 70, cl('long2').y - 72, 200); await h.shot(n); }],
      ['08b-two-butlers', (n) => go(n, cl('end').x0 - 110, 0, 600)],
      ['08b-out-of-step', async (n) => { await h.stand(cl('end').x1 + 90, cl('end').y, 0); await phase(10, 'pour'); await h.shot(n); }],
      ['09-last-table', (n) => go(n, cl('last').x0 - 90, 0, 600)],
      ['09-his-name', (n) => go(n, M.pot.x - 110, 0, 900)],
      ['09-last-butler', (n) => go(n, M.cups[2].x - 130, 0, 500)],
      ['09-he-bows', async (n) => { await until(() => window.__engine().w5.rude.view.cuppers[2].phase === 'bow'); await h.step(500); await h.shot(n); }],
      ['09-home', (n) => go(n, M.exit.x - 700, 0, 300)],
      ['09-exit', (n) => go(n, M.exit.x - 170, 0, 300)],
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
        // (what was said at the last place is read and tapped away first: he is set down here, he did not walk)
        for (let i = 0; i < 8 && await read(() => { const b = document.querySelector('.dg-bub:not(.dg-toast)'); if (!b) return false; b.click(); return true; }); i++) await step(500);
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
