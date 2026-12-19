/**
 * Stills of 4-5's NET PIECES from the real game (ENG-45A): the dev server plays a net toy (direct/netHarness.ts and the rest, 4-50..4-54)
 * upright 390x844 and sideways 844x390 at 2x; Pokey is held at each shot's place (on the ground, or holding a net: climbing, netId), the
 * game running on, and the screen shot after `wait` ms. The shots for each toy are below (SHOTS); a shot may first run `before` in the page.
 *   node tools/inspect/netshoot.mjs <out dir> <toy id> [setting]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = process.argv[2], toy = process.argv[3], setting = process.argv[4] ?? 'normal';
if (!outDir || !toy) { console.error('usage: node tools/inspect/netshoot.mjs <out dir> <toy id> [setting]'); process.exit(2); }
/** each toy's shots: a name, where he is held (feet), the net he holds (or none: standing), how long to let it run first */
const SHOTS = {
  '4-50': [
    { name: 'a-foot', x: 660, y: 700, wait: 800 },
    { name: 'b-net1-mid', x: 850, y: 560, net: 1, wait: 800 },
    { name: 'c-net2-gap', x: 1600, y: 520, net: 2, wait: 800 },
    { name: 'd-net2-low', x: 1900, y: 860, net: 2, wait: 800 },
    { name: 'e-hole', x: 1500, y: 700, net: 2, wait: 800 },
  ],
  // (4-8's first vine knot, layout 1: he stands still on its spot, Dot comes out and flies up; the two-Dots before/after)
  '4-8': [
    { name: 'a-asking', x: 2447, y: 580, wait: 500 },
    { name: 'b-flying', x: 2447, y: 580, wait: 500 },
    { name: 'c-picking', x: 2447, y: 580, wait: 900 },
  ],
  // (one run of shots: he hangs still on the knot's patch, Dot goes, picks it, the net unrolls)
  '4-51': [
    { name: 'a-spot', x: 880, y: 300, net: 1, wait: 300 },
    { name: 'b-dot-up', x: 880, y: 300, net: 1, wait: 1000 },
    { name: 'c-picking', x: 880, y: 300, net: 1, wait: 900 },
    { name: 'd-unrolled', x: 880, y: 300, net: 1, wait: 1800 },
    { name: 'e-across', x: 1100, y: 300, net: 2, wait: 600 },
  ],
  // (he hangs still at the slit: it opens, she slips through, flies on to the far knot, the net beyond unrolls)
  '4-52': [
    { name: 'a-at-slit', x: 724, y: 446, net: 1, wait: 700 },
    { name: 'b-held-wide', x: 724, y: 446, net: 1, wait: 400 },
    // (the middle of 'through': hold 1.2 s + 0.1 s to count as still, then 0.4 of its 0.8 s)
    { name: 'c-through', x: 724, y: 446, net: 1, wait: 600 },
    { name: 'd-far-knot', x: 724, y: 446, net: 1, wait: 1200 },
    { name: 'e-unrolled', x: 724, y: 446, net: 1, wait: 1800 },
  ],
  // (the timed knot under the gust lane and the rock line: a still on its patch while the clock runs; the shots fall where they fall)
  '4-53': [
    { name: 'a-spot', x: 880, y: 300, net: 1, wait: 600 },
    { name: 'b-later', x: 880, y: 300, net: 1, wait: 1500 },
    { name: 'c-later', x: 880, y: 300, net: 1, wait: 1500 },
    { name: 'd-later', x: 880, y: 300, net: 1, wait: 1500 },
  ],
  // (he waits on the ground spot; she is caught at the high knot; he climbs to her and keeps still; she is out)
  '4-54': [
    { name: 'a-waiting', x: 940, y: 700, wait: 1200 },
    { name: 'b-caught', x: 940, y: 700, wait: 2200 },
    { name: 'c-beside-her', x: 894, y: 239, net: 1, wait: 600 },
    { name: 'd-freed', x: 894, y: 239, net: 1, wait: 2200 },
  ],
};
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5197);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, toy).catch(() => false);
  }
  if (!ok) { console.log(toy, o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin;
      if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.net, climbing: !!pin.net, netId: pin.net, hanging: false, facing: 1 });
      R.call(this);
    };
  });
  for (const s of SHOTS[toy] ?? []) {
    await page.evaluate((s) => { window.__pin = { x: s.x, y: s.y, net: s.net }; Object.assign(window.__engine().player, { x: s.x, y: s.y }); if (s.before) (0, eval)(s.before); window.__engine().clearGuide?.(); }, s);
    await sleep(s.wait ?? 800);
    const file = path.join(outDir, `${toy}-${setting}-${o.id}-${s.name}.png`);
    await page.screenshot({ path: file });
    console.log('shot', file);
  }
  await ctx.close();
}
await browser.close();
vite.kill('SIGTERM');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
