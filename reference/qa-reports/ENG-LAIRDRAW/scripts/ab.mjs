// one page, one frame, drawn by the old code and by the new: stills, differences and times (each render closed by a one-pixel readback)
//   node ab.mjs <port> <out dir> <port|land> <stage,stage..> [time]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, orient, stages, timeIt] = process.argv.slice(2); const T = '/home/user/perfwt/ab';
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const v = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: T, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; v.stdout.on('data', (d) => (log += d)); v.stderr.on('data', (d) => (log += d));
for (let i = 0; i < 120 && !/ready in|Local:/.test(log); i++) await sleep(500);
const vp = orient === 'port' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch(); let bad = 0;
try {
  for (const id of stages.split(',')) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript({ path: T + '/tools/perf/instrument.js' });
    const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('PAGE ERROR', e.message.slice(0, 200)));
    const T0 = Date.UTC(2026, 9, 30, 12); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t = Date.now(); Date.now() - t < 200000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(800); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(150); }
    for (let k = 0; k < 3; k++) { await page.evaluate((s) => window.__play(s), id); for (let i = 0; i < 10; i++) { await page.clock.runFor(150); await sleep(250); } await page.evaluate(() => { const e = window.__perf.engine(); if (e) { for (const old of [true, false]) { globalThis.__oldLair = old; e.boss.phase = 3; e.gameTime += 60; e.render(); e.gameTime += 60; e.boss.phase = 1; e.render(); } } }); await sleep(1500); if (await page.evaluate(() => !!window.__perf.engine())) break; }
    // SHOTS: the entrance at four beats; the fight at three places in its calm look, part way through the turn, and in its rage
    const shots = [...[0.25, 0.4, 0.8, 0.88].map((u) => ({ n: `entrance-${u}`, ent: u })), ...[0.12, 0.5, 0.88].map((f) => ({ n: `calm-${f}`, at: f, phase: 1 })), { n: 'turn-1', at: 0.5, phase: 3, steps: 12 }, { n: 'turn-2', at: 0.5, phase: 3, steps: 20 }, { n: 'rage-0.12', at: 0.12, phase: 3, snap: 1 }, { n: 'rage-0.5', at: 0.5, phase: 3, snap: 1 }, { n: 'boss', boss: 1, phase: 1, snap: 1 }, { n: 'stun', boss: 1, stun: 1, phase: 1, snap: 1 }, { n: 'tell', boss: 1, tell: 1, phase: 1, snap: 1 }];
    if (process.argv[7]) { const keep = process.argv[7].split(','); for (let i = shots.length - 1; i >= 0; i--) if (!keep.includes(shots[i].n)) shots.splice(i, 1); }
    let gt = 40;
    for (const s of shots) {
      const r = await page.evaluate(([s, gt, timeIt]) => {
        const e = window.__perf.engine(), g = e.canvas.getContext('2d'), W = e.canvas.width, H = e.canvas.height;
        e.isPaused = true; if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
        if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); }
        const A = e.currentStage.arena, p = e.player; if (e.camera) e.camera.trauma = 0;
        const keep = e.entrance;
        if (s.ent !== undefined) e.entrance = { ...(e.entrance || {}), t: s.ent * 5, total: 5 };
        else { e.entrance = null; p.x = A.left + (A.right - A.left) * s.at; p.y = A.floor; if (s.boss) p.x = Math.max(A.left + 60, e.boss.x - 170); e.boss.phase = s.phase; const br = e.boss.ai; br.alpha = 1; e.entranceDone = true; if (s.tell) { br.state = 'tell'; br.t = 0.4; br.move = Object.keys(e.bossDef.moves)[0]; } else if (s.stun) { br.state = 'stun'; br.t = 1; br.hold = 3; br.move = Object.keys(e.bossDef.moves)[0]; for (const q of e.skyPillars || []) q.aimed = true; } else if (s.boss) { br.state = 'idle'; br.t = 0.5; } const c = e.camera; c.x = Math.max(0, p.x - c.viewportWidth / 2) + 0.37; }
        const draw = (old) => { globalThis.__oldLair = old; e.render(); };
        // (the lairs ease into their rage by the clock: both codes see the same ticks)
        if (s.snap) { e.gameTime = gt = gt + 50; draw(false); draw(true); }
        for (let i = 0; i < (s.steps || 6); i++) { e.gameTime = gt += s.steps ? 1 / 30 : 0; draw(false); draw(true); }
        e.gameTime = gt;
        const px = (old) => { draw(old); return g.getImageData(0, 0, W, H).data; };
        const N = px(false), un = e.canvas.toDataURL(), N2 = px(false), O = px(true), uo = e.canvas.toDataURL();
        const diff = (x, y) => { let n = 0, m = 0, o8 = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (d) { n++; if (d > m) m = d; if (d > 8) o8++; } } return { px: n, max: m, over8: o8 }; };
        let ms = null;
        if (timeIt) { const now = window.__perf.realNow, a = [], b = []; for (let i = 0; i < 24; i++) for (const old of i % 2 ? [true, false] : [false, true]) { const t0 = now(); draw(old); g.getImageData(0, 0, 1, 1); (old ? b : a).push(now() - t0); } const med = (q) => q.sort((x, y) => x - y)[q.length >> 1]; ms = { neu: med(a), old: med(b) }; }
        globalThis.__oldLair = false; e.entrance = keep;
        return { un, uo, gt, W, H, control: diff(N, N2), d: diff(N, O), ms };
      }, [s, gt, timeIt]);
      gt = r.gt;
      for (const [k, u] of [['new', r.un], ['old', r.uo]]) fs.writeFileSync(`${out}/${id}-${orient}-${s.n}-${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
      console.log(`${id} ${orient} ${s.n.padEnd(14)} ${r.W}x${r.H} differ ${String(r.d.px).padStart(7)} px, largest ${String(r.d.max).padStart(3)}, over 8: ${String(r.d.over8).padStart(5)}; control ${r.control.px}${r.ms ? `; ms new ${r.ms.neu.toFixed(1)} old ${r.ms.old.toFixed(1)} ratio ${(r.ms.neu / r.ms.old).toFixed(2)}` : ''}`);
    }
    await ctx.close();
  }
} finally { await b.close(); process.kill(-v.pid); }
