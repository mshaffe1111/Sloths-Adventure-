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
  for (let i = 0; i < 6; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(6000); if ((await p.evaluate(() => window.__engine?.()?.currentStage.config.id)) === stage) break; }
  await sleep(4000);
  if (cpu !== '1') await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
  const r = await p.evaluate(async () => {
    const pb = await import('/src/game/paintedBackdrops.ts'), sc = await import('/src/game/scenery.ts'), e = window.__engine(), wait = (ms) => new Promise((q) => setTimeout(q, ms));
    const hold = async (x, want) => { for (let i = 0; i < 200; i++) { const n = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.soft && q.width > 60).map((q) => ({ x: Math.max(q.x + 30, Math.min(q.x + q.width - 30, x)), y: q.y })).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; Object.assign(e.player, { x: n.x, y: n.y, vx: 0, vy: 0, grounded: true, invincibleTimer: 9 }); e.lives = 9; await wait(100); if (i > 60 && pb.decodedSets().join() === want) return i; } return 'never ' + pb.decodedSets().join(); };
    const px = (l) => l.filter((q) => q.width > 100).map((q) => ({ w: q.width, h: q.height, d: q.getContext('2d').getImageData(0, 0, q.width, q.height).data }));
    const out = []; out.push('gold at ' + await hold(9000, 'w5')); const whole = px(window.__fits.filter((q) => q.width)); window.__fits.length = 0;
    out.push('dusk at ' + await hold(20350, 'w5dusk1')); window.__fits.length = 0; out.push('gold at ' + await hold(9000, 'w5'));
    const sliced = px(window.__fits.filter((q) => q.width)); out.push(`whole ${whole.length} sliced ${sliced.length} slices ${window.__clips}`);
    for (const a of sliced) { const b = whole.find((q) => q.w === a.w && q.h === a.h); if (!b) { out.push(`${a.w}x${a.h} no pair`); continue; } const where = []; let most = 0, n = 0; for (let i = 0; i < a.d.length; i++) { const d = Math.abs(a.d[i] - b.d[i]); if (d) n++; if (d > 8 && where.length < 400) where.push([(i >> 2) % a.w, Math.floor((i >> 2) / a.w)]); if (d > most) most = d; } if (where.length) for (const [cx, cy] of [where[0], where[where.length >> 1]]) for (const [nm, z] of [['whole', b], ['sliced', a]]) out.push('  ' + nm + ' row ' + cy + ' columns ' + (cx - 2) + '..' + (cx + 2) + ': ' + [-2, -1, 0, 1, 2].map((q) => [...z.d.slice((cy * z.w + cx + q) * 4, (cy * z.w + cx + q) * 4 + 4)].join('.')).join('  ')); if (where.length) out.push('  over 8 at columns ' + [...new Set(where.map((q) => q[0]))].slice(0, 12) + ' rows ' + Math.min(...where.map((q) => q[1])) + ' to ' + Math.max(...where.map((q) => q[1])) + ' slices at ' + [0, 1, 2, 3, 4, 5].map((q) => Math.round(a.w * q / 6))); out.push(`${a.w}x${a.h}: largest difference ${most} of 255, ${n} values of ${a.d.length} differ`); }
    return out;
  });
  console.log(r.join('\n')); console.log('errors', errors.length);
} catch (e) { console.log('FAILED', String(e).slice(0, 400)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
