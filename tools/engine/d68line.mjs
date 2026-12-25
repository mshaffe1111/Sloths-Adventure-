/**
 * Stills of 6-8 (DIRECT-68) on the real page at phone size, 2x:
 *   node tools/engine/d68shoot.mjs <out dir> <upright|sideways|both> <scenes.json> [port] [easy]
 * A scene: { name, x, up, climb?, keys?, ms?, wait? }: him at x, `up` px over the foot, his road up to there already painted (level68.ts marks.way), the gray at `gray`, then after `first` ms
 * `keys` held `ms`; the still after `wait` ms. The clock is held, so a still is of that moment.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, shapes = 'both', scenesFile, portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5621), easy = which === 'easy', TOY = '6-8', scenes = JSON.parse(fs.readFileSync(scenesFile, 'utf8'));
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
  for (const q of scenes) {
    await page.evaluate(async ([id, q, easy]) => {
      const { build68, TREE68 } = await import('/src/game/direct/level68.ts'), { WALKED } = await import('/src/game/pieces/strokePiece.ts');
      const way = build68(easy ? 'easy' : 'normal').marks.way, near = way.map(([x, up]) => Math.hypot(x - q.x, up - q.up)), end = near.indexOf(Math.min(...near)), road = [];
      for (let i = 0; i <= end; i++) { const [x, up] = i === end ? [q.x, q.up] : way[i], [a, c] = i ? way[i - 1] : [x, up], n = Math.max(1, Math.round(Math.hypot(x - a, up - c) / 9)); for (let k = 1; k <= n; k++) road.push([a + ((x - a) * k) / n, TREE68.foot - (c + ((up - c) * k) / n)]); }
      WALKED.road = road;
      window.__play(id);
    }, [TOY, q, easy]);
    for (let i = 0; i < 10; i++) { await page.clock.runFor(250); await sleep(60); }
    await step(1500);
    await page.evaluate(({ x, up, climb }) => {
      const e = window.__engine(), p = e.player;
      Object.assign(p, { x, y: 4890 - up, vx: 0, vy: 0, grounded: !climb, climbing: !!climb, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.hearts = 5;
    }, q);
    // (`gray`: his last flag is the shelf's, and the gray stands this high, px over the foot)
    if (q.gray !== undefined) await page.evaluate((up) => { const e = window.__engine(), t = e.pieces.find((k) => k.kind === 'tide').tides[0]; e.checkpoint = { x: 1900, y: 4890 - 3720 }; t.y = 4890 - up; t.best = 4890 - up - 440; }, q.gray);
    await step(300);
    let was = '', t = 0; const LINES = ['of your foot', 'just flew off', "Dot's spot", "That's the sun", 'keep watch', "She's waiting"];
    for (; t < 34000; t += 500) { if (q.keys && t % 4000 === 0) { for (const k of ['ArrowLeft', 'ArrowRight']) await page.keyboard.up(k); await page.keyboard.down(t % 8000 ? 'ArrowRight' : 'ArrowLeft'); } await step(500); const now = await page.evaluate((all) => all.filter((k) => document.body.innerText.includes(k)).join(','), LINES); if (now !== was) { console.log(q.name, (t / 1000 + 0.5).toFixed(1) + ' s:', now || '(nothing)'); was = now; } }
    for (const k of ['ArrowLeft', 'ArrowRight']) await page.keyboard.up(k); const at = 'line';
    const file = path.join(outDir, `${q.name}-${shape}${easy ? '-easy' : ''}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 88 }); shots++;
    console.log(path.basename(file), at, JSON.stringify(await page.evaluate(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), hanging: !!p.hanging }; })));
  }
  await ctx.close();
}
try { await Promise.all((shapes === 'both' ? ['upright', 'sideways'] : [shapes]).map(shoot)); } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log(`shots ${shots}`, errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
