/**
 * THE GREEN WATER IN THE OLD WALL on the real page (ENG-W6LEAF; src/game/wallWater.ts), 390x844 and 844x390 at 2x, both shapes at once:
 *   node tools/engine/wallwatershoot.mjs <out dir> [port]      (a server already on the port is used)
 * He is set down on the ledges in turn; the game's clock is stepped, so a still is the same each time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, port = '5461'] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), toy = '7-87';
if (!out) throw new Error('wallwatershoot.mjs <out dir> [port]');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), errors = [];
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, w, h]) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text().slice(0, 200)}`); });
  const T0 = Date.UTC(2026, 11, 23, 17);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`${url}?layout=1&lessons=off`, { timeout: 120000 });
  const step = async (ms) => { for (let t = 0; t < ms; t += 34) { await page.clock.runFor(Math.min(34, ms - t)); await sleep(4); } };
  const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'wallWater'); }, toy);
  for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
  await step(5000);
  const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${name}.png`) }); console.log(n, name, JSON.stringify(await page.evaluate(() => { const e = window.__engine(), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), ground: !!p.grounded, view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map(Math.round) }; }))); };
  const F = 1560, at = async (x, k) => { await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, F - 130 * k]); await step(1300); };
  await at(340, 0); await shot('1-foot');
  await at(490, 2); await shot('2-ledge');
  await at(650, 3); await shot('3-between');
  await at(820, 4); await shot('4-second');
  await at(1010, 5); await shot('5-on-cracked'); await step(1100); await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [820, F - 130 * 4]); await step(900); await shot('6-it-has-gone');
  await at(560, 8); await shot('7-high');
  await at(1600, 2); await shot('8-great'); await at(1500, 4); await shot('9-great-high');
  // (the phone takes every baked picture back: they are made again, and the still is as before)
  const names = await page.evaluate(() => { const b = window.__engine().pieces.find((q) => q.kind === 'wallWater').baked; for (const c of b.values()) { c.getContext('2d').clearRect(0, 0, c.width, c.height); c.dispatchEvent(new Event('contextlost')); } return b.size; });
  await step(34); await page.screenshot({ path: path.join(out, `10-taken-${name}.png`) });
  for (let k = 0; k < 12; k++) { await step(400); await sleep(250); }
  await shot('11-made-again'); console.log(name, names, 'pictures taken,', await page.evaluate(() => window.__engine().pieces.find((q) => q.kind === 'wallWater').baked.size), 'there now');
  await ctx.close();
}));
await browser.close();
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
