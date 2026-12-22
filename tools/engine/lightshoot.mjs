/**
 * Stills of THE LIGHT OF WORLD 5 BY HIS X (ENG-LIGHT) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/lightshoot.mjs <out dir> <toy id> <mode> [port]
 *   steps:<x>:<pair>   one place (he stands at x), the light set by hand to six steps of the passage from stop <pair> to the next
 *   at:<x>,<x>,...     he is set down at each x and the light is the one that x has
 *   walk               he walks the toy from its spawn, a still every 400 px, with the time each frame's draw took
 * A line a shot: his place, the light, the backdrops held. Both shapes run at once.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, toy, mode, portArg] = process.argv.slice(2);
const port = Number(portArg || 5490);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

async function run(orient) {
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
  const T0 = Date.UTC(2026, 11, 22, 15);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(500);
  }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
  for (let tries = 0; tries < 3; tries++) {
    await page.evaluate((id) => window.__play(id), toy);
    for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(200); }
    if (await page.evaluate(() => !!window.__engine?.())) break;
  }
  const id = await page.evaluate(() => window.__engine()?.currentStage.config.id);
  if (id !== toy) throw new Error(`no toy ${toy} (${id})`);
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(5); } };
  await step(5500);
  const floorAt = (x) => page.evaluate((x) => Math.min(...window.__engine().platforms.filter((q) => q.type === 'solid' && !q.broken && x >= q.x && x <= q.x + q.width).map((q) => q.y)), x);
  const stand = async (x, settle) => {
    const y = await floorAt(x);
    await page.evaluate(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; }, [x, y]);
    await step(settle);
  };
  const shot = async (name) => {
    const file = path.join(outDir, `${name}-${orient.id}.png`);
    await page.screenshot({ path: file });
    shots++;
    const st = await page.evaluate(async () => {
      const e = window.__engine(), l = e.w5.lightView, S = await import('/src/game/scenery.ts'), P = await import('/src/game/paintedBackdrops.ts');
      return { x: Math.round(e.player.x), light: l && { a: l.a, b: l.b, k: +l.k.toFixed(3) }, back: S.lightBackdropNow(), sets: P.decodedSets(), quality: e.quality };
    });
    console.log('shot', path.basename(file), JSON.stringify(st));
  };
  const [kind, a, b] = mode.split(':');
  if (kind === 'steps') {
    const x = Number(a), pair = Number(b || 0);
    await stand(x, 1500);
    for (let i = 0; i < 6; i++) {
      await page.evaluate(async ([pair, k]) => {
        const R = await import('/src/game/w5LightRow.ts');
        const e = window.__engine(), row = e.currentStage.proto.w5.light;
        Object.defineProperty(e.w5, 'lightView', { configurable: true, get: () => ({ ...R.lightMix(row, pair + k), s: pair + k, pair }) });
      }, [pair, i / 5]);
      await step(i ? 1500 : 3500);
      await shot(`${toy}-x${x}-step${i}of5`);
    }
  } else if (kind === 'at') {
    for (const x of a.split(',').map(Number)) { await stand(x, 4500); await shot(`${toy}-at${x}`); }
  } else if (kind === 'walk') {
    await page.keyboard.down('ArrowRight');
    let next = 400;
    for (let i = 0; i < 900; i++) {
      await step(100);
      const x = await page.evaluate(() => window.__engine().player.x);
      if (x >= next) { await shot(`${toy}-walk${String(next).padStart(4, '0')}`); next += 400; }
      if (i % 9 === 8) await page.keyboard.press('ArrowUp');
      if (x > (await page.evaluate(() => window.__engine().currentStage.exitTotemX)) - 200) break;
    }
    await page.keyboard.up('ArrowRight');
  }
  await ctx.close();
}
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(500);
  }
  await page.close();
  const done = await Promise.allSettled([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].map(run));
  for (const d of done) if (d.status === 'rejected') errors.push(String(d.reason).slice(0, 400));
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
