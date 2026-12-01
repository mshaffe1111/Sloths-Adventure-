// one still of 1-1 (layout 1) on vite dev, Pokey pinned on the bank at 30% along: the horizontal-stage check for the ground-line line
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [out, port] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: '/home/user/Sloths-Adventure-', stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
await sleep(3000);
await page.evaluate(() => window.__play('1-1', 1));
await sleep(6000);
const info = await page.evaluate(() => {
  const e = window.__engine(), s = e.currentStage;
  const banks = s.platforms.filter((p) => p.height >= 90 && p.type === 'solid').sort((a, b) => a.x - b.x);
  const b = banks[Math.floor(banks.length * 0.3)];
  const pin = { x: Math.round(b.x + Math.min(b.width / 2, 80)), y: b.y };
  const R = Object.getPrototypeOf(e).render;
  e.render = function () { const p = this.player; if (p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; } R.call(this); };
  return { seed: s.gen2?.seed, pin };
});
await sleep(4000);
await page.screenshot({ path: out });
console.log('1-1 seed', info.seed, 'pin', JSON.stringify(info.pin), 'errors', errs.length, '->', out);
await browser.close(); vite.kill(); process.exit(0);
