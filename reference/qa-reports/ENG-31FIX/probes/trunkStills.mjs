// ENG-31FIX: stills of a climb-down trunk top's hollow glow on 3-1 (a listed layout), upright and sideways, on the tree at <dir>
// (its own vite on <port>). Pokey is pinned on the floor beside the first trunk top that goes down through a floor; two moments of the
// glow's breath (weakest, strongest) each way, the whole screen and a 4x crop of the hollow.
//   node reference/qa-reports/ENG-31FIX/probes/trunkStills.mjs <dir> <port> <layout> <out-prefix>
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
const [dir, port, layout, out] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4]), process.argv[5]];
const { chromium } = createRequire(path.join(dir, 'tools/perf/run.mjs'))('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; vite.stdout.on('data', (d) => (log += d)); vite.stderr.on('data', (d) => (log += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(log); i++) await sleep(500);
const browser = await chromium.launch();
let fail = 0;
try {
  for (const [name, viewport] of [['up', { width: 390, height: 844 }], ['side', { width: 844, height: 390 }]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript({ path: path.join(dir, 'tools/perf/instrument.js') });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    await page.evaluate(async (id) => (await import('/src/game/gen2/seedList.ts')).loadSeedList(id), '3-1');
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(({ layout }) => window.__play('3-1', layout), { layout });
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__perf.engine())) break;
    }
    // pin him on the floor a little way from the first trunk top that goes down through a floor
    const spot = await page.evaluate(() => {
      const e = window.__perf.engine();
      const R = Object.getPrototypeOf(e).render;
      const S = window.__perf;
      e.render = function () { const pin = S.pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y - (p.height || 40); p.vx = 0; p.vy = 0; try { if (this.lives < 5) this.lives = 9; } catch { /* */ } } R.call(this); };
      if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
      const vs = e.wayDownTrunks().filter((v) => e.platforms.some((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16)).sort((a, b) => a.topY - b.topY);
      const v = vs[0];
      if (!v) return null;
      const fl = e.platforms.find((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16);
      const x = v.x + 70 <= fl.x + fl.width - 20 ? v.x + 70 : v.x - 70;
      S.pin = { x, y: fl.y };
      return { trunk: { x: v.x, topY: v.topY, id: v.id }, floor: { x: fl.x, y: fl.y, w: fl.width }, pin: S.pin, tops: vs.length, seed: e.currentStage.gen2 && e.currentStage.gen2.seed };
    });
    if (!spot) { console.log(`${name}: NO trunk top on this layout`); fail++; await ctx.close(); continue; }
    for (let k = 0; k < 8; k++) { await page.clock.runFor(400); await sleep(150); }
    // two moments of the breath: k = 0.5 + 0.5 sin(2.4 t + id); step the fake clock until k is under 0.05, then over 0.95
    for (const [tag, want] of [['weak', (k) => k < 0.06], ['strong', (k) => k > 0.94]]) {
      let k = -1;
      for (let i = 0; i < 400; i++) {
        k = await page.evaluate((id) => { const e = window.__perf.engine(); return 0.5 + 0.5 * Math.sin(e.gameTime * 2.4 + id); }, spot.trunk.id);
        if (want(k)) break;
        await page.clock.runFor(33.4);
      }
      await sleep(250);
      const at = await page.evaluate((t) => { const e = window.__perf.engine(); const r = e.canvas.getBoundingClientRect(); const z = r.width / e.viewW || 1; return { cam: [e.camera.x, e.camera.y], viewW: e.viewW, viewH: e.viewH, cssW: r.width, cssH: r.height, zoom: e.zoom, sx: (t.x - e.camera.x), sy: (t.topY - e.camera.y), z }; }, spot.trunk);
      await page.screenshot({ path: `${out}-${name}-${tag}.png` });
      console.log(`${name} ${tag}: layout ${layout} seed ${spot.seed}, trunk x ${spot.trunk.x} top y ${spot.trunk.topY} (${spot.tops} trunk tops on the stage), Pokey pinned x ${spot.pin.x}; glow k ${k.toFixed(2)}; page errors ${errors.length}; ${JSON.stringify(at)}`);
    }
    if (errors.length) { console.log('  page errors:', errors.slice(0, 3)); fail++; }
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`TRUNKSTILLS counts: 2 orientations x 2 moments = 4 stills, ${fail} failed`);
process.exit(fail ? 1 : 0);
