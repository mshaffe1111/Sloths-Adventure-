// DIRECT-36 probe (doorline.mjs, from fernwalk.mjs): Pokey's door line on the page, walked from the start through door 1. Was: the fern crouch lines on the page, WALKED (no teleport): from the start to the first wrong fern; for the first rude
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
  // walked from the start: through the first fern door (crouch at it until its thing is found), then on into the hollow; poll for
  // Pokey's "It's a door." card
  await walkTo(X.door1 - 30); await sleep(300); for (let k = 0; k < 4; k++) await tapCards();
  await page.keyboard.down('ArrowDown');
  for (let t = Date.now(); Date.now() - t < 8000; ) { if (await page.evaluate(() => window.__engine().currentStage.collectibles.filter((c) => c.type === 'relic' && c.collected).length > 0)) break; await sleep(100); }
  await page.keyboard.up('ArrowDown'); await sleep(1500);
  await page.keyboard.down('ArrowRight');
  let at = null; const t0 = Date.now();
  while (Date.now() - t0 < 12000 && at === null) { if (await page.getByText(L.doorPokey, { exact: false }).first().isVisible().catch(() => false)) at = Date.now() - t0; else { if ((await px()) > X.sayDoorPokey + 120) await page.keyboard.up('ArrowRight'); await sleep(120); } }
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: `${out}/doorline-${orient}.png` });
  console.log(`${orient}: Pokey's "${L.doorPokey}" ${at === null ? 'NEVER on screen in 12 s' : `on screen ${at} ms after he walked on from the parted door`} (he is at x ${Math.round(await px())})`);
} finally { await b.close(); try { process.kill(-vite.pid); } catch {} }
