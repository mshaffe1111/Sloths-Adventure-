/**
 * THE NOSE THAT SNEEZES on the real page (ENG-W6LEAF; src/game/sneeze.ts), 390x844 and 844x390 at 2x, both shapes at once:
 *   node tools/engine/sneezeshoot.mjs <out dir> [port]      (a server already on the port is used)
 * He is set down before each toe and played on with keys; the game's clock is stepped, so a still is the same each time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, port = '5461'] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), toy = '7-90';
if (!out) throw new Error('sneezeshoot.mjs <out dir> [port]');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), errors = [];
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, w, h]) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), kb = page.keyboard;
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text().slice(0, 200)}`); });
  const T0 = Date.UTC(2026, 11, 23, 17);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`${url}?layout=1&lessons=off`, { timeout: 120000 });
  const step = async (ms) => { for (let t = 0; t < ms; t += 34) { await page.clock.runFor(Math.min(34, ms - t)); await sleep(4); } };
  const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'sneeze'); }, toy);
  for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
  await step(5000);
  const S = () => page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'sneeze'), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), ground: !!p.grounded, view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map(Math.round), runs: q.runs.map((r) => `${r.phase} ${r.t.toFixed(2)}`) }; });
  const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${name}.png`) }); console.log(n, name, JSON.stringify(await S())); };
  const till = async (f, arg, cap = 6000) => { for (let t = 0; t < cap; t += 34) { if (await page.evaluate(f, arg)) return true; await step(34); } console.log(name, 'waited in vain', String(f).slice(0, 120)); return false; };
  /** stone i stands in phase p, t s in */
  const is = (i, p, t = 0) => till(([i, p, t]) => { const r = window.__engine().pieces.find((q) => q.kind === 'sneeze').runs[i]; return r.phase === p && r.t >= t; }, [i, p, t]);
  const N = await page.evaluate(() => window.__engine().pieces.find((q) => q.kind === 'sneeze').rows), put = async (x, y) => { await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, y]); };
  await put(N[0].x - 150, N[0].y + 70); await step(1500); await shot('1-asleep');
  await put(N[0].x, N[0].y); await step(500); await shot('2-trodden');
  await is(0, 'breath', 1.3); await shot('3-swelling'); await is(0, 'breath', 1.85); await shot('4-it-tickles');
  await is(0, 'puff', 0.12); await shot('5-sneeze'); await step(200); await shot('6-up'); await step(1300); await shot('7-on-the-floor-above');
  await put(N[1].x, N[1].y); await step(900); await shot('8-the-small-face');
  await ctx.close();
}));
await browser.close();
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
