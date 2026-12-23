/**
 * Stills of THE ROOF LEAF's two toys (ENG-W6LEAF; src/game/direct/roofLeafHarness.ts) on the real page, 390x844 and 844x390 at 2x, a page a toy and shape, all at once:
 *   node tools/engine/leafshoot.mjs <out dir> [port] [name,name] [easy]      (names as SHOTS below; a server already on the port is used)
 * He is set by the vine and caught by the engine's own catch; everything after it is keys and the game's clock.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, portArg, only, easy] = process.argv.slice(2);
if (!outDir) throw new Error('leafshoot.mjs <out dir> [port] [names] [easy]');
const port = Number(portArg || 5461), want = only && only !== 'all' ? only.split(',') : null, url = `http://127.0.0.1:${port}/`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const up = async () => { try { return (await fetch(url)).ok; } catch { return false; } };
let vite = null;
if (!(await up())) {
  vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up()); i++) await sleep(500);
}
/** toy, leaf, what is done, in order: [name, step(s)] */
const SHOTS = [
  ['6-81', 'bank', async (g) => { await g.stand(0, -230); await g.shot('1-shut-from-the-bank'); }],
  ['6-81', 'first', async (g) => { await g.hang(0); await g.step(420); await g.shot('2-half-open'); await g.step(1700); await g.shot('3-open-turtles'); }],
  ['6-81', 'glide', async (g) => { await g.hang(1); await g.step(1500); await g.shot('4-next-vine-in-view'); await g.leap(520); await g.shot('5-gliding-over'); }],
  ['6-81', 'heavy', async (g) => { await g.hang(4); await g.step(1400); await g.shot('6-heavy-open'); await g.leap(900); await g.shot('7-heavy-going'); await g.step(900); await g.shot('8-heavy-last-of-the-light'); }],
  ['6-82', 'chain', async (g) => { await g.stand(0, -160, true); await g.shot('9-chain-from-the-flag'); await g.hang(1); await g.step(1300); await g.shot('10-chain-second'); await g.leap(500); await g.shot('11-chain-leap'); }],
  ['6-82', 'view', async (g) => { for (const i of [0, 1, 2]) { await g.hang(i); for (const s of [1, 2, 4]) { await g.step(s === 4 ? 2000 : 1000); await g.shot(`view-${i}-${s}s`); } } }],
  ['6-82', 'pull', async (g) => { await g.hang(4); await g.step(1300); await g.shot('12-stuck-flicker'); await g.step(2200); await g.shot('13-three-of-them'); await g.step(1700); await g.shot('14-she-has-it'); await g.step(850); await g.shot('15-over-they-go'); await g.step(3600); await g.shot('16-noon'); }],
  ['6-82', 'one', async (g) => { await g.hang(4); await g.step(12000); await g.shot('17-noon-behind'); await g.stand(5, -380); await g.shot('17b-otters'); await g.stand(5, -330); await g.shot('18-all-but-one'); await g.step(6200); await g.shot('19-it-shakes'); }],
];
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;
async function shape(id, viewport, only) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (easy) await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${id}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error' || (/draw|render|frame/i.test(m.text()) && m.type() === 'warning')) errors.push(`${id} console: ${m.text().slice(0, 300)}`); });
  const T0 = Date.UTC(2026, 11, 23, 17);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`${url}?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 180000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(400); }
  let on = '';
  const step = async (ms) => { for (let t = 0; t < ms; t += 66) { await page.clock.runFor(Math.min(66, ms - t)); await sleep(6); } };
  const leaf = (i) => page.evaluate((i) => { const p = window.__engine().pieces.find((q) => q.kind === 'roofLeaf'); return { ...p.leaves[i], id: p.leaves[i].vineId }; }, i);
  const g = {
    step,
    stand: async (i, dx, top) => { const L = await leaf(i); await page.evaluate(([x, up]) => { const e = window.__engine(); const f = e.platforms.filter((q) => q.type === 'solid' && x > q.x && x < q.x + q.width).sort((a, b) => a.y - b.y)[0]; Object.assign(e.player, { x, y: f.y, vx: 0, vy: 0, grounded: true, climbing: false, isVineSwinging: false, facing: 1, swim: undefined, invincibleTimer: 0 }); void up; }, [L.vine.x + dx, !!top]); await step(1500); },
    hang: async (i) => { const L = await leaf(i); await g.stand(i, -90); await page.evaluate((L) => { const e = window.__engine(); e.vineCooldownTimer = 0; e.swungOff = undefined; Object.assign(e.player, { x: L.vine.x - 24, y: L.vine.foot + 6, vx: 120, vy: -20, grounded: false, facing: 1, swim: undefined }); }, L); await step(100); const c = await page.evaluate(() => window.__engine().player.isVineSwinging); if (!c) errors.push(`${id}: vine ${i} not caught`); },
    leap: async (ms) => { await page.keyboard.down('ArrowRight'); await page.keyboard.down('Space'); await step(ms); await page.keyboard.up('Space'); await page.keyboard.up('ArrowRight'); },
    shot: async (name) => { await page.screenshot({ path: path.join(outDir, `${name}-${id}.png`) }); shots++; console.log(name, id, JSON.stringify(await page.evaluate(() => { const e = window.__engine(), p = e.player, q = e.pieces.find((r) => r.kind === 'roofLeaf'); return { x: Math.round(p.x), y: Math.round(p.y), on: !!p.isVineSwinging, k: q.now.map((s) => +s.k.toFixed(2)), zoom: +e.zoom.toFixed(2), ahead: Math.round(e.camera.x + e.camera.viewportWidth - p.x), up: Math.round(p.y - e.camera.y), down: Math.round(e.camera.y + e.camera.viewportHeight - p.y) }; }))); },
  };
  for (const [toy, name, run] of SHOTS) {
    if (toy !== only || (want && !want.includes(name))) continue;
    if (on !== toy) {
      const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'roofLeaf'); }, toy);
      for (let tries = 0; tries < 6 && !(await there()); tries++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(150); } }
      if (!(await there())) throw new Error(`${id}: ${toy} did not open`);
      await step(5500);
      on = toy;
    }
    await run(g);
  }
  await ctx.close();
}
const toys = [...new Set(SHOTS.filter(([, n]) => !want || want.includes(n)).map(([t]) => t))];
try { await Promise.all(toys.flatMap((t) => [shape('upright', { width: 390, height: 844 }, t), shape('sideways', { width: 844, height: 390 }, t)])); }
finally { await browser.close(); if (vite) try { process.kill(-vite.pid); } catch { /* */ } }
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
