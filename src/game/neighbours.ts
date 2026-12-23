/**
 * neighbours — THE NEIGHBOURS (World 6, ENG-W6HERD): a manatee, her calf, turtles, a heron, caimans, whose backs he stands on. They are the
 * people who live in this water, slow and kind; nothing here hurts him by itself. A miss costs what the water under it costs (openWater.ts).
 *   how it holds    `hold`: so long with him on it, the last second of it a shiver and bubbles at the nose, then it goes under and comes up again.
 *                   Unset: it never sinks. The count runs ONLY while he stands on it: nothing here sinks on a clock of its own
 *   how it carries  still; `to`: slowly there and back; `to` with `ride`: it sets off once he is on, waits at the far end, and comes back for him
 *   the heron       its head is down by the water: he steps on, up it goes, and off he gets high; it comes down again when he has left
 *   the caiman      its back is a floor and so is its shut mouth. One that `yawns` (as he comes near, or once he is on its back) opens wide, slowly:
 *                   that end is no floor then. One in the mouth is spat out; one on it as it opens slides down onto its back
 * THE HERD: a line of big backs that sets off when he steps on the first. The gap to the next one never changes, because they all stroll together,
 * and two are always up ahead of him: the next is always already there. A line ends under an arch he hangs from (as long as he likes: the next line
 * swims up under him, two go by, and the one after them stops there and waits: the two are his next) or at the far bank. The last back of a line only starts to count once she has brought him there.
 * THE GREAT BREATH: a manatee who has one breathes slowly IN while he stands on her, about a second, then OUT: it lifts him off her back, and his open
 * leaf up over her, to a bank no jump reaches. She breathes again while he is there, and she never sinks.
 * THE YAWN is for joy: pieces/neighboursPiece.ts.
 * A level lays rows (direct/lay.ts Beat.neighbours, Beat.herds). The rules and the times here; the piece in pieces/neighboursPiece.ts, its pictures in
 * neighboursArt.ts. No stage id, world number or x of its own.
 */
import { HERON_TOP } from './heronTop.ts';
import type { OpenWaterRow } from './openWater.ts';
import { DOUBLE_RISE, FORGIVE } from './physics.ts';
import { HAND_REACH, ROOT_SPEED, ROPE_RISE } from './rope.ts';
import type { Platform, Rope } from './types.ts';

export type Who = 'manatee' | 'calf' | 'turtle' | 'heron' | 'caiman';
/** each one: how wide its back is to stand on (px), how far it stands over the water, and what is its own: the heron's `high`, the caiman's `head` */
export const WHO: Record<Who, { w: number; up: number; high?: number; head?: number }> = {
  manatee: { w: 156, up: 26 },
  calf: { w: 100, up: 20 },
  turtle: { w: 108, up: 28 },
  heron: { w: 78, up: 24, high: 226 },
  caiman: { w: 124, up: 30, head: 72 },
};
/**
 * THE HERON'S FLOOR is what is painted. Its head is drawn `big` times the sheet's size (it carries him), and from the middle of it the floor goes `bill` px toward the
 * bill's tip and `nape` px toward the back of its neck: the engine holds him with his middle 12 px past a floor's end (15 on Easy), so his middle never leaves the
 * paint; and as high under him as the paint is there (heronTop). `mid`: the middle of the head lies this far toward the nape from its row's x (the ledge it lifts him to
 * is one hop off). `w` above is the room it takes. (It was one flat line as wide as that, at the crown's height: he stood 10 px over the bill, and on air behind the crown.)
 */
export const HERON_FLOOR = { big: 1.3, mid: 8, bill: 37, nape: 20 } as const;
/** how far under the crown the paint of its head begins, `dx` px from its row's x toward the nape (toward the bill: under 0); `wide`: its yawn's picture */
export function heronTop(dx: number, wide = false): number {
  const t = HERON_TOP[wide ? 'wide' : 'calm'], k = HERON_FLOOR.big, u = Math.max(0, Math.min(t.y.length - 1, ((dx - HERON_FLOOR.mid) / k - t.x0) / HERON_TOP.step)), i = Math.min(t.y.length - 2, Math.floor(u));
  return (t.y[i] + (t.y[i + 1] - t.y[i]) * (u - i)) * k;
}
/** the ends of the floor on a heron's head, over its x */
export const heronEnds = (f: 1 | -1): readonly [number, number] => (f < 0 ? [HERON_FLOOR.mid - HERON_FLOOR.bill, HERON_FLOOR.mid + HERON_FLOOR.nape] : [-HERON_FLOOR.mid - HERON_FLOOR.nape, HERON_FLOOR.bill - HERON_FLOOR.mid]);
/** a back is this deep to a swimmer (px): he climbs out onto it, or swims under */
export const BACK_DEEP = 40;

/** the times (s): how long before it goes under it says so, Easy's share of a hold and of that second; going down, down there, coming up */
export const HOLD = { warn: 1, easy: 1.4, sink: 0.7, under: 0.9, easyUnder: 0.6, rise: 0.7, least: 2.2, most: 9 } as const;
/** under, its back is this far down (px); no floor once it is this far under the water's top (his feet are in it then), nor before it is this near it */
export const DEEP = 74, WET = 14;
/** how far she settles through her warning (px) */
export const SETTLE = 7;
/** there and back: its speed (px/s), and how long it waits at each end; and never longer away than this (s) */
export const DRIFT = { speed: 46, least: 20, most: 80, wait: 1.1, away: 5 } as const;
/** a ride: it sets off this long after he is on (s), its speed; he has left this long and it goes under and comes back for him */
export const RIDE_ON = { after: 0.35, speed: 90, least: 40, most: 150, acc: 130, left: 0.9 } as const;
/** the heron: a blink, then up; how long he is off it before it comes down; down (s) */
export const HERON = { after: 0.4, lift: 1.15, left: 0.8, lower: 0.95 } as const;
/** the caiman's yawn (s): its eyes squeeze shut first, then slowly wide; it stays wide while he is near, and shuts. A foot in it: he is tossed up and away (px/s) */
export const GAPE = { tell: 1, easyTell: 1.5, open: 0.9, shut: 0.7, no: 0.3, near: 250, toss: 330, away: 170 } as const;
/** the great breath (s): after he is on her, in (the FIRST one long and deep: time to see it, and to be told), out, and still again; how fast it lifts him off her back (px/s); its column, from behind the middle of her back to past her nose (px).
 *  `nose`: her head is a floor too: who comes down short of the bank comes down on her, and she breathes again */
export const BREATH = { after: 0.5, first: 2.2, in: 1, easyIn: 1.4, out: 2.3, easyOut: 2.7, rest: 1.1, toss: 610, back: 46, front: 150, least: 300, most: 320, spare: 64, nose: 74 } as const;
/** he is this near (px across) and a neighbour is awake; this far off it is as he first met it */
export const NEAR = 640, GONE = 1200;

/**
 * the herd: the gap between two backs (Normal, Easy), how long each holds him, how fast the line strolls (`leap`: while he is in the
 * air, so a hop is as wide as it looks, and while the one he is on warns him; never on
 * the last back, whose bank or arch it still brings nearer) and gets there once he is on its last back; how many are up ahead of him; how long after he has left one it goes under; how far off the ones that go by under an arch come up, how fast; upright, where
 * in the view's height the water under them stands (0..1)
 */
export const HERD = { gap: 84, easyGap: 66, hold: 4, stroll: 70, leap: 12, brisk: 240, last: 1.3, acc: 420, ahead: 2, left: 0.8, from: 480, pass: 240, arch: 130, gapLeast: 50, gapMost: 104, foot: 0.8 } as const;
/**
 * he comes this near the bank (px) and they are heard: the water trembles, a beat every `beat` s (the first `thuds` of them shake the view), birds go up.
 * Then he is in the middle of them, never on a ferry: far behind the line he rides one small pale back every `far` px of water, however long it is; between
 * those and him bigger ones, one every `by` px, that rise and dip with spray, before him and behind him, some passing him as the line runs; and a flight of
 * birds going along, every `flight` s. `deep`, `side`: how much of his way they go by. Pictures, all of them, and none looks like a step
 */
export const COMING = { near: 360, gone: 760, beat: 0.8, thuds: 4, birds: 8, fly: 2.6, far: 230, deep: 0.4, roam: 0.7, by: 300, side: 0.72, flight: 7 } as const;
/** one that comes up late is up this long before the one under him goes (s): seen, and jumped for */
const LATE_SEEN = 1;
/** a tired one: how long she may still have (s), and how far two jumps take him over her, water, back and water (px;
 * flown: 276 from a stride short of the lip) */
export const TIRED = { least: 1.6, most: 3, over: 240 } as const;
/** the water's top to the root he hangs from (px): a hop off a back puts his hands on it, and whoever goes by under him never touches his feet */
export const ARCH_UP = WHO.manatee.up + ROPE_RISE;
/** him on one back and the next one with him fit an upright phone: this wide (px) */
export const TWO_BACKS = 440;
/** the furthest one hop is asked for between a neighbour and what he comes from (px, one plain jump: Normal, Easy) */
export const HOP = { normal: 150, easy: 132 } as const;
/** a bank this far over a back or over the heron's low head (px) is out of reach of two jumps and the lip's hoist, on both settings (flown: 192 Normal, 210 Easy, never 216): only she takes him up */
export const NO_JUMP = Math.ceil(DOUBLE_RISE + Math.max(FORGIVE.normal.mantle, FORGIVE.easy.mantle)) + 4;
/** no quicker than this (s) is he asked to do anything on her; a wait is never longer than this (s) */
export const WAIT_MOST = 5;

/** standing still this long he yawns (s), then the first of them, then each next to its right, then, late, the calf; how long one is; how far off (px) */
export const YAWN = { still: 1.5, first: 0.7, next: 0.45, late: 0.9, lasts: 1.7, far: 560, again: 7 } as const;
/** the moments a line may wait on (direct/lay.ts Say.on): the row has yawned; she begins the great breath, and it has lifted him; he comes near the herd's bank and the water trembles; the herd sets off; he is over it; and they have all yawned at him */
export const YAWNED = 'neighbours:yawned', BREATHES = 'neighbours:breathes', LIFTED = 'neighbours:lifted', HERD_NEAR = 'herd:near', HERD_RUNS = 'herd:runs', HERD_OVER = 'herd:over', HERD_YAWNED = 'herd:yawned';

/** he stands on one (its kind), is carried by a ride, hangs from an arch: a teaching line's `unless`, so it goes as he does it */
export const onto = (who: Who | 'ride' | 'arch'): string => `on:${who}`;

export interface NeighbourRow {
  who: Who;
  /** the middle of its back */
  x: number;
  /** which way it looks. Unset: the way on */
  face?: 'left' | 'right';
  /** how far its back stands over the water (px). Unset: its kind's own */
  up?: number;
  /** how long it holds him (s, Normal; Easy 1.4 times that), its last second the warning. Unset: it never sinks */
  hold?: number;
  /** it goes there (the middle of its back) and back, slowly */
  to?: number;
  /** with `to`: it sets off once he is on it, waits at the far end, and comes back for him */
  ride?: true;
  /** px/s, with `to` */
  speed?: number;
  /** the heron: how far over the water its head goes (px) */
  high?: number;
  /** a manatee: her great breath lifts an open leaf this far over the water (px) */
  breath?: number;
  /** a caiman: it yawns as he comes near, or once he is on its back */
  yawns?: 'near' | 'on';
  /** its name, for a piece that calls it (NeighboursPiece.call) */
  id?: string;
}
/** one back of a line with a way of its own; a name alone is one like the rest */
export interface HerdBack {
  who: Who;
  /** s it holds him (Normal; Easy 1.4 times): one that dives early */
  hold?: number;
  /** px of water before it (Normal; on Easy as the rest): one long leap */
  gap?: number;
  /** it only starts to come up this long after he steps on the one before it (s; Easy: at once, as the rest): he waits for it, or falls */
  late?: number;
  /** she is nearly done: from his step on the one BEFORE her she is up only this long, whoever stands on her (s; Easy: as the rest), bubbling all the while. He
   *  has a choice with both in sight: quick, on her and off, or two jumps right over her to the one past her */
  tired?: number;
}
export interface HerdLine {
  /** the backs he hops along, in order. After an arch the first is the one that stops under him and waits; the next two have gone by under him */
  backs: ReadonlyArray<Who | HerdBack>;
  /** how far the whole line strolls with him (px) */
  by: number;
}
/** where they line up, and how near they look: the last picture of a herd, kept clear of cards and doors */
export interface Goodbye {
  who: readonly Who[];
  /** the middle of the last one, the nearest to the bank (px). Unset: by the bank */
  x?: number;
  /** from one's middle to the next one's (px) */
  apart?: number;
  /** how much bigger than life they are drawn: they have come close */
  big?: number;
}
export const BYE = { big: 1.5, apart: 76, bank: 58, first: 1, late: 1.3, least: 0.8, most: 2.2 } as const;
/** a row's goodbye, all of it said; null: nobody comes */
export function goodbyeOf(h: HerdRow, x1: number): Required<Goodbye> | null {
  if (!h.goodbye) return null;
  const g: Goodbye = 'who' in h.goodbye ? h.goodbye : { who: h.goodbye }, big = g.big ?? BYE.big;
  return g.who.length ? { who: g.who, big, x: g.x ?? x1 - BYE.bank * big, apart: g.apart ?? BYE.apart } : null;
}
export interface HerdRow {
  /** the lip of the bank he leaves */
  x: number;
  /** the lines, an arch to hang from between each two. The far bank's lip is worked out: herdPlan(row, easy).x1 */
  lines: readonly HerdLine[];
  /** px between two backs (Normal; Easy its own share) */
  gap?: number;
  /** s each holds him (Normal; Easy 1.4 times) */
  hold?: number;
  /** s the calf holds him: she is small, and holds shorter than the rest (Normal; Easy 1.4 times). Unset: as the rest */
  calf?: number;
  /** the last back, a manatee, waits with him and has the great breath: this far over the water (px). Then the far bank may be high */
  breath?: number;
  /** who comes up to look once he is over, left to right, to yawn; a calf is always late */
  goodbye?: readonly Who[] | Goodbye;
  /** a herd that is only practice: no birds, no trembling water, no far herd, and none of the herd's own moments (HERD_NEAR, HERD_RUNS, HERD_OVER) from it */
  calm?: true;
  id?: string;
}
/** the rows as laid: each with the ids of the floors that are its backs (direct/lay.ts) */
export interface LaidNeighbour { row: NeighbourRow; y: number; back: number; head?: number }
export interface LaidHerd { row: HerdRow; y: number; plan: HerdPlan; backs: number[][]; arches: number[] }
export interface Neighbours { rows: LaidNeighbour[]; herds: LaidHerd[] }

const smooth = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
export const upOf = (r: NeighbourRow): number => r.up ?? WHO[r.who].up;
export const highOf = (r: NeighbourRow): number => r.high ?? WHO[r.who].high ?? 0;
export const faceOf = (r: Pick<NeighbourRow, 'face'>): 1 | -1 => (r.face === 'left' ? -1 : 1);
export const holdOf = (hold: number | undefined, easy: boolean): number => (hold === undefined ? Infinity : hold * (easy ? HOLD.easy : 1));
export const warnOf = (easy: boolean): number => HOLD.warn * (easy ? HOLD.easy : 1);

// ───────────── one back
export type BackPhase = 'up' | 'sink' | 'under' | 'rise';
/** one back now: its middle, how far its top is over the water (px, under 0: down in it), how long it has held him, and what it does */
export interface Back {
  who: Who;
  x: number;
  y: number;
  up: number;
  /** its place over the water when it is up */
  rest: number;
  w: number;
  face: 1 | -1;
  phase: BackPhase;
  t: number;
  /** s it has held him (it runs back when he has left), and how long that may be */
  stood: number;
  hold: number;
  /** he stands on it; s since he left it (Infinity: he has not been) */
  on: boolean;
  off: number;
  /** its move this step (px/s), for its wake */
  v: number;
  /** s into its yawn, NaN: none */
  yawn: number;
}
export function newBack(who: Who, x: number, y: number, o: { up?: number; face?: 1 | -1; hold?: number; under?: boolean } = {}): Back {
  const rest = o.up ?? WHO[who].up;
  return { who, x, y, up: o.under ? -DEEP : rest, rest, w: WHO[who].w, face: o.face ?? 1, phase: o.under ? 'under' : 'up', t: 0, stood: 0, hold: o.hold ?? Infinity, on: false, off: Infinity, v: 0, yawn: NaN };
}
/** is there a floor there now: going down, till his feet are in the water; coming up, from low down, so it takes a swimmer up with it */
export const solidNow = (b: Back): boolean => b.up > (b.phase === 'rise' ? -DEEP + 12 : -WET);
/** its warning, 0..1: over 0 it shivers and its bubbles come */
export const shiverOf = (b: Back, easy: boolean): number => (b.phase !== 'up' || b.hold === Infinity ? 0 : Math.max(0, Math.min(1, (b.stood - (b.hold - warnOf(easy))) / warnOf(easy))));
/** s it still holds him */
export const leftOf = (b: Back): number => (b.phase === 'up' ? b.hold - b.stood : b.phase === 'rise' ? b.hold : 0);
export function sinkNow(b: Back): void { if (b.phase === 'up' || b.phase === 'rise') { b.phase = 'sink'; b.t = 0; } }
export function riseNow(b: Back): void { if (b.phase === 'under') { b.phase = 'rise'; b.t = 0; b.stood = 0; } }
/**
 * one step of holding him: `counts`: his weight counts (a ride only once it is there), `runs`: it counts with him on it or not;
 * `returns`: down there it comes up again by itself. Its top
 * follows; whoever stands on it goes down with it, so he has that long too
 */
export function stepHold(b: Back, dt: number, on: boolean, easy: boolean, o: { counts?: boolean; returns?: boolean; runs?: boolean } = {}): void {
  b.off = on ? 0 : b.off + dt;
  b.on = on;
  if (b.phase === 'up') {
    if (o.runs) b.stood += dt; else if (on) b.stood += o.counts === false ? 0 : dt; else b.stood = Math.max(0, b.stood - dt);
    if (b.stood >= b.hold) { b.phase = 'sink'; b.t = 0; }
  } else {
    b.t += dt;
    if (b.phase === 'sink' && b.t >= HOLD.sink) { b.phase = 'under'; b.t = 0; b.stood = 0; }
    else if (b.phase === 'under' && o.returns !== false && b.t >= HOLD.under * (easy ? HOLD.easyUnder : 1)) { b.phase = 'rise'; b.t = 0; }
    else if (b.phase === 'rise' && b.t >= HOLD.rise) { b.phase = 'up'; b.t = 0; }
  }
  const down = b.phase === 'sink' ? smooth(b.t / HOLD.sink) : b.phase === 'under' ? 1 : b.phase === 'rise' ? 1 - smooth(b.t / HOLD.rise) : 0;
  // (as she warns him she settles a little, his feet with her)
  b.up = b.rest - (b.rest + DEEP) * down - (b.phase === 'up' ? SETTLE * shiverOf(b, easy) : b.phase === 'sink' ? SETTLE * (1 - down) : 0);
}

// ───────────── the herd as laid
export interface HerdPlan {
  gap: number;
  /** each line's backs: their middles where the line sets off, how long each holds him and how late it comes (s, this setting's), and how far the line strolls */
  lines: Array<{ who: Who[]; at: number[]; by: number; hold: number[]; late: number[]; tired: number[] }>;
  /** the arches he hangs from, one between each two lines */
  arches: Array<{ x0: number; x1: number; mid: number }>;
  /** the far bank's lip */
  x1: number;
}
/** where everything of a herd is on this setting: what a level's far bank and water are laid by */
const backOf = (q: Who | HerdBack): HerdBack => (typeof q === 'string' ? { who: q } : q);
/** who the backs of a row's lines are */
export const herdWho = (h: HerdRow): Who[] => h.lines.flatMap((l) => l.backs.map((q) => backOf(q).who));
export function herdPlan(r: HerdRow, easy: boolean): HerdPlan {
  const share = (g: number) => Math.round(easy ? (g * HERD.easyGap) / HERD.gap : g), gap = share(r.gap ?? HERD.gap);
  const lines: HerdPlan['lines'] = [], arches: HerdPlan['arches'] = [];
  let from = r.x + gap;
  r.lines.forEach((l, k) => {
    const at: number[] = [], own = l.backs.map(backOf);
    let x = k === 0 ? from : arches[k - 1].mid - (WHO[own[0]?.who]?.w ?? 0) / 2;
    own.forEach((q, i) => { const w = WHO[q.who]?.w ?? 0; if (i || k === 0) x += (easy ? gap : q.gap ?? gap) - gap; at.push(x + w / 2); x += w + gap; });
    lines.push({ who: own.map((q) => q.who), at, by: l.by, hold: own.map((q) => holdOf(q.hold ?? (q.who === 'calf' ? r.calf : undefined) ?? r.hold ?? HERD.hold, easy)), late: own.map((q) => (easy ? 0 : q.late ?? 0)), tired: own.map((q) => (easy ? 0 : q.tired ?? 0)) });
    from = x + l.by;
    if (k < r.lines.length - 1) { const mid = at[at.length - 1] + l.by; arches.push({ x0: mid - HERD.arch, x1: mid + HERD.arch, mid }); }
  });
  return { gap, lines, arches, x1: from };
}

// ───────────── what is wrong with the rows, in words
/** the water a stretch lies in, wholly */
const waterOf = (water: readonly OpenWaterRow[], x0: number, x1: number) => water.find((w) => x0 >= w.x0 && x1 <= w.x1);
interface Span { x0: number; x1: number; name: string; group: number }
export function neighbourFaults(rows: readonly NeighbourRow[], herds: readonly HerdRow[], water: readonly OpenWaterRow[], platforms: readonly Platform[], easy: boolean): string[] {
  const bad: string[] = [], hop = easy ? HOP.easy : HOP.normal, on = easy ? 'Easy' : 'Normal';
  const dry = platforms.filter((p) => p.type === 'solid' && !p.broken && !p.bed && p.width >= 40);
  const spans: Span[] = [], s1 = (n: number) => `${+n.toFixed(1)} s`;
  const lies = (name: string, x0: number, x1: number, y?: number) => {
    const w = waterOf(water, x0, x1);
    if (!w) { bad.push(`${name}: from x ${Math.round(x0)} to ${Math.round(x1)} it is not in one open water`); return undefined; }
    if (y !== undefined && w.y !== y) bad.push(`${name}: the water there is not the water it began in`);
    if (w.bed - w.y < 100) bad.push(`${name}: the water is ${w.bed - w.y} px deep, under 100: no room for it to go under`);
    const root = dry.find((p) => p.x < x1 + 12 && p.x + p.width > x0 - 12 && p.y < w.y + BACK_DEEP + 20 && p.y + p.height > w.y - 10);
    if (root) bad.push(`${name}: a root or a bank at x ${Math.round(root.x)} is in its way`);
    return w;
  };
  const ends = rows.map((r) => {
    const k = WHO[r.who];
    if (!k) return null;
    const f = faceOf(r), h = r.who === 'heron' ? heronEnds(f) : null, a = r.x + (h ? h[0] : -k.w / 2), b = r.x + (h ? h[1] : k.w / 2);
    return { r, a: a - (k.head && f < 0 ? k.head : 0), b: b + (k.head && f > 0 ? k.head : 0), gapeL: !!r.yawns && f < 0, gapeR: !!r.yawns && f > 0, back: [a, b] as const };
  });
  rows.forEach((r, i) => {
    const k = WHO[r.who], e = ends[i], name = `the ${r.who} at x ${r.x}`;
    if (!k || !e) { bad.push(`${name}: nobody is called that (${Object.keys(WHO).join(', ')})`); return; }
    const far = r.to === undefined ? 0 : r.to - r.x, x0 = Math.min(e.a, r.x - k.w / 2) + Math.min(0, far), x1 = Math.max(e.b, r.x + k.w / 2) + Math.max(0, far), w = lies(name, x0, x1);
    if (!w) return;
    const up = upOf(r);
    if (!(up >= 14 && up <= 48)) bad.push(`${name}: its back stands ${up} px over the water: 14 to 48`);
    if (r.hold !== undefined && !(r.hold >= HOLD.least && r.hold <= HOLD.most)) bad.push(`${name}: it holds him ${s1(r.hold)}: ${HOLD.least} to ${HOLD.most}, its last second the warning`);
    if (r.hold !== undefined && r.who === 'heron') bad.push(`${name}: a heron does not sink`);
    if (r.high !== undefined && r.who !== 'heron') bad.push(`${name}: only a heron has a 'high'`);
    if (r.yawns && r.who !== 'caiman') bad.push(`${name}: only a caiman 'yawns' (they all yawn with him, by themselves)`);
    if (r.to !== undefined && (r.who === 'heron' || (r.who === 'caiman' && r.yawns))) bad.push(`${name}: it stays where it is`);
    if (r.to === undefined && (r.ride || r.speed !== undefined)) bad.push(`${name}: say where it goes: to`);
    if (r.to !== undefined) {
      const v = r.speed ?? (r.ride ? RIDE_ON.speed : DRIFT.speed), [least, most] = r.ride ? [RIDE_ON.least, RIDE_ON.most] : [DRIFT.least, DRIFT.most];
      if (!(v >= least && v <= most)) bad.push(`${name}: it goes at ${v} px/s: ${least} to ${most}`);
      if (Math.abs(far) < 60) bad.push(`${name}: it goes only ${Math.abs(far)} px: 60 or more, or leave it still`);
      // (he waits for it at one end: gone, and back)
      const away = (2 * Math.abs(far)) / v;
      if (!r.ride && away > DRIFT.away + 1e-6) bad.push(`${name}: there and back is ${s1(away)}: over ${DRIFT.away} he waits too long. Nearer, or 'ride'`);
      if (!r.ride && r.hold !== undefined) bad.push(`${name}: one that drifts by itself does not sink too: one thing at a time`);
    }
    if (r.breath !== undefined) {
      if (r.who !== 'manatee') bad.push(`${name}: only a manatee has the great breath`);
      else bad.push(...breathFaults(name, r.breath, w.y, up, r.x + k.w / 2 + Math.max(0, far), dry));
      if (r.hold !== undefined) bad.push(`${name}: one with the great breath does not sink`);
    }
    // somewhere to come from, within a hop (a swimmer climbs onto anybody)
    if (w.kind === 'gray') {
      const from = (x: number, d: 1 | -1) => {
        let g = Infinity;
        for (const p of dry) if (Math.abs(p.y - (w.y - up)) < 90) { const q = d < 0 ? x - (p.x + p.width) : p.x - x; if (q > -4) g = Math.min(g, q); }
        ends.forEach((q, j) => { if (!q || j === i) return; const t = q.r.to === undefined ? 0 : q.r.to - q.r.x, a = (q.gapeL ? q.back[0] : q.a) + Math.min(0, t), b = (q.gapeR ? q.back[1] : q.b) + Math.max(0, t); const v = d < 0 ? x - b : a - x; if (v > -4) g = Math.min(g, v); });
        return g;
      };
      const l = from(e.gapeL ? e.back[0] : e.a, -1), rr = from((e.gapeR ? e.back[1] : e.b) + (r.to !== undefined ? Math.max(0, far) : 0), 1);
      if (l > hop) bad.push(`${name}: the nearest thing before it is ${l === Infinity ? 'nowhere' : `${Math.round(l)} px off`}, over one hop on ${on} (${hop})${e.gapeL ? ', its yawning end no floor' : ''}`);
      if (rr > hop && r.who !== 'heron' && r.breath === undefined) bad.push(`${name}: the nearest thing after it is ${rr === Infinity ? 'nowhere' : `${Math.round(rr)} px off`}, over one hop on ${on} (${hop})${e.gapeR ? ', its yawning end no floor' : ''}`);
    }
    if (r.who === 'heron') {
      const top = w.y - highOf(r);
      if (!(highOf(r) >= 200 && highOf(r) <= 240)) bad.push(`${name}: its head goes ${highOf(r)} px over the water: 200 to 240`);
      const ledge = dry.find((p) => p.y > top - 50 && p.y < top + 60 && Math.min(Math.abs(p.x - e.b), Math.abs(e.a - (p.x + p.width))) <= hop);
      if (ledge) bad.push(...tooLow(name, 'ledge', w.y - up - ledge.y, up));
      else bad.push(`${name}: up there, ${highOf(r)} px over the water, is no ledge within a hop to get off onto`);
    }
    for (const q of spans) if (q.x1 + 24 > x0 && q.x0 - 24 < x1) bad.push(`${name} meets ${q.name}: 24 px or more between them, wherever they go`);
    spans.push({ x0, x1, name, group: -1 });
  });
  herds.forEach((h, i) => {
    const name = `the herd at x ${h.x}`;
    if (!h.lines.length) { bad.push(`${name}: it has no line`); return; }
    const strange = herdWho(h).find((q) => q !== 'manatee' && q !== 'calf' && q !== 'turtle');
    if (strange) { bad.push(`${name}: a ${strange} does not run with a herd: manatee, calf, turtle`); return; }
    const plan = herdPlan(h, easy);
    if (!((h.gap ?? HERD.gap) >= HERD.gapLeast && (h.gap ?? HERD.gap) <= HERD.gapMost)) bad.push(`${name}: ${h.gap} px between two backs: ${HERD.gapLeast} to ${HERD.gapMost}`);
    if (!((h.hold ?? HERD.hold) >= 3 && (h.hold ?? HERD.hold) <= 7)) bad.push(`${name}: each holds him ${s1(h.hold!)}: 3 to 7`);
    if (h.calf !== undefined && !(h.calf >= 2.4 && h.calf <= (h.hold ?? HERD.hold))) bad.push(`${name}: its calf holds him ${s1(h.calf)}: 2.4 or more, and no longer than the rest (${s1(h.hold ?? HERD.hold)})`);
    if (h.calf !== undefined && !herdWho(h).includes('calf')) bad.push(`${name}: it says how long its calf holds him, and has no calf`);
    h.lines.forEach((l, k) => {
      if (l.backs.length < 1 || l.backs.length > 10) bad.push(`${name}: line ${k + 1} has ${l.backs.length} backs: 1 to 10`);
      if (!(l.by >= 0 && l.by <= 900)) bad.push(`${name}: line ${k + 1} strolls ${l.by} px: 0 to 900`);
      if (k > 0 && l.by < 240) bad.push(`${name}: line ${k + 1} strolls ${l.by} px after its arch: 240 or more, so he may drop on whoever goes by`);
      const own = l.backs.map(backOf), who = plan.lines[k].who, at = plan.lines[k].at;
      for (let j = 1; j < who.length; j++) { const two = Math.round(at[j] - at[j - 1] + (WHO[who[j - 1]].w + WHO[who[j]].w) / 2); if (two > TWO_BACKS) bad.push(`${name}: line ${k + 1}: a ${who[j - 1]}, the gap and a ${who[j]} are ${two} px, over the ${TWO_BACKS} an upright phone shows`); }
      // (a way of its own: each can still be made, in time and in one hop)
      own.forEach((q, j) => {
        const one = `${name}: line ${k + 1}: the ${q.who}, back ${j + 1}`, before = own[j - 1], prev = before && (before.hold ?? (before.who === 'calf' ? h.calf : undefined) ?? h.hold ?? HERD.hold);
        if (q.hold !== undefined && !(q.hold >= HOLD.least && q.hold <= 7)) bad.push(`${one}, holds him ${s1(q.hold)}: ${HOLD.least} to 7`);
        if (q.gap !== undefined && !(q.gap >= HERD.gapLeast && q.gap <= HOP.normal)) bad.push(`${one}, lies ${q.gap} px off: ${HERD.gapLeast} to ${HOP.normal}, one hop`);
        if (q.gap !== undefined && k > 0 && j === 0) bad.push(`${one}, comes up under him as he hangs: no gap of its own`);
        if (q.tired !== undefined) {
          const past = own[j + 1], over = past ? Math.round(at[j + 1] - at[j - 1] - (WHO[who[j - 1]]?.w + WHO[who[j + 1]].w) / 2) : 0;
          if (!(q.tired >= TIRED.least && q.tired <= TIRED.most)) bad.push(`${one}, is tired and has ${s1(q.tired)} left: ${TIRED.least} to ${TIRED.most}`);
          if (j === 0 || (k > 0 && j === 1)) bad.push(`${one}, is tired, and he has not stood on one before her to see it: not there`);
          else if (!past || past.late !== undefined || past.tired !== undefined) bad.push(`${one}, is tired, and nobody rested is up past her: he has no choice`);
          else if (plan.lines[k].tired[j] > 0 && over > TIRED.over) bad.push(`${one}, is tired, and it is ${over} px over her to the next: two jumps take him ${TIRED.over}`);
        }
        if (q.late !== undefined && (j === 0 || (k > 0 && j <= HERD.ahead))) bad.push(`${one}, is late, and ${j === 0 && k === 0 ? 'nobody is before it' : 'it goes by under the arch'}: not there`);
        else if (q.late !== undefined && !(q.late > 0 && prev && q.late + HOLD.rise + LATE_SEEN <= prev + 1e-9)) bad.push(`${one}, is up ${s1(q.late + HOLD.rise)} after he steps on the one before, and that holds him ${s1(prev ?? 0)}: up ${s1(LATE_SEEN)} or more before it goes`);
      });
    });
    const w = lies(name, h.x + 13, plan.x1 - 13);
    if (!w) { bad.push(`${name}: on ${on} its far bank's lip is at x ${Math.round(plan.x1)} (herdPlan)`); return; }
    if (h.breath !== undefined) {
      if (h.lines[h.lines.length - 1].backs.map(backOf).slice(-1)[0].who !== 'manatee') bad.push(`${name}: its last back has the great breath, and only a manatee has`);
      bad.push(...breathFaults(name, h.breath, w.y, WHO.manatee.up, plan.x1 - plan.gap, dry));
    }
    const bye = goodbyeOf(h, plan.x1);
    if (bye) {
      const x0 = bye.x - (bye.who.length - 1) * bye.apart, odd = bye.who.find((q) => q !== 'manatee' && q !== 'calf' && q !== 'turtle');
      if (odd) bad.push(`${name}: a ${odd} does not come to look: manatee, calf, turtle`);
      if (!(bye.big >= BYE.least && bye.big <= BYE.most)) bad.push(`${name}: they look ${bye.big} times their size: ${BYE.least} to ${BYE.most}`);
      if (x0 - 40 < w.x0 || bye.x + 20 > w.x1) bad.push(`${name}: they line up from x ${Math.round(x0)} to ${Math.round(bye.x)}, out of their water`);
    }
    const lip = (x: number, side: 1 | -1, most = 80) => dry.some((p) => Math.abs((side < 0 ? p.x + p.width : p.x) - x) <= 14 && p.y <= w.y && p.y > w.y - most);
    if (!lip(h.x, -1)) bad.push(`${name}: no bank ends at x ${h.x}, where he leaves it`);
    if (!lip(plan.x1, 1, h.breath)) bad.push(`${name}: on ${on} its last back stops ${plan.gap} px short of x ${Math.round(plan.x1)}, and no low bank begins there (herdPlan gives the x)`);
    for (const a of plan.arches) {
      const top = w.y - ARCH_UP, hit = platforms.find((p) => !p.broken && p.x < a.x1 + 30 && p.x + p.width > a.x0 - 30 && p.y < w.y - 2 && p.y + p.height > top - 40);
      if (hit) bad.push(`${name}: a floor at x ${Math.round(hit.x)} is in the way of its arch at x ${Math.round(a.mid)}`);
    }
    for (const q of spans) if (q.x1 + 24 > h.x && q.x0 - 24 < plan.x1) bad.push(`${name} meets ${q.name}`);
    spans.push({ x0: h.x, x1: plan.x1, name, group: i });
  });
  return bad;
}
/** the great breath: how high it may go, and a bank it lifts him to: near, and low enough under the top of it to come in over */
function breathFaults(name: string, high: number, y: number, up: number, edge: number, dry: readonly Platform[]): string[] {
  if (!(high >= BREATH.least && high <= BREATH.most)) return [`${name}: its breath goes ${high} px over the water: ${BREATH.least} to ${BREATH.most}`];
  const bank = dry.filter((p) => p.x > edge - 4 && p.x < edge + BREATH.front + 40 && p.y < y).sort((a, b) => a.x - b.x)[0];
  if (!bank || bank.y < y - high + BREATH.spare) return [`${name}: its breath goes ${high} px over the water and no bank within ${BREATH.front + 40} px is ${BREATH.spare} px or more under the top of it`];
  return tooLow(name, 'bank', y - up - bank.y, up);
}
/** what only she can take him up to: no two jumps from her back reach it */
const tooLow = (name: string, what: string, rise: number, up: number): string[] => (rise >= NO_JUMP ? [] : [`${name}: two jumps reach that ${what}, ${Math.round(rise + up)} px over the water, without being lifted: ${NO_JUMP + up} or more`]);
export type BreathPhase = 'still' | 'in' | 'out';
/** `t` s after he stepped on her (NaN: he has not): what she does, and how far through (0..1). Round and round while he is there */
export function breathAt(t: number, easy: boolean): { phase: BreathPhase; u: number } {
  const i = easy ? BREATH.easyIn : BREATH.in, o = easy ? BREATH.easyOut : BREATH.out;
  if (!(t >= BREATH.after)) return { phase: 'still', u: 0 };
  const long = BREATH.first * (i / BREATH.in), one = long + o + BREATH.rest, first = t - BREATH.after < one, c = first ? t - BREATH.after : (t - BREATH.after - one) % (i + o + BREATH.rest);
  if (first) return c < long ? { phase: 'in', u: c / long } : c < long + o ? { phase: 'out', u: (c - long) / o } : { phase: 'still', u: (c - long - o) / BREATH.rest };
  return c < i ? { phase: 'in', u: c / i } : c < i + o ? { phase: 'out', u: (c - i) / o } : { phase: 'still', u: (c - i - o) / BREATH.rest };
}
/** is (x, y) in her breath's column: over the front of her back and past her nose */
export const inBreath = (b: Back, high: number, x: number, y: number): boolean => { const d = (x - b.x) * b.face; return d > -BREATH.back && d < b.w / 2 + BREATH.front && y < b.y && y > b.y - high; };
/** his hands reach the arch from a back with this to spare (px): the test's */
export const archSpare = (jumpRise: number): number => jumpRise - (ROPE_RISE - HAND_REACH);

// ───────────── the stage as the level check and the bots' route read it
const VIEW_ID = 910000;
/**
 * every neighbour as the floors he can count on: a back where it lies, all along where it carries him; the heron's head low, and a step where it lifts him; a
 * herd as one long floor from its first back to its last. The stage itself, untouched, where it lays none (levelCheck.ts, tools/inspect/route.ts)
 */
export function neighbourView<S extends { neighbours?: Neighbours; platforms: Platform[]; ropes?: Rope[] }>(stage: S): S {
  const n = stage.neighbours;
  if (!n) return stage;
  const ids = new Set([...n.rows.flatMap((r) => [r.back, r.head ?? -1]), ...n.herds.flatMap((h) => h.backs.flat())]);
  let id = VIEW_ID;
  const out: Platform[] = [], add = (x0: number, x1: number, y: number, height = 56) => out.push({ id: id++, x: x0, y, width: x1 - x0, height, type: 'solid', style: 'log' } as Platform);
  // (where she lifts him: a step half the way up, on the half of her toward what she lifts him to)
  const lift = (x: number, w: number, y: number, top: number) => {
    const to = stage.platforms.filter((p) => p.type === 'solid' && !ids.has(p.id) && p.y > top - 50 && p.y < top + 60).map((p) => (p.x > x ? p.x - x : p.x + p.width - x)).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 1;
    add(to > 0 ? x : x - w / 2, to > 0 ? x + w / 2 : x, (y + top) / 2, y - (y + top) / 2 + 40);
  };
  for (const l of n.rows) {
    const r = l.row, k = WHO[r.who], far = r.to === undefined ? 0 : r.to - r.x, f = faceOf(r), head = k.head && !r.yawns ? k.head : 0, y = l.y - upOf(r);
    if (r.who === 'heron') add(r.x + heronEnds(f)[0], r.x + heronEnds(f)[1], y);
    else add(r.x - k.w / 2 + Math.min(0, far) - (f < 0 ? head : 0), r.x + k.w / 2 + Math.max(0, far) + (f > 0 ? head : 0), y);
    const high = r.who === 'heron' ? highOf(r) : r.breath !== undefined ? r.breath - BREATH.spare : 0, at = r.x + Math.max(0, far);
    if (high) lift(at, k.w, y, l.y - high);
  }
  for (const h of n.herds) {
    const end = h.plan.x1 - h.plan.gap;
    add(h.plan.lines[0].at[0] - WHO[h.plan.lines[0].who[0]].w / 2, end, h.y - WHO.calf.up);
    if (h.row.breath !== undefined) lift(end - WHO.manatee.w / 2, WHO.manatee.w, h.y - WHO.calf.up, h.y - h.row.breath + BREATH.spare);
  }
  // (a herd's arches lie over that floor: no way of their own)
  return { ...stage, platforms: [...stage.platforms.filter((p) => !ids.has(p.id)), ...out], ...(stage.ropes ? { ropes: stage.ropes.filter((r) => !r.held) } : {}) };
}

// ───────────── laying them (direct/lay.ts)
interface Rows { neighbours?: readonly NeighbourRow[]; herds?: readonly HerdRow[] }
/** the moments a level's lines may wait on, where it lays any of them */
export const neighbourMoments = (beats: readonly Rows[]): string[] => {
  const rows = beats.flatMap((b) => b.neighbours ?? []), herds = beats.flatMap((b) => b.herds ?? []), out: string[] = [];
  if (rows.length) out.push(YAWNED);
  if ([...rows, ...herds].some((r) => r.breath !== undefined)) out.push(BREATHES, LIFTED);
  if (herds.some((h) => !h.calm)) out.push(HERD_NEAR, HERD_RUNS, HERD_OVER);
  if (herds.some((h) => h.goodbye)) out.push(HERD_YAWNED);
  if (rows.some((r) => r.ride)) out.push(onto('ride'));
  if (herds.some((h) => h.lines.length > 1)) out.push(onto('arch'));
  return [...out, ...[...new Set([...rows.map((r) => r.who), ...herds.flatMap(herdWho)])].map(onto)];
};
/**
 * every row's backs as floors of their own (a piece's, art 'kit': never the ground he is put back on, fallPrice.ts), and each arch as a root to hang
 * from; null where a level lays none. A bad row throws, in words
 */
export function layNeighbours(beats: readonly Rows[], o: { water: readonly OpenWaterRow[]; platforms: Platform[]; ropes: Rope[]; easy: boolean; id: () => number; level: string }): Neighbours | null {
  const rows = beats.flatMap((b) => b.neighbours ?? []), herds = beats.flatMap((b) => b.herds ?? []);
  if (!rows.length && !herds.length) return null;
  const bad = neighbourFaults(rows, herds, o.water, o.platforms, o.easy);
  if (bad.length) throw new Error(`direct level ${o.level}: ${bad.join('; ')}`);
  const back = (x0: number, w: number, y: number, up = true): number => {
    const id = o.id();
    o.platforms.push({ id, x: x0, y, width: w, height: BACK_DEEP, type: 'solid', style: 'log', art: 'kit', ...(up ? {} : { broken: true }) } as Platform);
    return id;
  };
  const topAt = (x: number) => o.water.find((w) => x >= w.x0 && x < w.x1)!.y;
  return {
    rows: rows.map((r) => {
      const k = WHO[r.who], y = topAt(r.x), f = faceOf(r), top = y - upOf(r);
      const nose = r.breath !== undefined ? BREATH.nose : 0;
      return { row: r, y, back: r.who === 'heron' ? back(r.x + heronEnds(f)[0], HERON_FLOOR.bill + HERON_FLOOR.nape, top) : back(r.x - k.w / 2 - (f < 0 ? nose : 0), k.w + nose, top), ...(k.head ? { head: back(f > 0 ? r.x + k.w / 2 : r.x - k.w / 2 - k.head, k.head, top) } : {}) };
    }),
    herds: herds.map((h) => {
      const plan = herdPlan(h, o.easy), y = topAt(h.x + 1);
      // (its ground is the backs' tops: a hop off one that tops out short of it is caught on the way down, engine.ts updateRope)
      const first = o.ropes.length + 1;
      for (const a of plan.arches) o.ropes.push({ id: o.ropes.length + 1, x0: a.x0, x1: a.x1, y: y - ARCH_UP, g0: y - WHO.manatee.up, g1: y - WHO.manatee.up, required: true, look: 'root', speed: ROOT_SPEED, held: true });
      return {
        row: h, y, plan, arches: plan.arches.map((_, i) => first + i),
        backs: plan.lines.map((l, k) => l.who.map((w, i) => back(l.at[i] - WHO[w].w / 2, WHO[w].w + (h.breath !== undefined && k === plan.lines.length - 1 && i === l.who.length - 1 ? BREATH.nose : 0), y - WHO[w].up, k === 0 && i < HERD.ahead))),
      };
    }),
  };
}
