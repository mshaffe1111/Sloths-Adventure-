// one probe: does a wrong/rude fern's crouch line reach the page? polls 8 s after each crouch
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire('/home/user/Sloths-Adventure-/package.json');
const { chromium } = require('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = process.argv[2], port = 5401;
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const b = await chromium.launch();
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(3000);
  for (let k = 0; k < 4; k++) { await page.evaluate(() => window.__play('3-6')); await sleep(5000); if (await page.evaluate(() => !!window.__engine?.())) break; }
  const { X, LINES_36, pathY } = await page.evaluate(async () => { const q = await import('/src/game/direct/level36.ts'); return { X: q.X, LINES_36: q.LINES_36 }; });
  await sleep(6000);
  for (const [x, words] of [[X.wrong1, LINES_36.wrong], [X.rude1, LINES_36.rude]]) {
    await page.evaluate(async (x) => { const q = await import('/src/game/direct/level36.ts'); const e = window.__engine(); const p = e.player; p.x = x - 30; p.y = q.pathY(x); p.vx = 0; p.vy = 0; p.grounded = true; }, x);
    await sleep(800);
    // (every waiting card tapped away first, as a reader taps)
    for (let k = 0; k < 4; k++) { const c = page.getByText(/Tap here when you/).first(); if (!(await c.isVisible().catch(() => false))) break; await c.click({ timeout: 1000 }).catch(() => {}); await sleep(700); }
    console.log('a card still up before the crouch:', await page.getByText(/Tap here when you/).first().isVisible().catch(() => false));
    await page.keyboard.down('ArrowDown'); await sleep(1500); await page.keyboard.up('ArrowDown');
    let at = null; const t0 = Date.now();
    while (Date.now() - t0 < 8000 && at === null) { if (await page.getByText(words, { exact: false }).first().isVisible().catch(() => false)) at = Date.now() - t0; else await sleep(200); }
    console.log(`fern at ${x}: "${words}" on screen ${at === null ? 'NEVER in 8 s' : `after ${at} ms`}`);
    await page.screenshot({ path: `/tmp/claude-0/s/607311735285/scratchpad/fernline-${x}.png` });
    await page.getByText(words, { exact: false }).first().click({ timeout: 1000 }).catch(() => {});
    await sleep(500);
  }
} finally { await b.close(); try { process.kill(-vite.pid); } catch {} }
