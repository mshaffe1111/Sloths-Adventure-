/** walk.mjs <out> <stage> <port> <upright|sideways> <x0,x1,x2..> [cpu] : from the root of a tree. He is moved along the floors at his run speed from x0 to x1 to x2 in the
 *  running game; every frame: its cost (render closed by a one-pixel readback), what sets are held, the light's place, any fit made. */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [out, stage, port, orient, legs, cpu = '1'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let v = ''; vite.stdout.on('data', (d) => (v += d)); for (let i = 0; i < 120 && !/ready in/.test(v); i++) await sleep(500);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--js-flags=--expose-gc'] });
const errors = [];
try {
  const ctx = await b.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 180000 });
  for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(6000); if ((await p.evaluate(() => (typeof window.__engine === 'function' ? window.__engine() : window.__engine)?.currentStage.config.id)) === stage) break; }
  await sleep(4000);
  if (cpu !== '1') await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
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
  });
  await p.evaluate(async (legs) => {
    const sc = await import('/src/game/scenery.ts'), pb = await import('/src/game/paintedBackdrops.ts');
    const e = window.__engine(), log = (window.__log = []), cv = e.canvas ?? document.querySelector('canvas'), c = (e.ctx ?? cv.getContext('2d'));
    // (a fit is a canvas made while the backdrop draws, near a strip's size)
    let fits = 0; const ce = Document.prototype.createElement; Document.prototype.createElement = function (t, ...a) { const q = ce.call(this, t, ...a); if (/^canvas$/i.test(t) && /makeFit/.test(new Error().stack)) fits++; return q; };
    let leg = 0, x = legs[0], nth = 0; const R = e.render.bind(e); let was = performance.now();
    const floors = () => e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60);
    e.render = (...a) => {
      const now = performance.now(), dt = Math.min(0.05, (now - was) / 1000); was = now;
      const to = legs[leg + 1];
      if (to === undefined) { window.__walked = true; return R(...a); }
      const d = Math.sign(to - x); x += d * 285 * dt; if (d * (to - x) <= 0) { x = to; leg++; }
      const n = floors().map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((i, j) => Math.abs(i.x - x) - Math.abs(j.x - x) || i.y - j.y)[0];
      Object.assign(e.player, { x, y: n.y, vx: d * 285, vy: 0, grounded: true, climbing: false, hanging: false, facing: d, invincibleTimer: 9 }); e.lives = 9;
      fits = 0; if (!window.__rf) { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = 512; const g = a.getContext('2d'), q = g.createRadialGradient(256, 256, 0, 256, 256, 256); q.addColorStop(0, 'rgba(200,220,255,.6)'); q.addColorStop(1, 'rgba(0,0,40,.1)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); b.width = 1300; b.height = 1000; window.__rf = [a, b.getContext('2d', { alpha: false })]; }
      if (++nth % 8) return R(...a);
      const keep = e.render; e.render = R; let ops; try { ops = window.__capture(); } finally { e.render = keep; }
      const ref1 = () => { const [a, g] = window.__rf, t = performance.now(); g.imageSmoothingQuality = 'low'; g.drawImage(a, 0, 0, 1300, 1000); g.getImageData(0, 0, 1, 1); return performance.now() - t; };
      let ms = 1e9, ref = 1e9; for (let i = 0; i < 4; i++) { ref = Math.min(ref, ref1()); ms = Math.min(ms, window.__replay(ops)); } const r = undefined;
      const l = sc.lightBackdropNow();
      log.push({ t: +now.toFixed(1), leg, x: Math.round(x), cam: Math.round(e.camera.x), vw: Math.round(e.camera.viewportWidth), ms: +ms.toFixed(1), ref: +ref.toFixed(2), z: +(e.zoom ?? e.camera.zoom ?? 0).toFixed(5), vwx: +e.camera.viewportWidth.toFixed(3), fits, a: l?.a, b: l?.b, k: l && +l.k.toFixed(3), sets: pb.decodedSets().join(' ') });
      return r;
    };
  }, legs.split(',').map(Number));
  let shot = 0, lastKey = '';
  for (let t0 = Date.now(); Date.now() - t0 < 420000; ) {
    if (await p.evaluate(() => window.__walked === true)) break;
    const q = await p.evaluate(() => window.__log.at(-1)); const key = q ? `${q.sets}|${q.a}|${q.b}` : '';
    if (q && key !== lastKey && shot < 14) { lastKey = key; await p.screenshot({ path: path.join(out, `${orient}-${String(shot++).padStart(2, '0')}-x${q.x}.jpg`), type: 'jpeg', quality: 80 }); }
    await sleep(120);
  }
  const log = await p.evaluate(() => window.__log); fs.writeFileSync(path.join(out, `${orient}.json`), JSON.stringify(log));
  const med = (a) => [...a].sort((i, j) => i - j)[a.length >> 1] ?? 0, p95 = (a) => [...a].sort((i, j) => i - j)[Math.floor(a.length * 0.95)] ?? 0;
  const steady = log.filter((q) => !q.fits).map((q) => q.ms), fit = log.filter((q) => q.fits);
  console.log(`${stage} ${orient} cpu ${cpu}: ${log.length} frames, view ${log[0].vw}; frame ms median ${med(steady).toFixed(1)}, 95% ${p95(steady).toFixed(1)}, worst ${Math.max(...steady).toFixed(1)}; frames that make a fit ${fit.length}: ${fit.map((q) => `x${q.x} ${q.ms}`).join(', ')}`);
  let last = ''; for (const q of log) { const key = `held [${q.sets}] light ${q.a}>${q.b}`; if (key !== last) { console.log(`  leg ${q.leg} x ${q.x} t ${(q.t / 1000).toFixed(2)} k ${q.k}: ${key}`); last = key; } }
  console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
} catch (e) { console.log('FAILED', String(e).slice(0, 400)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
