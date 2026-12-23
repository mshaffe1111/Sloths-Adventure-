/**
 * Stills of 6-2 (DIRECT-62) on the real page at phone size, 2x:
 *   node tools/engine/d62shoot.mjs <out dir> <upright|sideways|both> <scenes.json> [port] [easy]
 * A scene: { name, beat, x, up, hang?, until?, wait?, keys?, ms? }: beat `beat` alone (level62.ts build62), him stood at `x` px past its start, `up` px over the
 * water (`hang`: rolled under the claw's root there), then `keys` held `ms`; the still is taken when the V is as `until` says ('rings', 'hang', 'eat', 'burp',
 * 'near'), at most 12 s on, or after `wait` ms. SKY=<folder> [SKYNAME=w6white]: that sky's strips stand in for 6-1's (until the engine wires them). (d59shoot.mjs's harness; the clock is held, so a still is of that moment.)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, shapes = 'both', scenesFile, portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5621), easy = which === 'easy', TOY = '6-70', scenes = JSON.parse(fs.readFileSync(scenesFile, 'utf8'));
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
  if (process.env.SKY) await ctx.route(/backdrops\/w6dawn-(far|mid|near|sky)\.webp(?!.*import)/, (r) => { const m = /w6dawn-(\w+)\.webp/.exec(r.request().url()); return r.fulfill({ path: path.join(process.env.SKY, `${process.env.SKYNAME ?? 'w6white'}-${m[1]}.webp`), contentType: 'image/webp' }); });
  if (easy) await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const T0 = Date.UTC(2026, 11, 23, 18);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 120000 });
  for (let t = Date.now(); Date.now() - t < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(4); } };
  let laid = null;
  for (const q of scenes) {
    if (laid !== q.beat) {
      await page.evaluate(async ([id, n]) => {
        const { DIRECT_LEVELS } = await import('/src/game/direct/registry.ts'), { build62 } = await import('/src/game/direct/level62.ts');
        DIRECT_LEVELS[id] = { id, layouts: [{ normal: build62('normal', n, n).layout, easy: build62('easy', n, n).layout }] };
        window.__play(id);
      }, [TOY, q.beat]);
      laid = q.beat;
      for (let i = 0; i < 10; i++) { await page.clock.runFor(250); await sleep(60); }
      await step(5000);
    }
    await page.evaluate(({ x, up, hang, beat }) => {
      const e = window.__engine(), p = e.player, x0 = beat > 1 ? 420 : 0;
      for (const k of e.pieces) k.respawn?.();
      Object.assign(p, { x: x0 + x, y: 800 - up, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.hearts = 5;
      window.__hang = !!hang;
    }, q);
    await step(300);
    if (q.hang) { await page.keyboard.down('ArrowDown'); await step(700); await page.keyboard.up('ArrowDown'); await step(300); }
    for (const k of q.keys ?? []) await page.keyboard.down(k);
    if (q.keys) await step(q.ms ?? 500);
    for (const k of q.keys ?? []) await page.keyboard.up(k);
    let at = 'wait';
    if (q.until) {
      at = 'never';
      for (let i = 0; i < 240; i++) {
        await page.clock.runFor(50); await sleep(6);
        const ok = await page.evaluate((u) => { const p = window.__engine().player, v = window.__engine().pieces.find((k) => k.kind === 'theV'), n = v?.now?.find((k) => p.x > k.row.x0 - 300 && p.x < k.row.x1 + 300); if (!n) return false; return u === 'rings' ? n.phase === 'rings' && n.u > 0.6 : u === 'near' ? n.there >= 1 && Math.abs(n.x - p.x) < 30 : u === 'hang' ? n.phase === 'hang' : n.mode === u; }, q.until);
        if (ok) { at = q.until; await step(100); break; }
      }
    }
    await step(q.wait ?? 0);
    const file = path.join(outDir, `${q.name}-${shape}${easy ? '-easy' : ''}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 88 }); shots++;
    console.log(path.basename(file), at, JSON.stringify(await page.evaluate(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), hanging: !!p.hanging }; })));
  }
  await ctx.close();
}
try { await Promise.all((shapes === 'both' ? ['upright', 'sideways'] : [shapes]).map(shoot)); } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log(`shots ${shots}`, errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
