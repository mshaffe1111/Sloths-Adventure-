/** cost.mjs <out.json> <port> <upright|sideways> <stage:x,x;stage:x,x>: what each drawing costs, drift cancelled.
 *  At a spot the game stands still. One frame's drawing calls are written down with the code that made each. The same list is then played back onto the
 *  game's canvas, whole and without one part, turn about in the same second, many rounds, each closed by a one-pixel readback: a part's cost is the
 *  median of (whole minus without). */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [out, port, orient, spec] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), ROUNDS = Number(process.env.ROUNDS || 13);
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let v = ''; vite.stdout.on('data', (d) => (v += d)); for (let i = 0; i < 120 && !/ready in/.test(v); i++) await sleep(500);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); const all = []; let window_L = null;
try {
  const ctx = await b.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 180000 });
  await p.evaluate(() => {
    const P = CanvasRenderingContext2D.prototype, M = Object.getOwnPropertyNames(P).filter((k) => typeof Object.getOwnPropertyDescriptor(P, k).value === 'function' && k !== 'constructor' && !/^get|^create|^measure|^is/.test(k)), S = Object.getOwnPropertyNames(P).filter((k) => Object.getOwnPropertyDescriptor(P, k).set);
    const DRAW = new Set(['drawImage', 'fillRect', 'fill', 'stroke', 'strokeRect', 'fillText', 'strokeText', 'putImageData']);
    window.__E = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine);
    window.__capture = () => {
      const e = window.__E(), c = e.ctx, ops = []; const site = () => { const f = (new Error().stack || '').split('\n').slice(3).map((q) => /at (?:(?:new )?([\w.$<>]+) (?:\[as [^\]]*\] )?\()?.*\/([\w-]+)\.tsx?[^:]*:(\d+)/.exec(q)).filter(Boolean); return f.slice(0, 5).map((m) => `${m[2]}:${(m[1] || '').replace(/^Object\.|^_?[A-Z]\w+\./, '')}`); };
      for (const k of M) { const o = P[k]; c[k] = function (...a) { const d = DRAW.has(k); ops.push([0, o, a, d ? site() : null, d ? k : null]); return o.apply(c, a); }; }
      for (const k of S) { const d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(c, k, { configurable: true, get: () => d.get.call(c), set: (x) => { ops.push([1, d.set, [x], null, null]); d.set.call(c, x); } }); }
      try { e.render(); } finally { for (const k of [...M, ...S]) delete c[k]; } return ops;
    };
    window.__low = null; window.__replay = (ops, skip) => { const c = window.__E().ctx, t = performance.now(); for (const q of ops) { if ((skip && q[3] && skip(q)) || (q[4] === "drawImage" && !q[2][0].width)) continue; if (window.__low && q[4] === 'drawImage' && window.__low(q)) { const w = c.imageSmoothingQuality; c.imageSmoothingQuality = 'low'; q[1].apply(c, q[2]); c.imageSmoothingQuality = w; } else q[1].apply(c, q[2]); } c.getImageData(0, 0, 1, 1); return performance.now() - t; };
    window.__med = (a) => [...a].sort((i, j) => i - j)[a.length >> 1];
  });
  // THE WHOLE ROAD, MOVING: a bot's own way through the level, every frame stepped and drawn, each timed to its last pixel, a fixed job timed beside
  const res = {};
  for (const part of spec.split(';')) {
    const [stage, file] = part.split(':'), road = JSON.parse(fs.readFileSync(file, 'utf8')), EV = Number(process.env.EVERY || 2);
    for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(9000); if ((await p.evaluate(() => window.__E()?.currentStage.config.id)) === stage) break; }
    const out1 = [];
    await p.evaluate(() => { const e = window.__E(); cancelAnimationFrame(e.animFrameId); if (!window.__refc) { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = 512; const g = a.getContext('2d'), q = g.createRadialGradient(256, 256, 0, 256, 256, 256); q.addColorStop(0, 'rgba(200,220,255,.6)'); q.addColorStop(1, 'rgba(0,0,40,.1)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); b.width = 1300; b.height = 1000; window.__refc = [a, b.getContext('2d')]; } });
    for (let at = 0; at < road.length; at += 240) {
      const r = await p.evaluate(async ([seg, EV, at]) => {
        const e = window.__E(), c = e.ctx, L = []; cancelAnimationFrame(e.animFrameId); globalThis.__old = !!window.__wantOld;
        const ref = () => { const [a, g] = window.__refc, t = performance.now(); g.imageSmoothingQuality = 'low'; for (let i = 0; i < 2; i++) g.drawImage(a, 0, 0, 1300, 1000); g.getImageData(0, 0, 1, 1); return performance.now() - t; };
        const put = (q) => Object.assign(e.player, { x: q[0], y: q[1], vx: 0, vy: 0, grounded: !!q[2], climbing: !!q[3], hanging: false, facing: q[4], invincibleTimer: 9 });
        for (let i = 0; i < seg.length; i++) { const q = seg[i]; put(q); e.lives = 9; e.paused = false; e.update(1 / 30); put(q); if ((at + i) % EV) { e.render(); continue; } c.getImageData(0, 0, 1, 1); const r0 = ref(), t = performance.now(); e.render(); c.getImageData(0, 0, 1, 1); const d = performance.now() - t; L.push([at + i, q[0], q[1], d, (r0 + ref()) / 2]); if (i % 30 === 0) await new Promise((z) => setTimeout(z, 0)); }
        return L; }, [road.slice(at, at + 240), EV, at]);
      out1.push(...r);
      const b2 = p.getByRole('button', { name: 'Close', exact: true }); if (await b2.count()) await b2.last().click({ timeout: 3000 }).catch(() => {});
    }
    // (the machine's speed just then: the middle of the fixed job over a second either side)
    const med = (a) => [...a].sort((i, j) => i - j)[a.length >> 1]; const z = out1.map((q, i) => { const w = med(out1.slice(Math.max(0, i - 15), i + 16).map((k) => k[4])); return { f: q[0], x: q[1], y: q[2], ms: q[3], u: q[3] / w }; }).slice(30);
    res[stage] = z; fs.writeFileSync(out, JSON.stringify(res));
  }
  const P = (a, u) => { const l = [...a].sort((i, j) => i - j); return l[Math.min(l.length - 1, Math.ceil(l.length * u) - 1)]; }, B = res['4-3'].map((q) => q.u);
  for (const [st, z] of Object.entries(res)) { const u = z.map((q) => q.u), ms = z.map((q) => q.ms); console.log(`== ${st} ${orient} moving, ${z.length} frames: ms typical ${P(ms, 0.5).toFixed(1)} p95 ${P(ms, 0.95).toFixed(1)}; beside 4-3: typical ${(P(u, 0.5) / P(B, 0.5)).toFixed(2)}x p95 ${(P(u, 0.95) / P(B, 0.95)).toFixed(2)}x`);
    const n = 12, w = Array.from({ length: n }, (_, i) => z.slice(Math.floor((z.length * i) / n), Math.floor((z.length * (i + 1)) / n))); console.log('   by twelfths of the road: ' + w.map((q) => `${(P(q.map((k) => k.u), 0.5) / P(B, 0.5)).toFixed(2)}@${q[q.length >> 1].x},${q[q.length >> 1].y}`).join(' '));
    console.log('   dearest frames: ' + [...z].sort((a, b) => b.u - a.u).slice(0, 8).map((q) => `${(q.u / P(B, 0.5)).toFixed(2)}x f${q.f} ${q.x},${q.y}`).join('; ')); }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
