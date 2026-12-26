/**
 * THE STONES THAT CLIMB WITH HIM on the real page (ENG-W6LEAF; src/game/climbStones.ts), 390x844 and 844x390 at 2x, both shapes at once:
 *   node tools/engine/climbshoot.mjs <out dir> [port] [one|fourteen]      (LOW=1: a very low screen held sideways, 844x300, alone) (a server already on the port is used)
 * He is set down before each toe and played on with keys; the game's clock is stepped, so a still is the same each time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, port = '5461', what = 'one'] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), toy = what === 'fourteen' ? '7-91' : '7-88';
if (!out) throw new Error('climbshoot.mjs <out dir> [port]');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), errors = [];
await Promise.all((process.env.LOW ? [['low', 844, 300]] : [['upright', 390, 844], ['sideways', 844, 390]]).map(async ([name, w, h]) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), kb = page.keyboard;
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text().slice(0, 200)}`); });
  const T0 = Date.UTC(2026, 11, 23, 17);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`${url}?layout=1&lessons=off`, { timeout: 120000 });
  const step = async (ms) => { for (let t = 0; t < ms; t += 34) { await page.clock.runFor(Math.min(34, ms - t)); await sleep(4); } };
  const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'climbStones'); }, toy);
  for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
  await step(5000);
  const S = () => page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'climbStones'), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), ground: !!p.grounded, view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map(Math.round), runs: q.runs[0].map((r) => `${r.phase}${r.at} ${r.t.toFixed(2)}`), waited: +q.waited.toFixed(2) }; });
  const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${name}.png`) }); console.log(n, name, JSON.stringify(await S())); };
  const till = async (f, arg, cap = 6000) => { for (let t = 0; t < cap; t += 34) { if (await page.evaluate(f, arg)) return true; await step(34); } console.log(name, 'waited in vain', String(f).slice(0, 120)); return false; };
  /** stone i stands in phase p, t s in */
  const is = (i, p, t = 0) => till(([i, p, t]) => { const r = window.__engine().pieces.find((q) => q.kind === 'climbStones').runs[0][i]; return r.phase === p && r.t >= t; }, [i, p, t]);
  /** one hop to the ledge whose middle is x, steered on to it */
  const hop = async (x) => {
    const dir = await page.evaluate((x) => (window.__engine().player.x < x ? 'ArrowRight' : 'ArrowLeft'), x), y = await page.evaluate(() => window.__engine().player.y);
    await kb.down(dir); await kb.down('ArrowUp'); await step(270); await kb.up('ArrowUp');
    await till(([x, d]) => (window.__engine().player.x + window.__engine().player.vx * 0.12 - x) * d > -8, [x, dir === 'ArrowRight' ? 1 : -1], 1500); await kb.up(dir);
    await till(() => window.__engine().player.grounded, null, 2000);
    if (await page.evaluate((y) => window.__engine().player.y > y - 60, y)) console.log(name, 'MISSED the ledge at', x);
  };
  if (what === 'fourteen') {
    const F = 1200, set = async (x, y) => { await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, y]); };
    await set(618, F - 82); await step(1000); await shot('f1-on-it-and-where-to');
    await set(500, F - 70); await step(700); await shot('f2-on-the-nose-it-waits');
    await till(() => !window.__engine().player.grounded, null, 4000); await step(260); await shot('f3-thrown');
    await kb.down('ArrowRight'); await till(() => window.__engine().player.x > 522, null, 1500); await kb.up('ArrowRight'); await till(() => window.__engine().player.grounded, null, 3000); await step(200); await shot('f4-caught');
    await ctx.close();
    return;
  }
  const A = 540, B = 618, F = 915;
  const put = async (x, y) => { await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, y]); };
  await put(450, F); await step(1500); await shot('1-the-shaft');
  await put(A, F - 82); await step(68); await shot('2-he-lands');
  await is(0, 'in', 0.06); await shot('3-from-under-him'); await step(1400);
  // (set down on the first again, home by now: a hop to the second, and the first goes as he leaves it)
  await put(450, F); await step(1600); await put(A, F - 82); await step(500); await kb.down('ArrowRight'); await kb.down('ArrowUp'); await is(0, 'in', 0.05); await shot('4-he-hops-off-it-goes');
  await kb.up('ArrowUp'); await till((x) => window.__engine().player.x > x, B - 26, 1500); await kb.up('ArrowRight'); await step(700);
  await put(B, F - 165); await step(400); await shot('5-on-the-second');
  await put(450, F); await step(1600); await put(A, F - 82); await step(300); await put(B, F - 165); await step(900); await shot('5b-it-breathes-in-the-wall');
  await put(290, F - 225); await step(200); await shot('6-the-other-way-they-heard-him');
  await is(1, 'rest'); await is(2, 'rest'); await step(200); await shot('7-and-came');
  await put(450, F); await step(120); await shot('8-fallen-they-come-back');
  await ctx.close();
}));
await browser.close();
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
