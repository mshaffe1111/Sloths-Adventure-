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
    const L = xs.startsWith('h') ? window_L : xs.includes('n') ? Array.from({ length: Number(xs.slice(1)) }, (_, i) => Math.round((W * (i + 0.5)) / Number(xs.slice(1)))) : xs.split(',').map((q) => (q.includes('@') ? q.split('@').map(Number) : Number(q)));
    for (const x of L) {
      const r = await p.evaluate(async ([x, ROUNDS]) => {
        const e = window.__E(), wait = (ms) => new Promise((q) => setTimeout(q, ms)); window.__still = false; window.__at = x; await wait(7000); window.__still = true; await wait(60);
        const keep = e.render; e.render = e.__R; const ops = window.__capture(); const js = []; for (let i = 0; i < 7; i++) { const t = performance.now(); e.__R(); e.ctx.getImageData(0, 0, 1, 1); js.push(performance.now() - t); await wait(0); } e.render = keep;
        const key = (q) => q[3][0] + (q[3][1] ? ' < ' + q[3][1] : ''); const groups = new Map(); for (const q of ops) if (q[3]) groups.set(key(q), (groups.get(key(q)) || 0) + 1);
        const px = (q) => { if (q[4] !== 'drawImage') return 0; const a = q[2]; return a.length === 9 ? a[7] * a[8] : a.length === 5 ? a[3] * a[4] : (a[0].width || 0) * (a[0].height || 0); };
        for (let i = 0; i < 6; i++) window.__replay(ops); const diffs = new Map([...groups.keys()].map((k) => [k, []])), full = [], none = [];
        for (let r = 0; r < ROUNDS; r++) { const ks = [...groups.keys()].sort(() => Math.random() - 0.5); for (const k of ks) { const skip = (q) => key(q) === k; const a0 = window.__replay(ops); const w = window.__replay(ops, skip); const a1 = window.__replay(ops); full.push(a0, a1); diffs.get(k).push((a0 + a1) / 2 - w); } none.push(window.__replay(ops, () => true)); await wait(0); }
        const o = { x, vw: Math.round(e.camera.viewportWidth), vh: Math.round(e.camera.viewportHeight), render: window.__med(js), full: window.__med(full), none: window.__med(none), n: ops.filter((q) => q[3]).length, parts: [...diffs].map(([k, d]) => ({ k, n: groups.get(k), ms: window.__med(d) })).sort((a, b) => b.ms - a.ms) }; 
        // the same frame with one piece's pictures drawn 'low': what it saves, and how far any pixel moves
        const C = e.ctx.canvas, grab = () => e.ctx.getImageData(0, 0, C.width, C.height).data, lows = []; for (const q of o.parts.filter((q) => q.ms > 0.7).slice(0, 8)) { const L = (z) => z[3] && key(z) === q.k, d = []; for (let i = 0; i < 5; i++) { window.__low = null; const a0 = window.__replay(ops); window.__low = L; const w = window.__replay(ops); window.__low = null; const a1 = window.__replay(ops); d.push((a0 + a1) / 2 - w); } const A = grab(); window.__low = L; window.__replay(ops); const B = grab(); window.__low = null; let mx = 0, n = 0; for (let i = 0; i < A.length; i++) { const m = Math.abs(A[i] - B[i]); if (m > mx) mx = m; if (m > 8) n++; } lows.push({ k: q.k, saves: window.__med(d), mx, over8: n / A.length }); } o.lows = lows; window.__still = false; return o;
      }, [x, ROUNDS]);
      if (process.env.SHOT) { await p.evaluate(() => { window.__still = true; window.__E().__R(); }); await p.screenshot({ path: `${process.env.SHOT}/${stage}-${orient}-${String(x).replace(",", "-")}.jpg`, type: "jpeg", quality: 80 }); await p.evaluate(() => { window.__still = false; }); }
      all.push({ stage, orient, ...r }); console.log(`${stage} ${orient} x ${x} view ${r.vw}x${r.vh}: render ${r.render.toFixed(1)}, replay ${r.full.toFixed(1)}, nothing drawn ${r.none.toFixed(1)}, calls ${r.n} | ${r.parts.slice(0, 9).map((q) => `${q.k} ${q.ms.toFixed(2)} (${q.n})`).join(' | ')}`); console.log('    drawn low saves: ' + r.lows.map((q) => `${q.k.split(' < ')[0]} ${q.saves.toFixed(2)} (most ${q.mx}, over 8: ${(q.over8 * 100).toFixed(2)}%)`).join(' | ')); fs.writeFileSync(out, JSON.stringify(all));
    }
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
