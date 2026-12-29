/**
 * 8-3's MONKEYS PLAYED BY REAL TOUCHES (ENG-W5E): node tools/testlink/troopplay.mjs <out dir> --url http://127.0.0.1:5830/ [--react 0.3] [--way alone] [--shape up|side] [--secs 60] [--seed 1] [--shots 0.25] [--any yes: it grabs whoever reaches, the pale one too] [--stiff yes: it never leans]
 * The hand sees only what a child sees: a monkey opens its eyes wide and holds up its hands (TroopPiece `next`), and `react` s later (give or take 0.06) it flicks up. It walks right with a slide.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const react = +arg('react', 0.3), shape = arg('shape', 'up'), secs = +arg('secs', 60), every = +arg('shots', 0), blind = arg('blind', '') === 'yes', any = arg('any', '') === 'yes', stiff = arg('stiff', '') === 'yes';
let seed = +arg('seed', 1); const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const [width, height] = shape === 'up' ? [390, 844] : [844, 390];
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
await page.goto(arg('url', 'http://127.0.0.1:5830/'), { timeout: 100000 });
await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
const cdp = await ctx.newCDPSession(page), pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] });
const down = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchMove'); }, up = async (id) => { const q = pts.get(id); if (pts.delete(id)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); /* (it lifts the fingers it names) */ };
const way = arg('way', 'whole');
if (way !== 'whole') { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByRole('button', { name: way, exact: true }).tap(); await page.waitForTimeout(700); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 30000 }); }
const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, t = e.pieces.find((q) => q.kind === 'troop'), b = e.pieces.find((q) => q.kind === 'babies'); return { t: e.gameTime, x: Math.round(p.x), y: Math.round(p.y), g: p.grounded, hp: p.hp, lives: e.lives, by: t.by, fly: !!t.fly, next: t.cue ? 1 : -1, tease: t?.tease, chain: !!t.row.monkeys[t.by]?.chain, joins: t.log.filter((q) => q.what === 'joins').length, bait: t.bait, log: t.log, blog: b?.log ?? [], b: b && { part: b.part, asks: b.asks, open: b.open, caught: b.caught, x: b.row.x, ready: !b.fly && b.got > 0.26 }, done: !!document.querySelector('.ft-again'), rows: t.row.monkeys, view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight].map(Math.round) }; });
const L = { x: width * 0.22, y: height * 0.78 }, R = { x: width * 0.78, y: height * 0.7 }, slide = async (d) => { await down(1, L.x, L.y); for (let i = 1; i <= 5; i++) await move(1, L.x + d * i * 11, L.y); };
const flick = async () => { await down(2, R.x, R.y); for (let i = 1; i <= 3; i++) await move(2, R.x, R.y - i * 34); await up(2); };
let side = 0, due = 0, was = false, last = 0, n = 0, wall0 = Date.now(), g0 = null, s, since = 0, had = '', idle = 0, idleMost = 0, wide = 1, small = 9;
const steer = async (d) => { if (d === side) return; if (side) await up(1); side = d; if (d) await slide(d); };
// it lets go when it sees the hands go up; a hand that sees nobody ask for a whole swing holds to a side (the toy says so); by the babies it leans for the high mothers as it sees them open their eyes
const hand = async (now, asks, lean) => {
  if (blind) { if (!due) due = now + 200 + rnd() * 1500; } else { if (asks && !was && !due) due = now + (react + (rnd() - 0.5) * 0.12) * 1000; was = asks; }
  if (!blind) await steer(stiff ? 0 : lean);
  if (due && now >= due) { await flick(); due = 0; was = !blind; idle = now; }
};
while (Date.now() - wall0 < secs * 1000) {
  s = await S(); g0 ??= s.t; const now = Date.now(); small = Math.min(small, 1);
  if (every && now - last > every * 1000) { last = now; await page.screenshot({ path: path.join(out, `${shape}-${String(n++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); }
  if (s.done) break;
  const his = s.b && ['throws', 'climb', 'slows'].includes(s.b.part);
  if (his) {
    if (had !== 'his') { had = 'his'; since = now; due = 0; was = false; await steer(0); }
    const last = s.b.caught === 11;
    if (last && s.b.part === 'throws') { await steer(0); if (now - since > 900) { since = now; await flick(); } } else if (s.b.part === 'throws') { since = now; if (!s.b.ready) was = false; await hand(now, s.b.asks, s.b.open >= 2 ? 1 : 0); } else await steer(0);
  } else if (s.by >= 0) {
    const k = `m${s.by}:${s.joins}`;
    if (had !== k) { had = k; since = now; due = 0; was = false; idle = now; }
    idleMost = Math.max(idleMost, now - idle);
    await hand(now, s.next >= 0 || (s.tease && any), now - since > 1500 && s.next < 0 || side ? (s.rows[s.by].back || s.chain ? 0 : 1) : 0);
  } else if (s.fly) { due = 0; had = 'fly'; await steer(0); }
  else {
    due = 0; had = '';
    const got = Math.max(-1, ...s.log.filter((l) => l.what === 'down' || l.what === 'wins').map((l) => { const z = s.rows.findIndex((m, i) => i > l.who && m.sits); return z >= 0 && Math.abs(s.y - s.rows[z].y) < 30 ? z : -1; })), first = s.rows.filter((m, i) => m.first && i > got && m.y < s.y && m.y > s.y - 420).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0], to = first ? first.x : s.b && s.b.part === 'wait' ? s.b.x : 1e9;
    await steer(s.g ? (Math.abs(s.x - to) < 12 ? 0 : s.x < to ? 1 : -1) : 0);
  }
  await page.waitForTimeout(8);
}
s = await S();
const c = (l, w) => l.filter((q) => q.what === w).length;
console.log(`${way} ${shape} react ${blind ? 'BLIND' : react}: ${s.done ? 'OUT' : `NOT OUT (at ${s.x}, ${s.y})`} after ${(s.t - g0).toFixed(1)} s; throws ${c(s.log, 'throw')}, catches ${c(s.log, 'catch')}, thrown back ${c(s.log, 'back')}, came down on a bough ${c(s.log, 'down')}, lost over the dark ${c(s.log, 'set')}; babies ${c(s.blog, 'caught')} caught, ${c(s.blog, 'bonk')} on shut eyes, ${c(s.blog, 'dropped')} dropped; longest in one pair of hands ${(idleMost / 1000).toFixed(1)} s; wall ${((Date.now() - wall0) / 1000).toFixed(0)} s`);
fs.writeFileSync(path.join(out, `${shape}-log.txt`), [...s.log, ...s.blog].sort((a, b) => a.t - b.t).map((l) => `${(l.t - g0).toFixed(1)} ${l.what} ${l.who + 1}`).join('\n')); if (errors.length) console.log('ERRORS', errors.join(' || '));
await b.close();
