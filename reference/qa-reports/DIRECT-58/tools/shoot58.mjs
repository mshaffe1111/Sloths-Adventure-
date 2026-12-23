/**
 * Stills of every beat of 5-8 "Where She Stopped" (DIRECT-58) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-58/tools/shoot58.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const toyId = process.env.STAGE || '5-8';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-8, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  /** any stage, him set down at places and walked on a little: STAGE=4-9 AT=27880,-100:29600,-100 WALK=0 ... spots (his feet, the engine's heights) */
  async spots(h) {
    for (const [i, at] of process.env.AT.split(':').entries()) {
      const [x, y] = at.split(',').map(Number);
      await h.stand(x, y, 600);
      if (Number(process.env.WALK)) await h.key('ArrowRight', Number(process.env.WALK));
      await h.shot(`spot-${i}-${x}`);
    }
  },
  /** he waits on a moon step's bark till its petal has come and gone, a still every 1.5 s: AT=<x of the step> ... waits */
  async waits(h) {
    for (const x of process.env.AT.split(':').map(Number)) {
      const at = await h.read((x) => { const m = window.__engine().w5.moon; for (const q of m.moons) for (const st of q.steps) if (Math.abs(st.x - x) < 40 && st.bark !== undefined) { m.t = 0; for (let i = 0; i < 400 && !(m.breath(q).phase === 'shade' && m.breath(q).u < 0.1); i++) m.t += 0.05; return [st.x, st.y]; } return null; }, x);
      await h.stand(at[0], at[1], 200);
      await h.key('ArrowRight', 40);
      for (let i = 0; i < 7; i++) { await h.step(1500); await h.shot(`wait-${x}-${i}`); }
    }
  },
  /** he stands still at a place until the petal shows him he may go, then a still every 0.3 s: AT=x,y ... sign */
  async sign(h) {
    for (const at of process.env.AT.split(':')) {
      const [x, y] = at.split(',').map(Number);
      await h.stand(x, y, 600);
      for (let i = 0; i < 300 && !(await h.read(() => !!window.__engine().w5.moon.sign)); i++) await h.step(100);
      for (let i = 0; i < 6; i++) { await h.step(300); await h.shot(`sign-${x}-${i}`); }
    }
  },
  /** any stage's moon posts (STAGE=5-9 ... posts): beside the first post of each flower, its bark there */
  async posts(h) {
    const at = await h.read(() => { const e = window.__engine(); return (e.w5?.moon?.moons ?? []).filter((m) => m.steps.length).map((m) => { const q = m.steps[0], f = e.platforms.filter((p) => !p.soft && p.width > 100 && p.type === 'solid' && p.y > q.y - 260 && p.y < q.y + 420).map((p) => ({ x: Math.max(p.x + 40, Math.min(p.x + p.width - 40, q.x - 90)), y: p.y })).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; return { q: [q.x, q.y], f, phase: m.phase }; }); });
    for (const [i, m] of at.entries()) {
      if (!m.f || (process.env.ONLY && !process.env.ONLY.split(',').includes(String(i)))) continue;
      await h.stand(m.f.x, m.f.y, 300);
      await h.read(([ph, t0]) => { const w = window.__engine().w5.moon; w.t = t0 + (1 - (ph % 1)) * (w.moons.length ? 8.4 : 0); }, [m.phase, Number(process.env.T || 0.5)]);
      await h.step(300);
      await h.shot(`posts-${i}`);
    }
  },
  async level(h) {
    const M = await h.read(async (s) => (await import('/src/game/direct/level58.ts')).MARKS_58[s], setting);
    const D = 400, B = M.beats;
    /** hold the breath: the moon piece's clock put where the FIRST flower is at that moment of it (0 shut), `phase` ahead for another flower */
    const breathe = (t) => h.read((t) => { const m = window.__engine().w5?.moon; if (m) m.t = t; }, t);
    const LIT = setting === 'easy' ? 6 : 4.6;
    const L = await h.read(async (s) => (await import('/src/game/direct/level58.ts')).LEVEL_58.layouts[0][s], setting);
    const floors = L.beats.flatMap((b) => b.floors ?? []), topAt = (x, near) => floors.filter((f) => x >= f.x0 && x <= f.x1 && !f.crumble).sort((p, q) => Math.abs(p.y - near) - Math.abs(q.y - near))[0].y - D;
    const moons = L.beats.flatMap((b, i) => (b.moons ?? []).map((m) => ({ ...m, beat: i + 1 })));
    const pads = L.beats.flatMap((b) => b.pads ?? []);
    const go = async (name, x, near, { walk = 0, wait = 0, at } = {}) => { await h.stand(x, topAt(x, near + D) + D, 300); if (at !== undefined) await breathe(at); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    /** him on the bark by a flower's foot, its own light `t` s into its breath */
    const by = (n, i, t, o = {}) => { const m = moons.filter((q) => q.beat === n && !q.dark && !q.follow)[i]; const P = setting === 'easy' ? 11 : 8.4; return [m.x - 40 + (o.dx ?? 0), m.floor - D, { at: ((t - (m.phase ?? 0) * P) % P + P) % P, wait: 300 }]; };
    const dark = moons.find((m) => m.dark);
    const shots = [
      ['1a-rim', async (n) => go(n, 200, 620, { walk: 300 })],
      ['1b-two-roads', async (n) => go(n, 1200, 760, { wait: 200 })],
      ['1c-dip', async (n) => go(n, 2430, 825, { wait: 200 })],
      ['2-first-breath', async (n) => go(n, 4300, 1070, { at: LIT, wait: 300 })],
      ['2b-posts-on-the-ground', async (n) => go(n, 4300, 1070, { at: 0.5, wait: 300 })],
      ['3a-arch', async (n) => go(n, ...by(3, 0, LIT))],
      ['3b-dip', async (n) => go(n, ...by(3, 1, 0.4))],
      // (five moments across one light)
      ['3c-light', async () => { const [x, f, o] = by(3, 1, 3.8), k = setting === 'easy' ? 1.27 : 1; await go('3c-light-1-of-5', x, f, o); for (const [i, ms] of [1000, 800, 500, 400].entries()) { await h.step(ms * k); await h.shot(`3c-light-${i + 2}-of-5`); } }],
      ['4a-part', async (n) => go(n, B[4] + 290, 1010, { at: LIT, wait: 400 })],
      ['4b-middle-flower', async (n) => go(n, M.middle - 150, 1040, { at: LIT + 3.4, wait: 400 })],
      ['5a-over-the-shade', async (n) => go(n, ...by(5, 0, LIT))],
      ['5b-the-steam', async (n) => go(n, M.steam - 160, 1100, { wait: 400 })],
      ['5c-the-shade', async (n) => go(n, M.stump + 120, 1330, { wait: 500 })],
      ['5d-the-leaves', async (n) => go(n, pads[0].at[0].x - 110, 1070, { wait: 5200 })],
      ['5e-the-stair', async (n) => go(n, M.dark - 540, 984, { wait: 300 })],
      ['5f-the-dark-walk', async (n) => go(n, M.dark - 260, 1290, { wait: 300 })],
      ['6a-the-dark-flower', async (n) => go(n, M.dark - 60, 1290, { wait: 400 })],
      ['6b-the-small-light', async (n) => go(n, M.dark + 170, 1290, { wait: 1700 })],
      ['6c-three-steps', async (n) => { await h.step(2600); await h.shot(n); }],
      ['7a-the-wave', async (n) => go(n, ...by(7, 0, LIT))],
      ['7aa-the-flag-between', async (n) => go(n, 18810, 1008, { at: 0.5, wait: 300 })],
      ['7b-the-crux', async (n) => go(n, pads[pads.length - 1].at[0].x - 110, 890, { wait: 5600 })],
      ['7bb-three-steps', async (n) => go(n, ...by(7, 3, LIT))],
      ['7bc-easy-steps', async (n) => go(n, M.crux + 560, 914, { at: 0.5, wait: 300 })],
      ['7c-let-it-go', async (n) => go(n, ...by(7, 4, LIT + 2.6, { dx: 40 }))],
      ['8a0-the-carving-from-the-bank', async (n) => go(n, M.carving - 330, 443, { wait: 300 })],
      ['8a-the-place', async (n) => go(n, M.carving - 230, 443, { walk: 400, wait: 300 })],
      ['8b-the-great-flower', async (n) => go(n, M.flower - 200, 428, { wait: 1800 })],
      ['9a-he-looks', async (n) => go(n, M.lip - 40, 428, { wait: 200 })],
      ['9aa-walked-to-the-lip', async (n) => { await go('9aa-0-by-the-flower', M.flower + 40, 428, { wait: 1200 }); for (let i = 0; i < 40; i++) { if (await h.read((x) => window.__engine().player.x > x, M.lip - 70)) break; await h.key('ArrowRight', 100); } await h.shot(n); await h.step(3000); await h.shot('9ab-stood-there-3-s'); }],
      ['9ac-back-after-a-fall', async (n) => { const [x, f] = [M.lip - 40, 428]; await go(n, x, f, { wait: 4000 }); }],
      ['9b-it-follows', async (n) => { await h.key('ArrowRight', 2600); await h.shot(n); }],
      ['9c-the-stairs', async (n) => { await h.key('ArrowRight', 4600); await h.shot(n); }],
      // (he walks the whole way, so its light has come with him)
      ['9d-by-the-door', async (n) => { await h.stand(M.flower + 40, topAt(M.flower + 40, 428 + D) + D, 600); await h.key('ArrowRight', 13800); await h.step(900); await h.shot(n); }],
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
