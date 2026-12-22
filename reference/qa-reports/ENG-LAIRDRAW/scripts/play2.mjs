// plays a boss on the real page with the scripted fighter, a picture at each beat, and the draw calls of every frame of the fight
//   node play.mjs <port> <out> <port|land> <policy> <stage,..>
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, orient, policy, stages] = process.argv.slice(2); const T = '/home/user/perfwt/ab'; fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const v = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: T, stdio: ['ignore', 'pipe', 'pipe'], detached: true }); let log = ''; v.stdout.on('data', (d) => (log += d)); v.stderr.on('data', (d) => (log += d));
for (let i = 0; i < 120 && !/ready in|Local:/.test(log); i++) await sleep(500);
const vp = orient === 'port' ? { width: 390, height: 844 } : { width: 844, height: 390 }; const b = await chromium.launch();
try { for (const id of stages.split(',')) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript({ path: T + '/tools/perf/instrument.js' });
  const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('PAGE ERROR', e.message.slice(0, 200)));
  const T0 = Date.UTC(2026, 9, 30, 12); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000); await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t = Date.now(); Date.now() - t < 200000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(800); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(150); }
  for (let k = 0; k < 3; k++) { await page.evaluate((s) => window.__play(s), id); for (let i = 0; i < 8; i++) { await page.clock.runFor(100); await sleep(300); } if (await page.evaluate(() => !!window.__perf.engine())) break; }
  // from here the page's engine is stepped by hand: its own loop's update and render, one 30th at a time
  await page.evaluate(async ([id, policy]) => {
    const e = window.__perf.engine(); const { drive } = await import('/src/game/_drive.ts'); const R = Object.getPrototypeOf(e).render;
    e.__up = e.update.bind(e); window.__D = drive(e, id, policy, 1); const ctxP = CanvasRenderingContext2D.prototype; const C = (window.__C = { g: 0, s: 0, f: 0, max: { g: 0, s: 0, f: 0 }, sum: { g: 0, s: 0, f: 0 }, n: 0, at: {}, sites: {} });
    const site = () => { const l = (new Error().stack || '').split('\n').slice(3).find((q) => q.includes('/src/')) || ''; return l.replace(/^.*\/src\/game\//, '').replace(/\?[^:]*/, '').replace(/\)$/, ''); };
    for (const k of ['createLinearGradient', 'createRadialGradient']) { const o = ctxP[k]; ctxP[k] = function (...a) { if (this.canvas === e.canvas) { C.g++; const q = site(); C.sites[q] = (C.sites[q] || 0) + 1; } return o.apply(this, a); }; }
    for (const k of ['fill', 'fillRect', 'stroke']) { const o = ctxP[k]; ctxP[k] = function (...a) { if (this.canvas === e.canvas) C.f++; return o.apply(this, a); }; }
    const sb = Object.getOwnPropertyDescriptor(ctxP, 'shadowBlur'); Object.defineProperty(ctxP, 'shadowBlur', { ...sb, set(x) { if (x > 0 && this.canvas === e.canvas) { C.s++; const q = 'BLUR ' + site(); C.sites[q] = (C.sites[q] || 0) + 1; } sb.set.call(this, x); } });
    window.__fr = () => { window.__D.step(); C.g = C.s = C.f = 0; R.call(e); C.n++; for (const k of ['g', 's', 'f']) { C.sum[k] += C[k]; if (C[k] > C.max[k]) { C.max[k] = C[k]; C.at[k] = `${e.boss.ai?.state}:${e.boss.ai?.move} phase ${e.boss.phase}`; } } };
    e.isRunning = false;
  }, [id, policy]);
  let last = '', n = 0, end = 0, t0 = null; const seen = {};
  for (let f = 0; f < 30 * 110 && !end; f++) {
    await page.clock.runFor(33); const s = await page.evaluate(() => { window.__fr(); const e = window.__perf.engine(), b = e.boss, D = window.__D.sim; return { ent: !!e.entrance || !e.entranceDone, st: b.ai?.state, mv: b.ai?.move, t: e.gameTime, hp: b.hp, max: b.maxHp, php: e.player.hp, lives: e.lives, ph: b.phase, beaten: D.beaten, lost: D.lost, open: D.open }; });
    if (!s.ent && t0 === null) t0 = s.t;
    const key = s.ent ? 'entrance' : s.beaten ? 'beaten' : `${s.st}-${s.mv}-${s.open ? 'open' : ''}-p${s.ph}`;
    if (key !== last) { last = key; n = 0; } n++;
    // a picture a third of a second into each new beat (the first time each is seen)
    const sec = t0 === null ? -1 : Math.floor(s.t - t0); if (sec >= 0 && sec <= 7 && !seen['s' + sec]) { seen['s' + sec] = 1; await page.screenshot({ path: `${out}/${id}-${orient}-${policy}-sec${sec}.png` }); }
    if (n === 10 && !seen[key]) { seen[key] = 1; const nm = `${id}-${orient}-${policy}-${String(Object.keys(seen).length).padStart(2, '0')}-${key.replace(/[^\w-]/g, '')}`; await page.screenshot({ path: `${out}/${nm}.png` }); console.log(`${nm} at ${(s.t - (t0 ?? s.t)).toFixed(1)} s, boss ${s.hp}/${s.max}, hearts ${s.php}, lives ${s.lives}`); }
    if ((s.beaten && n > 45) || s.lost) end = s;
    if (end || f === 30 * 110 - 1) { const C = await page.evaluate(() => window.__C); console.log(`${id} ${orient} ${policy}: ${s.beaten ? 'WON' : s.lost ? 'LOST' : 'time'} in ${(s.t - t0).toFixed(0)} s, lives ${s.lives}; ${C.n} frames: gradients mean ${(C.sum.g / C.n).toFixed(2)} max ${C.max.g} (${C.at.g}); blur max ${C.max.s} (${C.at.s}); fills+strokes mean ${(C.sum.f / C.n).toFixed(0)} max ${C.max.f} (${C.at.f})`); console.log('   sites: ' + Object.entries(C.sites).sort((a, z) => z[1] - a[1]).slice(0, 9).map(([k, q]) => `${k} ${(q / C.n).toFixed(2)}/f`).join('; ')); }
  }
  await ctx.close();
} } finally { await b.close(); process.kill(-v.pid); }
