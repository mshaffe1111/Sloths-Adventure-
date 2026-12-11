// DIRECT-36 probe: the fern crouch lines on the page, WALKED (no teleport): from the start to the first wrong fern; for the first rude
// fern, from a respawn at the nearest flag before it (the climbs between are not walked). Real time; Dot's waiting cards are
// tapped as a reader taps; a stall hops (the ditches). node fernwalk.mjs <repo> <port> <upright|sideways> <outdir>
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const [root, portS, orient = 'upright', out = '/tmp/fernwalk'] = process.argv.slice(2);
const port = Number(portS || 5402);
fs.mkdirSync(out, { recursive: true });
const require = createRequire(root + '/package.json');
const { chromium } = require('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const b = await chromium.launch();
try {
  const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
  const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(3000);
  for (let k = 0; k < 4; k++) { await page.evaluate(() => window.__play('3-6')); await sleep(5000); if (await page.evaluate(() => !!window.__engine?.())) break; }
  const { X, L } = await page.evaluate(async () => { const q = await import('/src/game/direct/level36.ts'); return { X: q.X, L: q.LINES_36 }; });
  const px = () => page.evaluate(() => window.__engine().player.x);
  const tapCards = async () => { const c = page.getByText(/Tap here when you/).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 1000 }).catch(() => {}); await sleep(300); } };
  const walkTo = async (x) => {
    let last = await px(), still = 0;
    await page.keyboard.down('ArrowRight');
    for (let t = Date.now(); Date.now() - t < 90000; ) {
      const now = await px();
      if (now >= x) break;
      if (Math.abs(now - last) < 2) { if (++still >= 3) { await page.keyboard.down('ArrowUp'); await sleep(120); await page.keyboard.up('ArrowUp'); still = 0; } } else still = 0;
      last = now; await tapCards(); await sleep(100);
    }
    await page.keyboard.up('ArrowRight');
  };
  const crouchAndWatch = async (x, words, name) => {
    await walkTo(x - 30); await sleep(400);
    for (let k = 0; k < 4; k++) await tapCards();
    await page.keyboard.down('ArrowDown'); await sleep(1500); await page.keyboard.up('ArrowDown');
    let at = null; const t0 = Date.now();
    while (Date.now() - t0 < 8000 && at === null) { if (await page.getByText(words, { exact: false }).first().isVisible().catch(() => false)) at = Date.now() - t0; else await sleep(150); }
    await page.screenshot({ path: `${out}/${name}-${orient}.png` });
    console.log(`${orient}: "${words}" at the fern at ${x}: ${at === null ? 'NEVER on screen in 8 s' : `on screen ${at} ms after the crouch`} (he is at x ${Math.round(await px())})`);
  };
  await crouchAndWatch(X.wrong1, L.wrong, 'fernwalk-wrong');
  // (to the first rude fern: the nearest flag before it, as a respawn there)
  const flag = Number(process.env.FLAG) || X.flags.filter((f) => f < X.rude1).at(-1);
  await page.evaluate((x) => { const e = window.__engine(); const c = e.currentStage.checkpoints.find((q) => q.x === x); e.player.x = c.x; e.player.y = c.y; e.player.vx = 0; e.player.vy = 0; }, flag);
  console.log(`${orient}: respawned at the flag at ${flag}`);
  await sleep(2500); for (let k = 0; k < 4; k++) await tapCards();
  await crouchAndWatch(X.rude1, L.rude, 'fernwalk-rude');
} finally { await b.close(); try { process.kill(-vite.pid); } catch {} }
