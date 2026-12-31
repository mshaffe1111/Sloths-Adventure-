/**
 * ANY GUARDIAN'S TOY, PLAYED WHOLE BY TOUCH ON THE BUILT PAGE (ENG-W6HERD, for all six bosses):
 *   node tools/testlink/guardplay.mjs <toy> <out dir> [who=quick,ordinary,child,impatient,sloppy,blind] [ways=upright,sideways] [easy] [place=0] [round=1] [stills=<seconds>] [secs=330] [size=390x844] [watch=<file>] [idle=<round>] [sizes: how big he is in each part of it]
 * The hands are guardhands.mjs. THE REAL GAME, from the map to the goal card, and whether Dot's lines can be read there: guardreal.mjs, with the same hands.
 * First: python3 tools/testlink/build.py --toy <toy>. The page must be a GuardianPage (src/toy/GuardianPage.tsx). What is right to do comes from the guardian's own cast (GuardianCast.knows); this makes one person's
 * fingers of it, late as he is, and sends real touches through the browser. Nothing in the game is set, but the setting, the place and the round one asks for.
 *   quick 0.12 s late; ordinary 0.3; child 0.5, now and then wrong, flicks twice; impatient: ordinary, and taps when for a second nothing in his hands has changed; sloppy: ordinary, his taps last 0.2 to 0.35 s and slip up to
 *   40 px any way; blind: holds right, and taps or flicks every 1.5 to 4 s, whatever is there: on Normal he must NOT get home.
 *   A cast that says `holds` (GuardDoes) has the thumb stay up after the flick: the leaf.
 * It writes a picture every <stills> s and at the end, prints one line a play (home or not, time, hearts, misses a round, what was given, the longest nothing moved, how big Pokey was at the least) and exits 1 if somebody who should
 * get home did not, if the blind one did on Normal, or if the page threw an error.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { PEOPLE as ALL, dice, hands, wait } from './guardhands.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [toy, out] = process.argv.slice(2), arg = (k, d) => process.argv.find((q) => q.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, easy = process.argv.includes('easy');
const { lost, hitter, ...PEOPLE } = ALL; /* (those two are guardreal's) */
const who = arg('who', 'quick,ordinary,child').split(','), bad = who.filter((w) => !PEOPLE[w]), dist = toy && path.join(path.dirname(fileURLToPath(import.meta.url)), `dist-toy-${toy}`);
if (!toy || !out || bad.length || !fs.existsSync(path.join(dist, 'index.html'))) { console.error(bad.length ? `nobody is called ${bad.join(', ')}: ${Object.keys(PEOPLE).join(', ')}` : !toy || !out ? 'guardplay.mjs <toy> <out dir> [who=] [ways=] [easy] [place=] [round=] [stills=] [secs=] [size=]' : `${dist} is not built: python3 tools/testlink/build.py --toy ${toy}`); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch(), every = Number(arg('stills', '0')), most = Number(arg('secs', '330')), [short, long] = arg('size', '390x844').split('x').map(Number);
/** (idle=<round>: from that round on he does nothing: what the level does then; ENG-W5G) */ const idle = Number(arg('idle', '0')); let failed = 0; const mid = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
/** what is so on the page now, and what one who knows it would do */
const look = () => {
  const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'guardian'), g = q.g, p = e.player, d = q.cast.knows(g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0, hangs: !!p.hanging, still: p.clawStill ?? 0 }), k = innerWidth / e.camera.viewportWidth, R = (window.__run ??= { least: 9, t0: e.gameTime, key: '', since: e.gameTime, dull: 0 });
  // (nothing moves: his place, the count and every number the round holds are as they were)
  const flat = (o, n = 0) => (o && typeof o === 'object' && n < 3 ? Object.entries(o).filter(([a]) => !['t', 'log', 'R', 'n', 'row'].includes(a)).map(([, v]) => flat(v, n + 1)).join() : typeof o === 'number' ? Math.round(o / 6) : typeof o === 'function' ? '' : String(o)), key = `${Math.round(p.x / 6)} ${Math.round(p.y / 6)} ${g.part} ${g.i} ${g.have} ${flat(g.round)}`;
  if (key !== R.key) { R.key = key; R.since = e.gameTime; } R.dull = Math.max(R.dull, e.gameTime - R.since); R.least = Math.min(R.least, k); { const m = `${g.i + 1} ${g.rounds[0].S?.mode ?? g.part}`; const q2 = ((R.sizes ??= {})[m] ??= []); q2.push(Math.round(79 * k)); }
  return { t: e.gameTime, run: e.gameTime - R.t0, part: g.part, i: g.i, hp: p.hp, does: { ...d }, up: !p.grounded, still: e.gameTime - R.since, dull: R.dull, least: R.least, sizes: R.sizes, misses: g.count.map((c) => c.misses).join('/'), given: g.count.filter((c) => c.given).length };
};
const play = async (name, way) => {
  const [width, height] = way === 'upright' ? [short, long] : [long, short], ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: process.argv.includes('sharp') ? 2 : 1 }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [], P = PEOPLE[name];
  page.on('pageerror', (q) => errors.push(q.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  // (watch=<file>: that script runs in the page all through the play, and what its window.__watched() gives at the end, a list of [name, picture], is written down: every step of a movement, out of a real play)
  if (arg('watch', '')) await page.evaluate(fs.readFileSync(arg('watch', ''), 'utf8'));
  await page.evaluate(([s, w, r]) => window.__toy.start({ s, w, r }), [easy ? 'easy' : 'normal', Number(arg('place', '0')), Number(arg('round', '1')) - 1]); await page.waitForFunction(() => window.__toy.engine().player.grounded);
  const rnd = dice(7919 * (name.length + width)), hand = hands({ cdp, width, height, P, rnd, see: () => page.evaluate(look) });
  const t0 = Date.now(); let blindAt = 1.5, k = 0, q = null, home = false;
  while (Date.now() - t0 < most * 1000) {
    q = await page.evaluate(look); if (q.part === 'over') { home = true; break; }
    if (idle && q.i + 1 >= idle && q.part !== 'walks') await hand.off(); /* (to where that round is he still walks) */
    else if (P.blind) { await hand.steer(1); if (q.run > blindAt) { blindAt = q.run + 1.5 + 2.5 * rnd(); await (rnd() < 0.7 ? hand.tap() : hand.flick()); } }
    else if (await hand.knows(q)) { await wait(12); continue; }
    if (every && Date.now() - t0 > k * every * 1000) await page.screenshot({ path: path.join(out, `${name}-${way}${easy ? '-easy' : ''}-${String(k++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 });
    await wait(12);
  }
  await hand.off(); await wait(400); await page.screenshot({ path: path.join(out, `${name}-${way}${easy ? '-easy' : ''}-end.jpg`), type: 'jpeg', quality: 85 });
  const ok = (idle || (P.blind && !easy ? !home : home || (P.blind && easy))) && !errors.length && !hand.unknown.size; if (!ok) failed++;
  console.log(`${ok ? 'ok ' : 'BAD'} ${name} ${way}${easy ? ' easy' : ''}: ${home ? `home in ${q.run.toFixed(0)} s` : `not home after ${q.run.toFixed(0)} s (round ${q.i + 1}, ${q.part})`}, hearts ${q.hp}, misses ${q.misses}, given ${q.given}, nothing moved for ${q.dull.toFixed(1)} s at the most, Pokey ${(79 * q.least).toFixed(0)} px at the least, ${mid(Object.values(q.sizes).flat())} in the middle${process.argv.includes('sizes') ? ` (${Object.entries(q.sizes).map(([m, v]) => `${m} ${Math.min(...v)}-${mid(v)}`).join(', ')})` : ''}${hand.unknown.size ? `; HE IS ASKED FOR WHAT THESE HANDS CANNOT DO (guardhands.mjs): ${[...hand.unknown].join(', ')}` : ''}${errors.length ? `; ERRORS ${errors.join(' | ')}` : ''}`);
  if (arg('watch', '')) for (const [k, u] of await page.evaluate(() => window.__watched?.() ?? [])) fs.writeFileSync(path.join(out, `${name}-${way}-${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
  await ctx.close();
};
await Promise.all(who.flatMap((w) => arg('ways', 'upright,sideways').split(',').map((v) => play(w, v))));
await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
