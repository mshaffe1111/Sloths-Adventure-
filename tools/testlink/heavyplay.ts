/**
 * 7-7 WHOLE (toy 7-57; toy/HeavyToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, first door to last (DIRECT-62, for the lead):
 *   python3 tools/testlink/build.py --toy heavy && npx tsx tools/testlink/heavyplay.ts <out dir> <upright|sideways> [--easy] [--wrong 1,3,5]
 * Two thumbs: one walks, climbs and leans (held, dragged), the other flicks up to hop. It looks at the page, finds its way on ENG-W6HERD's map of the room (difficulty/brinkMap.ts)
 * and does the right pushes (rooms77.ts `way`); in the rooms of `--wrong` ONE wrong push first, and it writes down how long the breath, the laugh and the way home take.
 * It serves tools/testlink/dist-toy-heavy. A still at every push, laugh and door. Exit 1 when he did not get out, or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { HEAVY_ROOMS } from '../../src/game/direct/heavyHarness.ts';
import { pushed, roomMap, route, type Lain, type Spot } from '../difficulty/brinkMap.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out, shape = 'upright'] = process.argv.slice(2), arg = (k: string) => process.argv.indexOf(k), easy = arg('--easy') > 0, wrong = (arg('--wrong') > 0 ? process.argv[arg('--wrong') + 1] : '1,3,5').split(',');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-heavy'), [W, H] = shape === 'upright' ? [390, 844] : [844, 390], F = 1000;
fs.mkdirSync(out, { recursive: true });
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url!.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise<void>((r) => srv.listen(0, '127.0.0.1', () => r()));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors: string[] = [];
page.on('pageerror', (e: Error) => errors.push(e.message.slice(0, 200)));
const c = await ctx.newCDPSession(page), send = (type: string, touchPoints: object[]) => c.send('Input.dispatchTouchEvent', { type, touchPoints }), nap = (ms: number) => page.waitForTimeout(ms);
// ── the thumbs
type Thumb = 'left' | 'right' | 'up' | null;
let held: { x: number; y: number; id: number } | null = null, doing: Thumb = null;
const at0 = { x: W * 0.28, y: H * 0.78, id: 1 }, R = { x: W * 0.78, y: H * 0.78, id: 2 };
const thumb = async (d: Thumb) => {
  if (d === doing) return;
  if (held) { await send('touchEnd', [held]); held = null; }
  doing = d; if (!d) return;
  const v = { left: [-1, 0], right: [1, 0], up: [0, -1] }[d]; held = { ...at0 }; await send('touchStart', [held]);
  for (let k = 12; k <= 60; k += 12) await send('touchMove', [(held = { x: at0.x + v[0] * k, y: at0.y + v[1] * k, id: 1 })]);
};
const hop = async () => { const p = (d: number) => { const f = { ...R, y: R.y - d }; return held ? [held, f] : [f]; }; await send('touchStart', p(0)); await send('touchMove', p(25)); await send('touchMove', p(55)); await nap(90); await send('touchEnd', [{ ...R, y: R.y - 55 }]); };
// ── his eyes
interface Look { t: number; x: number; up: number; g: boolean; climb: boolean; vx: number; k: number; arms: number; over: boolean; pushing: boolean; stones: Array<{ id: string; little: boolean; mid: number; up: number; size: number; top: number; phase: string; pt: number; lost: boolean; loose: boolean; flat: boolean }>; laughs: number }
let room = 0;
const see = (): Promise<Look> => page.evaluate(([i, F]: number[]) => {
  const e = (window as any).__toy.engine(), p = e.player, w = e.pieces.find((q: any) => q.kind === 'roller'), l = w.rows[i], X = l.edges.bounds[0]; // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    t: e.gameTime, x: p.x - X, up: F - p.y, g: p.grounded, climb: !!p.climbing, vx: p.vx, k: w.ways[i].k, arms: w.arms[i]?.k ?? 0, over: !!document.querySelector('.ft-again'), pushing: !!p.pushing, laughs: w.log.filter((q: any) => q.what === 'laugh').length,
    stones: w.stones.filter((q: any) => q.row === i).map((q: any) => ({ id: q.s.id, little: !!q.s.little, mid: Math.round(q.r.x + q.s.size / 2 - X), up: Math.round(F - q.r.y - q.s.size), size: q.s.size, top: Math.round(F - (q.plat?.y ?? q.r.y) - q.s.size), phase: q.r.phase, pt: q.r.t, lost: q.r.lost < Infinity, loose: !!q.r.loose, flat: !!q.plat && q.plat.height < 50 })),
  };
}, [room, F]);
const until = async (done: (q: Look) => boolean, s: number, what: string): Promise<Look> => { let q = await see(); for (const end = Date.now() + s * 1000; !done(q); q = await see()) { if (Date.now() > end) throw new Error(`${what}: he at ${Math.round(q.x)},${Math.round(q.up)}, ${q.stones.map((z) => `${z.id} ${z.phase} ${z.mid},${z.up}`).join(' ')}`); await nap(8); } return q; };
let shots = 0;
const shot = (n: string) => page.screenshot({ path: path.join(out, `${shape}-${String(++shots).padStart(2, '0')}-${n}.jpg`), type: 'jpeg', quality: 82 });
const say = (s: string) => { lines.push(s); console.log(s); }, lines: string[] = [];
// ── his feet: over the map of the room, a step at a time
const lie = (q: Look): Lain[] => q.stones.filter((z) => !(z.phase === 'in' && z.flat && HEAVY_ROOMS[room].hollow[1] === 0)).map((z) => ({ mid: z.mid, up: z.top, size: z.size }));
const quiet = (q: Look) => q.stones.every((z) => (z.phase === 'sleep' || z.phase === 'in') && !z.lost);
const steer = async (x: number, tol = 10, s = 5) => { for (const end = Date.now() + s * 1000; Date.now() < end; ) { const q = await see(); if (Math.abs(q.x - x) < tol && Math.abs(q.vx) < 40) break; await thumb(Math.abs(q.x + q.vx * 0.09 - x) < tol ? null : x > q.x ? 'right' : 'left'); await nap(8); } await thumb(null); };
const go = async (x: number, up: number, last = x) => {
  const r = HEAVY_ROOMS[room];
  for (let n = 0; n < 40; n++) {
    let q = await until((z) => z.g || z.climb, 4, 'he comes down');
    if (q.climb) { await thumb('up'); await until((z) => !z.climb || z.up >= up - 6, 5, 'up the vine'); if ((await see()).climb) { await thumb(x > q.x ? 'right' : 'left'); await hop(); } await until((z) => z.g, 3, 'off the vine'); await thumb(null); continue; }
    const m = roomMap(r, lie(q), q.k >= 1), a = m.spots.filter((z) => Math.abs(z.up - q.up) < 14).sort((u, v) => Math.abs(u.x - q.x) - Math.abs(v.x - q.x))[0], b2 = m.spots.find((z) => z.x === x && z.up === up) as Spot | undefined;
    if (!a || !b2) throw new Error(`no spot ${a ? `at ${x},${up}` : `where he is (${Math.round(q.x)},${Math.round(q.up)})`}`);
    if (a === b2) { await steer(last); if (Math.abs((await see()).x - last) < 14) return; continue; }
    const step = route(m, a, b2)?.[0]; if (!step) throw new Error(`no way from ${a.x},${a.up} to ${x},${up}`);
    const d = step.to.x > a.x ? 'right' : 'left', land = (z: Look) => z.g && Math.abs(z.up - step.to.up) < 8;
    if (step.how === 'vine') {
      const v = step.vine!; if (step.to.up > a.up) { await steer(v, 7); await thumb('up'); await until((z) => z.up >= step.to.up - 4, 8, 'up the vine'); await thumb(step.to.x > v ? 'right' : 'left'); if ((await see()).climb) await hop(); }
      await until(land, 3, 'off the vine').catch(() => undefined); await thumb(null); await steer(step.to.x, 22, 2);
    } else {
      // (a hop: over two places with a run up, up one from where he stands; a walk and a drop: only steered)
      if (step.how === 'hop') { if (Math.abs(step.to.x - a.x) > 80) { await thumb(d); await until((z) => (z.x - a.x) * (d === 'right' ? 1 : -1) > 10, 2, 'a run up').catch(() => undefined); } else { await steer(a.x, 14); await thumb(d); } await hop(); }
      for (const end = Date.now() + 2200; Date.now() < end; ) { q = await see(); if (q.climb || (land(q) && Math.abs(q.x - step.to.x) < 34)) break; await thumb(Math.abs(q.x + q.vx * 0.09 - step.to.x) < 14 ? null : step.to.x > q.x ? 'right' : 'left'); await nap(4); }
      await thumb(null);
    }
  }
  throw new Error(`he never got to ${x},${up}`);
};
/** one push: round to its other side, and lean till it goes over an edge or is home. `bad`: a wrong one, this many places at the most */
const push = async (little: boolean, mid: number, up: number, to: number, name: string, bad = 0) => {
  // (the nearest of its kind on that floor: a slip of the thumb may have left it a place further on, and it goes back to where the last lean began)
  const q0 = await see(), s = q0.stones.filter((z) => z.little === little && Math.abs(z.up - up) < 6).sort((x, y) => Math.abs(x.mid - mid) - Math.abs(y.mid - mid))[0]; if (!s) throw new Error(`no ${little ? 'little' : 'big'} one at ${mid},${up}`);
  const i = q0.stones.indexOf(s), far = Math.abs(s.mid - mid); mid = s.mid; let lay = mid;
  await go(mid - to * 80, up, mid - to * (s.size / 2 + 30));
  const t0 = (await see()).t; await thumb(to > 0 ? 'right' : 'left');
  await until((z) => ['roll', 'tip', 'fall', 'bed', 'in'].includes(z.stones[i].phase), 6, 'it will not go'); const t1 = (await see()).t;
  await until((z) => { const w = z.stones[i]; if (w.phase === 'sleep' || w.phase === 'think') lay = w.mid; return ['tip', 'fall', 'in'].includes(w.phase) || !!(bad && Math.abs(w.mid - mid) > bad * 80 - far - 28); }, 14, 'it does not get there'); await thumb(null);
  if (!bad) { await shot(`room-${name}-${little ? 'little' : 'big'}`); await until(quiet, 9, 'it does not lie still'); return; }
  const n = q0.laughs, still = await until((z) => ['sleep', 'laugh', 'wake'].includes(z.stones[i].phase), 6, 'it does not come to rest'), l = await until((z) => z.laughs > n, 9, 'it does not laugh'); await nap(350); await shot(`room-${name}-the-laugh`);
  await until((z) => z.stones[i].phase === 'home', 6, 'it does not go home'); await nap(250); await shot(`room-${name}-on-its-way-home`); const e = await until(quiet, 9, 'it does not get home');
  say(`room ${name}, one wrong push: his lean till it rolled ${(t1 - t0).toFixed(1)} s, it lay still ${(l.t - still.t).toFixed(1)} s, then the laugh and the way home ${(e.t - l.t).toFixed(1)} s; from the lean to where it lay before: ${(e.t - t0).toFixed(1)} s; it is back at ${e.stones[i].mid},${e.stones[i].up}`);
  if (lay !== mid) say(`   (his thumb slipped: that was two leans, the second from ${lay})`);
  if (Math.abs(e.stones[i].mid - lay) > 3 || Math.abs(e.stones[i].up - up) > 3) throw new Error('it is not where it lay before');
};
let fault = '';
try {
  await page.goto(`http://127.0.0.1:${(srv.address() as { port: number }).port}/`); await page.waitForFunction(() => (window as any).__toy?.engine?.()?.pieces?.length, null, { timeout: 60000 }); // eslint-disable-line @typescript-eslint/no-explicit-any
  if (easy) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal', exact: true }).tap(); }
  await until((q) => q.t > 0.8 && q.g, 30, 'the start'); await shot('start');
  for (room = 0; room < HEAVY_ROOMS.length; room++) {
    const r = HEAVY_ROOMS[room], t = (await see()).t;
    // (to its door: to the right, hopping up whatever stands in his way)
    for (const end = Date.now() + 14000; Date.now() < end; ) { const q = await see(); if (q.x > -46) break; await thumb('right'); if (q.g && Math.abs(q.vx) < 15 && q.pushing === false) { await nap(120); if (Math.abs((await see()).vx) < 15) await hop(); } await nap(16); }
    await thumb(null); await nap(500); const door = await see(); await shot(`room-${r.n}-door`);
    if (r.slope) {
      await nap(2900); await shot('the-look-is-over');
      for (let n = 0, h = r.hollow[0]; n < 4 && (await see()).stones[0].phase !== 'in'; n++) {
        const s = (await see()).stones[0]; await go(s.mid - 80, s.up); await thumb('right'); await until((z) => z.stones[0].loose, 8, 'it does not get away'); await hop(); await until((z) => z.x > h + 40, 8, 'he does not get ahead'); await thumb(null); await until(quiet, 12, 'it does not come to rest');
      }
      await shot('caught'); await until((z) => z.k >= 1, 6, 'the wall stays up');
      // (round to its other side, the last lean)
      await thumb('left'); for (const end = Date.now() + 6000; Date.now() < end; ) { const q = await see(); if (q.g && q.x < r.hollow[0] - 34) break; if (q.g && q.x < r.hollow[0] + 90 && q.x > r.hollow[0] + 20) await hop(); await nap(16); }
      await thumb(null); await nap(200); await thumb('right'); await until((z) => z.stones[0].loose, 8, 'the last lean'); const A = r.w + 90 + r.arms!.long + r.arms!.flat;
      for (const end = Date.now() + 20000; Date.now() < end; ) { const q = await see(); if (q.x > A + 100) break; if (q.g && q.x > A - 170 && q.x < A + 40) await hop(); await nap(16); }
      await steer(A + 125, 14); await until((z) => z.stones[0].phase === 'in', 14, 'it does not reach the hands'); await shot('the-arms-the-bump'); await nap(2700); await shot('the-arms-closing'); const q = await until((z) => z.arms >= 1, 9, 'the arms do not open his way'); await shot('the-arms-NOT');
      say(`the slope and the arms: ${(q.t - door.t).toFixed(1)} s`);
      await thumb('right'); await until((z) => z.over, 12, 'the way out');
      break;
    }
    if (wrong.includes(r.n)) {
      // (the first that can be seen from the door, the little one before the big ones: what a child tries. Room 5: once the big one is out of its way)
      const right = [...r.way!]; if (r.n === '5') { const w = right.shift()!; await push(w.stone === 'little', w.mid, w.up, w.to, r.n); }
      const q = await see(), v = lie(q), m = roomMap(r, v), me = m.spots.filter((z) => Math.abs(z.up - q.up) < 14).sort((x, y) => Math.abs(x.x - q.x) - Math.abs(y.x - q.x))[0];
      const can = v.flatMap((z, i) => ([1, -1] as const).flatMap((d) => {
        // (as far as it goes in one lean: the first edge, or the wall; spoiled by then?)
        const side = m.spots.find((s) => s.x === z.mid - d * 80 && s.up === z.up); let n = pushed(r, v, i, d); if (!side || !n || !route(m, me, side)) return [];
        let far = 1; while (n && !n.undone && !n.won && n.stones[i].up === z.up) { n = pushed(r, n.stones, i, d); far++; }
        return n?.undone ? [{ i, d, far, little: q.stones[i].little }] : [];
      })).sort((x, y) => Number(y.little) - Number(x.little) || y.far - x.far)[0];
      if (!can) throw new Error(`room ${r.n}: no wrong push to be had`);
      const z = v[can.i]; await push(can.little, z.mid, z.up, can.d, r.n, can.far);
      for (const w of right) await push(w.stone === 'little', w.mid, w.up, w.to, r.n);
    } else for (const w of r.way!) await push(w.stone === 'little', w.mid, w.up, w.to, r.n);
    await until((q) => q.k >= 1, 8, 'the wall stays up'); await shot(`room-${r.n}-open`); const q = await see(); say(`room ${r.n}: ${(q.t - door.t).toFixed(0)} s (its door at ${t.toFixed(0)} s)`);
    await go(r.w + 40, r.out);
  }
  room = HEAVY_ROOMS.length - 1; const q = await see(); await shot('out'); say(`OUT: ${q.t.toFixed(0)} s, ${q.laughs} laughs, ${shape}, ${easy ? 'Easy' : 'Normal'}`);
} catch (e) { fault = `room ${HEAVY_ROOMS[room]?.n}: ${(e as Error).message}`; say(`NOT OUT: ${fault}`); await shot('stopped'); }
if (errors.length) say(`page errors: ${errors.join(' | ')}`); else say('no page errors');
fs.writeFileSync(path.join(out, `${shape}${easy ? '-easy' : ''}.txt`), lines.join('\n') + '\n');
await b.close(); srv.close(); process.exit(fault || errors.length ? 1 : 0);
