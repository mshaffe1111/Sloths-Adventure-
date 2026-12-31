/**
 * WORLD 9's GRAY TOYS BY ONE FINGER on the BUILT page (ENG-W5D): python3 tools/testlink/build.py --toy w98 (or w99), then
 *   node tools/testlink/w9play.mjs <w98|w98p|w99> <out dir> [way: whole|turn|hop|row|slide|under|last (w98p, w98: the same level in paint, and gray); w99: two] [normal|easy] [hand: w98 late|child|small|flees|never, w99 sure|late|child|greedy] [seed] [every: a still each so many s] [shots]
 * both ways up at once, real touch events from outside the page; it sets nothing in the game. It stops after 260 s (SECS=100: after that long; LAG=100: his finger is felt 0.1 s later; STALLS=5: unevenly, and the page stands still now and then): the slow hands need three minutes. Ends 1 if he is not at the end, or the page cried out.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { hand98 } from './w98hand.mjs';
import { hand99 } from './w99hand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), `dist-toy-${process.argv[2]}`), toy = process.argv[2], hand = { w98: hand98, w98p: hand98, w99: hand99, w99p: hand99 }[toy], first = { w98: 'whole', w98p: 'whole', w99: 'whole', w99p: 'whole' }[toy], [out, way = first, set = 'normal', who = 'late', seed = '1', every = '0'] = process.argv.slice(3), shots = process.argv.includes('shots');
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
/** his finger is felt so much later (ms): LAG=100, an old phone, or a machine that is busy (the lead's play of 12-28: 0.13 s) */
const LAG = Number(process.env.LAG ?? 0);
/** STALLS=5: and unevenly so, from nothing to twice LAG, and about every 5 s the page stands still for 0.1 to 0.45 s, as a phone does that is busy (always the same ones for a seed) */
const STALLS = Number(process.env.STALLS ?? 0); let lagSeed = Number(seed) * 131 + 17, lagNow = LAG; const lagRnd = () => (lagSeed = (lagSeed * 16807) % 2147483647) / 2147483647;
const play = ([who, seed, stop, trace, lag]) => {
  /* (he knows how late his own thumb is) */ if (lag) window.__toy.engine().__lag = 0.04 + lag / 1000;
  const e = window.__toy.engine(), W = innerWidth, H = innerHeight, h = window.__hand9(e, window.__route9(), who, seed), f = { on: false, x: 0, y: 0, way: '', held: false }, home = { x: W * 0.32, y: H * 0.7 };
  window.__h = h;
  const send = (type) => window.__finger(type, Math.round(f.x), Math.round(f.y));
  const down = () => { Object.assign(f, { on: true, x: home.x, y: home.y }); send('touchStart'); }, up = () => { if (f.on) { f.on = false; send('touchEnd'); } f.way = ''; f.held = false; };
  const slide = (dx, dy, k = 2) => { if (f.x + dx < 24 || f.x + dx > W * 0.94 || f.y + dy < 60 || f.y + dy > H - 24) { up(); down(); } if (!f.on) down(); for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; send('touchMove'); } };
  const V = { left: [-60, 0], right: [60, 0], up: [0, -50], down: [0, 50] };
  let tapping = 0;
  const act = (pad) => {
    // (a tap: down, and up again two steps on)
    if (tapping && --tapping === 0) up();
    if (pad.tap) { up(); down(); tapping = 2; /* (a child's: it slides as it lands, and lies there a fifth of a second and more) */ if (pad.slip) { slide(pad.slip[0], pad.slip[1], 1); tapping = 6 + (e.gameTime * 10 | 0) % 5; } return; }
    if (tapping) return;
    const want = pad.up ? 'up' : pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : '';
    // (up and down begin with a finger freshly put down)
    if (want !== f.way && (want === 'up' || f.way === 'up' || want === 'down' || f.way === 'down')) { up(); if (!want) return; slide(...V[want]); f.way = want; return; }
    if (pad.press) { if (!want && f.way) { up(); down(); } /* (the second hop: lifted, and flicked again) */ if (f.held) { const w = f.way; up(); down(); if (w) slide(...V[w]); f.way = w; } else if (!f.on) down(); /* (in one report: each waits till the page has answered the last, and upright a flick in two was felt 0.1 s late) */ slide(0, -58, 1); f.held = true; if (want && f.way !== want) slide(...V[want]); f.way = want; return; }
    if (f.held && !pad.jump) { f.held = false; if (want && f.on) slide(0, 58); else up(); }
    if (want === f.way) return;
    if (!want) { if (!pad.jump) up(); return; }
    slide(...V[want]); f.way = want;
  };
  // (STOP=<knot>, 9-8: once he has been by a lantern and it is out, he lifts his thumb by that knot, and stands there for good: the lead's play of 12-28 that hung)
  let stood = false; const stands = () => { const b = e.pieces.find((k) => k.kind === 'behindHim')?.it, p = e.player; if (!(stood ||= stop !== '' && !!b?.it && b.knot === Number(stop) && b.shyT < 0 && b.lampAt > 0 && p.grounded && Math.abs(p.x - b.home.x) < 90)) return null; const d = b.home.x + 18 - p.x; return Math.abs(d) < 9 ? {} : { [d > 0 ? 'right' : 'left']: true }; };
  const was = e.update.bind(e);
  // (how much of the time what follows him is in the picture)
  const V98 = window.__view = { n: 0, out: 0, run: 0, worst: 0, lights: 0, dark: [], waits: {}, blind: {} };
  // (he stands before a shut gate: are its lamps in the picture? counted once he has stood there a third of a second)
  const gate = () => { const Q = e.pieces.find((k) => k.kind === 'behindHim'), c = e.camera, p = e.player; Q?.row.gates.forEach((g, k) => { if (g.out || Q.up[k] > 0 || !p.grounded || Math.abs(p.x - g.x) > 45 || Math.abs(p.y - g.floor) > 6) { V98.waits[k] = 0; return; } if (++V98.waits[k] < 10) return; const t = (V98.blind[k] ??= [0, 0]); t[0]++; if (g.by.some((n) => { const l = Q.row.lanterns[n]; return l.y - 20 < c.y || l.y > c.y + c.viewportHeight || l.x < c.x || l.x > c.x + c.viewportWidth; })) t[1]++; }); };
  const look = () => { gate(); const b = e.pieces.find((k) => k.kind === 'behindHim'), z = b?.beside ? { x: b.beside.x, y: b.beside.y + 20 } : b?.it.it, c = e.camera; if (!z) { V98.run = 0; return; } V98.n++; const y = z.y - 20;
    // (the moment it lights something: it and the lantern, both in the picture?)
    const Q = e.pieces.find((k) => k.kind === 'behindHim'), seen = (a, b) => a > c.x && a < c.x + c.viewportWidth && b > c.y && b < c.y + c.viewportHeight;
    while (V98.lights < Q.told.length) { const w = Q.told[V98.lights++]; if (w.what === 'lights') { const l = Q.row.lanterns[w.n]; if (!seen(z.x, y) || !seen(l.x, l.y)) V98.dark.push(`${w.t.toFixed(1)} s lantern ${w.n}: it ${seen(z.x, y) ? 'seen' : 'NOT SEEN'}, the lantern ${seen(l.x, l.y) ? 'seen' : 'NOT SEEN'} (${Math.round(l.y - c.y)} of ${Math.round(c.viewportHeight)})`); } }
    if (y < c.y || y > c.y + c.viewportHeight || z.x < c.x || z.x > c.x + c.viewportWidth) { V98.out++; if (++V98.run === 1) V98.gone = []; if (V98.run % 8 === 1) V98.gone.push(`${e.gameTime.toFixed(1)} s it ${Math.round(z.x)},${Math.round(z.y)} he ${Math.round(e.player.x)},${Math.round(e.player.y)} picture ${Math.round(c.x)}..${Math.round(c.x + c.viewportWidth)}, ${Math.round(c.y)}..${Math.round(c.y + c.viewportHeight)}`); if (V98.run > V98.worst) { V98.worst = V98.run; V98.where = V98.gone; } if (V98.run === 9) (V98.spells ??= []).push(V98.gone[0]); } else V98.run = 0; };
  // (how the page kept up: steps, the longest wait between two, and how long his finger took to be felt)
  const PC = window.__pace = { n: 0, late: 0, worst: 0, last: performance.now(), t0: performance.now(), slows: [], dt: {} };
  e.update = (dt) => { const T = performance.now(), gap = T - PC.last; PC.last = T; PC.n++; if (gap > 60) PC.late++; PC.worst = Math.max(PC.worst, gap); PC.dt[dt.toFixed(3)] = (PC.dt[dt.toFixed(3)] ?? 0) + 1; if (PC.n % 30 === 0 && h.slow !== undefined) PC.slows.push(+h.slow.toFixed(3)); was(dt); look(); if (!document.querySelector('.ft-over')) { try { const pad = stands() ?? h.pad(), B = trace !== '' && e.pieces.find((k) => k.kind === 'behindHim')?.it; /* (TRACE=<knot>: where he is there, step by step, what the hand wants, and where its thumb is) */ if (B && B.knot === Number(trace)) (window.__trace ??= []).push([+e.gameTime.toFixed(2), Math.round(e.player.x), Math.round(e.player.y), e.player.climbing ? 'C' : e.player.grounded ? 'G' : 'a', h.n, Object.keys(pad).filter((k) => pad[k]).join('+'), f.on ? `${Math.round(f.x)},${Math.round(f.y)}` : '-', e.input.state.left ? 'L' : e.input.state.right ? 'R' : e.input.state.up ? 'U' : '.', B.it ? `${Math.round(B.it.x)},${Math.round(B.it.y)}` : '-', B.count.zings]); act(pad); } catch (q) { window.__cry = String(q?.stack ?? q).slice(0, 500); e.update = was; } } };
};
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, /* (a play with no pictures is drawn once as sharp: twice as sharp, upright, this machine paints so long that his finger is felt 0.1 to 0.25 s late, as on no phone) */ deviceScaleFactor: Number(every) || shots ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  page.on('pageerror', (q) => { bad++; console.log(`${name}: ${q.message.slice(0, 200)}`); });
  const cdp = await ctx.newCDPSession(page);
  let line = Promise.resolve();
  await page.exposeFunction('__finger', (type, x, y) => { if (STALLS) lagNow += (lagRnd() * 2 * LAG - lagNow) * 0.35; const at = Date.now() + lagNow; line = line.then(() => LAG && new Promise((r) => setTimeout(r, Math.max(0, at - Date.now())))).then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })).catch(() => {}); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  const pick = async (text) => { await page.tap('.ft-chip'); await page.getByRole('button', { name: text, exact: true }).tap(); await page.waitForTimeout(300); await page.waitForFunction(() => window.__toy.engine().player.grounded); };
  if (set === 'easy') { await page.tap('.ft-chip'); await page.getByRole('button', { name: 'Normal', exact: true }).tap(); await page.waitForTimeout(400); }
  if (way !== first) await pick({ turn: 'The first turn', hop: 'A hop for nothing', row: 'Two, and a ring', slide: 'It rides away, and a window', under: 'Under it', two: toy === 'w99' ? 'Which two?' : 'Two lanterns', last: 'The last ring', climb: 'It climbs too', stair: 'My stair', run: 'At a run', one: 'One thing at a time', pipe: 'In the pipe', boards: 'Two shafts', shaft: toy === 'w99' ? 'Down the shaft' : 'It climbs too', three: 'All three', door: 'The door' }[way]);
  if (STALLS) await page.evaluate(([every, s]) => { const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, next = () => setTimeout(() => { const t = performance.now() + 100 + 350 * rnd(); while (performance.now() < t); next(); }, every * 1000 * (0.4 + 1.2 * rnd())); next(); }, [STALLS, Number(seed) * 71 + 3]);
  await page.waitForTimeout(700);
  await page.evaluate(`window.__hand9 = ${hand.toString()}`);
  const shot = (n) => page.screenshot({ path: path.join(out, `${way}-${name}-${n}.jpg`), type: 'jpeg', quality: 85 });
  if (shots) await shot('00.0');
  await page.evaluate(play, [who, Number(seed), process.env.STOP ?? '', process.env.TRACE ?? '', LAG]);
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'behindHim' || k.kind === 'twoHands'); return { t: e.gameTime, x: Math.round(e.player.x), y: Math.round(e.player.y), n: window.__h.n, count: JSON.stringify(q.it.count), /* (what stands and what lies: he, what follows him, his gates) */ lies: [e.player.x, e.player.y, q.it.it?.x ?? 0, q.it.it?.y ?? 0].map(Math.round).join(',') + '|' + (q.up ?? []).map((u) => Math.round(u * 20)).join(','), told: q.told, view: { ...window.__view, w: Math.round(e.camera.viewportWidth), h: Math.round(e.camera.viewportHeight) }, done: !!document.querySelector('.ft-over'), cry: window.__cry }; });
  const t0 = Date.now(); let q, next = 0, lies = '', since = 0;
  for (;;) { q = await S(); if (q.done || q.cry || Date.now() - t0 > 1000 * Number(process.env.SECS ?? 260)) break; if (q.lies !== lies) { lies = q.lies; since = q.t; } /* (NOTHING MOVES FOR 20 s: the play has failed, whatever the hand does after it; the lead, 12-28) */ if (q.t - since > 20) { q.cry = `FAILED: nothing has moved for 20 s, he at ${q.x}, ${q.y}, ${lies}`; break; } if (Number(every) && q.t >= next) { await shot(q.t.toFixed(1).padStart(4, '0')); next = q.t + Number(every); } await page.waitForTimeout(Number(every) ? 15 : 60); }
  const pace = await page.evaluate(() => { const W = window.__pace, s = [...W.slows].sort((a, b) => a - b); return `${W.n} steps in ${((performance.now() - W.t0) / 1000).toFixed(0)} s, ${W.late} came over 60 ms after the last (worst ${W.worst.toFixed(0)}), his finger felt after ${s[s.length >> 1]} s more (worst ${s.at(-1)}); ${JSON.stringify(W.dt)}`; });
  console.log(`  ${name}: ${pace}`);
  if (q.cry || !q.done) bad++;
  if (process.env.TRACE) fs.writeFileSync(`${out}-trace-${name}-${seed}.json`, JSON.stringify(await page.evaluate(() => window.__trace ?? [])));
  console.log(`${name} ${set} ${who} ${seed}: ${q.done ? 'AT THE DOOR' : `NOT THERE (step ${q.n}, ${q.x}, ${q.y}) ${q.cry ?? ''}`} ${q.t.toFixed(1)} s, ${q.count}; view ${q.view.w} by ${q.view.h}${q.view.n ? `, it is out of the picture ${((100 * q.view.out) / q.view.n).toFixed(1)}% of the time, at most ${q.view.worst} steps on end (${(q.view.where ?? []).join(' | ')}; every time over 0.3 s: ${(q.view.spells ?? []).join(' | ')}); it lights something out of the picture: ${q.view.dark.length ? q.view.dark.join('; ') : 'never'}; at a shut gate, steps without its lamps in the picture: ${Object.entries(q.view.blind).map(([k, [n, b]]) => `gate ${k}: ${b} of ${n}`).join(', ')}` : ''}\n  ${q.told.map((w) => `${w.t.toFixed(1)} ${w.what}${w.n ?? ''}${w.x ? ` (${w.x},${w.y})` : ''}`).join(', ')}`);
}));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
