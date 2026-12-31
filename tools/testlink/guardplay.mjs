/**
 * ANY GUARDIAN'S TOY, PLAYED WHOLE BY TOUCH ON THE BUILT PAGE (ENG-W6HERD, for all six bosses):
 *   node tools/testlink/guardplay.mjs <toy> <out dir> [who=quick,ordinary,child,impatient,sloppy,blind] [ways=upright,sideways] [easy] [place=0] [round=1] [stills=<seconds>] [secs=330] [size=390x844] [watch=<file>] [sizes: how big he is in each part of it] [words: every line of Dot's card, read off the glass, and for how long] [idle=<round>: from that round on he only stands there, to see what help comes]
 * First: python3 tools/testlink/build.py --toy <toy>. The page must be a GuardianPage (src/toy/GuardianPage.tsx). What is right to do comes from the guardian's own cast (GuardianCast.knows); this makes one person's
 * fingers of it, late as he is, and sends real touches through the browser. Nothing in the game is set, but the setting, the place and the round one asks for.
 *   quick 0.12 s late; ordinary 0.3; child 0.5, now and then wrong, flicks twice; impatient: ordinary, and taps when for a second nothing in his hands has changed; sloppy: ordinary, his taps last 0.2 to 0.35 s and slip up to
 *   40 px any way; blind: holds right, and taps or flicks every 1.5 to 4 s, whatever is there: on Normal he must NOT get home.
 *   A cast that says `holds` (GuardDoes) has the thumb stay up after the flick: the leaf.
 * IN THE REAL GAME (ENG-W5G, 12-30; the lead's rule 13): game=<build> level=4-10, the build made with BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <build>: a save that stands before that level, Continue on the title, the talk
 *   before it, and then the same hands; and what comes after it: the card, the talk, the medal (pictures `-after-`). `round` and `place` are the toy page's.
 * It writes a picture every <stills> s and at the end, prints one line a play (home or not, time, hearts, misses a round, what was given, the longest nothing moved, how big Pokey was at the least) and exits 1 if somebody who should
 * get home did not, if the blind one did on Normal, or if the page threw an error.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [toy, out] = process.argv.slice(2), arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, easy = process.argv.includes('easy');
const PEOPLE = { quick: { late: 0.12 }, ordinary: { late: 0.3, wobble: 0.08 }, child: { late: 0.5, wobble: 0.15, wrong: 0.25, twice: 0.22 }, impatient: { late: 0.3, wobble: 0.08, bored: 1 }, sloppy: { late: 0.3, wobble: 0.08, slips: 40 }, blind: { blind: true } };
const who = arg('who', 'quick,ordinary,child').split(','), bad = who.filter((w) => !PEOPLE[w]), game = arg('game', ''), level = arg('level', ''), BASE = game ? '/Sloths-Adventure-/' : '/', dist = game ? path.resolve(game) : toy && path.join(path.dirname(fileURLToPath(import.meta.url)), `dist-toy-${toy}`);
if (!toy || !out || bad.length || !fs.existsSync(path.join(dist, 'index.html'))) { console.error(bad.length ? `nobody is called ${bad.join(', ')}: ${Object.keys(PEOPLE).join(', ')}` : !toy || !out ? 'guardplay.mjs <toy> <out dir> [who=] [ways=] [easy] [place=] [round=] [stills=] [secs=] [size=]' : `${dist} is not built: python3 tools/testlink/build.py --toy ${toy}`); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(BASE, '/').replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch(), every = Number(arg('stills', '0')), most = Number(arg('secs', '330')), [short, long] = arg('size', '390x844').split('x').map(Number), wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const idle = Number(arg('idle', '0')); let failed = 0; const mid = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
/** what is so on the page now, and what one who knows it would do */
const look = () => {
  const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'guardian'), g = q.g, p = e.player, d = q.cast.knows(g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }), k = innerWidth / e.camera.viewportWidth, R = (window.__run ??= { least: 9, t0: e.gameTime, key: '', since: e.gameTime, dull: 0 });
  // (nothing moves: his place, the count and every number the round holds are as they were)
  const flat = (o, n = 0) => (o && typeof o === 'object' && n < 3 ? Object.entries(o).filter(([a]) => !['t', 'log', 'R', 'n', 'row'].includes(a)).map(([, v]) => flat(v, n + 1)).join() : typeof o === 'number' ? Math.round(o / 6) : typeof o === 'function' ? '' : String(o)), key = `${Math.round(p.x / 6)} ${Math.round(p.y / 6)} ${g.part} ${g.i} ${g.have} ${flat(g.round)}`;
  if (key !== R.key) { R.key = key; R.since = e.gameTime; } R.dull = Math.max(R.dull, e.gameTime - R.since); R.least = Math.min(R.least, k); { const m = `${g.i + 1} ${g.rounds[0].S?.mode ?? g.part}`; const q2 = ((R.sizes ??= {})[m] ??= []); q2.push(Math.round(79 * k)); }
  // (what stands on the glass in Dot's card, read off the page itself: from when, and how long. COMMON 11: sent is not heard)
  { const b = document.querySelector('.dg-bub:not(.dg-toast)'), on = b && Number(getComputedStyle(b).opacity) > 0.6 && b.getBoundingClientRect().width > 0, w = on ? (b.querySelector('.dg-bub-body p')?.innerText ?? b.innerText).trim() : ''; R.dot ??= []; const l = R.dot.at(-1), now = performance.now() / 1000; if (w && (l?.w !== w || now - l.b > 1)) R.dot.push({ w, i: g.i + 1, a: now, b: now }); else if (w) l.b = now; }
  return { t: e.gameTime, run: e.gameTime - R.t0, part: g.part, i: g.i, hp: p.hp, goes: d.goes ?? 0, jump: !!d.jump, punch: !!d.punch, holds: !!d.holds, pull: !!d.pull, ducks: !!d.ducks, up: !p.grounded, still: e.gameTime - R.since, dull: R.dull, least: R.least, sizes: R.sizes, dot: R.dot, misses: g.count.map((c) => c.misses).join('/'), given: g.count.filter((c) => c.given).length };
};
/** through the front door, to `level`: the save, the title, the talk; and the engine the page keeps, handed out as a toy's page does */
const inGame = async (page, seen) => {
  await page.addInitScript(([set, W, M]) => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', set); const done = JSON.stringify({ completed: true, stars: 3, highScore: 3000, bestTime: 130 }); for (let w = 1; w <= W; w++) { for (let m = 1; m <= 10; m++) if (w < W || m < M) L.setItem(`sloth_lvl_${w}-${m}`, done); L.setItem(`sloth_story_w${w}`, '1'); } if (W > 4 || (W === 4 && M > 5)) L.setItem('sloth_lvl_4-D', done); if (W > 5) L.setItem('sloth_lvl_5-M', done); addEventListener('sloth-stage-live', () => { window.__live = 1; }); }, [easy ? 'easy' : 'normal', ...level.split('-').map(Number)]);
  await page.goto(`http://127.0.0.1:${srv.address().port}${BASE}?lessons=off`); await page.waitForSelector('.ttl-play'); await wait(2500); await page.locator('.ttl-play').tap(); await wait(2000); await seen('before-0');
  for (let i = 1; i < 80 && !(await page.evaluate(() => !!window.__live)); i++) { if (i < 40 && i % 3 === 0) await seen(`before-${i}`); if (i > 2 && i % 2) { const go = page.locator('[data-start="true"]:visible, button:has-text("Continue"):visible, button:has-text("Next"):visible, button:has-text("Skip"):visible').first(); if (await go.count()) await go.tap().catch(() => {}); } await wait(600); }
  const id = await page.evaluate(() => { const c = document.querySelector('canvas'), k = c && Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c?.[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) { window.__toy = { engine: () => e }; return e.currentStage.config.id; } } return null; });
  if (id !== level) { await seen('lost'); throw new Error(`he stands in ${id}, not in ${level}`); } await page.waitForFunction(() => window.__toy.engine().player.grounded);
};
const play = async (name, way) => {
  const [width, height] = way === 'upright' ? [short, long] : [long, short], ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: process.argv.includes('sharp') ? 2 : 1 }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [], P = PEOPLE[name];
  page.on('pageerror', (q) => errors.push(q.message.slice(0, 200)));
  const seen = async (what) => page.screenshot({ path: path.join(out, `${name}-${way}${easy ? '-easy' : ''}-${what}.jpg`), type: 'jpeg', quality: 82 });
  if (game) await inGame(page, seen); else {
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  // (watch=<file>: that script runs in the page all through the play, and what its window.__watched() gives at the end, a list of [name, picture], is written down: every step of a movement, out of a real play)
  if (arg('watch', '')) await page.evaluate(fs.readFileSync(arg('watch', ''), 'utf8'));
  await page.evaluate(([s, w, r]) => window.__toy.start({ s, w, r }), [easy ? 'easy' : 'normal', Number(arg('place', '0')), Number(arg('round', '1')) - 1]); await page.waitForFunction(() => window.__toy.engine().player.grounded);
  }
  let seed = 7919 * (name.length + width); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; rnd();
  const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
  const L = { x: width * 0.28, y: height * 0.78 }, A = { x: width * 0.7, y: height * 0.72 }; let down = 0;
  const steer = async (d) => { if (d === down) return; if (down) await send('touchEnd'); down = d; if (d) { await send('touchStart', L.x, L.y); await send('touchMove', L.x + d * 24, L.y); await send('touchMove', L.x + d * 52, L.y); } };
  const tap = async () => { await steer(0); await send('touchStart', A.x, A.y); if (P.slips) { const a = rnd() * 2 * Math.PI, far = P.slips * rnd(), ms = 200 + 150 * rnd(); for (let i = 1; i <= 4; i++) { await wait(ms / 4 - 8); await send('touchMove', A.x + (Math.cos(a) * far * i) / 4, A.y + (Math.sin(a) * far * i) / 4); } } else await wait(60); await send('touchEnd'); };
  const flick = async (way = 1) => { await steer(0); await send('touchStart', A.x, A.y); for (const u of [22, 52, 88]) { await wait(12); await send('touchMove', A.x, A.y - u * way); } await wait(70); await send('touchEnd'); };
  // (the leaf, ENG-W5G: a flick up, and the same thumb stays up there and leans where he wants to go, till he is down; `held`: which way, or null)
  let held = null; const lets = async () => { if (held === null) return; held = null; await send('touchEnd'); };
  const leaf = async (d) => { if (held === d) return; if (held === null) { await steer(0); await wait(20); await send('touchStart', A.x - 90, A.y); if (P.slips) { const a = rnd() * 2 * Math.PI, far = P.slips * rnd(); await send('touchMove', A.x - 90 + Math.cos(a) * far, A.y + Math.sin(a) * far); await wait(15); } } for (const u of [0.25, 0.5, 0.75, 1]) await send('touchMove', A.x - 90 + d * 72 * u, A.y - 80 * u); held = d; };
  const t0 = Date.now(); let now = { goes: 0 }, due = [], was = '', acted = -9, blindAt = 1.5, k = 0, q = null, home = false;
  while (Date.now() - t0 < most * 1000) {
    q = await page.evaluate(look); if (q.part === 'over') { home = true; break; }
    if (idle && q.i + 1 >= idle) { if (held !== null) await lets(); await steer(0); }
    else if (P.blind) { await steer(1); if (q.run > blindAt) { blindAt = q.run + 1.5 + 2.5 * rnd(); await (rnd() < 0.7 ? tap() : flick()); } }
    else {
      const want = `${q.goes} ${q.jump} ${q.punch} ${q.holds} ${q.pull} ${q.ducks}`; if (want !== was) { was = want; due.push({ at: q.t + Math.max(0.05, P.late + (P.wobble ?? 0) * (rnd() + rnd() - 1) * 2) + (rnd() < (P.wrong ?? 0) ? 0.7 : 0), d: { goes: q.goes, jump: q.jump, punch: q.punch, holds: q.holds, pull: q.pull, ducks: q.ducks } }); }
      while (due.length && due[0].at <= q.t) now = due.shift().d;
      if (held !== null && !q.up && q.t - acted > 0.3) await lets();
      if ((held !== null && q.up) || (now.holds && q.up)) { await leaf(now.goes); await wait(12); continue; }
      if (now.holds && now.jump && q.jump && !q.up && held === null) { acted = q.t; await leaf(0); await wait(12); continue; }
      if (held !== null) { await wait(12); continue; }
      await steer(now.goes && q.goes && now.goes !== q.goes ? 0 : now.goes);
      // (a hop with something in it: the one thing he does without waiting to see)
      if (now.jump && q.jump && !q.up && q.t - acted > 0.9) { acted = q.t; await flick(); await wait(40); const u = await page.evaluate(look); if (u.punch) await tap(); if (P.twice) { await wait(P.twice * 1000); await flick(); } }
      // (a pull down: 5-10's tables)
      else if (now.pull && q.pull && !q.up && q.t - acted > 0.45) { acted = q.t; await flick(-1); }
      // (a duck: pulled down, and held there a moment; ENG-W5F)
      else if (now.ducks && q.ducks && !q.up && q.t - acted > 1.2) { acted = q.t; await steer(0); await send('touchStart', A.x, A.y); for (const u of [22, 52, 88]) { await wait(12); await send('touchMove', A.x, A.y + u); } await wait(420); await send('touchEnd'); }
      else if (((now.punch && q.punch) || (P.bored && q.still > P.bored)) && !now.goes && q.t - acted > 0.7) { acted = q.t; await tap(); }
    }
    if (every && Date.now() - t0 > k * every * 1000) await page.screenshot({ path: path.join(out, `${name}-${way}${easy ? '-easy' : ''}-${String(k++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 });
    await wait(12);
  }
  await lets(); await steer(0); await wait(400); await page.screenshot({ path: path.join(out, `${name}-${way}${easy ? '-easy' : ''}-end.jpg`), type: 'jpeg', quality: 85 });
  if (game && home) for (let i = 0; i < 9; i++) { await wait(1400); await seen(`after-${i}`); if (i > 3) { const go = page.locator('button:has-text("Continue"):visible, button:has-text("Next"):visible, button:has-text("Skip"):visible').first(); if (await go.count()) await go.tap().catch(() => {}); } }
  const ok = (idle || (P.blind && !easy ? !home : home || (P.blind && easy))) && !errors.length; if (!ok) failed++;
  console.log(`${ok ? 'ok ' : 'BAD'} ${name} ${way}${easy ? ' easy' : ''}: ${home ? `home in ${q.run.toFixed(0)} s` : `not home after ${q.run.toFixed(0)} s (round ${q.i + 1}, ${q.part})`}, hearts ${q.hp}, misses ${q.misses}, given ${q.given}, nothing moved for ${q.dull.toFixed(1)} s at the most, Pokey ${(79 * q.least).toFixed(0)} px at the least, ${mid(Object.values(q.sizes).flat())} in the middle${process.argv.includes('sizes') ? ` (${Object.entries(q.sizes).map(([m, v]) => `${m} ${Math.min(...v)}-${mid(v)}`).join(', ')})` : ''}${errors.length ? `; ERRORS ${errors.join(' | ')}` : ''}${process.argv.includes('words') ? (q.dot ?? []).map((l) => `\n      round ${l.i}, ${(l.b - l.a).toFixed(1)} s on the glass: ${JSON.stringify(l.w)}`).join('') : ''}`);
  if (arg('watch', '')) for (const [k, u] of await page.evaluate(() => window.__watched?.() ?? [])) fs.writeFileSync(path.join(out, `${name}-${way}-${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
  await ctx.close();
};
await Promise.all(who.flatMap((w) => arg('ways', 'upright,sideways').split(',').map((v) => play(w, v))));
await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
