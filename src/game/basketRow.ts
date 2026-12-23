/**
 * basketRow — TWO IN ONE BASKET and THE OTTERS WHO LOOK (World 6, ENG-W6BASKET): the rules, the times and the maker's checks. The running piece is in
 * pieces/basketPiece.ts, its pictures in basketArt.ts. No stage id, world number or x of its own.
 *
 *   the basket   he steps into an open one and he IS a basket: he shuffles, he cannot jump, he bumps down a ledge, he stops at the lip of a drop.
 *                Still, he is somebody's lunch. A flick up and he is out of it, jumping
 *   the look     a row of otters looks by turns, on ONE clock that starts as he comes: ears up and Dot's cheeks puff (freeze!), then the turn, then the
 *                look, then free (move!). In a look, moving or out of a basket is caught: tipped out, back to the last basket he got into, nothing lost
 *   the queue    a line of rafts, a basket on each. As a look ends, rings under the front raft; the spear takes that basket, and the whole line is drawn
 *                one raft up, him with it. He shuffles on down the line, away from it. The spear costs what gray water costs
 *   the sitter   an otter comes up through rings, misses the water and sits ON a stump, embarrassed; then flops off, at once if somebody lands beside him.
 *                He hurts nobody: he only has the place
 *
 * ONE CLOCK is the fairness: "freeze" and "move" are never within APART of each other, because the spear's rings begin the moment a look ends.
 */
import { sweepFaults, type SweepRow } from './basketLight.ts';
import type { OpenWaterRow } from './openWater.ts';
import { PHYS } from './physics.ts';
import { APART, grayAt, HIM, READ_BOX, RINGS, RISERS, placesOf, ringsTimes, type RingsRow, type RingsTimes } from './ringsUp.ts';
import { STILLNESS } from './stillness.ts';
import type { Platform } from './types.ts';

type On = 'normal' | 'easy';
/** the looks (s): ears up and cheeks out, the look, the free time after it and the least a row may give; from his coming to the first ears; how long he may
 *  still be moving (or out) once the look is on him; a sloth caught, before he is put back */
export const LOOK = {
  ears: { normal: 1, easy: 1.5 }, look: { normal: 1.2, easy: 1 }, free: { normal: 2.8, easy: 3.3 }, least: { normal: 2.2, easy: 3 }, most: 5,
  first: { normal: 1.4, easy: 1.8 }, grace: { normal: 0.2, easy: 0.4 }, tip: 1,
} as const;
/** at or under this he is still (px/s): the game's own (stillness.ts) */
export const STILL = STILLNESS.normal.speed;
/** the basket: its share of a run, how near its middle he steps in (px), the deepest ledge it bumps down, its half width and height */
export const BASKET = { speed: 0.46, in: 17, bump: 130, half: 46, tall: 80, clear: 46 } as const;
/** the otter's word as he catches him (LunchRow.caughtSay, s): the catch holds till it has been up long enough to count as read and this much more, and never
 *  longer than `most`; not read by then (another card was up), it goes, and is his to say at the next catch, `tries` in all */
export const SAID = { more: 0.6, most: 2.6, tries: 2 } as const;
/** the queue: the pull of the line (s), the quiet after it at the least (s); a raft's width (px); the fewest rafts */
export const QUEUE = { pull: 0.6, rest: { normal: 0.5, easy: 0.6 }, least: 120, most: 200, rafts: 4, /** he is this near the front (px): it is in the picture with him */ near: 330, half: RISERS.spear.half + 30 } as const;
/** the sitter (s): the leap, on the stump, the flop */
export const SIT = { leap: 0.6, sit: 1.9, flop: 0.45, half: 24, tall: 84, /** where he starts, the farthest, and the view's own limit; how long he may sit (s) */ near: 230, far: 1200, view: 620, stay: [1.5, 8] } as const;
/** an otter on an upright phone with him: this near (px across) */
export const NEAR = 200;
/** he comes this near a row and its clock starts; this far off it waits for him again (px) */
export const COMES = 60, LEAVES = 320;
/** the moments a line may wait on (direct/lay.ts Say.on) */
export const BASKET_IN = 'basket:in', BASKET_LOOKED = 'basket:looked', BASKET_CAUGHT = 'basket:caught', BASKET_BROKE = 'basket:broke', SITTER_SEEN = 'basket:sat', BASKET_ROLLED = 'basket:rolled', BASKET_GIFT = 'basket:gift';
export const BASKET_MOMENTS: readonly string[] = [BASKET_IN, BASKET_LOOKED, BASKET_CAUGHT, BASKET_BROKE, SITTER_SEEN, BASKET_ROLLED, BASKET_GIFT];

/** a place on the row's floor, or on a floor of its own */
export type Place = number | readonly [x: number, floor: number];
export interface OtterAt { x: number; floor?: number; /** he stands on a mooring post in the water, behind the rafts, this far over the row's floor (px): over the line's baskets */ post?: number; /** asleep until the row's first look, which is his and catches nobody */ sleepy?: true }
export interface QueueRow {
  /** the line of rafts: he boards at x0 */
  x0: number;
  x1: number;
  /** the rafts' tops */
  floor: number;
  /** one raft's width: what each bite pulls the line by */
  pitch: number;
  /** which end is the front, where the spear is. Unset: x0, behind him, and the line is drawn back under him. 'far': x1, ahead, and each bite draws the line and
   *  him one raft TOWARD it (twice as quick: it goes his way); the way on is up, onto a floor over the line with a basket on it, before the front */
  eats?: 'far';
}
/** the middle of the front raft (the spear's), and which way a bite draws the line: -1 back to x0, 1 on to x1 */
export const frontOf = (q: QueueRow): { x: number; way: 1 | -1 } => (q.eats === 'far' ? { x: q.x1 - q.pitch / 2, way: 1 } : { x: q.x0 + q.pitch / 2, way: -1 });
/** the floor over a line that is eaten at its far end: its top this far over the rafts (px), clear of a basket under it, begun this many rafts short of the front;
 *  and its far end: clear of the spear by this much, and no further than this from the bank past the line (a child's one jump from standing) */
export const OVERLINE = { top: [130, 175], under: 104, short: 1.5, clear: 14, leap: 170 } as const;
export interface DriftRow { /** its left edge where it lies first */ x0: number; /** its right edge where it ends */ x1: number; /** its top */ floor: number }
/** the raft that drifts: its width (px), its way (px/s), how soon it has that way on it, how long he sits still before it goes (s), home again for him who is left on the bank (times its way);
 *  the longest it may take (s) */
export const DRIFT = { w: 140, v: 150, ease: 0.6, still: 0.35, home: 1.8, most: 6.6 } as const;
export const driftMid = (d: DriftRow): { x: number; y: number } => ({ x: d.x0 + DRIFT.w / 2, y: d.floor });
export interface RollRow { /** the lip it goes over */ from: number; /** where it comes to a stop */ to: number; /** whose nose that is under: his place in the row's otters */ otter: number }
/** the roll: how fast it is off, gathers, goes at the most, and is held up at the end (px/s, px/s²); round once in so many px; a moment dizzy before the ears (s) */
export const ROLL = { v0: 90, gain: 260, most: 340, brake: 620, round: 265, dizzy: 0.45, down: [100, 420], step: 70, long: [420, 1200], nose: [90, 190] } as const;
/** somebody's lunch: he walks over (px/s), stands this far off (px), lifts the lid and lets it in, and looks round to see that nobody saw (s); no farther than this (px) */
export const GIFT = { walk: 190, off: 66, lid: 0.7, round: 1, far: 360 } as const;
export interface LunchRow {
  /** the stretch the otters watch, and its floor */
  x0: number;
  x1: number;
  floor: number;
  /** who looks, by turns */
  otters: readonly OtterAt[];
  /** the open baskets he may step into */
  at: readonly Place[];
  /** the free time between two looks (s, Normal; Easy is its share longer). Unset: LOOK.free */
  free?: number;
  /** A LONG RUN: on Normal a run from where a basket stops to the next one, or to the row's end, may be as long as leaves him DASH.left s before somebody has seen him, his real
   *  run reckoned (dashReach). While he sits at its start the view opens until the next safe place is in it. Easy keeps the plain rule: one more basket on the way */
  dash?: true;
  queue?: QueueRow;
  /** past this x his basket comes to bits, for good, and nobody on this row looks again */
  breaks?: number;
  /** one more basket shuffles by, the other way, a glow through its side (a picture only): from, to */
  passer?: readonly [from: number, to: number];
  /** the otter who catches him says this, the first time he is caught anywhere on the level with this line, once a play (the same words on each row: said once) */
  caughtSay?: string;
  /** THE RAFT THAT DRIFTS: it lies against the near bank with a basket on it (its own: not in `at`), goes once he is in it and still, passes the otters, and lies against the
   *  far bank. The stretch they watch may be a part of the way */
  drift?: DriftRow;
  /** THE ROLL: over the lip with both of them in it, down the steps, to a stop under an otter's nose, who looks straight at it. His thumb does nothing on the way */
  roll?: RollRow;
  /** INTO THE BASKET: this one of the otters (his place in the row), his look sat out, comes over, lifts the lid, hides his lunch in it, looks round, and goes: a heart, once a play */
  gift?: number;
  /** THE LIGHT THAT SHINES ONE WAY (basketLight.ts): these do not look by turns; each has a lamp that lights one side of him, then the other. No basket needed: `at` may be [] */
  sweep?: SweepRow;
  /** SHE CANNOT LOOK: Dot has her wings over her eyes, and her cheeks tell nothing any more: only the otters do. For the whole level, from this row on (true), once
   *  he is past this x, or once this moment has come (BASKET_MOMENTS) */
  blind?: true | number | string;
}
export interface SitRow {
  /** where his rings are, in gray water */
  from: number;
  /** the stump he lands on (an x on it) */
  stump: number;
  /** again and again, this often (s, Normal). Unset: once, and he is not seen again */
  every?: number;
  /** his rings begin when he who comes is this near them (px; unset 230, what an upright phone shows ahead). A runner is past 230 before anybody has landed. Set (1,050
   *  is good), he leaps only once they fit one picture, however slowly somebody comes, and the view eases wider to hold the two of them until he is by */
  near?: number;
  /** how long he sits there (s; unset SIT.sit) */
  stay?: number;
}

/** ASLEEP ON HIS BACK: afloat on clear water, a clam on his chest that goes up and down as he breathes; or, with a `floor`, on dry ground. He never wakes. A
 *  picture: he hurts nobody, and is no floor. A PETAL may lie on a dry one's nose: it lifts as he breathes out, it flutters as somebody goes by, and a HOP near
 *  him lifts it off: it flies to him who hopped, a petal like any other. One eye opens, looks at him, and shuts; he rubs his nose, and snores on */
export interface NapRow { /** his middle */ x: number; /** which way his head is; unset -1, left */ face?: 1 | -1; /** the dry ground he lies on */ floor?: number; petal?: true }
/** (px, s) `nose`: the petal, this far out from his middle to the side his head is, and up. `reach`: a hop this near it, his feet `over` this high, takes it. `lift`: his breath under it. `eye`, `rub`: from so long after, for so long */
export const NAP = { half: 66, breath: 3.2, nose: { x: 39, y: 60 }, lift: 12, reach: 62, over: 34, room: 200, eye: [0.25, 1.5], rub: [2, 1.6] } as const;
/** the petal is off his nose: the moment a line may wait for */
export const NAP_PETAL = 'nap:petal';
export const noseOf = (q: NapRow): { x: number; y: number } => ({ x: q.x + (q.face ?? -1) * NAP.nose.x, y: q.floor! - NAP.nose.y });
/** how far his breath has the petal up, 0 to 1: down as he breathes in, up as he breathes out */
export const breathUp = (t: number): number => { const u = ((t / NAP.breath) % 1 + 1) % 1; return u < 0.45 ? 0 : Math.sin(((u - 0.45) / 0.55) * Math.PI); };
export function napFaults(naps: readonly NapRow[], water: readonly OpenWaterRow[], platforms: readonly Platform[]): string[] {
  const bad: string[] = [];
  naps.forEach((q, i) => {
    const name = `the otter asleep at x ${q.x}`;
    if (naps.slice(i + 1).some((o) => Math.abs(o.x - q.x) < 2 * NAP.half + 20)) bad.push(`${name}: another sleeps on top of him`);
    if (q.floor !== undefined) {
      const y = q.floor, solid = platforms.filter((p) => !p.broken && !p.bed && p.type === 'solid');
      if (![-NAP.half, 0, NAP.half].every((d) => solid.some((p) => p.y === y && q.x + d >= p.x && q.x + d <= p.x + p.width))) bad.push(`${name}: no dry ground at ${y}, ${2 * NAP.half} px wide, to lie on`);
      if (platforms.some((p) => !p.broken && p.x < q.x + NAP.half && p.x + p.width > q.x - NAP.half && p.y < y && p.y + p.height > y - NAP.room)) bad.push(`${name}: something stands on him, or less than ${NAP.room} px over him: nobody can hop there`);
      if (water.some((r) => q.x > r.x0 && q.x < r.x1 && r.y < y)) bad.push(`${name}: his floor is under water`);
      return;
    }
    if (q.petal) bad.push(`${name}: a petal lies only on the nose of one on dry ground (floor)`);
    const w = water.find((r) => r.kind === 'clear' && q.x - NAP.half - 14 >= r.x0 && q.x + NAP.half + 14 <= r.x1);
    if (!w) { bad.push(`${name}: no clear water ${2 * (NAP.half + 14)} px wide to float on`); return; }
    if (w.roots?.some((r) => r.x1 > q.x - NAP.half - 14 && r.x0 < q.x + NAP.half + 14) || platforms.some((p) => !p.broken && p.x < q.x + NAP.half && p.x + p.width > q.x - NAP.half && p.y < w.y + 40 && p.y + p.height > w.y - 70)) bad.push(`${name}: something stands in the water there, or hangs on his nose`);
  });
  return bad;
}

/** a post stands this high over the row's floor (px) */
export const POST = { least: 40, most: 110 } as const;
/** an otter's feet */
export const feetOf = (o: OtterAt, floor: number): number => (o.floor ?? floor) - (o.post ?? 0);
export const placeOf = (p: Place, floor: number): { x: number; y: number } => (typeof p === 'number' ? { x: p, y: floor } : { x: p[0], y: p[1] });
export interface LookTimes { ears: number; look: number; free: number; first: number; grace: number }
export function lookTimes(row: Pick<LunchRow, 'free' | 'queue'>, easy: boolean): LookTimes {
  const s: On = easy ? 'easy' : 'normal', k = LOOK.free.easy / LOOK.free.normal;
  const free = Math.max(row.free !== undefined ? row.free * (easy ? k : 1) : LOOK.free[s], row.queue ? queueNeeds(easy) : 0);
  return { ears: LOOK.ears[s], look: LOOK.look[s], free, first: LOOK.first[s], grace: LOOK.grace[s] };
}
/** a long run (s): what must be left over by this careful sum (by the clock it is 0.5: measured on 6-5, 750 px, ruled by the lead 12-23), a late thumb, his start out of a stand; the share of a full run his hops leave him; the view's own cap (Pokey still 39 css px
 *  tall on an upright phone), and how near its start he sits when it opens (px) */
export const DASH = { left: 0.2, thumb: 0.2, start: 0.25, share: 0.96, wide: 1.98, near: 240, /** the picture goes this far past the next basket, or past the stretch's end where a flag may stand (px, and the view's own 40) */ past: 35 } as const;
/** the free time is his, and the ears, and the grace: what is left of them after a run of so many px (s); and the longest run there may be (px) */
export const dashSpare = (t: LookTimes, px: number): number => t.free + t.ears + t.grace - DASH.thumb - DASH.start - px / (PHYS.maxRun * DASH.share);
export const dashReach = (t: LookTimes): number => Math.floor(dashSpare(t, DASH.left * PHYS.maxRun * DASH.share) * PHYS.maxRun * DASH.share);
/** from where a basket stops, out and into the next one between two looks: a run, and half a second to see it is time */
export const plainReach = (t: LookTimes): number => Math.round((t.free - 0.9) * PHYS.maxRun * 0.9);
/** the runs out of cover on a row, in order: from where a basket stops to the next basket, or (`end`) to the end of the stretch */
export function runsOf(r: LunchRow, platforms: readonly Platform[]): Array<{ from: { x: number; y: number }; to: { x: number; y: number }; end?: true }> {
  const at = r.at.map((p) => placeOf(p, r.floor)).sort((a, b) => a.x - b.x), out: ReturnType<typeof runsOf> = [], last = r.breaks !== undefined ? Math.min(r.x1, r.breaks) : r.x1;
  for (let b = at[0], k = 0; b && k < 40; k++) {
    const from = shuffleEnd(platforms, b.x, b.y, 1, last);
    if (from.x >= last - 12) break;
    const next = at.find((q) => q.x > from.x + 6);
    out.push({ from, to: next ?? { x: r.x1, y: floorUnder(platforms, r.x1, from.y - 200, 500)?.y ?? from.y }, ...(next ? {} : { end: true as const }) });
    if (!next) break;
    b = next;
  }
  return out;
}
/** the spear on the queue: the same rings as everywhere (ringsUp.ts) */
export const spearTimes = (easy: boolean): RingsTimes => ringsTimes({ at: 0, up: 'spear' }, easy);
/** the least free time a queue's own business takes: rings, the spear, the pull, a breath */
export const queueNeeds = (easy: boolean): number => { const t = spearTimes(easy); return t.rings + t.up + QUEUE.pull + QUEUE.rest[easy ? 'easy' : 'normal']; };

export type LookPhase = 'free' | 'ears' | 'look';
/** `c` seconds on a row's clock (0: he has just come): what they do, how long they have done it, how far through (0..1), and which look it is or will be next */
export function lookAt(c: number, t: LookTimes): { phase: LookPhase; s: number; u: number; n: number; /** seconds of `free` since the last look (under 0: there was none) */ since: number } {
  if (c < t.first) return { phase: 'free', s: c, u: c / t.first, n: 0, since: -1 };
  const every = t.ears + t.look + t.free, q = (c - t.first) % every, n = Math.floor((c - t.first) / every);
  if (q < t.ears) return { phase: 'ears', s: q, u: q / t.ears, n, since: -1 };
  if (q < t.ears + t.look) return { phase: 'look', s: q - t.ears, u: (q - t.ears) / t.look, n, since: -1 };
  const s = q - t.ears - t.look;
  return { phase: 'free', s, u: s / t.free, n: n + 1, since: s };
}

/** the line's pull `since` seconds after a look ended: 0 before, 1 once the line has come up a raft */
export function pullAt(since: number, easy: boolean): number {
  const t = spearTimes(easy), u = (since - t.rings - t.up) / QUEUE.pull;
  return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
}

export type SitPhase = 'quiet' | 'rings' | 'leap' | 'sit' | 'flop' | 'done';
/** `c` seconds after a sitter's rings began */
export function sitAt(c: number, rings: number, stay: number = SIT.sit): { phase: SitPhase; u: number } {
  if (c < 0) return { phase: 'quiet', u: 0 };
  let q = c;
  for (const [phase, d] of [['rings', rings], ['leap', SIT.leap], ['sit', stay], ['flop', SIT.flop]] as const) { if (q < d) return { phase, u: q / d }; q -= d; }
  return { phase: 'done', u: 1 };
}
/** the leap onto the stump and the flop back: his feet, `u` through */
export function sitArc(row: SitRow, water: number, top: number, phase: 'leap' | 'flop', u: number): { x: number; y: number } {
  const v = phase === 'leap' ? u : 1 - u, high = phase === 'leap' ? 128 : 40;
  return { x: row.from + (row.stump - row.from) * v, y: water + 60 + (top - water - 60) * v - high * 4 * v * (1 - v) };
}

/** two floors this near (px each side of him) are one */
const CRACK = 3;
/** the floor a basket stands or shuffles on at x: a top within `down` px under y (and none over it) */
export function floorUnder(platforms: readonly Platform[], x: number, y: number, down: number): Platform | undefined {
  let best: Platform | undefined;
  for (const p of platforms) if (!p.broken && !p.bed && p.type !== 'bouncy' && x >= p.x && x <= p.x + p.width && p.y >= y - 5 && p.y <= y + down && (!best || p.y < best.y)) best = p;
  if (best) return best;
  // (a crack between two floors at one height is no drop: a raft come to rest, two beats' floors that do not quite meet. DIRECT-65: he was held at one)
  const at = (p: Platform) => !p.broken && !p.bed && p.type !== 'bouncy' && p.y >= y - 5 && p.y <= y + down, L = platforms.find((p) => at(p) && x > p.x + p.width && x - p.x - p.width <= CRACK), R = L && platforms.find((p) => at(p) && x < p.x && p.x - x <= CRACK && Math.abs(p.y - L.y) < 7);
  return R && (L!.y < R.y ? L : R);
}
/** the rafts of each queue, as the one floor he stands on: it never moves (the line's pictures do, and carry him), never a ledge he is put back on (art 'kit') */
export const RAFT_DEEP = 40;
const raftOf = (id: number, x: number, y: number, width: number): Platform => ({ id, x, y, width, height: RAFT_DEEP, type: 'solid', style: 'log', art: 'kit' }) as Platform;
export const layQueues = (rows: readonly LunchRow[], id: () => number): Platform[] => rows.flatMap((r) => [...(r.queue ? [raftOf(id(), r.queue.x0, r.queue.floor, r.queue.x1 - r.queue.x0)] : []), ...(r.drift ? [raftOf(id(), r.drift.x0, r.drift.floor, DRIFT.w)] : [])]);
/** the raft that drifts as the floor he can count on: the whole of its way (levelCheck.ts, tools/inspect/route.ts, as neighbours.ts neighbourView). The stage itself, untouched, where none is laid */
export function driftView<S extends { lunch?: LunchRow[]; platforms: Platform[] }>(stage: S): S {
  const ways = (stage.lunch ?? []).flatMap((r) => (r.drift ? [r.drift] : []));
  if (!ways.length) return stage;
  return { ...stage, platforms: stage.platforms.map((p) => { const d = p.art === 'kit' && p.width === DRIFT.w ? ways.find((q) => Math.abs(q.x0 - p.x) < 1 && Math.abs(q.floor - p.y) < 1) : undefined; return d ? { ...p, width: d.x1 - d.x0 } : p; }) };
}
/** how far a basket put down at (x, y) shuffles, going `dir`, before a drop too deep or a step up stops it */
export function shuffleEnd(platforms: readonly Platform[], x: number, y: number, dir: 1 | -1, limit: number): { x: number; y: number } {
  let at = x, feet = y;
  while ((limit - at) * dir > 0) {
    const nx = at + dir * 6;
    if (platforms.some((p) => !p.broken && p.type === 'solid' && nx > p.x && nx < p.x + p.width && p.y < feet - 5 && p.y + p.height > feet - BASKET.tall)) break;
    const f = floorUnder(platforms, nx, feet, BASKET.bump);
    if (!f) break;
    at = nx; feet = f.y;
  }
  return { x: at, y: feet };
}

/** what is wrong with a stage's basket rows, in words (direct/lay.ts throws them); [] when they are right. Judged on the setting it is laid for */
export function basketFaults(rows: readonly LunchRow[], sits: readonly SitRow[], rings: readonly RingsRow[], water: readonly OpenWaterRow[], platforms: readonly Platform[], easy: boolean, flags: ReadonlyArray<{ x: number; y: number }> = []): string[] {
  const bad: string[] = [], s: On = easy ? 'easy' : 'normal', on = easy ? 'Easy' : 'Normal', apart = APART[s];
  const stands = (x: number, y: number, room: number) => platforms.some((p) => p.type === 'solid' && !p.broken && !p.bed && Math.abs(p.y - y) < 2 && x - room >= p.x && x + room <= p.x + p.width);
  const s2 = (n: number) => `${+n.toFixed(2)} s`;
  rows.forEach((r, i) => {
    const name = `the baskets at x ${r.x0}-${r.x1}`;
    if (!(r.x1 - r.x0 >= 200)) { bad.push(`${name}: a watched stretch is 200 px or longer`); return; }
    for (const q of rows.slice(i + 1)) if (q.x0 - LEAVES < r.x1 && q.x1 + LEAVES > r.x0) bad.push(`${name} and those at x ${q.x0}-${q.x1} are under ${LEAVES} px apart: two clocks on him at once`);
    if (r.caughtSay !== undefined && !(r.caughtSay.trim().length > 0 && r.caughtSay.length <= 60)) bad.push(`${name}: what the otter says who catches him: 1 to 60 letters`);
    if (typeof r.blind === 'string' && !BASKET_MOMENTS.includes(r.blind)) bad.push(`${name}: Dot covers her eyes at '${r.blind}', which nothing says: ${BASKET_MOMENTS.join(', ')}`);
    if (r.free !== undefined && !(r.free >= LOOK.least.normal && r.free <= LOOK.most)) bad.push(`${name}: ${s2(r.free)} free between looks: ${LOOK.least.normal} to ${LOOK.most}`);
    if (r.sweep) {
      for (const o of r.otters) if (!stands(o.x, o.floor ?? r.floor, 20)) bad.push(`${name}: the otter at x ${o.x} stands on nothing at y ${o.floor ?? r.floor}`);
      if (r.queue || r.breaks !== undefined || r.passer) bad.push(`${name}: a light that shines one way, and a queue, a lid that breaks or another basket: one thing at a time`);
      if (!r.otters.length) bad.push(`${name}: nobody looks`);
      bad.push(...sweepFaults(name, r.sweep, r.otters.map((o) => o.x), r.x0, r.x1, easy));
      for (const f of flags) if (f.x > r.x0 + 40 && f.x < r.x1 && Math.abs(f.y - r.floor) < 320) bad.push(`${name}: a flag at x ${f.x} inside it: he would come back in the light. Before it, or past its end`);
      return;
    }
    const t = lookTimes(r, easy);
    // ("freeze" is the ears, "move" is the look's end; with a queue its rings begin with the look's end, so they are one)
    if (t.ears + t.look < apart || t.free < Math.max(apart, LOOK.least[s]) - 1e-6) bad.push(`${name}: on ${on} "freeze" and "move" come within ${apart} s of each other`);
    if (!r.otters.length) bad.push(`${name}: nobody looks`);
    for (const o of r.otters) {
      if (o.post !== undefined) {
        if (!grayAt(water, o.x, 20)) bad.push(`${name}: the otter at x ${o.x} is on a post with no water round it`);
        if (!(o.post >= POST.least && o.post <= POST.most)) bad.push(`${name}: the post at x ${o.x} stands ${o.post} px over the floor: ${POST.least} to ${POST.most}`);
      } else if (!stands(o.x, o.floor ?? r.floor, 20)) bad.push(`${name}: the otter at x ${o.x} stands on nothing at y ${o.floor ?? r.floor}`);
      if (Math.abs((o.floor ?? r.floor) - r.floor) > READ_BOX.h - 200) bad.push(`${name}: the otter at x ${o.x} is off an upright phone, ${Math.abs((o.floor ?? r.floor) - r.floor)} px over or under him`);
    }
    for (let x = r.x0; r.otters.length && x <= r.x1; x += 20) if (!r.otters.some((o) => Math.abs(o.x - x) <= NEAR)) { bad.push(`${name}: at x ${x} no otter is within ${NEAR} px: he would be seen by somebody he cannot see`); break; }
    if (r.otters.filter((o) => o.sleepy).length > 1) bad.push(`${name}: one sleepy otter, not more`);
    // (his is the first look: where a sloth who has just come is, a shuffle into the stretch, he must be on the screen)
    for (const o of r.otters) if (o.sleepy && !(o.x >= r.x0 && o.x <= r.x0 + NEAR + 40)) bad.push(`${name}: the sleepy one, at x ${o.x}, has the first look: within ${NEAR + 40} px of the stretch's start, or it is over before he sees him`);
    if (r.gift !== undefined && !r.otters[r.gift]) bad.push(`${name}: otter ${r.gift} hides his lunch, and there are ${r.otters.length}`);
    else if (r.gift !== undefined && r.otters[r.gift].post !== undefined) bad.push(`${name}: the one who hides his lunch stands on a post: he cannot come over`);
    if (r.drift) {
      const d = r.drift, raft = `${name}: the raft at x ${d.x0}-${d.x1}`, w = grayAt(water, (d.x0 + d.x1) / 2, 40), secs = (d.x1 - d.x0 - DRIFT.w) / DRIFT.v + DRIFT.ease;
      const bank = (x: number) => platforms.some((p) => p.type === 'solid' && !p.broken && !p.bed && x > p.x && x < p.x + p.width && Math.abs(p.y - d.floor) < 7 && p.width !== DRIFT.w);
      if (r.queue || r.breaks !== undefined || r.passer) bad.push(`${raft}: and a queue, a lid that breaks or another basket: one thing at a time`);
      if (!w || w.x0 > d.x0 + 1 || w.x1 < d.x1 - 1) bad.push(`${raft}: no gray water under all of its way`);
      else if (!(w.y - d.floor >= 14 && w.y - d.floor <= 40)) bad.push(`${raft}: its top stands ${w.y - d.floor} px over the water: 14 to 40`);
      if (!bank(d.x0 - 12) || !bank(d.x1 + 12)) bad.push(`${raft}: no bank level with it at ${bank(d.x0 - 12) ? 'its far end' : 'its near end'}`);
      if (!(secs >= 3 && secs <= DRIFT.most)) bad.push(`${raft}: ${secs.toFixed(1)} s across: 3 to ${DRIFT.most}`);
      if (platforms.some((p) => p.type === 'solid' && !p.broken && !p.bed && p.art !== 'kit' && p.x < d.x1 - 2 && p.x + p.width > d.x0 + 2 && p.y < d.floor + RAFT_DEEP && p.y + p.height > d.floor - BASKET.tall - 30)) bad.push(`${raft}: something stands in its way`);
      if (!(r.x0 >= d.x0 - 12 && r.x0 < d.x1 - DRIFT.w && r.x1 > d.x0 + DRIFT.w && r.x1 <= d.x1 + 300)) bad.push(`${raft}: they watch x ${r.x0}-${r.x1}: from x ${d.x0 - 12} on, to x ${d.x1 + 300} at the most`);
      for (const p of r.at) if (!stands(placeOf(p, r.floor).x, placeOf(p, r.floor).y, 34)) bad.push(`${name}: the basket at x ${placeOf(p, r.floor).x} has no floor under all of it`);
      return;
    }
    const at = r.at.map((p) => placeOf(p, r.floor)).sort((a, b) => a.x - b.x);
    if (!at.length) { bad.push(`${name}: no basket`); return; }
    for (const b of at) if (!stands(b.x, b.y, 34)) bad.push(`${name}: the basket at x ${b.x} has no floor under all of it at y ${b.y}`);
    // (he can be hidden before the first look: a basket just before the stretch, never one he finds already watched)
    if (!(at[0].x < r.x0 && at[0].x > r.x0 - 300)) bad.push(`${name}: its first basket stands before the stretch and within 300 px of it, not at x ${at[0].x}`);
    if (r.roll) {
      const { from, to, otter } = r.roll, roll = `${name}: the roll from x ${from} to ${to}`, top = (x: number) => floorUnder(platforms, x, r.floor - 260, 700)?.y ?? NaN, o = r.otters[otter];
      if (!(to - from >= ROLL.long[0] && to - from <= ROLL.long[1])) bad.push(`${roll}: ${to - from} px long: ${ROLL.long[0]} to ${ROLL.long[1]}`);
      let y = top(from - 20);
      const y0 = y;
      for (let x = from - 10; x <= to + 60; x += 10) { const n = top(x); if (!(n >= y - 1 && n <= y + ROLL.step)) { bad.push(`${roll}: at x ${x} the ground ${Number.isNaN(n) ? 'stops' : `goes ${n < y ? `up ${Math.round(y - n)}` : `down ${Math.round(n - y)}`} px`}: level, or a step down of ${ROLL.step} at the most, all the way and 60 px past the stop`); break; } y = n; }
      if (!(y - y0 >= ROLL.down[0] && y - y0 <= ROLL.down[1])) bad.push(`${roll}: ${Math.round(y - y0)} px down in all: ${ROLL.down[0]} to ${ROLL.down[1]}`);
      if (!at.some((b) => b.x < from - 40 && b.x > from - 300)) bad.push(`${roll}: no basket within 300 px before the lip`);
      if (!o || !(o.x - to >= ROLL.nose[0] && o.x - to <= ROLL.nose[1])) bad.push(`${roll}: its otter stands ${o ? `${o.x - to} px past the stop` : 'nowhere'}: ${ROLL.nose[0]} to ${ROLL.nose[1]}`);
      if (!(from >= r.x0 - 60 && to <= r.x1)) bad.push(`${roll} is not in the stretch they watch`);
    }
    const long = !!r.dash && !easy, reach = long ? dashReach(t) : plainReach(t);
    if (r.dash && (r.queue || r.roll)) bad.push(`${name}: a long run, and a queue or a roll: one thing at a time`);
    for (const { from, to, end } of runsOf(r, platforms)) if (to.x - from.x > reach) { bad.push(`${name}: his basket stops at x ${Math.round(from.x)} and ${end ? `the stretch ends ${Math.round(to.x - from.x)} px on` : `the next one is ${Math.round(to.x - from.x)} px on`}: over ${reach}, ${long ? `which leaves him ${DASH.left} s` : 'further than he gets between two looks'} on ${on}`); break; }
    // (a flag in the stretch: he comes back watched, with nothing on)
    for (const f of flags) if (f.x > r.x0 && f.x < r.x1 && Math.abs(f.y - r.floor) < 320) bad.push(`${name}: a flag at x ${f.x} inside it: he would come back watched, with no basket on. Before the first basket, or past the end`);
    if (r.breaks !== undefined && !(r.breaks > r.x0 && r.breaks <= r.x1)) bad.push(`${name}: it breaks at x ${r.breaks}, not in the stretch`);
    if (r.passer) for (const x of r.passer) if (!floorUnder(platforms, x, r.floor, BASKET.bump)) bad.push(`${name}: the other basket has no floor at x ${x}`);
    const q = r.queue;
    if (!q) return;
    const line = `the queue at x ${q.x0}-${q.x1}`, n = (q.x1 - q.x0) / q.pitch;
    if (!(q.pitch >= QUEUE.least && q.pitch <= QUEUE.most)) bad.push(`${line}: a raft ${q.pitch} px wide: ${QUEUE.least} to ${QUEUE.most}`);
    else if (Math.abs(n - Math.round(n)) > 1e-6 || n < QUEUE.rafts) bad.push(`${line}: ${+n.toFixed(2)} rafts: a whole number, ${QUEUE.rafts} or more`);
    if (q.x0 < r.x0 || q.x1 > r.x1) bad.push(`${line} is not all inside the stretch the otters watch`);
    // (what he gains on the line in one round, taking half a second to see he may move: over a third more than it pulls him back)
    const gain = (t.free - 0.5) * PHYS.maxRun * BASKET.speed;
    if (!q.eats && gain < q.pitch * 1.34) bad.push(`${line}: a round pulls him back ${q.pitch} px and he shuffles ${Math.round(gain)}: too little left to get on by`);
    const w = grayAt(water, frontOf(q).x, QUEUE.half);
    if (!w || w.x0 > q.x0 + 1 || w.x1 < q.x1 - 1) bad.push(`${line}: no gray water under all of it`);
    else if (!(w.y - q.floor >= 14 && w.y - q.floor <= 40)) bad.push(`${line}: the rafts' tops stand ${w.y - q.floor} px over the water: 14 to 40`);
    const far = floorUnder(platforms, q.x1 + 20, q.floor, BASKET.bump), near = platforms.find((p) => p.type === 'solid' && q.x0 - 20 >= p.x && q.x0 - 20 <= p.x + p.width && p.y <= q.floor && p.y >= q.floor - BASKET.bump);
    if (!q.eats && !far) bad.push(`${line}: no floor level with it, or a bump down, past its far end: a basket cannot climb`);
    if (q.eats) {
      const last = q.x1 - OVERLINE.short * q.pitch, up = platforms.find((p) => p.type === 'solid' && !p.broken && p.x > q.x0 + q.pitch && p.x < last && q.floor - p.y >= OVERLINE.top[0] && q.floor - p.y <= OVERLINE.top[1]);
      if (!up) bad.push(`${line} is eaten at its far end: no floor ${OVERLINE.top[0]} to ${OVERLINE.top[1]} px over it to get up onto before x ${Math.round(last)}`);
      else {
        if (q.floor - up.y - up.height < OVERLINE.under) bad.push(`${line}: the floor over it leaves ${Math.round(q.floor - up.y - up.height)} px under it: ${OVERLINE.under}, or his basket does not pass`);
        const end = up.x + up.width;
        if (end > frontOf(q).x - QUEUE.half - OVERLINE.clear) bad.push(`${line}: the floor over it ends at x ${Math.round(end)}, over the spear: at most x ${Math.floor(frontOf(q).x - QUEUE.half - OVERLINE.clear)}`);
        if (q.x1 - end > OVERLINE.leap) bad.push(`${line}: from the floor over it to the bank is ${Math.round(q.x1 - end)} px: ${OVERLINE.leap} at most, or he comes down where the spear does`);
        if (!at.some((b) => Math.abs(b.y - up.y) < 4 && b.x > up.x && b.x < up.x + up.width)) bad.push(`${line}: no basket on the floor over it: he is watched up there too`);
      }
    }
    if (!near) bad.push(`${line}: nothing to board it from`);
    if (!at.some((b) => b.x < q.x0 && b.x > q.x0 - 260)) bad.push(`${line}: no basket to board it in within 260 px of it, where he can read it from`);
    for (const g of rings) for (const x of typeof g.at === 'string' ? [g.x0!, g.x1!] : placesOf(g)) if (x > q.x0 - 60 && x < q.x1 + 60) bad.push(`${line} comes on the spot of the rings at x ${x} (${g.up}): two warnings on one spot, on clocks of their own`);
  });
  sits.forEach((q, i) => {
    const name = `the otter who sits (rings at x ${q.from}, stump at x ${q.stump})`, w = grayAt(water, q.from, 30);
    const top = platforms.find((p) => p.type === 'solid' && !p.broken && !p.bed && q.stump - 30 >= p.x && q.stump + 30 <= p.x + p.width && w && p.y < w.y && p.y > w.y - 160);
    if (!w) bad.push(`${name}: no gray water there to come up through`);
    else if (!top) bad.push(`${name}: no stump there to sit on (60 px of it round x ${q.stump})`);
    const d = Math.abs(q.stump - q.from);
    if (!(d >= 50 && d <= 230)) bad.push(`${name}: he leaps ${d} px: 50 to 230`);
    if (top && w) {
      // (a dry place that is not his stump, to read the rings and the stone from, on an upright phone)
      const ok = platforms.some((p) => p !== top && p.type === 'solid' && !p.broken && !p.bed && p.y < w.y && [p.x + 24, p.x + p.width - 24].some((x) => x > p.x && x < p.x + p.width && Math.max(x, q.stump, q.from) - Math.min(x, q.stump, q.from) <= READ_BOX.w - 70));
      if (!ok) bad.push(`${name}: no dry place to read it from inside ${READ_BOX.w} px, what an upright phone shows`);
    }
    const least = LOOK.look.normal + RINGS.rings * RINGS.easy + SIT.leap + (q.stay ?? SIT.sit) + SIT.flop;
    if (q.near !== undefined && !(q.near >= SIT.near && q.near <= SIT.far)) bad.push(`${name}: he starts ${q.near} px off: ${SIT.near} to ${SIT.far}`);
    if (q.stay !== undefined && !(q.stay >= SIT.stay[0] && q.stay <= SIT.stay[1])) bad.push(`${name}: he sits ${q.stay} s: ${SIT.stay[0]} to ${SIT.stay[1]}`);
    if (q.every !== undefined && q.every < least) bad.push(`${name}: every ${q.every} s: ${least.toFixed(1)} or more, or there is no time to cross`);
    const lo = Math.min(q.from, q.stump) - SIT.half - HIM.half - 30, hi = Math.max(q.from, q.stump) + SIT.half + HIM.half + 30;
    for (const g of rings) for (const x of typeof g.at === 'string' ? [g.x0!, g.x1!] : placesOf(g)) if (x > lo && x < hi) bad.push(`${name} comes on the spot of the rings at x ${x} (${g.up}): two warnings on one spot, on clocks of their own`);
    for (const o of sits.slice(i + 1)) if (Math.max(o.from, o.stump) > lo && Math.min(o.from, o.stump) < hi) bad.push(`${name} comes on the spot of the one at x ${o.from}`);
  });
  return bad;
}
