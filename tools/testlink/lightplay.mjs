/**
 * 8-5's side trial "MOTHS GO TO LIGHT" PLAYED ON THE BUILT PAGE, by touch (ENG-W5F; as alongplay.mjs): python3 tools/testlink/build.py --toy w85, then
 *   node tools/testlink/lightplay.mjs <out dir> [--as sees|guesses|mash|holds] [--petal] [--throw] [--wide] [--paint (the page w85p)] [--react 300] [--stays] [--seed 1] [--limit 90] [--shots --every 9]
 * `sees`: lets go as she carries him up and over the lamp (at the last one, which she goes round the other way: up its far side), half his reaction late, give or take 0.1 s; `--petal`: at the second lamp a little earlier. `guesses`: a first go, lets go at any moment of the circle.
 * `mash`: flicks all the time. `holds`: never lets go.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, process.argv.includes('--paint') ? 'dist-toy-w85p' : 'dist-toy-w85'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), limit = Number(arg('limit', 90)) * 1000, [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(arg('url', '') || `http://127.0.0.1:${server.address().port}/index.html`, { timeout: 180000 });
for (let i = 0; i < 900 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); }
for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); }
await page.evaluate((w) => { window.__way = w; document.querySelector('.ft-chip').click(); }, has('throw') ? 'New: he throws' : 'Trial: moths'); await page.clock.runFor(200);
if (!(await page.evaluate(() => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent.startsWith(window.__way)); b?.click(); return !!b; }))) throw new Error('no such button');
for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); }
const see = () => page.evaluate(() => {
  const e = window.__toy.engine(), p = e.player, q = e.pieces.find((z) => z.kind === 'mothLight'), f = e.platforms.map((z) => [z.x, z.x + z.width, z.y, z.height]);
  return { t: e.t ?? 0, x: p.x, y: p.y, vx: p.vx, g: !!p.grounded, has: q.has, jar: q.jar, throws: !!q.lamps[q.at]?.jar, foot: !!q.lamps[q.at]?.foot, hookX: q.lamps[q.at]?.x, until: q.lamps[q.at]?.until ?? 0, jarX: q.lamps[q.at]?.jar?.x, up: q.m.y, waits: !!q.holdsHim?.(), round: Number.isNaN(q.a) ? null : (Math.abs(q.a - Math.PI) * 180) / Math.PI, other: q.lamps[q.at]?.dir === -1, tall: (72 * innerWidth) / e.camera.viewportWidth, seesHer: q.m.x > e.camera.x + 10 && q.m.x < e.camera.x + e.camera.viewportWidth - 10 && q.m.y > e.camera.y + 10, at: q.at, mx: q.m.x, my: q.m.y, mode: q.m.mode, f, got: q.got.map((z) => z > 0), log: q.log.map((l) => [l.what, Math.round(l.x), Math.round(l.y), l.a === undefined ? '' : Math.round((Math.abs(l.a - Math.PI) * 180) / Math.PI)]), done: !!document.querySelector('.ft-again') };
});
let r = Number(arg('seed', 1)) * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
let r2 = Number(arg('seed', 1)) * 104729 + 7; const dice = () => (r2 = (Math.imul(r2, 1664525) + 1013904223) >>> 0) / 4294967296; // (the finger's own dice)
const cdp = await ctx.newCDPSession(page), T = { x: W * 0.5, y: H * 0.74, home: W * 0.5, down: false }, AS = arg('as', 'sees');
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: T.x, y: T.y, id: 1 }] });
let played = 0, shot = 0; const seen = [];
const wait = async () => { await page.clock.runFor(STEP); played += STEP; const s = await see(); seen.push(s); if (has('shots') && seen.length % Number(arg('every', 9)) === 0 && shot < 170) await page.screenshot({ path: path.join(out, `${String(++shot).padStart(3, '0')}.png`) }); return s; };
let wrong = 0;
const lean = async (d) => { /* (deaf after a quick flick, W8-PITCH-1's README: who sees himself go the wrong way lifts his thumb) */ const v = seen.at(-1)?.vx ?? 0; wrong = d && (v * d < -30 || Math.abs(v) < 5) ? wrong + STEP : 0; if (wrong > react + 400) { wrong = 0; await lift(); return; } if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 40 * d; const by = to - T.x; if (Math.abs(by) > 2) T.x += Math.sign(by) * Math.min(14, Math.abs(by)); T.x += seen.length % 2 ? 0.5 : -0.5; await send('touchMove'); };
const lift = async () => { if (T.down) { T.down = false; await send('touchEnd'); await wait(); } };
const flick = async (d) => { await lift(); T.down = true; T.x = T.home; T.y = H * 0.76; await send('touchStart'); await wait(); if (d) { T.x += 30 * d; await send('touchMove'); await wait(); } for (let k = 0; k < 3; k++) { T.y -= 20; T.x += 2 * d; await send('touchMove'); await wait(); }
  // (an ordinary flick: the finger is off again 0.1 to 0.25 s after it began, and his leaf stays shut; DIRECT-64. `--stays`: it stays down, and he glides)
  if (!has('stays')) { for (let ms = 90; ms < 100 + dice() * 150; ms += STEP) await wait(); await lift(); await wait(); await wait(); } };
const slide = async (d) => { const to = T.home + 64 * d, by = to - T.x; T.x += Math.sign(by) * Math.min(9, Math.abs(by)); await send('touchMove'); };
const as = AS, late = react / 1000, need = () => (as === 'guesses' ? rnd() * 360 : (s.throws ? 115 : s.other ? 175 - 25 * learnt : s.at === 2 ? 95 : has('petal') && s.at === 1 && !s.got[0] ? 45 : 115) + (rnd() - 0.5) * 2 * 16);
let s = await see(), told = 0, aim = 0, held = false, learnt = 0, fell = 0, leapt = false, when = 1, lightAt = -1; const W0 = 360 / 2.2;
while (played < limit && !s.done) {
  s = seen.at(-1) ?? s; const o = seen[Math.max(0, seen.length - 1 - Math.round(react / STEP))] ?? s;
  for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
  // (he fell off the last one: next time he lets go a little earlier)
  { const n = s.log.filter((l, i) => l[0] === 'fell' && s.log.slice(0, i).findLast((q) => q[0] === 'after' || q[0] === 'over')?.[0] === 'after').length; if (n > fell) { fell = n; learnt = Math.min(2, n); } }
  if (as === 'mash') { await flick(1); continue; }
  if (s.has) {
    if (!held) { held = true; aim = need(); await lift(); }
    // (he follows her round with his eyes: her place on the circle is no surprise, only his thumb is half his reaction late)
    if (as !== 'holds' && s.round !== null && o.has) { const at = s.round % 360; if (at >= aim + W0 * (late / 2 - 0.1) && at < aim + 70) { await flick(1); continue; } }
    await wait(); continue;
  }
  held = false;
  // (HE THROWS THE LIGHT: with the jar in his paws to a little before the edge, thumb off, throw; then he watches her come and leaps as she is over him. `guesses`: leaps some time after the light)
  if (s.g && s.waits && o.waits) { await lift(); await wait(); continue; }
  if (s.throws && as !== 'mash' && s.x < s.until) {
    const on = s.f.find((q) => q[3] > 120 && s.x > q[0] - 12 && s.x < q[1] + 12), edge = on ? on[1] - s.x : 0;
    if (s.jar === 'paws' && s.g) { if (s.foot ? s.x < s.hookX - 20 : edge > 95) { await lean(1); await wait(); } else if (Math.abs(s.vx) > 20 || o.jar !== 'paws' || s.mode !== 'wait') { await lift(); await wait(); } else { await flick(0); leapt = false; when = rnd() * 2; } continue; }
    if (s.jar === 'flies' || s.jar === 'back') { await lift(); await wait(); continue; }
    if (s.jar === 'hooked' && s.g && !leapt) { if (lightAt < 0) lightAt = played; if (as === 'guesses' ? played - lightAt > 1000 * when : o.jar === 'hooked' && Math.abs(o.mx - o.x) < 150) { await flick(0); leapt = true; lightAt = -1; } else await wait(); continue; }
    if (s.jar === 'hooked') { await lift(); await wait(); continue; }
    lightAt = -1; leapt = false;
    if (s.jar === 'lies' && s.g && s.jarX < s.x - 45 && s.x < s.until) { await lean(-1); await wait(); continue; }
  }
  // (she comes after him: he only looks)
  if (!s.g && s.log.at(-1)?.[0] === 'after') { await lift(); await wait(); continue; }
  await lean(1); await wait();
}
s = await see();
for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
// (thrown lights, from the light till she is over him or has him: how long that is, and for how long of it she was not in the picture)
const coming = []; { let q = null; for (const z of seen) { if (z.throws && z.jar === 'hooked' && !z.has && z.round === null && Math.abs(z.mx - z.x) > 8 && !z.passed) { q ??= { t: 0, blind: 0 }; q.t += STEP / 1000; if (!z.seesHer) q.blind += STEP / 1000; } else if (q) { coming.push(q); q = null; } } }
const n = (w) => s.log.filter((l) => l[0] === w).length;
console.log(`light, ${as}, react ${react} ${has('wide') ? 'sideways' : 'upright'}: ${s.done ? 'OVER' : 'NOT over'} in ${(played / 1000).toFixed(1)} s, let go ${n('off')}, fell ${n('fell')}, she came after him ${n('after')}, caught again ${Math.max(0, n('take') - n('off'))}, thrown ${n('throw')}${coming.length ? ` (she comes ${Math.min(...coming.map((q) => q.t)).toFixed(1)} s and more [seen/coming: ${coming.map((q) => (q.t - q.blind).toFixed(1) + '/' + q.t.toFixed(1)).join(' ')}], out of the picture ${Math.max(...coming.map((q) => q.blind)).toFixed(1)} s of it at most; waiting he is ${Math.round(Math.min(...seen.filter((z) => z.throws && z.g && (z.jar === 'flies' || z.jar === 'hooked')).map((z) => z.tall)))} px tall and more)` : ''}, he is at least ${Math.round(Math.min(...seen.filter((z) => z.g).map((z) => z.tall)))} px tall on the ground and ${Math.round(Math.min(...seen.filter((z) => !z.g).map((z) => z.tall)))} in the air, petal ${s.got[0] ? 'yes' : 'no'}${errors.length ? `, ERRORS ${errors[0]}` : ''}`);
await browser.close(); server.close(); process.exit(errors.length ? 1 : 0);
