// tea.mjs <port> <shape> : colour step of the hot stream and the warning drip against what is behind, every pourer of 5-6
import { spawn } from 'node:child_process'; import path from 'node:path'; import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [port, shape, out] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let v = ''; vite.stdout.on('data', (d) => (v += d)); for (let i = 0; i < 120 && !/ready in|Local:/.test(v); i++) await sleep(500);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const ctx = await b.newContext({ viewport: shape === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(); const T0 = Date.UTC(2026, 11, 22, 15);
  await p.clock.install({ time: T0 }); await p.clock.pauseAt(T0 + 1000);
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let i = 0; i < 400; i++) { await p.clock.runFor(200); if (await p.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  let id; for (let k = 0; k < 4 && id !== '5-6'; k++) { await p.evaluate(() => window.__play('5-6')); for (let i = 0; i < 12; i++) { await p.clock.runFor(250); await sleep(150); } id = await p.evaluate(() => window.__engine?.()?.currentStage.config.id); }
  const n = await p.evaluate(() => { const e = window.__engine(); window.__R = Object.values(e.w5).find((q) => q && q.pourers && q.w); return window.__R ? window.__R.w.pourers.length : -1; });
  console.log('pourers', n);
  for (let i = 0; i < n; i++) {
    for (let g = 0; g < 25; g++) { await p.evaluate((i) => { const e = window.__engine(), q = window.__R.w.pourers[i], x = Math.max(80, (q.x0 + q.x1) / 2 - 130); Object.assign(e.player, { x, y: q.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 9 }); e.lives = 9; e.quality = 0; }, i); await p.clock.runFor(100); }
    const r = await p.evaluate((i) => {
      const e = window.__engine(), R = window.__R, q = R.w.pourers[i], cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], W = cv.width, H = cv.height;
      const t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d', { willReadFrequently: true });
      const grab = () => { e.render(); c.drawImage(cv, 0, 0); return c.getImageData(0, 0, W, H).data; };
      const f = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }, g = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
      const lab = (d, i) => { const r = f(d[i]), G = f(d[i + 1]), b = f(d[i + 2]), X = g((0.4124 * r + 0.3576 * G + 0.1805 * b) / 0.9505), Y = g(0.2126 * r + 0.7152 * G + 0.0722 * b), Z = g((0.0193 * r + 0.1192 * G + 0.9505 * b) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      const k = W / e.camera.viewportWidth, was = R.pourers[i], sx = (q.x0 + q.x1) / 2, res = { x: Math.round(sx), hot: !!q.hot };
      for (const ph of ['pour', 'tip']) {
        R.pourers[i] = { ...was, phase: 'rest', t: 0.05, x: sx }; const a = grab();
        R.pourers[i] = { ...was, phase: ph, t: ph === 'pour' ? 0.45 : 0.4, x: sx }; const bb = grab();
        if (ph === 'pour') res.cx = Math.round((sx - e.camera.x) * k), res.cy = Math.round((q.y - e.camera.y) * k);
        const tx = ph === 'tip' ? sx + q.side * 18 : sx, x0 = (tx - 14 - e.camera.x) * k, x1 = (tx + 14 - e.camera.x) * k, y0 = ((ph === 'tip' ? q.perch - 60 : q.perch + 14) - e.camera.y) * k, y1 = ((ph === 'tip' ? q.perch + 10 : q.y - 6) - e.camera.y) * k;
        const de = [];
        for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) { const line = []; for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) { const j = (y * W + x) * 4; if (Math.abs(a[j] - bb[j]) + Math.abs(a[j + 1] - bb[j + 1]) + Math.abs(a[j + 2] - bb[j + 2]) < 24) continue; const A = lab(a, j), B = lab(bb, j); line.push(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])); } if (line.length > 3) { line.sort((m, n) => m - n); de.push(line[line.length >> 1]); } }
        de.sort((m, n) => m - n); res[ph] = de.length ? { mid: +de[de.length >> 1].toFixed(1), low: +de[Math.floor(de.length * 0.1)].toFixed(1), rows: de.length } : null;
      }
      R.pourers[i] = { ...was, phase: 'pour', t: 0.45, x: sx }; e.render();
      return res;
    }, i);
    console.log(shape, i, JSON.stringify(r));
    if (out) { fs.mkdirSync(out, { recursive: true }); const d = await p.evaluate(() => [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0].toDataURL('image/jpeg', 0.9)); fs.writeFileSync(`${out}/${shape}-${String(i).padStart(2, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 400)); } finally { await b.close(); try { process.kill(-vite.pid); } catch {} }
