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
    window.__replay = (ops, skip) => { const c = window.__E().ctx, t = performance.now(); for (const q of ops) { if (skip && q[3] && skip(q)) continue; q[1].apply(c, q[2]); } c.getImageData(0, 0, 1, 1); return performance.now() - t; };
    window.__med = (a) => [...a].sort((i, j) => i - j)[a.length >> 1];
  });
  for (const part of spec.split(';')) {
    const [stage, xs] = part.split(':');
    for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(7000); if ((await p.evaluate(() => window.__E()?.currentStage.config.id)) === stage) break; }
    await p.evaluate(() => { const e = window.__E(); window.__at = null; if (!e.__R) { e.__R = e.render.bind(e); e.render = (...a) => { const at = window.__at; if (at !== null) { const [x, ay] = Array.isArray(at) ? at : [at, null]; const n = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => ay === null ? Math.abs(a.x - x) - Math.abs(b.x - x) || a.y - b.y : Math.hypot(a.x - x, a.y - ay) - Math.hypot(b.x - x, b.y - ay))[0]; Object.assign(e.player, { x: n.x, y: n.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.quality = 0; } return window.__still ? undefined : e.__R(...a); }; } });
    const W = await p.evaluate(() => window.__E().currentStage.config.levelWidth); if (xs.startsWith('h')) { const q = await p.evaluate((n) => { const e = window.__E(), f = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => [Math.round(q.x + q.width / 2), Math.round(q.y)]).sort((a, b) => b[1] - a[1]); return Array.from({ length: n }, (_, i) => f[Math.floor(((i + 0.5) / n) * f.length)]); }, Number(xs.slice(1))); window_L = q; }
    const L = xs.startsWith('h') ? window_L : xs.includes('n') ? Array.from({ length: Number(xs.slice(1)) }, (_, i) => Math.round((W * (i + 0.5)) / Number(xs.slice(1)))) : xs.split(',').map((q) => (q.includes('@') ? q.split('@').map(Number) : Number(q)));
    for (const x of L) {
      const r = await p.evaluate(async ([x]) => {
        const e = window.__E(), wait = (ms) => new Promise((q) => setTimeout(q, ms)); window.__still = false; window.__at = x; await wait(7000); window.__still = true; await wait(60);
        const cv = e.ctx.canvas, D = CanvasRenderingContext2D.prototype.drawImage, Q = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'imageSmoothingQuality');
        const real = performance.now.bind(performance), t0 = real(); performance.now = () => t0;
        const url = {}; const shot = (n) => { e.__R(); if (n) url[n] = cv.toDataURL('image/jpeg', 0.9); return e.ctx.getImageData(0, 0, cv.width, cv.height).data; };
        const cmp = (a, b) => { let max = 0, sum = 0, n = 0, over = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d) n++; if (d > 8) over++; if (d > max) max = d; sum += d; } const p = a.length / 4; return `max ${max}, mean ${(sum / p).toFixed(3)}, changed ${((100 * n) / p).toFixed(2)}%, over 8: ${((100 * over) / p).toFixed(3)}%`; };
        shot(); const now = shot(), again = shot(); const parts = e.behindTrunk({ x0: e.camera.x, x1: e.camera.x + e.camera.viewportWidth, y0: e.camera.y, y1: e.camera.y + e.camera.viewportHeight }, 2);
        e.behindTrunk = () => null; const open = shot(); delete e.behindTrunk;
        e.ctx.drawImage = function (im, ...a) { if (im.height === 3090) { const w = Q.get.call(this); Q.set.call(this, 'high'); D.call(this, im, ...a); Q.set.call(this, w); } else D.call(this, im, ...a); };
        const high = shot(); e.behindTrunk = () => null; const old = shot('before'); delete e.behindTrunk; delete e.ctx.drawImage; shot('after'); performance.now = real; window.__still = false;
        return { url, parts: JSON.stringify(parts), noise: cmp(now, again), trunk: cmp(now, open), low: cmp(now, high), both: cmp(now, old) };
      }, [x]);
      for (const [n, u] of Object.entries(r.url)) fs.writeFileSync(`${process.env.OUT}/${stage}-${orient}-${String(x).replace(',', '-')}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); delete r.url; console.log(stage, orient, String(x), JSON.stringify(r)); all.push(r);
      if (process.env.SHOT) { await p.evaluate(() => { window.__still = true; }); await p.screenshot({ path: `${process.env.SHOT}/${stage}-${orient}-${String(x).replace(",", "-")}.jpg`, type: "jpeg", quality: 80 }); await p.evaluate(() => { window.__still = false; }); }

    }
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
