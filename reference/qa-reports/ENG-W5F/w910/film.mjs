/* films the built gray page: node drakefilm.mjs <dist> <out> <W> <H> <plan>; plan: list of [t, action] by real touches; stills at 15/s */
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright'); const [dist, out, W, H, who, secs = '30', every = '2', easy, from = '0'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: true, hasTouch: true }), p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.clock.install({ time: 1e12 }); await p.clock.pauseAt(1e12 + 1000); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await p.clock.runFor(100); await new Promise((r) => setTimeout(r, 40)); }
if (easy) await p.evaluate(() => window.__toy.start({ s: 'easy' })); if (+from) await p.evaluate((r) => window.__toy.start({ r }), +from);
const cdp = await ctx.newCDPSession(p), send = (type, id, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id }] });
let ms = 0, k = 0, n = 0, r = 77; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, log = []; const f = { on: false, until: 0, x: 0, y: 0, dx: 0, dy: 0, next: 0 }, seenAt = []; let min = 9;
const see = () => p.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((z) => z.kind === 'guardian'), w = q.g.rounds[0], F = q.g.i > 0 ? q.g.rounds[1] : null; return { t: e.gameTime, x: e.player.x, i: q.g.i, lives: e.lives, his: F ? F.his : w.his, go: F && !F.hop && !F.burn ? (F.aims !== null && F.aims !== F.at ? Math.sign(F.aims - F.at) : F.aims === null && F.stones[F.at].hot > 0 ? (F.at > 1 ? -1 : 1) : 0) : 0, landed: F?.landed, whiffs: F?.whiffs, ph: w.coal.phase, part: q.g.part, have: q.g.have, eyes: w.eyes, seen: w.seen, hp: e.player.hp, z: innerWidth / e.camera.viewportWidth, off: w.offered, still: w.still }; });
const late = { quick: 200, ordinary: 330, child: 520, sloppy: 330, impatient: 330, watcher: 330 }[who] ?? 330; let first = -1, hold = false, was = null, gs = -1;
while (ms < +secs * 1000) {
  await p.clock.runFor(17); ms += 17; const s = await see(); min = Math.min(min, s.z); { const k = `${s.i + 1}:${s.have}`; if (k !== was) { log.push(`${(ms / 1000).toFixed(1)}s ${k}`); was = k; } } if (s.part === 'over') break;
  if (who === 'right' || who === 'blind') { if (!hold) { hold = true; await send('touchStart', 1, W * 0.25, H * 0.7); await p.clock.runFor(17); await send('touchMove', 1, W * 0.25 + 60, H * 0.7); } }
  if (f.on && ms >= f.until) { f.on = false; await send('touchEnd', 2); }
  else if (f.on && (f.dx || f.dy)) { const u = Math.min(1, 1 - (f.until - ms) / f.T); await send('touchMove', 2, f.x + f.dx * u, f.y + f.dy * u); }
  if (!['nothing', 'right', 'rests', 'blind', 'impatient'].includes(who) && !f.on && s.go) { if (gs < 0) gs = ms; if (ms - gs >= late) { gs = -1; first = -1; Object.assign(f, { on: true, T: 130, until: ms + 130, x: W * 0.5, y: H * 0.7, dx: 70 * s.go, dy: 0 }); await send('touchStart', 2, f.x, f.y); continue; } } else if (!s.go) gs = -1;
  if (who === 'rests' && !hold) { hold = true; await send('touchStart', 1, W * 0.6, H * 0.8); }
  if (who === 'blind' && ms > f.next) { f.next = ms + 1500 + rnd() * 2500; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: W * 0.25 + 60, y: H * 0.7, id: 1 }, { x: W * 0.75, y: H * 0.7, id: 2 }] }); await p.clock.runFor(70); ms += 70; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: W * 0.25 + 60, y: H * 0.7, id: 1 }] }); }
  if (!['nothing', 'right', 'rests', 'blind'].includes(who) && !f.on) {
    if (s.his && first < 0) first = ms; if (!s.his) first = -1; const blind = who === 'mash' && ms > f.next, wait = who === 'watcher' && s.seen < 1 + Math.floor(s.have / 2) && s.have < 4;
    if (blind || (first >= 0 && ms - first >= late && !wait) || (who === 'impatient' && ms > f.next)) { const T = who === 'sloppy' ? 200 + rnd() * 150 : who === 'child' ? 150 : 80, a = rnd() * 6.28, d = who === 'sloppy' ? rnd() * 40 : 0; Object.assign(f, { on: true, T, until: ms + T, x: W * 0.6, y: H * 0.7, dx: Math.cos(a) * d, dy: Math.sin(a) * d, next: ms + 1000 }); first = -1; await send('touchStart', 2, f.x, f.y); }
  }
  if (++n % +every === 0) await p.screenshot({ path: path.join(out, `${String(++k).padStart(4, '0')}.png`) });
}
const s = await see(); console.log(who, `${W}x${H}`, s.part, `${(ms / 1000).toFixed(1)} s`, 'stones', log.join(', '), 'round', s.i + 1, 'hp', s.hp, 'landed', s.landed, 'whiffs', s.whiffs, 'eyes seen', s.seen, 'px per world px', min.toFixed(2), 'Pokey', (89 * min).toFixed(0), errs.join(' ')); await b.close(); srv.close();
