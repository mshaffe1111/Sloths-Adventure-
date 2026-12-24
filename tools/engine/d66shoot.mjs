/**
 * Stills of 6-6 (DIRECT-58) on the real page at phone size, 2x:
 *   node tools/engine/d66shoot.mjs <out dir> <upright|sideways|both> <scenes.json> [port] [easy]
 * A scene: { name, beat, x, up?, do?: [[keys, ms], ...] }: in the whole level, him stood `x` px past the start of beat `beat` (level66.ts MARKS_66), `up` px over the ground, then each
 * of `do` in turn: keys held (an array, empty for standing still) that long, or till he is `{ to }` px past the beat's start. `film: ms`: a picture every so many ms on the way, too. (d62shoot.mjs's harness; the clock is held, so a still is of that moment.)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, shapes = 'both', scenesFile, portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5966), easy = which === 'easy', TOY = '6-6', scenes = JSON.parse(fs.readFileSync(scenesFile, 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(250);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;
async function shoot(shape) {
  const ctx = await browser.newContext({ viewport: shape === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (easy) await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const T0 = Date.UTC(2026, 11, 23, 18);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 120000 });
  for (let t = Date.now(); Date.now() - t < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(4); } };
  let laid = false, marks = [];
  for (const q of scenes) {
    if (!laid) {
      marks = await page.evaluate(async ([id, s]) => { const { MARKS_66 } = await import('/src/game/direct/level66.ts'); window.__play(id); return MARKS_66[s].beats; }, [TOY, easy ? 'easy' : 'normal']);
      laid = true;
      for (let i = 0; i < 10; i++) { await page.clock.runFor(250); await sleep(60); }
      await step(5000);
    }
    await page.evaluate(({ x, up = 0, x0 }) => {
      const e = window.__engine(), p = e.player;
      for (const k of e.pieces) { try { k.respawn?.(); } catch { /* not begun */ } }
      Object.assign(p, { x: x0 + x, y: 770 - up, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.hearts = 5;
    }, { ...q, x0: marks[q.beat - 1] });
    await step(300);
    let n = 0, since = 0;
    const roll = async (ms) => { for (let u = 0; u < ms; u += 100) { await step(100); since += 100; if (q.film && since >= q.film) { since = 0; await page.screenshot({ path: path.join(outDir, `${q.name}-${shape}${easy ? '-easy' : ''}-f${String(n++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 88 }); } } };
    const xNow = () => page.evaluate(() => window.__engine().player.x);
    for (const [keys, ms] of q.do ?? []) {
      for (const k of keys) await page.keyboard.down(k);
      if (typeof ms === 'number') await roll(ms); else for (let i = 0; i < 120 && (await xNow()) < marks[q.beat - 1] + ms.to; i++) await roll(100);
      for (const k of keys) await page.keyboard.up(k);
    }
    const file = path.join(outDir, `${q.name}-${shape}${easy ? '-easy' : ''}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 88 }); shots++;
    console.log(path.basename(file), JSON.stringify(await page.evaluate(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), swim: !!p.swim, lives: window.__engine().hearts }; })));
  }
  await ctx.close();
}
try { await Promise.all((shapes === 'both' ? ['upright', 'sideways'] : [shapes]).map(shoot)); } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log(`shots ${shots}`, errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
