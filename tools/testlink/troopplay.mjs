/**
 * 8-3's MONKEYS PLAYED BY REAL TOUCHES (ENG-W5E): node tools/testlink/troopplay.mjs <out dir> --url http://127.0.0.1:5830/ [--react 0.3] [--way alone] [--shape up|side] [--secs 60] [--seed 1] [--shots 0.25]
 * The hand sees only what a child sees: a monkey opens its eyes wide and holds up its hands (TroopPiece `next`), and `react` s later (give or take 0.06) it flicks up. It walks right with a slide.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const react = +arg('react', 0.3), shape = arg('shape', 'up'), secs = +arg('secs', 60), every = +arg('shots', 0), blind = arg('blind', '') === 'yes';
let seed = +arg('seed', 1); const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const [width, height] = shape === 'up' ? [390, 844] : [844, 390];
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
await page.goto(arg('url', 'http://127.0.0.1:5830/'), { timeout: 100000 });
await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
const cdp = await ctx.newCDPSession(page), pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] });
const down = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchMove'); }, up = async (id) => { pts.delete(id); await send('touchEnd'); };
const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, t = e.pieces.find((q) => q.kind === 'troop'); return { t: e.gameTime, x: Math.round(p.x), y: Math.round(p.y), g: p.grounded, hp: p.hp, by: t.by, fly: !!t.fly, next: t.next, log: t.log, done: !!document.querySelector('.ft-again'), rows: t.row.monkeys }; });
const L = { x: width * 0.22, y: height * 0.78 }, R = { x: width * 0.78, y: height * 0.7 }, slide = async (d) => { await down(1, L.x, L.y); for (let i = 1; i <= 5; i++) await move(1, L.x + d * i * 11, L.y); };
const flick = async () => { await down(2, R.x, R.y); for (let i = 1; i <= 4; i++) await move(2, R.x, R.y - i * 16); await up(2); };
let side = 0, due = 0, was = -1, last = 0, n = 0, wall0 = Date.now(), g0 = null, s;
const steer = async (d) => { if (d === side) return; if (side) await up(1); side = d; if (d) await slide(d); };
while (Date.now() - wall0 < secs * 1000) {
  s = await S(); g0 ??= s.t; const now = Date.now();
  if (every && now - last > every * 1000) { last = now; await page.screenshot({ path: path.join(out, `${shape}-${String(n++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); }
  if (s.done) break;
  if (s.by < 0 && !s.fly) { due = 0; was = -1; const first = s.rows.find((m) => m.first); await steer(s.g ? (s.y < first.y ? 1 : Math.abs(s.x - first.x) < 12 ? 0 : s.x < first.x ? 1 : -1) : 0); }
  else {
    await steer(0);
    if (s.by >= 0) {
      if (blind) { if (!due) due = now + 200 + rnd() * 1500; } else { if (s.next >= 0 && was < 0 && !due) due = now + (react + (rnd() - 0.5) * 0.12) * 1000; was = s.next; }
      if (due && now >= due) { await flick(); due = 0; was = 9; }
    } else { due = 0; was = -1; }
  }
  await page.waitForTimeout(8);
}
s = await S();
const c = (w) => s.log.filter((l) => l.what === w).length;
console.log(`${shape} react ${blind ? 'BLIND' : react}: ${s.done ? 'OUT' : 'not out'} after ${(s.t - g0).toFixed(1)} s; throws ${c('throw')}, catches ${c('catch')}, down ${c('down')}, missed ${c('miss')}; wall ${((Date.now() - wall0) / 1000).toFixed(0)} s`);
console.log(s.log.map((l) => `${(l.t - g0).toFixed(1)} ${l.what} ${l.who + 1}`).join(' | ')); if (errors.length) console.log('ERRORS', errors.join(' || '));
await b.close();
