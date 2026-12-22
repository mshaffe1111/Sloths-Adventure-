/** cost.mjs <out.json> <port> <upright|sideways> <stage:x,x;stage:x,x>: what each drawing costs, drift cancelled.
 *  At a spot the game stands still. One frame's drawing calls are written down with the code that made each. The same list is then played back onto the
 *  game's canvas, whole and without one part, turn about in the same second, many rounds, each closed by a one-pixel readback: a part's cost is the
 *  median of (whole minus without). */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [out, port, orient, spec] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), ROUNDS = Number(process.env.ROUNDS || 13);
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let v = ''; vite.stdout.on('data', (d) => (v += d)); for (let i = 0; i < 120 && !/ready in/.test(v); i++) await sleep(500);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); const all = [];
try {
  const ctx = await b.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 180000 });
  if (process.env.PICS) await p.evaluate(() => { window.__pics = true; });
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
    await p.evaluate(() => { const e = window.__E(); window.__at = null; if (!e.__R) { e.__R = e.render.bind(e); e.render = (...a) => { const x = window.__at; if (x !== null) { const n = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x) || a.y - b.y)[0]; Object.assign(e.player, { x: n.x, y: n.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.quality = 0; } return window.__still ? undefined : e.__R(...a); }; } });
    const W = await p.evaluate(() => window.__E().currentStage.config.levelWidth);
    const L = xs.includes('n') ? Array.from({ length: Number(xs.slice(1)) }, (_, i) => Math.round((W * (i + 0.5)) / Number(xs.slice(1)))) : xs.split(',');
    for (const x of L) {
      const r = await p.evaluate(async ([spot, ROUNDS]) => { const [x, ph] = String(spot).split('~').map(Number);
        const e = window.__E(), c = e.ctx, wait = (ms) => new Promise((q) => setTimeout(q, ms)); window.__still = false; window.__at = x; await wait(4500); window.__still = true; await wait(60); const keep = e.render; e.render = e.__R; const mo = Object.values(e).find((q) => q && q.moon && q.moon.moons)?.moon; if (mo && ph !== undefined) { const m = mo.moons.filter((m) => !m.dark && !m.follow).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (m) { const d = ph - mo.clock(m); mo.t += d; } }
        const cv = c.canvas, shot = (old) => { window.__old = old; e.__R(); e.__R(); return c.getImageData(0, 0, cv.width, cv.height).data; };
        const a = shot(true), a2 = shot(true), b = shot(false); let most = 0, over2 = 0, sum = 0, self = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > most) most = d; if (d > 2) over2++; sum += d; const d2 = Math.abs(a[i] - a2[i]); if (d2 > self) self = d2; }
        const time = (old) => { window.__old = old; const t = performance.now(); e.__R(); c.getImageData(0, 0, 1, 1); return performance.now() - t; }; for (let i = 0; i < 6; i++) { time(true); time(false); } const O = [], N = [], Q = []; for (let i = 0; i < ROUNDS * 6; i++) { let o, n; if (i % 2) { o = time(true); n = time(false); } else { n = time(false); o = time(true); } O.push(o); N.push(n); Q.push(o - n); if (i % 10 === 0) await wait(0); }
        const png = async (old) => { shot(old); return cv.toDataURL('image/jpeg', 0.92); }; const pics = window.__pics ? [await png(true), await png(false)] : null; window.__old = false; e.render = keep; window.__still = false;
        return { most, self, over2: (100 * over2) / a.length, mean: sum / a.length, old: window.__med(O), neu: window.__med(N), saved: window.__med(Q), pics, vw: Math.round(e.camera.viewportWidth) };
      }, [x, ROUNDS]);
      if (r.pics) r.pics.forEach((q, i) => fs.writeFileSync(`${out}-${stage}-${orient}-${x}-${i ? 'new' : 'old'}.jpg`, Buffer.from(q.split(',')[1], 'base64'))); delete r.pics; all.push({ stage, orient, x, ...r }); fs.writeFileSync(out, JSON.stringify(all));
      console.log(`${stage} ${orient} x ${x} view ${r.vw}: frame old ${r.old.toFixed(1)} new ${r.neu.toFixed(1)} ms, saved ${r.saved.toFixed(1)} (${(r.neu / r.old).toFixed(2)}); picture: most ${r.most} of 255 (old against itself ${r.self}), over 2: ${r.over2.toFixed(3)}%, mean ${r.mean.toFixed(3)}`);
    }
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
