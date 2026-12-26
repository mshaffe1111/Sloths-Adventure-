/**
 * 7-4 PLAYED ON THE REAL ENGINE (DIRECT-58; direct/level74.ts), by the pad: his slide by its own practice hand (as slideTape.ts's), the ride by one that reads the lamps, the way back by one that climbs.
 *   npx tsx tools/difficulty/level74Hand.ts [normal|easy] [sure|late|child] [whole|ride] [seed]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { LEVEL_74, level74Layout, MARKS_74, vineAt } from '../../src/game/direct/level74.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { HeadPiece } from '../../src/game/pieces/headPiece.ts';
import { HEAD, TWO, type Ball } from '../../src/game/headRoll.ts';
import type { TwoBodiesPiece } from '../../src/game/pieces/twoBodiesPiece.ts';
import { KINDS, SLIDE } from '../../src/game/w7Slide.ts';

type Eng = { pieces: Array<{ kind: string }>; exitOn: boolean; statHeartsLost: number };
export const open74 = (set: Setting, whole = false): RealPlay => { const r = chairToy(LEVEL_74, (q) => level74Layout(q, !whole), set); r.safe = false; return r; };
export const headOf = (r: RealPlay): HeadPiece => (r.e as unknown as Eng).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece;

/** what a hand looks at: the headless play, or the running game on the page (tools/testlink/level74play.mjs) */
export interface Seen74 { e: unknown; p: { x: number; y: number; vx: number; grounded: boolean; climbing?: boolean }; t: number; platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number }> }
/** `sure` reads the next floor as it lands and fetches the one who snores; `late` is the ordinary one: half a second to a second and a half, now and then the wrong way; `child` leans the way of the floor
 *  he is ON half the time, and hops for nothing; `forgets` never fetches the other, till a landing wants it; `never` changes heads only there */
export type Who74 = 'sure' | 'late' | 'child' | 'forgets' | 'never' | 'slow';
interface SlideNow { phase: string; sim: { z: number; x: number; c: { speed: number }; sorted: ReadonlyArray<{ z: number; len: number; kind: keyof typeof KINDS; lanes: readonly number[] }> } }

interface Q { r: Seen74; k: HeadPiece; balls(): Ball[]; both(): boolean }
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
    const j = path.findIndex((f) => f.y >= p.y - 2), f = path[Math.max(0, (j < 0 ? path.length : j))]; void f; const up = path.map((g, i) => ({ g, i })).filter(({ g, i }) => !g.land && Math.abs(g.x + g.way * vineAt(i) - p.x) < 40 && g.y < p.y + 60).pop(); if (!up) return { up: true };
    return p.y <= up.g.y + 14 ? { up: true, left: up.g.way > 0, right: up.g.way < 0, jump: memo.n % 12 < 6, press: memo.n % 12 === 0 } : { up: true };
  }
  if (to.k < k) {
    const f = path[k - 1], vx = f.x + f.way * vineAt(k - 1), d = vx - p.x; if (Math.abs(d) > 9) { const wall = Math.abs(p.vx) < 5 && p.grounded; return { right: d > 0, left: d < 0, jump: wall && memo.n % 20 < 10, press: wall && memo.n % 20 === 0 }; }
    return { up: true, jump: memo.n % 30 < 12, press: memo.n % 30 === 0 };
  }
  if (to.k > k || to.air) { const f = path[k], x = f.land ? f.land.rest : f.x + f.way * (HEAD.open + 60); return { right: x > p.x + 6, left: x < p.x - 6 }; }
  const d = to.x + to.vx * 0.4 - p.x, near = Math.abs(d) < 130; if (memo.j > 0) memo.j--; else if (near && p.grounded) memo.j = 26;
  return { right: d > 14, left: d < -14, press: near && (memo.j === 26 || memo.j === 14), jump: memo.j > 0 };
}
/** `slow`: thinks two to four seconds before every word, and one in five on a landing is the wrong way.
 *  how he plays: how long he takes to say a word on a floor, and a second one on a landing (s, from and to); how often it is the wrong one; whether he leans toward the one who snores; hops the bars; on a
 *  landing takes the one with the longer way first (1), or whichever he is on (0); gives no word for the face's floor, since he has looked (1) */
interface Way { says: [number, number]; over: [number, number]; wrong: number; fetch: boolean; bars: number; far: number; waits: number; here: boolean; idle: number; /** a wrong word on a landing, so often */ lost?: number }
const WAYS: Record<Who74, Way> = {
  sure: { says: [0.25, 0.5], over: [0.2, 0.4], wrong: 0, fetch: true, bars: 1, far: 1, waits: 1, here: false, idle: 0 },
  late: { says: [0.5, 1.5], over: [0.4, 1.4], wrong: 0.15, fetch: true, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0.02 },
  child: { says: [0.5, 2.2], over: [0.7, 2.6], wrong: 0.2, fetch: true, bars: 0.5, far: 0.5, waits: 0.3, here: true, idle: 0.05 },
  forgets: { says: [0.4, 1], over: [0.4, 1], wrong: 0.05, fetch: false, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0.02 },
  slow: { says: [2, 4], over: [2, 4], wrong: 0.1, fetch: true, bars: 0.8, far: 0.5, waits: 0.4, here: false, idle: 0, lost: 0.2 },
  never: { says: [0.4, 1], over: [1, 2.5], wrong: 0.05, fetch: true, bars: 0.8, far: 0, waits: 0, here: false, idle: 0 },
};
/** THE RIDE ON THE TWO OF THEM, one pad a step: ENG-W6BASKET's hands (tools/inspect/headsPlay.ts bringsDown), for the running game as well */
function* rides74(q: Q, who: Who74, seed: number, pace?: [number, number]): Generator<Pad, void, void> {
  let z = seed * 6151; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, h: Way = pace ? { ...WAYS[who], says: pace, over: pace } : WAYS[who], span = ([a, b]: [number, number]) => Math.round((a + rnd() * (b - a)) * 30);
  const memo = { j: 0, n: 0 }; let hop = 0, since = 0, last = '', says = 8, wrong = false, bars = true, waits = false, misses = 0, stood = 0;
  while (!q.both()) {
    const { k } = q, [a, b] = q.balls(), me = k.ball, o = me === a ? b : a, path = k.row.path; since++;
    if (k.on === 'waits' || k.on === 'done') {
      const free = q.balls().filter((y) => !y.bed && !y.ended), hisK = k.floorOf(q.r.p.y); since = 0; last = '';
      const to = hisK >= path.length ? free.find((y) => y.k < path.length) : free.sort((c, d) => Math.abs(c.k - hisK) - Math.abs(d.k - hisK) || Math.abs(c.x - q.r.p.x) - Math.abs(d.x - q.r.p.x))[0];
      // (a thumb held on since a climb does not walk him off an edge: he lets go and leans again)
      stood = q.r.p.grounded && Math.abs(q.r.p.vx) < 5 ? stood + 1 : 0; if (stood > 25) { stood = 0; for (let i = 0; i < 3; i++) yield {}; }
      yield to ? walks(q, to, memo) : {}; continue;
    }
    if (k.on !== 'on' && k.on !== 'hop') { yield {}; hop = 0; continue; }
    const f = path[me.k], key = `${me.n} ${me.k} ${me.asleep}`, L = k.pair.landings.find((l) => l.k === me.k), M = L?.misses ?? 0;
    if (key !== last || M !== misses) { last = key; misses = M; since = 0; says = span(L ? h.over : h.says); wrong = !L && rnd() < h.wrong; bars = rnd() < h.bars; waits = !!path[me.k + 1]?.land && rnd() < h.waits; }
    let lean = 0; if (me.k < path.length && !me.air && me.hole === null) {
      if (f.land) {
        const beside = o.k === me.k && !o.air && o.asleep && Math.abs(o.x - me.x) <= TWO.over, long = (y: Ball) => Math.abs(f.land!.beds[y.n] - y.x), over = beside && ((me.asleep && long(o) > long(me) + 20 && since < 200 && (h.far === 1 || (M > 1 && h.far > 0))) || (!me.asleep && !me.bed && me.stun > 0));
        // (the other calls from up there: off, and up to it; or it is only just coming down)
        if (o.k < me.k && !o.air && (o.after || o.asleep) && since > says) { const d = me.dir || 1; yield { right: d < 0, left: d > 0, jump: true, press: (since - says) % 14 === 1 }; continue; }
        if (me.asleep && o.asleep === false && !o.bed && o.k === me.k - 1) { yield {}; if (!o.after) since = 0; continue; }
        // (the whole hop over, thumb held: his lean wakes this one, and a hand that thought afresh at that let go after one step, never got across, and with slow answers did so for ever: ENG-BOTS2's floor 18)
        if (over && since > says) { const d = Math.sign(o.x - me.x); for (let i = 0; i < 12 && (k.on === 'on' || k.on === 'hop') && k.ball === me; i++) yield { right: d > 0, left: d < 0, jump: true, press: i === 0 }; continue; }
        if (me.asleep && since > says) { lean = wayOn(q, me, me.k); if (h.lost && rnd() < h.lost) lean = -lean; }
      } else if (me.asks) {
        // (it waits for a word, and that is for this floor: toward the friend who sleeps there, else its open end)
        lean = since > says ? wayOn(q, me, me.k, h.fetch) * (wrong ? -1 : 1) : 0;
      } else if (me.friend !== null) lean = since > says ? ((h.fetch && !(h.here && wrong) ? me.friend > me.x : f.way > 0) ? 1 : -1) * (wrong && !h.here ? -1 : 1) : 0;
      else if (me.asleep) lean = since > says ? wayOn(q, me, me.k) : 0;
      else if (since > says && !waits) lean = path[me.k + 1] ? (h.here && rnd() < 0.5 ? f.way : wayOn(q, me, me.k + 1, h.fetch)) * (wrong ? -1 : 1) : 0;
    }
    const near = f?.bar && !me.air && me.dir === f.way && me.stun <= 0 ? f.bar - (me.x - f.x) * f.way : 1e9, up = (bars && near > 0 && near < Math.abs(me.vx) * 0.3 && Math.abs(me.vx) > 60) || (hop > 0 && hop < 8) || rnd() < h.idle; hop = up ? hop + 1 : 0;
    yield { right: lean > 0, left: lean < 0, jump: up, press: hop === 1 };
  }
}

/** THE HAND, asked once a step for its pad: the hall, his slide, the ride down */
export function hand74(r: Seen74, set: Setting, who: Who74, seed = 1, /** he thinks so long before every word (s, from and to) */ pace?: [number, number]): { pad(): Pad } {
  const e = r.e as Eng & { slideRun?: SlideNow | null }, k = e.pieces.find((q) => q.kind === 'head') as unknown as HeadPiece, M = MARKS_74[set];
  const q: Q = { r, k, balls: () => k.pair.balls, both: () => k.pair.balls.every((o) => o.ended) }, ride = rides74(q, who, seed, pace);
  const two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as TwoBodiesPiece | undefined, B = M.bottom, after = who === 'sure' ? 9 : 27;
  let n = 0, wait = 0;
  const slide = (run: SlideNow): Pad => {
    // (slideTape.ts's sure one)
    const s = run.sim, v = s.c.speed, ahead = s.sorted.filter((o) => o.z + o.len > s.z && o.z < s.z + v * 1.3), block = ahead.find((o) => o.kind === 'head' || o.kind === 'column');
    let want = Math.round(s.x / SLIDE.lane) + 1;
    if (block?.lanes.includes(want)) want = [0, 1, 2].filter((l) => !block.lanes.includes(l)).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0];
    const tx = (want - 1) * SLIDE.lane, pad: Pad = { left: tx < s.x - 0.1, right: tx > s.x + 0.1 };
    for (const o of ahead) {
      const dz = o.z - s.z;
      if ((KINDS[o.kind].beat === 'jump' || (o.kind === 'column' && o.lanes.includes(want))) && dz > 0 && dz < v * 0.2) pad.press = true;
      if (o.kind === 'beam' && dz < v * 0.35) pad.down = true;
    }
    return pad;
  };
  /** AT THE BOTTOM (after ENG-STEPFOOT's twoBodiesHand.ts): both home, on to the low palm, from there to the other, up on to the vine, and out along the edge; every step of it a double jump */
  let air = 0, hopped = -99;
  const up = (): Pad => {
    const pair = two!.pair, walk = (x: number, near = 6): Pad => (Math.abs(x - r.p.x) < near ? {} : x > r.p.x ? { right: true } : { left: true });
    if (r.p.climbing) return { up: true };
    if (r.p.y <= B.edge + 2) return { right: true };
    const palms = two!.row.palms.map((id) => r.platforms.find((q) => q.id === id)!), at = r.p.grounded ? palms.findIndex((q) => Math.abs(r.p.y - q.y) < 4 && Math.abs(r.p.x - q.x - q.width / 2) < q.width / 2 + 12) : -1;
    air = r.p.grounded ? 0 : air + 1;
    const again = air === 11 ? { press: true } : {};
    if (!r.p.grounded) return wait < 0 ? { ...walk(palms[-wait - 1].x + palms[-wait - 1].width / 2, 12), jump: true, ...again } : { up: true, jump: true, ...again };
    const hop = (k: number): Pad => { const q = palms[k], c = q.x + q.width / 2, d = c - r.p.x; wait = -k - 1; hopped = n; return { ...(d > 0 ? { right: true } : { left: true }), press: true, jump: true }; };
    // (a real touch comes a step or two after he meant it: until then he stands, and still goes for that palm)
    if (wait < 0 && n - hopped < 5) return { ...walk(palms[-wait - 1].x + palms[-wait - 1].width / 2, 12), jump: true };
    if (wait > 0 && n - hopped < 5) return { up: true, jump: true };
    if (wait < 0) wait = 0;
    if (pair.phase !== 'holds') return walk(B.x);
    if (at < 0) { const c = palms[0].x + palms[0].width / 2; if (!pair.held(0)) return {}; return Math.abs(c - r.p.x) > 100 ? walk(c) : hop(0); }
    if (at ? pair.vine < 1 : !pair.held(1)) { wait = 0; return {}; }
    if (wait++ < after) return {};
    if (!at) return hop(1);
    wait = 1; hopped = n; return { up: true, press: true, jump: true };
  };
  const pad = (): Pad => {
    n++;
    if (two && r.p.y > M.all[M.all.length - 1].y + 200) return up();
    const run = e.slideRun;
    if (run && run.phase === 'slide') return slide(run);
    if (run && run.phase === 'hall' && r.p.x < 3300) return { right: true, press: n % 36 === 0, jump: n % 36 < 12 };
    if (run && (run.phase === 'crack' || run.phase === 'fall')) return {};
    // (from the ledge on to the first of them)
    if (!k.log.length || (k.on === 'waits' && !k.log.some((q) => q.what === 'on'))) return { right: true };
    return ride.next().value ?? {};
  };
  return { pad };
}

export interface Ride74 { /** out by the door */ out: boolean; /** s of the whole run; when he first rode on each floor; when each landing opened */ s: number; floors: number[]; opens: number[]; lost: number; /** how often */ did: Record<string, number>; at: string }
/** the whole of it, or from the first head on, till he is out along the edge */
export function ride74(set: Setting, who: Who74, whole = false, seed = 1, cap = 420, pace?: [number, number]): Ride74 {
  const r = open74(set, whole), k = headOf(r), h = hand74(r, set, who, seed, pace), e = r.e as unknown as Eng, floors: number[] = [], did: Record<string, number> = {};
  let n = 0;
  for (; n < cap * 30 && !e.exitOn; n++) { r.frame(h.pad()); if (k.log.length) for (const far = k.ball.k; floors.length <= far; ) floors.push(n / 30); }
  for (const q of k.log) did[q.what] = (did[q.what] ?? 0) + 1;
  return { out: e.exitOn, s: n / 30, floors, opens: k.log.filter((q) => q.what === 'opens').map((q) => q.t), lost: e.statHeartsLost, did, at: `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, ${k.on}, heads ${k.pair.balls.map((b) => `${b.k + 1}${b.asleep ? ' asleep' : b.bed ? ' in bed' : ''}`).join(' and ')}` };
}

/** from the floor under this vine's opening up to the floor the head left: seconds, or NaN */
export function climb74(set: Setting, vine: number): number {
  const r = open74(set), M = MARKS_74[set], v = M.vines[vine], f = M.all[v.from], low = M.all[v.from + 1], k = headOf(r), way = f.way as 1 | -1;
  // (the first floor's stopper is out once a head has rolled)
  const plug = r.platforms.find((q) => q.id === k.row.plug); if (plug) plug.broken = true;
  r.stand(low.x - (low.way || 1) * 120, low.y);
  let off = 0;
  for (let t = 0; t < 15 * 30; t++) {
    const p = r.p as unknown as { x: number; y: number; grounded: boolean; climbing: boolean; isVineSwinging: boolean };
    // (up on that floor, or on the head that has come to its edge for him)
    if ((p.grounded && Math.abs(p.y - f.y) < 4) || (k.on === 'on' && k.ball.k === v.from)) return t / 30;
    const back: Pad = way > 0 ? { left: true } : { right: true }, d = v.x - p.x;
    let pad: Pad;
    if (p.climbing || p.isVineSwinging) pad = p.y > f.y - 40 ? { up: true } : { ...back, press: off++ === 0, jump: true };
    else if (p.grounded) { off = 0; pad = Math.abs(d) < 22 ? { up: true, jump: true, press: t % 20 === 0 } : d > 0 ? { right: true } : { left: true }; }
    else pad = off ? ((p.x - f.x) * way < HEAD.open - 30 ? {} : { ...back, jump: true }) : { up: true }; // (over the floor he lets go: held on, his leaf carries him to the next vine, and up another floor)
    r.frame(pad);
  }
  return NaN;
}

/** both heads home by stand-ins (pieces/standInHeadsPiece.ts), he stands on the bottom floor: seconds till he is out along the edge, or NaN */
export function out74(set: Setting, who: Who74, seed = 1): number {
  const r = chairToy(LEVEL_74, (q) => { const L = level74Layout(q, true), B = MARKS_74[q].bottom; L.beats[1].standInHeads = [{ n: 0, x: B.x - 200, home: B.x - 330, floor: B.y }, { n: 1, x: B.x + 200, home: B.x + 330, floor: B.y }]; return L; }, set);
  const B = MARKS_74[set].bottom, two = (r.e as unknown as Eng).pieces.find((q) => q.kind === 'twoBodies') as unknown as TwoBodiesPiece, h = hand74(r, set, who, seed);
  r.stand(B.x, B.y);
  for (let t = 0; t < 60 * 30; t++) {
    if ((r.e as unknown as Eng).exitOn) return t / 30;
    r.frame(!two.pair.home(0) ? { left: true } : !two.pair.home(1) ? { right: true } : h.pad());
  }
  console.log(`not out: ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, ${two.pair.phase} palms ${two.pair.held(0)} ${two.pair.held(1)}, vine ${two.pair.vine}`);
  return NaN;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const set = (process.argv[2] ?? 'normal') as Setting, who = (process.argv[3] ?? 'sure') as Who74, [from, to] = (process.argv[5] ?? '1').split('-').map(Number);
  for (let i = from; i <= (to ?? from); i++) {
    const q = ride74(set, who, process.argv[4] === 'whole', i), d = q.did;
    console.log(`${set} ${who} ${i}: ${q.out ? 'OUT' : 'NOT OUT'} after ${q.s.toFixed(0)} s, at ${q.at}; hearts lost ${q.lost}; opened at ${q.opens.map((t) => t.toFixed(0)).join(' and ')}; changed over ${d.changes ?? 0}, met ${d.meet ?? 0}, fell between ${d.missed ?? 0}, asleep ${d.sleeps ?? 0}, wrong ends ${d.bump ?? 0}, thrown off ${d.bar ?? 0}, yawns ${d.yawn ?? 0}; floors ${q.floors.map((t) => t.toFixed(0)).join(' ')}`);
  }
  if (to === undefined) console.log(`back up by the vines (s): ${MARKS_74[set].vines.map((_, i) => climb74(set, i).toFixed(1)).join(' ')}`);
}
