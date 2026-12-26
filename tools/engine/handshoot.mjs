/**
 * HIS TWO HANDS played by two real fingers on the real page (ENG-W6LEAF; src/game/hands.ts), 390x844 and 844x390 at 2x, both shapes at once:
 *   node tools/engine/handshoot.mjs <out dir> [port] [10-81|10-82|10-83]      (a server already on the port is used)
 * Real touch events, two at a time; every move is a thumb's: down, lifted, down again further up. The game's clock is stepped, so a still is the same each time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, port = '5461', toy = '10-81'] = process.argv.slice(2), url = `http://127.0.0.1:${port}/`, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (!out) throw new Error('handshoot.mjs <out dir> [port] [toy]');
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
  const step = async (ms) => { for (let t = 0; t < ms; t += 66) { await page.clock.runFor(Math.min(66, ms - t)); await sleep(5); } };
  const there = () => page.evaluate((t) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!e && e.currentStage.config.id === t && e.pieces.some((q) => q.kind === 'hands'); }, toy);
  for (let t0 = Date.now(); Date.now() - t0 < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let k = 0; k < 6 && !(await there()); k++) { await page.evaluate((t) => window.__play(t), toy); for (let i = 0; i < 40 && !(await there()); i++) { await page.clock.runFor(250); await sleep(120); } }
  await step(5000);
  const cdp = await ctx.newCDPSession(page), f = [null, null], rest = [0, 1].map((s) => (h > w ? { x: w * (s ? 0.76 : 0.24), y: h * 0.8 } : { x: w * (s ? 0.87 : 0.13), y: h * 0.66 })), at = rest.map((q) => ({ ...q }));
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: f.flatMap((q, id) => (q ? [{ x: q.x, y: q.y, id }] : [])) });
  const down = async (s, dx = 0, dy = 0) => { at[s].x += dx; at[s].y += dy; f[s] = { ...at[s] }; await send('touchStart'); };
  // (Chrome lifts the fingers it is given, the others stay)
  const up = async (s) => { const q = f[s]; f[s] = null; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: q ? [{ x: q.x, y: q.y, id: s }] : [] }); };
  const pull = async (s, ms = 260) => { for (let i = 0; i < 4; i++) { at[s].y += (rest[s].y - at[s].y) * 0.5; at[s].x += (rest[s].x - at[s].x) * 0.5; f[s] = { ...at[s] }; await send('touchMove'); await step(ms / 4); } };
  const S = () => page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'hands'), W = q.wall; return { on: q.on, state: W.state, x: Math.round(W.x), y: Math.round(W.row.foot - W.y), hands: W.hands.map((k) => `${k.does}:${k.hold?.id ?? '-'}`).join(' '), zoom: +e.zoom.toFixed(2), sy: Math.round((W.y - e.camera.y) * e.zoom), sx: Math.round((W.x - e.camera.x) * e.zoom), flash: W.flash, at: q.thumbs.at.map((k) => [Math.round(k.x), Math.round(k.y)]).join(' '), px: Math.round(e.player.x), py: Math.round(e.player.y), g: e.player.grounded }; });
  const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${name}.png`) }); console.log(n, name, JSON.stringify(await S())); };
  if (toy === '10-83') {
    // (the second wall: set on its holds by the rules' own hands, then two fingers; a still of each new thing)
    const put = async (l, r) => { await page.evaluate(([l, r]) => { const e = window.__engine(), q = e.pieces.find((k) => k.kind === 'hands'), W = q.wall; if (!q.on) { Object.assign(e.player, { x: q.row.x, y: q.row.foot, vx: 0, vy: 0, grounded: true }); q.open(e.pieceHost); } W.state = 'hangs'; W.ledge = W.row.foot; W.struck = 9; W.flash = NaN; W.since = 1; [l, r].forEach((id, i) => { const h = W.hands[i], m = W.holds[id]; Object.assign(h, { hold: m, from: m, does: 'hold', x: m.x, y: m.y, took: 0, px: 0, py: 0, down: true }); }); W.x = (W.hands[0].x + W.hands[1].x) / 2; W.y = (W.hands[0].y + W.hands[1].y) / 2 + 84; W.vx = W.vy = 0; q.moved[0] = q.moved[1] = 1; }, [l, r]); };
    await put(4, 3); at[0] = { ...rest[0] }; at[1] = { ...rest[1] }; await down(0); await down(1); await put(4, 3); await step(2400); await put(4, 3); await step(1100); await shot('w1-too-far');
    for (let i = 0; i < 4; i++) { at[0].y += 14; f[0] = { ...at[0] }; await send('touchMove'); await step(80); } await step(300); await shot('w2-pulled-up');
    await up(1); await step(220); await shot('w3-and-reaches'); await down(1, 34, -92); await step(420); await shot('w4-has-it');
    await put(6, 7); await step(900); await shot('w5-wet-ahead'); await put(8, 7); await step(760); await shot('w6-on-the-wet');
    await put(10, 9); await step(1500); await shot('w7-which-hand');
    await put(13, 14); await step(1500); await up(1); await step(240); await shot('w8-the-fork');
    await ctx.close();
    return;
  }
  await page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'hands'); Object.assign(e.player, { x: q.row.x, y: q.row.foot, vx: 0, vy: 0, grounded: true }); });
  await step(2200); await shot('1-at-the-wall');
  await down(0); await step(700); await shot('2-one-hand');
  await down(1); await step(1700); await shot('3-both-and-how');
  const S1 = async (n) => console.log(n, name, (await S()).state, (await S()).hands, (await S()).y);
  const go = async (s, dx, dy, name1, name2) => { await up(s); await step(260); if (name1) await shot(name1); await down(s, dx, dy); await step(330); if (name2) await shot(name2); await pull(s); await S1(`go ${s}`); };
  await go(0, -4, -42, '4-left-lifts', '5-left-has-it');
  await go(1, 2, -62, '6-right-lifts', '7-right-has-it');
  await go(0, 10, -56); await go(1, 4, -58); await go(0, -12, -48);
  // (the first flash came as his right hand took that one; both down till it is over)
  for (let i = 0; i < 60 && ((await S()).flash ?? -1) >= 0; i++) await step(66);
  await step(600);
  await go(1, -10, -52); await go(0, 6, -58);
  await up(1); await step(200); await shot('7b-high-up'); await down(1, 10, -52); await step(400);
  for (let i = 0; i < 30 && !(((await S()).flash ?? -1) >= 0); i++) await step(66);
  await up(0); await step(260); await shot('8-flash-one-hand-out');
  await down(0, 0, 0); await step(500); await shot('9-both-down-the-count');
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__engine().pieces.find((r) => r.kind === 'hands').wall.rolls)); i++) await step(66);
  await step(132); await shot('10-it-rolls');
  await step(1300);
  // (on to the top by what is lit for the free hand, both down while it thunders)
  const lit = (s) => page.evaluate((s) => { const q = window.__engine().pieces.find((r) => r.kind === 'hands'), W = q.wall, h = W.hands[s], n = W.offers(s)[0], z = window.__engine().zoom; return n && h.from ? { dx: ((n.x - h.from.x) * z) / 2.1, dy: ((n.y - h.from.y) * z) / 2.1 } : null; }, s);
  for (let k = 0; k < 12; k++) {
    const q = await page.evaluate(() => { const r = window.__engine().pieces.find((r) => r.kind === 'hands'), W = r.wall; return { on: r.on, state: W.state, busy: !Number.isNaN(W.flash) || W.rolls, low: W.hands[0].y >= W.hands[1].y ? 0 : 1 }; });
    if (!q.on || q.state === 'climbs') break;
    if (q.busy) { await step(200); k--; continue; }
    await up(q.low); await step(200); const d = await lit(q.low); await down(q.low, d?.dx ?? 0, d?.dy ?? 0); await step(300); if ((await S()).state === 'climbs') break; await pull(q.low, 200);
  }
  await step(240); await shot('11-over-the-top'); await up(0); await up(1); await step(1100); await shot('12-on-top');
  // (and again from the foot: both let go, high up)
  await page.evaluate(() => { const e = window.__engine(), q = e.pieces.find((r) => r.kind === 'hands'); q.wall.ledge = q.row.foot; q.wall.again(); q.away = false; Object.assign(e.player, { x: q.row.x, y: q.row.foot, vx: 0, vy: 0, grounded: true }); });
  at[0] = { ...rest[0] }; at[1] = { ...rest[1] };
  await step(1500); await down(0); await down(1); await step(700); await go(0, -4, -42); await go(1, 2, -62); await go(0, 10, -56);
  await up(0); await up(1); await step(620); await shot('13-both-off');
  await ctx.close();
}));
await browser.close();
console.log(errors.length ? `page errors: ${[...new Set(errors)].join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
