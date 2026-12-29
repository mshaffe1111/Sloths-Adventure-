/**
 * ANY GUARDIAN'S TOY BY A FINGER (guardian.ts; ENG-W5G): node tools/testlink/guardplay.mjs OUT --toy eagle [--hand sure|child|sloppy|right] [--easy] [--upright|--sideways] [--strip ms] [--round 1|2|3]
 * On the built page (build.py --toy <name>), real touch events in real time, one thumb. What is right the cast says itself (GuardianCast.knows, asked in the page); the hand here is late, uneven, and `sloppy` slips up to 40 px as it
 * lands. `right`: a thumb held right, and a pull up every 1.5 to 4 s: it knows nothing. A still at every turn; it FAILS after 20 s in which nothing has changed, or after --cap s.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), argv = process.argv.slice(2), has = (k) => argv.includes(k), arg = (k, d) => (has(k) ? argv[argv.indexOf(k) + 1] : d);
const out = argv[0], toy = arg('--toy', 'eagle'), hand = arg('--hand', 'sure'), cap = +arg('--cap', 240), strip = +arg('--strip', 0), round = +arg('--round', 1), sloppy = hand === 'sloppy', LATE = { sure: 60, child: 320, sloppy: 260, right: 0 }[hand];
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), `dist-toy-${toy}`); fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(has('--upright') || has('--sideways')) || has(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await b.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), wait = (ms) => page.waitForTimeout(ms); page.on('pageerror', (e) => { bad++; console.log(`${name}: PAGE ERROR ${e.message.slice(0, 200)}`); });
  let n = 0; const shot = (w) => page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(3, '0')}-${w}.jpg`), type: 'jpeg', quality: 80 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()); if (has('--easy') || round > 1) await page.evaluate(([s, r]) => window.__toy.start({ s, r }), [has('--easy') ? 'easy' : 'normal', round - 1]); await wait(600);
  const look = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'guardian'), p = e.player, g = q.g, him = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }, S = g.rounds[0].S; return { d: q.cast.knows(g, him), part: g.part, i: g.i, have: g.have, need: g.need, t: e.gameTime, x: p.x, y: p.y, g: p.grounded, hp: p.hp, miss: g.count.map((c) => c.misses), secs: g.count.map((c) => Math.round(c.t)), mode: S?.mode, h: S?.h, bx: S?.x, floor: S?.R.floor, above: S?.above, egg: S?.egg?.mode, n: (S?.log.length ?? 0) }; });
  const tx = width * 0.42, ty = height * 0.8, touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  // (one thumb: `way` where it leans, `up` whether it is held up there: then the leaf is open)
  let on = false, way = 0, up = false; const lift = async () => { if (on) await touch('touchEnd'); on = false; way = 0; up = false; };
  const put = async (d, u) => { if (on && d === way && u === up) return; if (!on || (u && !up)) { await lift(); await wait(20); await touch('touchStart'); on = true; if (sloppy) { const a = Math.random() * 6.28, r = Math.random() * 40; for (const k of [0.5, 1]) { await touch('touchMove', tx + Math.cos(a) * r * k, ty + Math.sin(a) * r * k); await wait(15); } } } for (const k of [0.25, 0.5, 0.75, 1]) await touch('touchMove', tx + d * 72 * k, ty - (u ? 80 * k : 0)); way = d; up = u; };
  const got = new Set(), once = async (k) => { if (!got.has(k)) { got.add(k); await shot(k); } }; let line = [], was = '', now = {}, fresh = '', at = Date.now(), pull = Date.now() + 2000, last = 0; const t0 = Date.now(); let q = await look();
  while (q.part !== 'over') {
    q = await look(); if (Date.now() - t0 > cap * 1000) { bad++; console.log(`${name}: FAIL ${cap} s and not over: ${JSON.stringify(q)}`); break; }
    const f = `${q.i}${q.have}${q.miss}${q.part}${hand === 'right' ? '' : q.n}`; if (f !== fresh) { fresh = f; at = Date.now(); } else if (Date.now() - at > 20000 && hand !== 'right') { bad++; console.log(`${name}: FAIL 20 s and nothing changed: ${JSON.stringify(q)}`); await shot('fail'); break; }
    if (strip) { if (Date.now() - last > strip) { last = Date.now(); await shot(`${Math.round(q.t * 10)}`); } } else { await once(`r${q.i + 1}-${q.part}`); if (q.mode) await once(`r${q.i + 1}-${q.mode}`); if (q.above && q.mode !== 'ridden') await once(`r${q.i + 1}-above`); if (q.egg && q.egg !== 'nest') await once(q.egg); }
    if (hand === 'right') { if (Date.now() > pull) { pull = Date.now() + 1500 + Math.random() * 2500; await put(1, true); await wait(180); await lift(); } await put(1, false); await wait(30); continue; }
    const k = JSON.stringify(q.d); if (k !== was) { was = k; line.push({ at: Date.now() + LATE * (0.7 + 0.6 * Math.random()), d: q.d }); } while (line.length && line[0].at <= Date.now()) now = line.shift().d;
    // (up, and it stays there till he is down again)
    if (now.jump && q.g && !up) await put(now.goes ?? 0, true); else if (!q.g && up) await put(now.goes ?? 0, true); else if (now.goes) await put(now.goes, false); else if (now.holds && !q.g) await put(0, true); else await lift(); if (q.g && up && !now.jump) await lift();
    await wait(16);
  }
  await lift(); if (!strip) { await wait(300); await shot('over'); }
  console.log(`${name}, ${hand}${has('--easy') ? ', Easy' : ''}: ${q.part === 'over' ? 'over' : 'NOT over'} after ${((Date.now() - t0) / 1000).toFixed(0)} s; rounds ${q.secs.join(' / ')} s, misses ${q.miss.join(' / ')}, hearts left ${q.hp}`);
}));
await b.close(); srv.close(); console.log(bad ? 'FAIL' : 'GOOD.'); process.exit(bad ? 1 : 0);
