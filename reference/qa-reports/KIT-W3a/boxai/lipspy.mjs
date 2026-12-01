import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 5251;
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: '/home/user/Sloths-Adventure-', stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
await sleep(2000);
await page.evaluate(() => window.__play('3-1', 43));
await sleep(8000);
const r = await page.evaluate(async () => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, s = e.currentStage;
  const banks = s.platforms.filter((p) => p.height >= 90 && p.type === 'solid' && !p.broken);
  const ys = s.platforms.map((p) => p.y), top = Math.min(...ys), bot = Math.max(...ys);
  const sky = (s.zones || []).find((z) => z.kind === 'dark' && z.sky)?.sky; const b = banks.find((p) => Math.abs(p.y - sky.lip.y) < 2 && p.x <= sky.lip.x1 && p.x + p.width >= sky.lip.x0);
  const pin = { x: Math.round(b.x + Math.min(b.width / 2, 80)), y: b.y };
  const R = Object.getPrototypeOf(e).render;
  e.render = function () { const p = this.player; if (p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; } R.call(this); };
  await new Promise((r) => setTimeout(r, 4000));
  const main = document.querySelector('canvas'), c = e.camera, k = main.width / c.viewportWidth;
  // the bar: world x 918 in the sideways still; scan a row 120 px under the camera's top for the bar's grey, else use 918
  const sx = Math.round((pin.x - c.x) * k), sy = Math.round((pin.y + 25 - c.y) * k);
  const g = main.getContext('2d');
  const px = () => Array.from(g.getImageData(sx, sy, 1, 1).data).join(',');
  const P = CanvasRenderingContext2D.prototype, names = ['drawImage', 'fill', 'fillRect', 'stroke', 'putImageData'], orig = {}, log = [];
  for (const n of names) { orig[n] = P[n]; P[n] = function (...a) { if (this.canvas !== main) return orig[n].apply(this, a); const b0 = px(); const out = orig[n].apply(this, a); const b1 = px(); if (b0 !== b1) log.push({ n, b0, b1, src: a[0] instanceof HTMLCanvasElement ? `canvas ${a[0].width}x${a[0].height}` : a[0]?.src?.split('/').pop()?.slice(0, 40), st: new Error().stack.split('\n').slice(2, 6).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '').replace(/\?[^:]*/, '')) }); return out; }; }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (const n of names) P[n] = orig[n];
  return { seed: s.gen2?.seed, pin, cam: { x: Math.round(c.x), y: Math.round(c.y) }, sx, sy, final: px(), log: log.slice(-12), n: log.length };
});
console.log(JSON.stringify(r, null, 1).slice(0, 6000));
await page.screenshot({ path: process.argv[2] });
await browser.close(); vite.kill(); process.exit(0);
