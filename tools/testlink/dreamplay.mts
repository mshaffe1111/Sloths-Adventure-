/**
 * TWO WORLDS ON ONE TREE BY TWO THUMBS (8-2's gray toy; DIRECT-65): npx tsx tools/testlink/dreamplay.mts <out dir> [up|side] [normal|easy] [late=0.3] [fork=waits|find] [past=high|low] [pauses=0: s he stands on its back first]
 *   [most=200] [strip=0: a picture every so many ms] [from=0 to=999: of these seconds only] [seed=] [way=level|road]
 * On the built page (build.py --toy w82), real touch events in real time: the left thumb steers, the right one flicks up and is lifted after 100 to 250 ms; to let go he lifts both. Where he goes: src/game/dreamPlays.ts,
 * the very hand of the tests. A picture at each thing that happens; what happened, last.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import '../../src/game/headlessDom.ts';
import { TAPIR } from '../../src/game/dream.ts';
import { aloft, thumbs, thumbs82, type DreamHand, type DreamSees } from '../../src/game/dreamPlays.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, how = 'up', set = 'normal', ...rest] = process.argv.slice(2), val = (k: string) => rest.find((r) => r.startsWith(`${k}=`))?.split('=')[1], num = (k: string, d: number) => (val(k) ? +val(k)! : d);
const LATE = num('late', 0.3) * 1000, PAUSE = num('pauses', 0) * 1000, MOST = num('most', 200), STRIP = num('strip', 0), FROM = num('from', 0), TO = num('to', 999), H8: DreamHand = { late: LATE / 1000, fork: (val('fork') ?? 'waits') as 'waits', past: (val('past') ?? 'high') as 'high' };
const WAY = val('way') ?? 'level', brain = WAY === 'level' ? thumbs82 : thumbs;
let seed = num('seed', 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-w82'); fs.mkdirSync(out, { recursive: true });
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url!.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
const [w, h] = how === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), page = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
let bad = 0; page.on('pageerror', (e: Error) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 300)); });
await page.goto(`http://127.0.0.1:${(srv.address() as { port: number }).port}/`, { timeout: 120000 });
const ready = () => page.waitForFunction('window.__toy?.engine?.()?.pieces?.some((q) => q.kind === "dream")', null, { timeout: 90000 }); await ready();
if (set === 'easy') { await page.click('.ft-chip'); await page.click('.ft-row button:first-child'); await page.waitForTimeout(1200); await ready(); }
if (WAY !== 'level') { await page.evaluate(`window.__toy.way?.('${WAY}')`); await page.waitForTimeout(1200); await ready(); }
const cdp = await page.context().newCDPSession(page), send = (type: string, touchPoints: unknown[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }), wait = (ms: number) => page.waitForTimeout(ms);
type See = DreamSees & { t: number; stands: boolean; hang: number | null; doors: number; falls: number; over: boolean; lid: number; holds: boolean; on: boolean; back: number; row: { boughs: DreamSees['boughs']; ground: DreamSees['ground'] }; log: Array<{ t: number; what: string; at: number }>; finds: number };
// (a string: tsx's helpers are not there on the page)
const LOOK = `(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'dream'), p = e.player, T = h.tapir, r = h.row;
  return { t: e.gameTime, x: p.x, y: p.y, stands: p.grounded, world: h.world, hang: h.hangs ? h.hangs.i : null, doors: h.doors, falls: h.falls, over: !!e.isVictory || !!e.exitTotemReached, lid: h.lid, holds: h.fresh.holds(), on: e.standingOnId === r.tapirId, back: h.back, eats: h.eats,
    gone: [...h.gone], blooms: r.blooms, boughs: r.hill ? [...r.hill.boughs, r.hill.lid] : [], tapir: T && T.x, ground: [...r.both, ...(h.world === 'awake' ? [...r.awake, ...(T ? [[T.x - ${TAPIR.w / 2}, T.y - ${TAPIR.h}, ${TAPIR.w}]] : [])] : r.dream)], log: h.log, finds: h.found.size }; })()`;
const look = () => page.evaluate(LOOK) as Promise<See>;
let held: number | null = null, up: number | null = null, k = 0;
const L = (d: number) => ({ x: w * 0.24 + d * 50, y: h * 0.82, id: 1 }), R = (dy: number) => ({ x: w * 0.78, y: h * 0.82 - dy, id: 2 }), all = () => [...(held !== null ? [L(held)] : []), ...(up !== null ? [R(up)] : [])];
const steer = async (d: number) => { if ((held ?? 0) === d) return; if (held !== null) { if (d) { held = d; await send('touchMove', all()); return; } const q = L(held); held = null; await send('touchEnd', [q]); /* (the one that lifts) */ return; } held = 0; await send('touchStart', all()); held = d * 0.5; await send('touchMove', all()); held = d; await send('touchMove', all()); };
const flick = async () => { if (up !== null) return; up = 0; await send('touchStart', all()); up = 24; await send('touchMove', all()); up = 56; await send('touchMove', all()); setTimeout(() => { const q = R(56); up = null; send('touchEnd', [q]).catch(() => {}); }, 100 + rnd() * 150); };
const shot = async (name: string) => page.screenshot({ path: path.join(out, `${how}-${set === 'easy' ? 'easy-' : ''}${String(k++).padStart(3, '0')}-${name}.jpg`), type: 'jpeg', quality: 84 });
const t0 = Date.now(); let foot = 0, next = 0, two = 0, logged = 0, pic = 0, hang: number | null = null, on = false, warned = false, s = await look(), slow = 0, was = Date.now(), going: ReturnType<typeof thumbs> = null;
while (Date.now() - t0 < MOST * 1000) {
  s = await look(); slow = Math.max(slow, Date.now() - was); was = Date.now(); if (s.over) break;
  if (s.stands && s.hang === null) foot = s.y;
  const seen = s.t >= FROM && s.t <= TO;
  if (s.log.length > logged) { const q = s.log.at(-1)!; logged = s.log.length; if (seen) { was = Date.now(); if (q.what === 'tapir smells') setTimeout(() => void shot('smells').catch(() => {}), 330); else await shot(q.what.replaceAll(' ', '-')); } }
  if (seen && s.back > TAPIR.stands - TAPIR.warns + 0.3 && !warned) { warned = true; await shot('about-to-turn'); } if (!s.back) warned = false;
  if (seen && STRIP && Date.now() - pic > STRIP) { pic = Date.now(); await shot('strip'); }
  if (s.hang !== null) { if (s.hang !== hang) { hang = s.hang; await wait(LATE); } await steer(0); two = 0; next = Date.now() + LATE; await wait(30); continue; }
  if (hang !== null) { hang = null; next = Date.now() + LATE; }
  if (s.holds) { await steer(0); next = Date.now() + LATE; await wait(60); continue; }
  if (s.on && s.stands && !on) next = Date.now() + (PAUSE || LATE); on = s.on && s.stands;
  if (Date.now() < next && !two) { if (s.stands) await steer(0); await wait(16); continue; }
  const q = s.lid >= 0 ? null : brain({ ...s, y: foot, tapir: s.tapir ?? undefined }, H8);
  if (q && s.stands) going = q;
  if (!q && !s.stands) await steer(aloft(s.x, going));
  if (q) { await steer(q.way); if (q.flicks && s.stands && !two && up === null) { await flick(); two = q.flicks > 1 ? Date.now() + 260 + rnd() * 120 : 0; next = 0; } } else if (s.stands) await steer(0);
  if (two && Date.now() > two && up === null) { two = 0; await flick(); }
  await wait(12);
}
await steer(0); await wait(500); await shot('end');
console.log(how, set, JSON.stringify(H8), s.over ? 'WON' : 'NOT WON', s.t.toFixed(1), 's, falls', s.falls, 'doors', s.doors, 'finds', s.finds, 'slowest look', slow, 'ms, page errors', bad); console.log(s.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.at}`).join(' | '));
await b.close(); srv.close();
