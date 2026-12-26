/**
 * Stills of every TABLE PLACE of 5-6 (DIRECT-56, 12-23: no two alike) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-56/tools/places56.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
      ['00-drawer', (n) => go(n, M.drawers[0].x - 90, 0, 400)],
      ['00-drawer-out', async (n) => { await until(() => window.__engine().w5.rude.view.tugs[0].phase === 'out', null, 16000); await h.step(400); await h.shot(n); }],
      ['01-knoll', (n) => go(n, cl('two').x0 - 260, 0, 700)],
      ['02-bridge', (n) => go(n, cl('pair').x0 - 100, 0, 700, true)],
      ['02-bridge-mid', (n) => go(n, cl('pair').x1 + 160, 0, 500, true)],
      ['02c-ribbon', (n) => go(n, cl('china').x0 - 330, 0, 300)],
      ['02c-whipped', async (n) => { await h.stand(cl('china').x0 - 60, cl('china').y, 0); await until(() => window.__engine().w5.rude.view.cloths.some((c) => c.off), null, 16000); await h.step(700); await h.shot(n); }],
      ['02c-after', (n) => go(n, cl('china').x1 + 170, 0, 300)],
      ['03-terrace', (n) => go(n, cl('peek').x1 + 60, 0, 500)],
      ['03-terrace-up', (n) => go(n, cl('peek2').x0 - 90, 0, 500)],
      ['04-low-butler', (n) => go(n, cl('flowercloth').x1 + 60, 0, 500)],
      ['05-raft', (n) => go(n, cl('flower2cloth').x0 - 110, 0, 600, true)],
      ['05-raft-flower', (n) => go(n, cl('flower2cloth').x1 + 70, 0, 400, true)],
      ['06-over-the-top', (n) => go(n, cl('long').x0 - 110, 0, 600)],
      ['06-on-top', async (n) => { await h.stand(cl('long').x1 - 60, cl('long').y - 72, 0); await h.step(300); await h.shot(n); }],
      ['07-up-there', (n) => go(n, cl('long2').x0 - 110, 0, 500)],
      ['02a-ride', (n) => go(n, M.rides[0].x0 - 130, 0, 500)],
      ['02b-boughs', (n) => go(n, beat('6d').floors[1].x0 + 80, 0, 300, true)],
      ['05b-last-boughs', (n) => go(n, beat('7b the last').floors[1].x0 + 60, 0, 100, true)],
      // (between the two last butlers, the right one pouring: nothing reaches him)
      ['08-log-dry', async (n) => { const P = M.pourers.filter((q) => q.y === cl('end').y && q.x0 > cl('end').x0), mid = (P[0].x1 + P[1].x0) / 2, k = M.pourers.indexOf(P[1]); await h.stand(mid, P[1].y, 300); await phase(k, 'pour'); await h.step(350); await h.shot(n); console.log('  dry', JSON.stringify(await h.read(() => ({ x: window.__engine().player.x, hp: window.__engine().player.health })))); }],
      ['06d-bank', (n) => go(n, beat('6d').x1 - 230, 0, 300)],
      ['06d-trees', (n) => go(n, beat('6d').floors[3].x0 + 30, 0, 300, true)],
      // (standing against a table's end while the tea comes down: on the cloth beside him)
      ['08-log-at-the-table', async (n) => { const c = cl('end2'), P = M.pourers.filter((q) => q.y === c.y && q.x0 > cl('end').x0), k = M.pourers.indexOf(P[1]); await h.stand(c.x0 - 20, c.y, 1500); await phase(k, 'rest'); await phase(k, 'pour'); await h.step(350); await h.shot(n); console.log('  hearts', await h.read(() => window.__engine().player.hp)); }],
      ['07-flower-word', async (n) => { const f = M.flowers[0]; await h.stand(f.x - 420, f.y, 300); await h.key('ArrowRight', 900); await h.step(700); await h.shot(n); }],
      ['09-his-table', async (n) => { const x = cl('his').x0 - 420; await h.stand(x, at(x), 500); await h.page.keyboard.down('ArrowRight'); await h.step(700); await h.page.keyboard.up('ArrowRight'); await h.step(900); await h.shot(n); }],
      ['09-home', (n) => go(n, M.exit.x - 560, 0, 500)],
      ['08-log', (n) => go(n, cl('end').x0 - 110, 0, 600, true)],
      ['08-log-mid', (n) => go(n, cl('end').x1 + 120, 0, 300, true)],
      ['08-log-end', (n) => go(n, cl('end').x0 - 280, 0, 300)],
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
