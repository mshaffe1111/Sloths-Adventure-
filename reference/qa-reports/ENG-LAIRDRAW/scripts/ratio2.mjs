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
  for (const part of spec.split(';')) {
    const [stage, xs] = part.split(':');
    for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(7000); if ((await p.evaluate(() => window.__E()?.currentStage.config.id)) === stage) break; }
    await p.evaluate(() => { const e = window.__E(); window.__at = null; if (!e.__R) { e.__R = e.render.bind(e); e.render = (...a) => { const at = window.__at; if (at !== null) { const [x, ay] = Array.isArray(at) ? at : [at, null]; const n = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => ay === null ? Math.abs(a.x - x) - Math.abs(b.x - x) || a.y - b.y : Math.hypot(a.x - x, a.y - ay) - Math.hypot(b.x - x, b.y - ay))[0]; Object.assign(e.player, { x: n.x, y: n.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.quality = 0; } return window.__still ? undefined : e.__R(...a); }; } });
    const W = await p.evaluate(() => window.__E().currentStage.config.levelWidth); if (xs.startsWith('h')) { const q = await p.evaluate((n) => { const e = window.__E(), f = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => [Math.round(q.x + q.width / 2), Math.round(q.y)]).sort((a, b) => b[1] - a[1]); return Array.from({ length: n }, (_, i) => f[Math.floor(((i + 0.5) / n) * f.length)]); }, Number(xs.slice(1))); window_L = q; }
    const L = xs.startsWith('h') ? window_L : xs.includes('n') ? Array.from({ length: Number(xs.slice(1)) }, (_, i) => Math.round((W * (i + 0.5)) / Number(xs.slice(1)))) : xs.split(',').map((q) => (q.includes('@') ? q.split('@').map(Number) : q));
    for (const x of L) {
      const r = await p.evaluate(async ([x, ROUNDS, ONLY]) => {
        const [px, ph] = Array.isArray(x) ? [x, undefined] : String(x).split('~').map(Number);
        const e = window.__E(), wait = (ms) => new Promise((q) => setTimeout(q, ms)); window.__still = false; window.__at = px; await wait(6000); window.__still = true; await wait(60);
        const mo = Object.values(e).find((q) => q && q.moon && q.moon.moons)?.moon; if (mo && ph !== undefined) { const m = mo.moons.filter((m) => !m.dark && !m.follow).sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0]; if (m) mo.t += ph - mo.clock(m); }
        const keep = e.render; e.render = e.__R; const list = (old) => { globalThis.__old = old; e.__R(); e.__R(); return window.__capture(); }; const was = list(true), now = list(false); e.render = keep;
        if (!window.__refc) { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 512; a.height = 512; const g = a.getContext('2d'), q = g.createRadialGradient(256, 256, 0, 256, 256, 256); q.addColorStop(0, 'rgba(200,220,255,.6)'); q.addColorStop(1, 'rgba(0,0,40,.1)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); b.width = 1300; b.height = 1000; window.__refc = [a, b.getContext('2d', { alpha: false })]; }
        const ref = () => { const [a, g] = window.__refc, t = performance.now(); g.imageSmoothingQuality = 'low'; for (let i = 0; i < 5; i++) g.drawImage(a, 0, 0, 1300, 1000); g.getImageData(0, 0, 1, 1); return performance.now() - t; };
        for (let i = 0; i < 6; i++) { ref(); window.__replay(was); window.__replay(now); } const A = [], B = [], R = [], ra = [], rb = [];
        for (let i = 0; i < ROUNDS; i++) { const r0 = ref(), a = window.__replay(was), b = window.__replay(now), r1 = ref(), b2 = window.__replay(now), a2 = window.__replay(was), r = (r0 + r1) / 2; A.push(a, a2); B.push(b, b2); R.push(r); ra.push((a + a2) / 2 / r); rb.push((b + b2) / 2 / r); if (i % 5 === 0) await wait(0); }
        const m = window.__med, each = []; if (ONLY) { const T = now.map((q) => null); now.forEach((q, i) => { if (!(q[3] && new RegExp(ONLY).test(q[3].join(' ')))) return; const d = []; for (let j = 0; j < 9; j++) { const a0 = window.__replay(now), w = window.__replay(now, (z) => z === q), a1 = window.__replay(now); d.push((a0 + a1) / 2 - w); } const a = q[2], im = a[0]; each.push(`${q[3][0]} ${q[4]} ${im?.width || ''}x${im?.height || ''} -> ${(a.length === 9 ? a.slice(5) : a.slice(1)).map((v) => (typeof v === 'number' ? Math.round(v) : v)).join(',')}: ${m(d).toFixed(2)}`); }); } window.__still = false; return { each, x, vw: Math.round(e.camera.viewportWidth), was: m(A), now: m(B), ref: m(R), rwas: m(ra), rnow: m(rb) };
      }, [x, ROUNDS, process.env.ONLY || '']);
      r.each.forEach((q) => console.log('   ', q)); all.push({ stage, orient, ...r }); fs.writeFileSync(out, JSON.stringify(all)); console.log(`${stage} ${orient} ${x} view ${r.vw}: before ${r.was.toFixed(1)} after ${r.now.toFixed(1)} ref ${r.ref.toFixed(1)} | in refs: before ${r.rwas.toFixed(2)} after ${r.rnow.toFixed(2)}`);
    }
  }
  const M = (a) => [...a].sort((i, j) => i - j)[a.length >> 1], base = all.filter((r) => r.stage === '4-3').map((r) => r.rwas), bw = Math.max(...base); for (const st of new Set(all.map((r) => r.stage))) { const q = all.filter((r) => r.stage === st), w = q.reduce((a, r) => (r.rnow > a.rnow ? r : a)); console.log(`== ${st} ${orient}: middle place before ${(M(q.map((r) => r.rwas)) / M(base)).toFixed(2)}x after ${(M(q.map((r) => r.rnow)) / M(base)).toFixed(2)}x of 4-3; worst ${w.x} after ${(w.rnow / M(base)).toFixed(2)}x (4-3's own worst ${(bw / M(base)).toFixed(2)}x)`); }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
