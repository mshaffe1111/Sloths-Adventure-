/**
 * THE VINES IN THE STONE FISTS on the real page (ENG-W6LEAF; src/game/fistVine.ts), 390x844 and 844x390 at 2x, both shapes at once:
 *   node tools/engine/fistshoot.mjs <out dir> [port]      (a server already on the port is used)
 * He is set down before each toe and played on with keys; the game's clock is stepped, so a still is the same each time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, port = '5461'] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), toy = '7-86';
if (!out) throw new Error('fistshoot.mjs <out dir> [port]');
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
  const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'fistVine'); }, toy);
  for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
  await step(5000);
  const S = () => page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'fistVine'), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), climbs: !!p.climbing, ground: !!p.grounded, view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map(Math.round), runs: q.runs.map((r) => `${r.phase} ${r.t.toFixed(2)}`) }; });
  const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${name}.png`) }); console.log(n, name, JSON.stringify(await S())); };
  const till = async (f, arg, cap = 6000) => { for (let t = 0; t < cap; t += 34) { if (await page.evaluate(f, arg)) return true; await step(34); } console.log(name, 'waited in vain', String(f).slice(0, 120)); return false; };
  const rows = await page.evaluate(() => window.__engine().pieces.find((r) => r.kind === 'fistVine').rows);
  for (let i = 0; i < 3; i++) {
    const l = rows[i], n = `${i + 1}`;
    if (!i) await page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [l.toe.x - 130, l.toe.floor]);
    await step(1500); if (!i) await shot(`${n}a-rolled`);
    // on to the toe
    await kb.down('ArrowRight');
    await till((i) => window.__engine().pieces.find((r) => r.kind === 'fistVine').runs[i].phase === 'breath', i);
    await shot(`${n}b-heard`);
    const crack = await page.evaluate((l) => { const q = window.__engine().platforms.filter((q) => q.x > l.toe.x && q.x < l.vine.x && Math.abs(q.y - l.toe.floor) < 1).pop(); return [q.x, q.x + q.width]; }, l);
    const edge = await page.evaluate((l) => { const q = window.__engine().platforms.find((q) => q.x <= l.toe.x && q.x + q.width >= l.toe.x && Math.abs(q.y - l.toe.floor) < 1); return q.x + q.width; }, l);
    await till((x) => window.__engine().player.x > x - 22, edge);
    await kb.down('ArrowUp'); await step(200); await kb.up('ArrowUp');
    if (i) { await step(130); await kb.down('ArrowUp'); await step(120); await kb.up('ArrowUp'); }
    await till((x) => window.__engine().player.x > x, crack[0] + 26);
    await kb.up('ArrowRight');
    await till(() => window.__engine().player.grounded);
    await till((x) => { const p = window.__engine().player; return p.vx === 0 || p.x > x; }, crack[1] - 20, 600);
    await till((i) => window.__engine().pieces.find((r) => r.kind === 'fistVine').runs[i].t > 1.4, i);
    await shot(`${n}c-waits`);
    await till((i) => window.__engine().pieces.find((r) => r.kind === 'fistVine').runs[i].phase === 'fall', i);
    await step(170); await shot(`${n}d-comes-down`);
    if (i === 2) { await step(230); await shot(`${n}e-past-him`); }
    await kb.down('ArrowRight'); await step(68); await kb.down('ArrowUp');
    await till(() => window.__engine().player.climbing, null, 1500); await kb.up('ArrowRight');
    await step(330); await shot(`${n}f-on-it`);
    await step(700); await shot(`${n}g-high`);
    await kb.down('ArrowRight'); await till((y) => { const p = window.__engine().player; return p.grounded && p.y < y; }, l.vine.top + 40, 4000);
    await kb.up('ArrowRight'); await kb.up('ArrowUp'); await step(500); await shot(`${n}h-up`);
  }
  await ctx.close();
}));
await browser.close();
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
