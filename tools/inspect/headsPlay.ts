/**
 * WHO BRINGS BOTH HEADS DOWN, AND HOW (ENG-W7HEAD; headRoll.ts, toys 7-41 and 7-42), on the real engine by the pad: npx tsx tools/inspect/headsPlay.ts [--toy ride,hard,even] [--seeds 8] [--say]
 *   sure     reads the next floor as it lands; leans toward the one who snores; at the face sends the far one first
 *   ordinary a word half a second to a second and a half late, now and then the wrong way; at the face any order, and after a miss one after the other
 *   child    leans the way of the floor he is ON; hops now and then for nothing; slow to change over
 *   forgets  never fetches the one who snores: only at the landing does he go back for it, up the vines
 *   never    never changes heads by himself till a landing asks for it
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HEADS_HARD, HEADS_TOY, headsHardLayout, headsHouseLayout, headsToyLayout } from '../../src/game/direct/headHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HEAD, shutOf, TWO, type Ball } from '../../src/game/headRoll.ts';
import type { HeadPiece } from '../../src/game/pieces/headPiece.ts';

export type Toy = 'ride' | 'hard' | 'even' | 'house';
export type Hand = 'sure' | 'ordinary' | 'child' | 'forgets' | 'never' | 'leaves' | 'sureleaves';
/** how long an eye of the face stays open (s), for a count: --open 1.8 */
let SHUT7: number | undefined; export const shut7 = (s?: number) => { SHUT7 = s; };
let OPEN: readonly [number, number] | undefined; export const opens = (s?: number) => { OPEN = s ? [s, s] : undefined; };
export function onHeads<R>(toy: Toy, s: 'normal' | 'easy', fn: () => R): R {
  const id = toy === 'ride' || toy === 'house' ? HEADS_TOY : HEADS_HARD, lay = (q: 'normal' | 'easy') => (toy === 'house' ? headsHouseLayout(q, SHUT7) : toy === 'ride' ? headsToyLayout(q) : headsHardLayout(q, toy === 'even', OPEN)); setDifficulty(s); DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
}
/** him on his ledge over the first of them, and a thumb for him */
export function rider(toy: Toy) {
  const r = new RealPlay(toy === 'ride' || toy === 'house' ? HEADS_TOY : HEADS_HARD, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; moments: string[]; pieceHost: Parameters<HeadPiece['step']>[1] }, k = e.pieces.find((q) => q.kind === 'head') as unknown as HeadPiece; r.safe = false;
  const q = { r, k, e, t: 0, balls: () => k.pair.balls, both: () => k.pair.balls.every((b) => b.ended), did: (w: string) => k.log.filter((z) => z.what === w).length, frame(pad: Pad = {}) { r.frame(pad); q.t += 1 / 30; },
    on() { let n = 0; while (k.on !== 'on' && n++ < 90) q.frame({ right: true }); q.frame(); } };
  return q;
}
type Q = ReturnType<typeof rider>;
/** which way he should lean on this floor for the next one: toward one who sleeps there, else its open end; on a landing, toward this one's bed */
function wayOn(q: Q, b: Ball, k: number, fetch = true): 1 | -1 {
  const f = q.k.row.path[k]; if (!f) return b.dir; if (f.land) { const x = b.air || b.k !== k ? b.floor(k).x : b.x; return f.land.beds[b.n] > x ? 1 : -1; }
  const o = q.balls()[1 - b.n]; return fetch && o.asleep && o.k === k && !f.land ? (o.x > f.x ? 1 : -1) : f.way;
}
/** on foot: to the other one, wherever it lies: along the floor, up the vine under each open end, or down through it; and up on it. `memo`: what he is at */
function walks(q: Q, to: Ball, memo: { j: number; n: number }): Pad {
  const p = q.r.p, path = q.k.row.path, k = q.k.floorOf(p.y); memo.n++;
  if (p.climbing) {
    // (up to the edge, and in over it)
    const j = path.findIndex((f) => f.y >= p.y - 2), f = path[Math.max(0, (j < 0 ? path.length : j))]; void f; const up = path.map((g, i) => ({ g, i })).filter(({ g }) => !g.land && Math.abs(g.x + g.way * (HEAD.open + 16) - p.x) < 40 && g.y < p.y + 60).pop(); if (!up) return { up: true };
    return p.y <= up.g.y + 14 ? { up: true, left: up.g.way > 0, right: up.g.way < 0, jump: memo.n % 12 < 6, press: memo.n % 12 === 0 } : { up: true };
  }
  if (to.k < k) {
    const f = path[k - 1], vx = f.x + f.way * (HEAD.open + 16), d = vx - p.x; if (Math.abs(d) > 9) { const wall = Math.abs(p.vx) < 5 && p.grounded; return { right: d > 0, left: d < 0, jump: wall && memo.n % 20 < 10, press: wall && memo.n % 20 === 0 }; }
    return { up: true, jump: memo.n % 30 < 12, press: memo.n % 30 === 0 };
  }
  if (to.k > k || to.air) { const f = path[k], x = f.land ? f.land.rest : f.x + f.way * (HEAD.open + 60); return { right: x > p.x + 6, left: x < p.x - 6 }; }
  const d = to.x + to.vx * 0.4 - p.x, near = Math.abs(d) < 130; if (memo.j > 0) memo.j--; else if (near && p.grounded) memo.j = 26;
  return { right: d > 14, left: d < -14, press: near && (memo.j === 26 || memo.j === 14), jump: memo.j > 0 };
}
/** how he plays: how long he takes to say a word on a floor, and a second one on a landing (s, from and to); how often it is the wrong one; whether he leans toward the one who snores; hops the bars; on a
 *  landing takes the one with the longer way first (1), or whichever he is on (0); gives no word for the face's floor, since he has looked (1) */
interface Way { says: [number, number]; over: [number, number]; wrong: number; fetch: boolean; bars: number; far: number; waits: number; here: boolean; idle: number }
const WAYS: Record<Hand | 'patient', Way> = {
  patient: { says: [0.25, 0.25], over: [0.2, 0.2], wrong: 0, fetch: true, bars: 1, far: 0, waits: 0, here: false, idle: 0 },
  sure: { says: [0.25, 0.5], over: [0.2, 0.4], wrong: 0, fetch: true, bars: 1, far: 1, waits: 1, here: false, idle: 0 },
  ordinary: { says: [0.5, 1.5], over: [0.4, 1.4], wrong: 0.15, fetch: true, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0.02 },
  child: { says: [0.5, 2.2], over: [0.7, 2.6], wrong: 0.2, fetch: true, bars: 0.5, far: 0.5, waits: 0.3, here: true, idle: 0.05 },
  forgets: { says: [0.4, 1], over: [0.4, 1], wrong: 0.05, fetch: false, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0.02 },
  // (an ordinary and a sure hand who lean AWAY from the one who sleeps, and fetch it at the landing: is forgetting quicker?)
  leaves: { says: [0.5, 1.5], over: [0.4, 1.4], wrong: 0.15, fetch: false, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0.02 },
  sureleaves: { says: [0.25, 0.5], over: [0.2, 0.4], wrong: 0, fetch: false, bars: 1, far: 1, waits: 1, here: false, idle: 0 },
  never: { says: [0.4, 1], over: [1, 2.5], wrong: 0.05, fetch: true, bars: 0.8, far: 0, waits: 0, here: false, idle: 0 },
};
/** ANY STATE THERE IS, AND BOTH ARE BROUGHT DOWN by this hand, for as long as it takes (s): the time it took */
export function bringsDown(q: Q, most = 240, who: Hand | 'patient' = 'patient', seed = 1): number {
  let z = seed * 6151; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, h = WAYS[who], span = ([a, b]: [number, number]) => Math.round((a + rnd() * (b - a)) * 30);
  const memo = { j: 0, n: 0 }, t0 = q.t; let hop = 0, since = 0, last = '', says = 8, wrong = false, bars = true, waits = false, misses = 0, stood = 0;
  while (!q.both() && q.t - t0 < most) {
    const { k } = q, [a, b] = q.balls(), me = k.ball, o = me === a ? b : a, path = k.row.path; since++;
    if (k.on === 'waits' || k.on === 'done') {
      const free = q.balls().filter((y) => !y.bed && !y.ended), hisK = k.floorOf(q.r.p.y); since = 0; last = '';
      const to = hisK >= path.length ? free.find((y) => y.k < path.length) : free.sort((c, d) => Math.abs(c.k - hisK) - Math.abs(d.k - hisK) || Math.abs(c.x - q.r.p.x) - Math.abs(d.x - q.r.p.x))[0];
      // (a thumb held on since a climb does not walk him off an edge: he lets go and leans again)
      stood = q.r.p.grounded && Math.abs(q.r.p.vx) < 5 ? stood + 1 : 0; if (stood > 25) { stood = 0; for (let i = 0; i < 3; i++) q.frame(); }
      q.frame(to ? walks(q, to, memo) : {}); continue;
    }
    if (k.on !== 'on' && k.on !== 'hop') { q.frame(); hop = 0; continue; }
    const f = path[me.k], key = `${me.n} ${me.k} ${me.asleep}`, L = k.pair.landings.find((l) => l.k === me.k), M = L?.misses ?? 0;
    if (key !== last || M !== misses) { last = key; misses = M; since = 0; says = span(L ? h.over : h.says); wrong = !L && rnd() < h.wrong; bars = rnd() < h.bars; waits = !!path[me.k + 1]?.land && rnd() < h.waits; }
    let lean = 0; if (me.k < path.length && !me.air && me.hole === null) {
      if (f.land) {
        const beside = o.k === me.k && !o.air && o.asleep && Math.abs(o.x - me.x) <= TWO.over, long = (y: Ball) => Math.abs(f.land!.beds[y.n] - y.x), over = beside && ((me.asleep && long(o) > long(me) + 20 && since < 200 && (h.far === 1 || (M > 1 && h.far > 0))) || (!me.asleep && !me.bed && me.stun > 0));
        // (the other calls from up there: off, and up to it; or it is only just coming down)
        if (o.k < me.k && !o.air && (o.after || o.asleep) && since > says) { const d = me.dir || 1; q.frame({ right: d < 0, left: d > 0, jump: true, press: (since - says) % 14 === 1 }); continue; }
        if (me.asleep && o.asleep === false && !o.bed && o.k === me.k - 1) { q.frame(); if (!o.after) since = 0; continue; }
        if (over && since > says) { const d = Math.sign(o.x - me.x); q.frame({ right: d > 0, left: d < 0, jump: true, press: (since - says) % 12 === 1 }); continue; }
        if (me.asleep && since > says) lean = wayOn(q, me, me.k);
      } else if (me.asks) {
        // (it waits for a word, and that is for this floor: toward the friend who sleeps there, else its open end)
        lean = since > says ? wayOn(q, me, me.k, h.fetch) * (wrong ? -1 : 1) : 0;
      } else if (me.friend !== null) lean = since > says ? ((h.fetch && !(h.here && wrong) ? me.friend > me.x : f.way > 0) ? 1 : -1) * (wrong && !h.here ? -1 : 1) : 0;
      else if (me.asleep) lean = since > says ? wayOn(q, me, me.k) : 0;
      else if (since > says && !waits) lean = path[me.k + 1] ? (h.here && rnd() < 0.5 ? f.way : wayOn(q, me, me.k + 1, h.fetch)) * (wrong ? -1 : 1) : 0;
    }
    const near = f?.bar && !me.air && me.dir === f.way && me.stun <= 0 ? f.bar - (me.x - f.x) * f.way : 1e9, up = (bars && near > 0 && near < Math.abs(me.vx) * 0.3 && Math.abs(me.vx) > 60) || (hop > 0 && hop < 8) || rnd() < h.idle; hop = up ? hop + 1 : 0;
    q.frame({ right: lean > 0, left: lean < 0, jump: up, press: hop === 1 });
  }
  return q.t - t0;
}
/** ANY HAND AT ALL: a thumb that does anything for `secs`, hops off, over, climbs, stands, falls, is put back at his flag now and then; what must always hold is asked every frame (`bad`); and then a patient hand has both down */
export function anyHand(toy: Toy, s: 'normal' | 'easy', seed: number, secs = 20): { down: boolean; bad: string[]; t: number; q: Q } {
  return onHeads(toy, s, () => {
    let z = seed * 48271; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, q = rider(toy), bad: string[] = [], say = (w: string) => { if (bad.length < 4) bad.push(`${toy} ${s} ${seed} at ${q.t.toFixed(1)}: ${w}`); }, row = q.k.row, flag = row.path.length - (toy === 'ride' || toy === 'house' ? 1 : 2);
    if (rnd() < 0.9) q.on(); let d = 0, u = 0, j = 0, far = 0;
    const holds = () => { for (const b of q.balls()) {
      const f = b.floor(); if (!b.air && Math.abs(b.y + HEAD.r - f.y) > 0.5) say(`head ${b.n} is ${(b.y + HEAD.r - f.y).toFixed(0)} px off its floor`); if (Number.isNaN(b.x + b.y)) say('nowhere');
      if (!b.air && b.k < row.path.length) { const g = row.path[b.k], a = (b.x - g.x) * g.way; if (g.land ? b.x < Math.min(...g.land.beds) - 1 || b.x > Math.max(...g.land.beds) + 1 : a < -shutOf(g) - 1 || a > HEAD.open + 6) say(`head ${b.n} is out of floor ${b.k + 1} at ${b.x.toFixed(0)}`); }
    } const [a, b] = q.balls(); if (!a.air && !b.air && a.k === b.k && !a.glide && !b.glide && a.k < row.path.length && Math.abs(a.x - b.x) < TWO.gap - 6) say(`one in the other: ${Math.abs(a.x - b.x).toFixed(0)} px apart on floor ${a.k + 1}`);
      if (q.k.on === 'on' && q.r.p.vy > -60 && (Math.abs(q.r.p.y - q.k.ball.top) > 3 || Math.abs(q.r.p.x - q.k.ball.x) > 14)) say(`he is ${(q.r.p.x - q.k.ball.x).toFixed(0)}, ${(q.r.p.y - q.k.ball.top).toFixed(0)} off its top`); };
    for (let i = 0; i < secs * 30 && !q.both(); i++) {
      if (i % 12 === 0) { d = rnd() < 0.4 ? 1 : rnd() < 0.6 ? -1 : 0; u = rnd() < 0.2 ? 1 : rnd() < 0.1 ? -1 : 0; } const press = rnd() < 0.07; if (press) j = 3 + Math.floor(rnd() * 14);
      q.frame({ right: d > 0, left: d < 0, up: u > 0, down: u < 0, press, jump: j-- > 0, punch: rnd() < 0.02 }); holds(); far = Math.max(far, q.k.floorOf(q.r.p.y));
      if (rnd() < 0.0012) { const k = far >= flag ? flag : 0, f = row.path[k]; Object.assign(q.r.p, k ? { x: f.x, y: f.y } : { x: f.x - 100, y: f.y - 190 }); Object.assign(q.r.p, { vx: 0, vy: 0, grounded: true, climbing: false }); q.k.respawn(q.e.pieceHost); q.frame(); holds(); }
    }
    const t = bringsDown(q, 300, 'patient', seed); return { down: q.both(), bad, t, q };
  });
}
/** WHERE THE SECOND ONE IS LOST (7-4's own floors 4 to 13): the first wall for the one in front, are both awake again as he leaves that floor; which floor it is lost on; does he come to the landing with both;
 *  and how long it takes till both are there (s) */
export function losing(who: Hand, s: 'normal' | 'easy', n: number): { wall: number; both: number; at: Map<number, number>; fetch: number[]; t: number } {
  const at = new Map<number, number>(), fetch: number[] = []; let wall = 0, both = 0, t = 0;
  for (let i = 1; i <= n; i++) {
    const r = rides(who, 'house', s, i), L = r.log, end = 12, on = (e: (typeof L)[number]) => (e.n ?? 0) as number; t += r.t;
    // (he rides one down off floor k while the other lies asleep on it, or over it)
    let lost = -1, ride = 0, first = -1; const down = [0, 3], sleeps = [false, false]; const T = L.filter((e) => ['on', 'changes', 'land', 'drop', 'sleeps', 'wakes', 'meet', 'leaves'].includes(e.what)); let there = NaN, two = NaN;
    for (const e of T) {
      if (e.what === 'on' || e.what === 'changes') ride = on(e); if (e.what === 'sleeps') { sleeps[on(e)] = true; if (first < 0 && e.k > 3 && on(e) !== ride) first = e.k; } if (e.what === 'wakes') sleeps[on(e)] = false; if (e.what === 'meet') sleeps[0] = sleeps[1] = false;
      if (e.what === 'land') { down[on(e)] = e.k; if (e.k === end) { if (Number.isNaN(there)) there = e.t; if (down[0] === end && down[1] === end && Number.isNaN(two)) two = e.t; } }
      if (e.what === 'drop' && on(e) === ride && lost < 0 && e.k > 3 && e.k < end && sleeps[1 - ride] && down[1 - ride] <= e.k) lost = down[1 - ride];
    }
    if (lost < 0 || lost > first) wall++; if (lost < 0) both++; else { at.set(lost + 1, (at.get(lost + 1) ?? 0) + 1); fetch.push(two - there); }
  }
  return { wall: wall / n, both: both / n, at, fetch, t: t / n };
}
/** IS FORGETTING THE QUICKER WAY? From the meeting to the open landing (s), `n` plays of each hand */
export function fetching(hands: readonly Hand[], s: 'normal' | 'easy', n: number): Array<{ who: Hand; middle: number; mean: number; give: number; slow: number }> {
  return hands.map((who) => {
    const T: number[] = []; for (let i = 1; i <= n; i++) { const L = rides(who, 'house', s, i).log; T.push(L.find((e) => e.what === 'opens')!.t - (L.find((e) => e.what === 'meet') ?? L.find((e) => e.what === 'changes'))!.t); }
    T.sort((a, b) => a - b); const mean = T.reduce((a, b) => a + b, 0) / n; return { who, middle: T[n >> 1], mean, give: Math.sqrt(T.reduce((a, b) => a + (b - mean) ** 2, 0)) / n, slow: T[Math.floor(n * 0.9)] };
  });
}
export interface Rode { down: boolean; t: number; yawns: number; meets: number; changes: number; bars: number; missed: number; sleeps: number; hearts: number; log: HeadPiece['log'] }
export function rides(who: Hand | 'patient', toy: Toy, s: 'normal' | 'easy', seed = 1, most = 240): Rode {
  return onHeads(toy, s, () => { const q = rider(toy); q.on(); const t = bringsDown(q, most, who, seed); return { down: q.both(), t, yawns: q.did('yawn'), meets: q.did('meet'), changes: q.did('changes'), bars: q.did('bar'), missed: q.did('missed'), sleeps: q.did('sleeps'), hearts: 0, log: q.k.log }; });
}
if (process.argv[1]?.endsWith('headsPlay.ts')) {
  const say = process.argv.includes('--say'), arg = (w: string, d: string) => { const i = process.argv.indexOf(`--${w}`); return i > 0 ? process.argv[i + 1] : d; }, N = Number(arg('seeds', '8')), mid = (L: number[]) => (L.reduce((a, b) => a + b, 0) / L.length).toFixed(1);
  if (arg('hands', '')) {
    const [from, to] = arg('hands', '').split('-').map(Number), bad: string[] = []; let n = 0, most = 0;
    for (let i = from; i <= to; i++) { const q = anyHand((['ride', 'hard', 'even'] as const)[i % 3], i % 2 ? 'normal' : 'easy', i); n += Number(q.down); most = Math.max(most, q.t); bad.push(...q.bad); if (!q.down) bad.push(`hand ${i}: NOT DOWN, he at ${q.q.r.p.x.toFixed(0)},${q.q.r.p.y.toFixed(0)} ${q.q.k.on}; ${q.q.balls().map((b) => `${b.n}: floor ${b.k + 1} x ${b.x.toFixed(0)} ${b.asleep ? 'asleep' : b.bed ? 'in bed' : 'awake'}`).join(', ')}; ${q.q.k.log.slice(-6).map((e) => `${e.t.toFixed(1)} ${e.n ? 'B' : 'A'}${e.k + 1} ${e.what}`).join(' | ')}`); }
    console.log(`any hand, ${from} to ${to}: ${n} of ${to - from + 1} have both down after it (the longest took ${most.toFixed(0)} s)`); console.log(bad.slice(0, 40).join('\n')); process.exit(bad.length ? 1 : 0);
  }
  if (process.argv.includes('--fetch')) {
    for (const s of ['normal', 'easy'] as const) for (const r of fetching(['sure', 'sureleaves', 'ordinary', 'leaves'], s, Number(arg('fetch', '500')))) console.log(`${s} ${r.who.padEnd(10)} from the meeting to the open landing: middle ${r.middle.toFixed(1)} s, mean ${r.mean.toFixed(1)} +- ${r.give.toFixed(2)}, the slowest tenth over ${r.slow.toFixed(1)}`);
    process.exit(0);
  }
  if (process.argv.includes('--losing')) {
    const N = Number(arg('seeds', '40')); if (arg('shut7', '')) shut7(Number(arg('shut7', '')));
    for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child', 'never', 'forgets'] as Hand[]) { const q = losing(who, s, N), f = [...q.fetch].sort((a, b) => a - b); console.log(`${s} ${who}: past the first wall with both ${(q.wall * 100).toFixed(0)} %, at the landing with both ${(q.both * 100).toFixed(0)} %; lost on floor ${[...q.at].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}: ${n}`).join(', ') || 'none'}; fetching ${f.length ? `${f[Math.floor(f.length / 2)].toFixed(1)} s, most ${f[f.length - 1].toFixed(1)}` : 'none'}; the whole ${q.t.toFixed(0)} s`); }
    process.exit(0);
  }
  if (arg('open', '')) opens(Number(arg('open', '')));
  for (const toy of arg('toy', 'ride,hard,even').split(',') as Toy[]) for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) for (const who of arg('who', 'sure,ordinary,child,forgets,never').split(',') as Hand[]) {
    const R = Array.from({ length: N }, (_, i) => rides(who, toy, s, i + 1)), no = R.filter((q) => !q.down).length;
    console.log(`${toy} ${s} ${who}: ${no ? `${no} NOT DOWN` : 'all down'}, ${mid(R.map((q) => q.t))} s (most ${Math.max(...R.map((q) => q.t)).toFixed(0)}); the face yawned ${mid(R.map((q) => q.yawns))} (${R.map((q) => q.yawns).sort((a, b) => a - b).join('')}), met ${mid(R.map((q) => q.meets))}, asleep ${mid(R.map((q) => q.sleeps))}, changed over ${mid(R.map((q) => q.changes))}, off by a bar ${mid(R.map((q) => q.bars))}, fell between ${mid(R.map((q) => q.missed))}`);
    if (say) R.forEach((q, i) => console.log(`  ${i + 1}: ` + q.log.map((e) => `${e.t.toFixed(1)} ${e.n ? 'B' : 'A'}${e.k + 1} ${e.what}`).join(' | ')));
  }
}
