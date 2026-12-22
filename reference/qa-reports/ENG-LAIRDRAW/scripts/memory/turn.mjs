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
  await p.addInitScript(() => { window.__fits = []; window.__clips = 0; const ce = Document.prototype.createElement; Document.prototype.createElement = function (t, ...a) { const q = ce.call(this, t, ...a); if (/^canvas$/i.test(t) && /makeFit/.test(new Error().stack) && !/stripFoot|sinkIn/.test(new Error().stack)) window.__fits.push(q); return q; };
    const c = CanvasRenderingContext2D.prototype.clip; CanvasRenderingContext2D.prototype.clip = function (...a) { if (window.__fits.includes(this.canvas)) window.__clips++; return c.apply(this, a); }; });
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 180000 });
  for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(6000); if ((await p.evaluate(() => (typeof window.__engine === 'function' ? window.__engine() : window.__engine)?.currentStage.config.id)) === stage) break; }
  await sleep(4000);
  if (cpu !== '1') await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
  const sts = legs.split(',').map(Number);
  await p.evaluate(() => { const e = window.__engine(); window.__at = null; const R = e.render.bind(e); e.render = (...a) => { const x = window.__at; if (x !== null) { const n = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x) || a.y - b.y)[0]; Object.assign(e.player, { x: n.x, y: n.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 9 }); e.lives = 9; } return R(...a); }; });
  for (const [i, x] of sts.entries()) {
    // (walked there in steps, so the light and the sets follow as they do in play)
    const from = i ? sts[i - 1] : x; const n = Math.max(1, Math.ceil(Math.abs(x - from) / 60));
    for (let q = 1; q <= n; q++) { await p.evaluate((v) => (window.__at = v), from + ((x - from) * q) / n); await sleep(90); }
    await sleep(5000);
    const info = await p.evaluate(async () => { const sc = await import('/src/game/scenery.ts'), pb = await import('/src/game/paintedBackdrops.ts'), e = window.__engine(); return `${JSON.stringify(sc.lightBackdropNow())} held ${pb.decodedSets()} cam ${Math.round(e.camera.x)} vw ${Math.round(e.camera.viewportWidth)}`; });
    await p.screenshot({ path: path.join(out, `${orient}-${String(i).padStart(2, '0')}-${x}.jpg`), type: 'jpeg', quality: 88 }); console.log(orient, i, x, info);
  }
  console.log('errors', errors.length);
} catch (e) { console.log('FAILED', String(e).slice(0, 400)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
