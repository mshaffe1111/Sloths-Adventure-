/**
 * 5-7 "Just for a Minute" (World 5's seventh stage; the lead's page, reference/handoffs/briefs-1222/direct-57.txt, and his GO and changes of
 * 12-22): the whole level, hand-made. One idea: "a whole tree of hiding places, and everyone in it sat down for just a minute."
 *
 * The road goes UP one big tree. Each storey's road crosses the trunk to the ways up at its far end, so the road folds back and the pink bell
 * over the camp (in sight from the first screen) changes sides as he climbs. No two storeys have one shape, no two climbs offer one choice,
 * and the tree tapers: wide at its foot, narrow at its top. Heights below are px over the ground.
 *
 *   0 THE FOOT          net, vine and boughs on the first screen; only the net's view shows the hidden perch beside it
 *   1 THE FORK          a polite trolley, up a tree: under the high road or over it
 *   2 THE SAG           the bough hangs low in the middle, where the first sleeper sat; a bough runs straight over him
 *   3 BROKEN IN THREE   Dot's tug: the drawer is the step to the high road; the low road has the stump
 *   4 THE STAIR         up a stair, and along a net over the break at its top
 *   5 THE TEA THEY HAD  where they all sat and drank it; a high road over it
 *   6 THE WATCH         the lookout on his perch, asleep at his post
 *   7 THE KNOT          over the knot in the trunk, or under it: a sleeper who hid to sit down, the second stump
 *   8 THE TURN, THE CAMP  storey 3's picture again (the chest, the ribbon, the ledge), and Dot will not: the quiet ways, the net behind the
 *                       sleepers and the vine over them, both come down by the empty chair
 *   9, 10 ON UP         short; no words
 *   11 THE TOP BOUGH    out over the valley
 */
import type { Beat, Climb, DirectLayout, DirectLevel, Floor, Say, Setting } from './lay.ts';
import { edgeAt, LIMB_FIT, type Limb } from '../limbLine.ts';
import type { NetRow } from './netLay.ts';
import { trunkAt } from '../greatTreeArt.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row). Dot's "Not here. They'd
 *  wake." is the ribbon's own line (w5Rude.ts RUDE_LINES.refuse), never laid here */
export const LINE_IDS_57 = {
  foot: 'say.5-7.foot', sleep: 'say.5-7.sleep', sleep2: 'say.5-7.sleep2', bell: 'say.5-7.bell', note: 'say.5-7.note', note2: 'say.5-7.note2', top: 'say.5-7.top',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-7: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_57 = Object.fromEntries(Object.entries(LINE_IDS_57).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_57, string>;
/** the tag on the pot hidden on the perch beside the first net */
export const TAG_57 = 'Not tea';

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
/** the world: its ground, its size, and where the first ways stand (their outer edge) */
export const TREE57 = { left: 420, width: 3800, ground: 5900, height: 6150, trunk: 1790, tall: 5650 } as const;
/** the ground there is: the tree's own foot. Off either end of a bough there is nothing (World 5's price: one heart, and back on the bough he
 *  left; Easy: back, nothing lost) */
// (to the level's left edge: the painted garden there stands at the ground's own height, and it held nobody)
const GROUND = [-80, 2930] as const;
const PETAL = 34, DECK = 34, BOUGH = 30;
/** a road runs on this far past the ways at its end, so a step off their outer side lands on it, never at the tree's foot */
const OUT = 230;
/** THE LAST CROSSING, along the top bough: the road's end; two high boughs, each a leap 128 px across and 92 up (about where a hop just will not
 *  do: he wants his second jump. By DIRECT-58's hand, version 1, an ordinary hand misses one such leap about 17 times in 100; on Easy a net hangs
 *  at the first and takes him up); the two leaves that open and shut, each higher; and the bough the door stands on, too high and too far to be
 *  flown to past the leaves (w5Pads.ts SKIP) */
const TOP = { road: 1350, bough: [1478, 1580], high: 152, next: [1708, 1812], over: 244, leaves: [[1946, 296, 2], [2120, 352, 5]], door: 2252, up: 404 } as const;
/** a line's height band: this far either side of its floor (px; his feet's line is 48 under his place, engine.ts) */
const SAY_BAND = 110;

/** a floor as the level writes it: from, to (px along the storey from its start), how high over the storey's own line, and 'c' when it CRUMBLES
 *  under him (whole on Easy). It grows back only after 30 s off his screen, so there is always another way: a break he can also jump, or a
 *  second road */
export type Seg = readonly [number, number, number, 'c'?];
/** a LIMB as the level writes it: [along the storey, height over its line, how thick]. `root`: its middle line from the wood it grows out of;
 *  `walk`: what he walks, by its TOP (none: it only holds something up). `foot`: heights are over the storey under it instead */
export interface Wood { root: Array<readonly [number, number, number]>; walk?: Array<readonly [number, number, number]>; foot?: true; /** a net hangs from it, its two sides */ net?: readonly [number, number, number?]; /** it stands on the ground */ sink?: false; /** in front of the other limbs */ front?: true; /** it holds a dead bough */ twig?: true; /** two limbs out of one place, each way */ join?: true; /** how many of `walk`'s last points are only its thinning tip */ tip?: number }
/** THE WAYS UP: each measured inward from the ways' outer edge (under 0: outside it) and up from their foot */
export interface WaysRow { rise: number; /** Easy: nets where Normal has its vines (no letting go to think about, and slower) */ easyNets?: Array<readonly [number, number, number, number?]>; /** the storey's road starts here */ from: number; /** the boughs grown straight up out of the storey under (or the ground), that the small ones are side boughs of: where each stands, how high it goes (up into the road, unless it says) from how high, and how far over its foot stands */ posts?: ReadonlyArray<readonly [number, number?, number?, number?]>; nets?: Array<readonly [number, number, number, number?]>; vines?: Array<readonly [number, number, number]>; boughs?: Seg[]; /** Easy: these in place of the boughs at the same height (longer: they catch a leap that falls short) */ easyBoughs?: Seg[] }
const NET_OVER = 70;
/** Easy: a bough's free end goes this far on into the break (px) */
const EASY_REACH = 20;
export const WAYS: readonly WaysRow[] = [
  // 1 all three, side by side: the net, the vine, the boughs
  { rise: 340, from: 96, posts: [[322]], nets: [[0, 96, 0]], vines: [[150, 0, 340]], boughs: [[215, 330, 85], [325, 430, 170], [215, 320, 255]] },
  // 2 a stair of boughs; and a net round the outside, off the ground, for who walks on past it
  { rise: 480, from: 0, nets: [[-100, 0, 80]], boughs: [[90, 200, 85], [215, 320, 170], [90, 200, 255], [215, 320, 340], [90, 200, 420]] },
  // 3 one hop up, then choose: the net beside it, or a bough that crumbles
  { rise: 340, from: 96, posts: [[230]], nets: [[0, 96, 85]], boughs: [[80, 205, 85], [255, 350, 170, 'c'], [125, 235, 255]] },
  // 4 a vine to a perch; from it a net, or two boughs that crumble
  { rise: 400, from: 50, posts: [[222, undefined, -12, -56]], vines: [[102, 0, 230]], easyNets: [[84, 180, 0, 200]], nets: [[-46, 50, 200]], boughs: [[36, 200, 200], [240, 320, 265, 'c'], [375, 445, 330, 'c']] },
  // 5 a hop to a perch and the vine from it, or a net round the outside from the ground
  { rise: 430, from: 0, posts: [[66, 58]], nets: [[-110, 0, 0]], vines: [[150, 90, 430]], easyNets: [[108, 204, 90]], boughs: [[20, 126, 90]] },
  // 6 out past the real drop, one vine
  { rise: 460, from: 50, vines: [[70, 0, 460]], easyNets: [[44, 140, 0]] },
  // 7 a net to where somebody sat down half way; from his bough two that crumble, or two higher leaps
  { rise: 480, from: 128, posts: [[363]], nets: [[0, 128, 0, 235]], boughs: [[130, 350, 235], [375, 460, 315, 'c'], [250, 335, 400, 'c'], [480, 535, 365]] },
  // 8 boughs: inside they crumble, outside they hold and stand further apart
  { rise: 500, from: 0, posts: [[215], [-107, 455]], boughs: [[110, 200, 85, 'c'], [230, 310, 170, 'c'], [110, 200, 255, 'c'], [230, 310, 340, 'c'], [110, 200, 420, 'c'], [-215, -115, 85], [-100, -10, 170], [-215, -115, 255], [-100, -10, 340], [-215, -115, 422]] },
  // 9 THE POT THEY LEFT, out of the camp: it breathes; or a stair that crumbles, with higher leaps beside it (this high: no jump off the camp's
  //   high boughs reaches its road)
  //   (the middle of its first bough is over the one he comes up from: a short hop lands where he stood, never down in the hollow)
  { rise: 560, from: 265, posts: [[372, undefined, -225], [478, 462, -318]], boughs: [[180, 300, 138], [370, 465, 195, 'c'], [280, 360, 270, 'c'], [385, 465, 340, 'c'], [280, 360, 420, 'c'], [490, 570, 215], [490, 570, 345], [385, 465, 474]] },
  // 10 the same choice, narrower
  { rise: 390, from: 60, posts: [[152, undefined, 40]], vines: [[240, 60, 390]], boughs: [[60, 140, 140], [165, 212, 222, 'c'], [70, 150, 304]] },
  // 11 THE CRUX, up by the trunk: everything the tree has done, one after another, two perches to stand on. Small boughs that crumble; three
  //    singing leaves, the only way across; and small boughs again. Beside each stair, for who has broken it or dares, higher leaps that hold
  //    (Easy: the bough past the leaves reaches back to him, so nobody leaps the 180 px over it and drops)
  { rise: 850, from: 96, posts: [[215, 316], [352, 234]], easyBoughs: [[1000, 1110, 588]],
    boughs: [[60, 120, 85, 'c'], [245, 300, 170, 'c'], [60, 120, 255, 'c'], [370, 440, 130], [330, 400, 262], [180, 300, 345],
      [804, 930, 505], [1055, 1110, 588, 'c'], [1040, 1100, 465], [1230, 1290, 600], [1045, 1100, 685, 'c'], [1125, 1180, 738], [1010, 1065, 848, 'c'], [865, 945, 770]] },
];

/** A BOUGH THAT BENDS: from `a` to `b` (along the storey), its height through the points given, laid as short floors each at most BEND over the
 *  last. A floor under 50 px deep has no side: he walks up onto one 14 px higher at most, and at any more he walks in under it and drops a
 *  storey (engine.ts WALL_H; tried at every height, 12-22). So the road's height changes by bends like this or across a break he can see */
/** (never level with the road it comes up to: a last sliver at the road's own height is a floor nobody is ever found standing on) */
const BEND = 4;
const bend = (...pts: Array<readonly [number, number]>): Seg[] => pts.slice(1).flatMap(([b, h1], i) => {
  const [a, h0] = pts[i], n = Math.max(1, Math.ceil(Math.abs(h1 - h0) / BEND));
  return Array.from({ length: n }, (_, k) => [Math.round(a + ((b - a) * k) / n), Math.round(a + ((b - a) * (k + 1)) / n), Math.round(h0 + ((h1 - h0) * (k + 1)) / (n + 1))] as const);
});
/** HOW THE TREE GROWS: the wood under a storey's floors, by one rule. `trunk`: the trunk's two edges along the storey. A road over the trunk grows
 *  out of its face; one further out comes out from under it on a limb of its own, lower the further it goes, so the limbs of a side fan out
 *  one under the other. A crumbling bough has no limb (it is a dead one): a twig from the limb under it holds it */
const SUNK = 70;
const thickAt = (len: number, thin: boolean) => Math.max(34, Math.min(66, 38 + len * 0.05)) * (thin ? 0.72 : 1);
interface Run { a: number; b: number; pts: Array<readonly [number, number]> }
const runsOf = (rows: readonly Seg[]): Run[] => {
  const out: Run[] = [];
  for (const [a, b, h] of rows.filter((q) => !q[3])) {
    const l = out[out.length - 1];
    // (a bend's short steps are one line through their middles)
    if (l && l.b === a && Math.abs(l.pts[l.pts.length - 1][1] - h) < 40) { l.pts[l.pts.length - 1] = [l.pts[l.pts.length - 1][0], l.pts[l.pts.length - 1][1]]; l.pts.push(b - a < 60 ? [(a + b) / 2, h] : [a, h], ...(b - a < 60 ? [] : [[b, h] as const])); l.b = b; } else out.push({ a, b, pts: [[a, h], [b, h]] });
  }
  for (const l of out) { const z = l.pts[l.pts.length - 1]; if (z[0] !== l.b) l.pts.push([l.b, z[1]]); }
  return out;
};
const midAt = (g: Wood, u: number): number | null => {
  const P = [...g.root, ...(g.walk ?? []).map(([a, h, t]) => [a, h - t / 2, t] as const)];
  for (let i = 0; i + 1 < P.length; i++) { const [a, h0] = P[i], [b, h1] = P[i + 1]; if (a !== b && u >= Math.min(a, b) && u <= Math.max(a, b)) return h0 + ((h1 - h0) * (u - a)) / (b - a); }
  return null;
};
const heightOf = (g: Run, u: number): number => { for (let i = 0; i + 1 < g.pts.length; i++) { const [a, p] = g.pts[i], [b, q] = g.pts[i + 1]; if (u >= a && u <= b) return p + ((q - p) * (u - a)) / Math.max(1, b - a); } return g.pts[u < g.a ? 0 : g.pts.length - 1][1]; };
function grow(rows: readonly Seg[], [t0, t1]: readonly [number, number], thin = false, low = 340): Wood[] {
  const mid = (t0 + t1) / 2, out: Wood[] = [];
  for (const g of runsOf(rows)) {
    // (its root is at the end toward the trunk; over the trunk's face, at the end with trunk behind it; right across the trunk, two limbs out of its middle)
    const room = (u: number, way: number) => (way > 0 ? u - t0 : t1 - u), half = (t1 - t0) / 2 - 50;
    const put = (way: 1 | -1, from: number) => {
      const near = from, far = way > 0 ? g.b : g.a, h = heightOf(g, near), w = thickAt(Math.abs(far - near), thin), tip = thin ? 17 : 21, edge = way > 0 ? t1 : t0, d = (near - edge) * way;
      const walk = [[near, h] as const, ...(way > 0 ? g.pts : [...g.pts].reverse()).filter(([u]) => (u - near) * way > 0 && (far - u) * way > 0), [far, heightOf(g, far)] as const].map(([u, q]) => [u, q, w + (tip - w) * Math.min(1, Math.abs(u - near) / Math.max(1, Math.abs(far - near)))] as const);
      if (d > 0) {
        const D = Math.max(d, 230), drop = Math.min(low, 165 + 0.37 * d) * (thin ? 0.72 : 1), at = near - way * D;
        out.push({ root: [[at - way * SUNK, h - drop, w * 1.65], [at + way * D * 0.34, h - drop * 0.8, w * 1.4], [at + way * D * 0.8, h - drop * 0.36, w * 1.15]], walk });
      } else { const in0 = Math.max(24, Math.min(115, room(near, way) - 34)); out.push({ root: [[near - way * in0, h - (thin ? 95 : 165), w * 1.25], [near - way * in0 * 0.36, h - (thin ? 50 : 84), w * 1.1]], walk }); }
    };
    // (right across the trunk: two limbs out of its middle, one each way)
    if (room(g.a, 1) < 130 && room(g.b, -1) < 130 && g.b - g.a > 300) { const c = Math.min(45, half - 60); put(1, mid - c); put(-1, mid + c); for (const q of out.slice(-2)) q.join = true; continue; }
    const way = room(g.a, 1) >= 130 && room(g.b, -1) >= 130 ? (Math.abs(g.b - mid) >= Math.abs(g.a - mid) ? 1 : -1) : room(g.a, 1) >= room(g.b, -1) ? 1 : -1;
    put(way, way > 0 ? g.a : g.b);
  }
  return out;
}
/** what holds each crumbling bough: a twig up from the nearest wood under it, or a thin arm of its own out of the trunk */
function twigs(rows: readonly Seg[], wood: readonly Wood[], [t0, t1]: readonly [number, number]): Wood[] {
  return rows.filter((q) => q[3]).map(([a, b, h]) => {
    const u = (a + b) / 2, under = wood.map((g) => midAt(g, u)).filter((q): q is number => q !== null && q < h - 45 && q > h - 260).sort((p, q) => q - p)[0], way = u > (t0 + t1) / 2 ? 1 : -1;
    if (under !== undefined) return { twig: true, root: [[u - way * 40, under, 30], [u - way * 16, (under + h) / 2 - 12, 23], [u, h - 21, 18]] };
    const edge = way > 0 ? t1 : t0, d = (u - edge) * way;
    return d > 60 ? { root: [[edge - way * SUNK, h - 120 - d * 0.3, 44], [edge + way * d * 0.5, h - 90 - d * 0.16, 34], [u, h - 21, 18]], twig: true } : { root: [[u - way * 74, h - 116, 38], [u - way * 26, h - 76, 28], [u, h - 21, 18]], twig: true };
  });
}
/** side boughs off a bough that grows straight up (`post`, its middle line, heights over the storey under) */
function steps(boughs: readonly Seg[], post: Wood): Wood[] {
  const at = (h: number) => { const P = post.root; for (let i = 0; i + 1 < P.length; i++) if (h >= P[i][1] && h <= P[i + 1][1]) return P[i][0] + ((P[i + 1][0] - P[i][0]) * (h - P[i][1])) / (P[i + 1][1] - P[i][1]); return h < P[0][1] ? P[0][0] : P[P.length - 1][0]; };
  return boughs.flatMap(([a, b, h, c]): Wood[] => {
    const p = at(h - 60), right = Math.abs(b - p) >= Math.abs(a - p), near = right ? a : b, far = right ? b : a, off = Math.abs(near - p), low = 66 + off * 0.35, q = at(h - low);
    // (across the upright: a bough to each side of it)
    if (!c && p - a > 30 && b - p > 30) return ([1, -1] as const).map((way) => ({ foot: true, join: true as const, root: [[p, h - 74, 18], [p - way * 4, h - 40, 20]], walk: [[p - way * 7, h, 25], [way > 0 ? b : a, h, 13]] }));
    if (c) return [{ foot: true, twig: true, root: [[q, h - low - 14, 24], [q + ((a + b) / 2 - q) * 0.6, h - 54, 20], [(a + b) / 2, h - 21, 16]] }];
    return [{ foot: true, root: [[q, h - low - 12, 18], [q + (near - q) * (off > 30 ? 0.62 : 0.1), h - 36 - off * 0.12, 22]], walk: [[near, h, 27], [far, h, 13]] }];
  });
}
/** the bough a net hangs from: out of the road beside it, up and over its two hooks. `to`: the road's side; `h`: the net's top less its hooks */
const hangs = (a: number, b: number, h = 0, foot = false): Wood => { const s = b > a ? 1 : -1; return { ...(foot ? { foot: true as const } : {}), root: [[b + s * (foot ? 42 : 70), h - 18, 26], [b + s * 18, h + 52, 20], [b - s * 40, h + 94, 16], [a - s * 12, h + 84, 10]] }; };
const span = (a: number, b: number) => (a < b ? { x0: a, x1: b } : { x0: b, x1: a });
const f = (x: number, floor: number) => ({ x, floor });

export interface Marks57 { storeys: Array<{ name: string; y: number; from: number; to: number; roads: Seg[]; high: Seg[] }>; bell: Pt; exit: Pt }

export function build57(s: Setting): { layout: DirectLayout; marks: Marks57 } {
  const easy = s === 'easy', T = TREE57, beats: Beat[] = [], marks: Marks57 = { storeys: [], bell: { x: 0, y: 0 }, exit: { x: 0, y: 0 } };
  let foot: number = T.ground, d: 1 | -1 = 1, o: number = T.left;
  /** what a storey's maker is handed: a place along it, a height over its line, and the rows made from them */
  interface At {
    x(u: number): number; y(h: number): number; on: 'left' | 'right'; back: 'left' | 'right';
    /** petals over the road at each u (over a gap: over the last floor before it), `up` px high; `hi`: over the high road */
    pet(us: number[], up?: number): Row[]; hi(us: number[], up?: number): Row[];
    flag(...us: number[]): Array<{ x: number; floor: number }>;
    /** a line said once he has walked to u, his feet near the height h: on this storey and no other (the road folds back over the same x) */
    say(u: number, h: number, who: 'Dot' | 'Pokey', key: keyof typeof LINE_IDS_57, on?: string): Say;
  }
  /** a storey `len` long: the ways up to it, its `roads` (the way on) and its `high` roads (a second way), and what stands on them */
  const storey = (name: string, len: number, roads: Seg[], high: Seg[], make: (q: At) => Partial<Beat>, wood: (t: readonly [number, number]) => Wood[] = () => [], more: Wood[] = [], low = 340) => {
    const row = WAYS[beats.length - 1], w = easy && row.easyBoughs ? { ...row, boughs: (row.boughs ?? []).map((q) => row.easyBoughs!.find((e) => e[2] === q[2]) ?? q) } : row, o0 = o, d0 = d, foot0 = foot, line = foot - w.rise;
    const x = (u: number) => o0 + d0 * u, y = (h: number) => line - h;
    const floors = (rows: readonly Seg[], base: number, thin: number, reach = 0): Floor[] => rows.map(([a, b, h, c]) => {
      // (Easy: every bough reaches further into its breaks, and none crumbles)
      const free = (u: number) => (rows.some((r) => r[0] !== a && (r[0] === u || r[1] === u)) ? 0 : reach);
      return { ...span(x(a - free(a)), x(b + free(b))), y: base - h, style: 'moss_stone' as const, thin, ...(c && !easy ? { crumble: true as const } : {}) };
    });
    // (a floor with a limb along it has no look of its own: limbLine.ts checks that one is drawn there)
    // (the trunk where the storey's limbs leave it: the wood there is at the road and at their roots both)
    const wide = [60, 200, 280].map((q) => trunkAt([{ kind: 'greatTree', x: T.trunk, floor: T.ground, tall: T.tall }], Math.min(T.ground, line + q))!.map((p) => (p - o0) * d0).sort((p, q2) => p - q2));
    const edges = [Math.max(...wide.map((q) => q[0])), Math.min(...wide.map((q) => q[1]))] as const;
    // (a limb is mossed to its floors' own ends, which on Easy reach further; past the last its tip thins out and hangs)
    const laid = [[w.boughs ?? [], foot0, 0], [roads, line, easy ? EASY_REACH : 0], [high, line, easy ? EASY_REACH : 0]] as const;
    const finish = (g: Wood): Wood => {
      if (!g.walk) return g;
      const W = [...g.walk], way = W[W.length - 1][0] > W[0][0] ? 1 : -1, base = g.foot ? foot0 : line;
      // (as `floors` lays them: only an end no other floor of its row shares)
      const more = ([u, h]: readonly [number, number, number], out: number): number => {
        for (const [rows, at, reach] of laid) for (const q of rows) if (at === base && Math.abs(q[2] - h) <= BEND && q[out > 0 ? 1 : 0] === u && !rows.some((o) => o[0] !== q[0] && (o[0] === u || o[1] === u))) return reach;
        return 0;
      };
      const a = more(W[0], -way), b = more(W[W.length - 1], way), z0 = W[W.length - 1];
      if (a) W.unshift([W[0][0] - way * a, W[0][1], W[0][2]]);
      if (b) W.push([z0[0] + way * b, z0[1], z0[2]]);
      const z = W.length - 1;
      const [u, h, t] = W[z];
      return { ...g, walk: [...W, [u + way * 15, h - t * 0.5 - 1, t * 0.66], [u + way * 36, h - t * 0.5 - 7, 6]], tip: 2 };
    };
    // (on Easy no bough is dead: every one is a limb)
    const live = (rows: readonly Seg[]): Seg[] => (easy ? rows.map(([a, b, h]) => [a, b, h] as const) : [...rows]);
    const own = wood(edges), hang = [...(w.nets ?? []), ...((easy && w.easyNets) || [])];
    const all: Wood[] = own.length ? own : (() => {
      const main = grow(live(roads).filter((q) => !more.some((g) => g.walk?.[0][0] === q[0] || g.walk?.[0][0] === q[1])), edges, false, low), top = grow(live(high.filter((q) => q[0] >= 0 && !more.some((g) => g.walk?.[0][0] === q[0] || g.walk?.[0][0] === q[1]))), edges, true), posts: Wood[] = (w.posts ?? []).map(([u, to, low0 = foot0 === T.ground ? 4 : -12, lean = 0]) => { const z = to ?? w.rise - 26, at = (k: number) => low0 + (z - low0) * k; return { foot: true, root: [[u + lean, at(0), 40], [u - 9 + lean * 0.4, at(0.33), 34], [u + 7, at(0.68), 28], [u, at(1), to === undefined ? 21 : 9]] }; });
      const near = (q: Seg) => { const m = (q[0] + q[1]) / 2; return posts.reduce((p, n) => (Math.abs(n.root[0][0] - m) < Math.abs(p.root[0][0] - m) ? n : p)); };
      // (a small bough far from every upright grows out of the trunk itself)
      const lone = (q: Seg) => !posts.length || Math.abs(near(q).root[0][0] - (q[0] + q[1]) / 2) > 190, small = live(w.boughs ?? []), bare = small.filter(lone).map(([a, b, h, c]) => (c ? [a, b, h - w.rise, c] : [a, b, h - w.rise]) as Seg), face = grow(bare, edges, true);
      return [...main, ...top, ...twigs(live(roads), [...main, ...more], edges), ...twigs(live(high), [...main, ...top], edges), ...posts, ...face, ...twigs(bare, face, edges), ...small.filter((q) => !lone(q)).flatMap((q) => steps([q], near(q))),
        ...hang.map(([a, c, , to]) => (to === undefined ? { ...hangs(a, c), net: [a, c] as const } : { ...hangs(a, c, to, true), net: [a, c] as const }))];
    })();
    const limbs: Limb[] = [...all, ...more].map(finish).map((g) => ({
      ...(g.sink === false || (g.foot && foot0 === T.ground && g.root[0][1] < 10) ? { sink: false as const } : {}),
      ...(g.join ? { join: true as const } : {}), ...(g.twig ? { twig: true as const } : {}), ...(g.front ? { front: true as const } : {}),
      ...(g.net ? { loops: [g.net[0], g.net[1]].map((u) => [x(u), (g.foot ? foot0 : line) - (g.foot ? g.root[0][1] + 18 : 0) - (g.net![2] ?? NET_OVER)] as const) } : {}),
      pts: [...g.root.map(([u, h, t]) => [x(u), (g.foot ? foot0 : line) - h, t] as const), ...(g.walk ?? []).map(([u, h, t]) => [x(u), (g.foot ? foot0 : line) - h + t / 2, t] as const)],
      ...(g.walk ? { walk: [g.root.length, g.root.length + g.walk.length - 1 - (g.tip ?? 0)] as const } : {}),
    }));
    const wooden = (p: Floor): Floor => (p.crumble || ![p.x0 + 3, p.x1 - 3].every((u) => limbs.some((l) => { const e = edgeAt(l, u); return e !== null && Math.abs(e - p.y) <= LIMB_FIT; })) ? p : { ...p, limb: true });
    const roadAt = (rows: readonly Seg[], u: number) => { const r = rows.filter((g) => g[0] <= u).sort((g, k) => k[0] - g[0])[0]; if (!r) throw new Error(`5-7 '${name}': nothing at ${u}`); return r[2]; };
    const petal = (u: number, h: number, up: number): Row => ({ x: x(u), floor: y(h) - (up - PETAL), n: 1 });
    const q: At = {
      x, y, on: d > 0 ? 'right' : 'left', back: d > 0 ? 'left' : 'right',
      pet: (us, up = PETAL) => us.map((u) => petal(u, roadAt(roads, u), up)), hi: (us, up = PETAL) => us.map((u) => petal(u, roadAt(high.filter((g) => g[0] >= 0), u), up)),
      flag: (...us) => us.map((u) => f(x(u), y(roadAt(roads, u)))),
      say: (u, h, who, key, on) => ({ ...(d0 > 0 ? { x: x(u) } : { x: 0, beforeX: x(u) }), text: LINES_57[key], story: who, band: [y(h) - SAY_BAND, y(h) + SAY_BAND], ...(on ? { on } : {}) }),
    };
    const b = make(q);
    const held = [...floors(roads, line, DECK, EASY_REACH), ...floors(high, line, DECK, EASY_REACH)];
    const clear = (r: Partial<Beat>, n: NetRow[], c: Climb[], hx: number, floor: number): boolean => held.some((g) => Math.abs(g.y - floor) < 4 && hx > g.x0 + 24 && hx < g.x1 - 24)
      && ![...(r.petals ?? []), ...(r.sleepers ?? []), ...(r.lights ?? []), ...(r.tugs ?? []), ...(r.steam ?? []), ...(r.stumps ?? []), ...(r.props ?? [])].some((t) => 'x' in t &&  Math.abs(t.x - hx) < 70 && Math.abs(t.floor - floor) < 120)
      && ![...n, ...(r.nets ?? [])].some((t) => hx > t.x0 - 40 && hx < t.x1 + 40 && t.top < floor && t.bottom > floor - 120)
      && ![...c, ...(r.climbs ?? [])].some((t) => Math.abs(t.x - hx) < 50 && t.top < floor && t.bottom > floor - 120);
    const slow = easy && w.easyNets;
    const nets: NetRow[] = [...(w.nets ?? []), ...(slow || [])].map(([a, c, from, to]) => ({ ...span(x(a), x(c)), top: (to === undefined ? line : foot0 - to) - NET_OVER, bottom: foot0 - from }));
    const climbs: Climb[] = (slow ? [] : w.vines ?? []).map(([dx, from, to]) => ({ x: x(dx), top: foot0 - to - (to === w.rise ? 30 : 0), bottom: foot0 - from - 6 }));
    beats.push({
      name, x0: 0, x1: T.width, ...b,
      floors: [...[...floors(w.boughs ?? [], foot0, BOUGH), ...floors(roads, line, DECK, easy ? EASY_REACH : 0), ...floors(high, line, DECK, easy ? EASY_REACH : 0)].map(wooden), ...(b.floors ?? [])],
      ...(limbs.length ? { limbs } : {}),
      nets: [...nets, ...(b.nets ?? [])], climbs: [...climbs, ...(b.climbs ?? [])],
      // (Easy: a heart by every flag, the nearest place on its own floor with no petal, chair, lamp, chest, pot or net in it)
      hearts: easy ? (b.flags ?? []).map((g) => f(g.x + ([60, -60, 80, -80, 100, -100, 120, -120, 140, -140, 170, -170, 200, -200].find((k) => clear(b, nets, climbs, g.x + k, g.floor)) ?? 60), g.floor)) : (b.hearts ?? []),
    });
    marks.storeys.push({ name, y: T.ground - line, from: o0, to: x(len), roads, high });
    foot = line; o = x(len); d = d > 0 ? -1 : 1;
  };

  beats.push({ name: '0 the foot of the tree', x0: 0, x1: T.width, floors: [{ x0: GROUND[0], x1: GROUND[1], y: T.ground, style: 'moss_stone' }], backdrops: [{ kind: 'greatTree', x: T.trunk, floor: T.ground, tall: T.tall }], says: [{ x: 0, text: LINES_57.foot, story: 'Dot', band: [T.ground - SAY_BAND, T.ground + SAY_BAND] }] });

  // 1 THE TROLLEY: hops onto the bough where a polite trolley rolls, up a tree. There is no way round over it
  storey('1 the fork', 2300,
    [[96, 430, 0], [510, 740, 40], [815, 1035, 70], [1110, 1770, -20], [1860, 2400, 0]],
    [[-190, -80, -130]],
    (q) => ({
      trolleys: [{ ...span(q.x(1300), q.x(1590)), floor: q.y(-20), id: 'tree' }],
      tagPots: [{ x: q.x(-135), floor: q.y(-130), tag: TAG_57 }],
      petals: [{ x: q.x(-172), floor: q.y(-130) - 40, n: 1 }, { x: q.x(-98), floor: q.y(-130) - 40, n: 1 }, { x: q.x(48), floor: q.y(-190), n: 1 }, { x: q.x(378), floor: q.y(-170), n: 1 }, { x: q.x(48), floor: q.y(-40), n: 1 }, ...q.pet([460], 100), ...q.pet([775], 110), ...q.pet([1072], 110), { x: q.x(1445), floor: q.y(-20) - 130, n: 1 }, ...q.pet([1825], 90)],
      lights: [{ kind: 'lamp', x: q.x(2255), floor: q.y(0) }], flags: q.flag(600, 2030),
    }), undefined, [
      // the hidden perch beside the net: a young stem's one bough
      { root: [[-62, -336, 32], [-70, -240, 26], [-66, -176, 24]], walk: [[-80, -130, 24], [-190, -130, 13]], sink: false },
    ], 250);

  // 2 THE SAG: down the bend to where the first sleeper sat, and up; or straight over him
  storey('2 the sag', 2050,
    [[0, 290, 0], ...bend([400, -12], [680, -96]), [680, 1080, -96], [1195, 1255, -72], ...bend([1255, -72], [1350, -48]), [1470, 1590, -20], [1675, 2780, 0]],
    [[700, 900, 25], [1030, 1375, 35]],
    (q) => ({
      sleepers: [{ x: q.x(990), floor: q.y(-96), face: q.back }],
      says: [q.say(740, -65, 'Dot', 'sleep'), q.say(1090, -65, 'Pokey', 'sleep2'), q.say(1760, 0, 'Pokey', 'bell')],
      petals: [...q.pet([345], 100), ...q.hi([965], 100), ...q.hi([1130], 60), ...q.pet([1410], 110), ...q.pet([1640], 100)],
      lights: [{ kind: 'lamp', x: q.x(1935), floor: q.y(0) }], flags: q.flag(200, 1790),
    }), () => [
      // the outer bough he comes up on, out of the trunk's far side, and what holds the net over its tip
      { root: [[720, -300, 84], [560, -225, 72], [390, -95, 58]], walk: [[290, 0, 48], [0, 0, 26]] },
      { ...hangs(-100, 0), net: [-100, 0] },
      // the sag: one long limb up across the trunk's face and out
      { root: [[1200, -262, 120]], walk: [[1080, -96, 98], [760, -96, 80], [680, -96, 74], [400, -12, 32]] },
      // on, each out from under the last
      { root: [[1080, -190, 84], [1150, -130, 72]], walk: [[1195, -72, 60], [1255, -72, 50], [1350, -48, 28]] },
      { root: [[1170, -230, 80], [1330, -175, 60], [1430, -80, 48]], walk: [[1470, -20, 42], [1590, -20, 24]] },
      { root: [[1190, -320, 104], [1400, -262, 88], [1590, -120, 74]], walk: [[1675, 0, 64], [2050, 0, 50], [2780, 0, 20]] },
      // over the sleeper: two thin boughs out of the trunk
      { root: [[985, -60, 46]], walk: [[900, 25, 40], [700, 25, 18]] },
      { root: [[945, -62, 50]], walk: [[1030, 35, 44], [1375, 35, 18]] },
      // the stair up to it: one bough grown straight up out of the storey under, its side boughs left and right
      { foot: true, root: [[207, -14, 40], [198, 150, 34], [214, 310, 28], [206, 446, 20]] },
      ...([[200, 90, 85], [215, 320, 170], [200, 90, 255], [215, 320, 340], [200, 90, 420]] as const).map(([a, b, h]) => ({ foot: true as const, root: [[207, h - 78, 16], [a < b ? 208 : 206, h - 34, 22]] as Wood['root'], walk: [[a, h, 26], [b, h, 13]] as Wood['walk'] })),
    ]);

  // 3 BROKEN IN THREE: Dot's tug: the drawer is the step to the high road; the low one crumbles, and has the stump
  storey('3 broken in three', 2050,
    [[96, 240, -12], ...bend([240, -12], [340, 0]), [340, 700, 0], [775, 855, 10, 'c'], [930, 1060, 20], [1135, 1215, 10, 'c'], [1290, 1790, -10], [1875, 2100, 0]],
    [[697, 980, 210], [1070, 1275, 215], [1365, 1480, 165]],
    (q) => ({
      tugs: [{ kind: 'drawer', x: q.x(500), floor: q.y(0), side: q.on, id: 'chest' }],
      stumps: [{ x: q.x(1680), floor: q.y(-10), id: 'low' }],
      petals: [...q.pet([905], 100), ...q.hi([1000], 100), ...q.pet([1835], 90)],
      lights: [{ kind: 'lamp', x: q.x(2030), floor: q.y(0) }], flags: q.flag(230, 1902),
    }));

  // 4 THE STAIR: hop by hop to the top of it, along the net over the break, and down
  storey('4 the stair', 2050,
    [[50, 330, 0], [440, 540, 50], [640, 740, 100], [840, 1000, 144], [1450, 1610, 150], [1685, 1765, 80, 'c'], [1840, 2780, 0]],
    [],
    (q) => ({
      nets: [{ ...span(q.x(970), q.x(1470)), top: q.y(150 + NET_OVER), bottom: q.y(20) }],
      petals: [...q.pet([385], 100), ...q.pet([590], 100), ...q.pet([1120, 1320], 30), ...q.pet([1655], 60), ...q.pet([1835], 60)],
      lights: [{ kind: 'lamp', x: q.x(1885), floor: q.y(0) }], flags: q.flag(250, 920, 1960),
    }), undefined, [
      // two arms out of the trunk hold the net over the break
      { root: [[1130, 120, 60], [1200, 205, 44], [1330, 250, 28], [1486, 236, 11]], net: [1470, 1470, 220], front: true },
      { root: [[1125, 120, 56], [1080, 205, 40], [1036, 245, 26], [956, 236, 11]], net: [970, 970, 220], front: true },
    ]);

  // 5 THE TEA THEY HAD: over their cups; boughs that crumble, or the high road
  //   Then the trolley again, coming at him along the last bough inside the tree, and past it THE REAL DROP: the bough out there hangs clear of
  //   everything (x 2970 to 3098: no bough and no ground under it): a heart, and back to the flag; on Easy only back to the flag
  storey('5 the tea they had', 2700,
    [[0, 320, 0], [440, 960, 20], [1060, 1150, -25, 'c'], [1235, 1335, -35, 'c'], [1420, 1560, -10], [1650, 2300, -99], [2428, 2670, 0]],
    [[1055, 1190, 100]],
    (q) => ({
      props: [{ kind: 'pot', x: q.x(720), floor: q.y(20) }, { kind: 'cup', x: q.x(1490), floor: q.y(-10) }],
      sleepers: [{ x: q.x(880), floor: q.y(20), face: q.back }], trolleys: [{ ...span(q.x(1830), q.x(2120)), floor: q.y(-99), start: 1.5, id: 'again' }],
      petals: [...q.pet([380], 90), { x: q.x(1008), floor: q.y(100) - 70, n: 1 }, { x: q.x(1305), floor: q.y(100) - 60, n: 1 }, ...q.pet([1285], 90), ...q.pet([1605], 90), { x: q.x(1975), floor: q.y(-95) - 130, n: 1 }, { x: q.x(2364), floor: q.y(0) - 60, n: 1 }],
      lights: [{ kind: 'lamp', x: q.x(2540), floor: q.y(0) }], flags: q.flag(215, 1455, 2240),
    }), undefined, [
      // (the bough past the real drop is held from ITS side: it comes down out of storey 6's limb beyond it, so there is only sky in the gap)
      { root: [[2590, 440, 40], [2690, 392, 44], [2752, 280, 44], [2762, 130, 42], [2728, 12, 38]], walk: [[2670, 0, 36], [2428, 0, 14]] },
    ]);

  // 6 THE WATCH: boughs that crumble, or the stair to the lookout's perch, and the lookout on it, asleep at his post; and past him the HIGH LEAP, met
  //   here first and twice running, with a bough close under both (storey 10 and the top bough ask it again)
  storey('6 the watch', 2700,
    [[50, 560, 0], [655, 745, -30, 'c'], [845, 935, -40, 'c'], [1040, 1210, -50], [1338, 1440, 42], [1568, 1670, 134], [1780, 2020, 0], [2150, 3430, 0]],
    // (and the bough hung close under the high leap: a miss lands on it, one hop from where he leapt)
    [[640, 740, 60], [840, 930, 105], [1010, 1170, 145], [1170, 1560, -148]],
    (q) => ({
      sleepers: [{ x: q.x(1090), floor: q.y(145), face: q.on }],
      petals: [...q.pet([608], 90), { x: q.x(1274), floor: q.y(42) - 60, n: 1 }, { x: q.x(1504), floor: q.y(134) - 60, n: 1 }],
      lights: [{ kind: 'lamp', x: q.x(2520), floor: q.y(0) }], flags: q.flag(420, 1130, 1850),
    }));

  // 7 THE KNOT: over the knot in the trunk, or under it, where somebody hid to sit down
  storey('7 the knot', 2500,
    [[128, 440, 0], [575, 830, -40], [940, 1005, 10], [1105, 1165, 30, 'c'], [1250, 1640, 28], [1728, 1790, -10, 'c'], [1838, 2060, 0], [2145, 2650, 0]],
    [[890, 1580, -120]],
    (q) => ({
      sleepers: [{ x: q.x(285), floor: q.y(235 - 480), face: q.back }, { x: q.x(1208), floor: q.y(-120), face: q.back }], stumps: [{ x: q.x(1420), floor: q.y(-120), id: 'hid' }],
      petals: [...q.pet([508], 90), ...q.pet([880], 90), ...q.pet([1200], 100), ...q.pet([1695], 90), ...q.pet([2100], 90)],
      lights: [{ kind: 'lamp', x: q.x(2330), floor: q.y(0) }], flags: q.flag(340, 2260),
    }));

  // 8 THE TURN AND THE CAMP: storey 3's picture; the ledge would have taken him over the camp. The net down behind the sleepers, or the vine
  //   up and over them, and down to the empty chair in the bowl of the bough. No petals here
  storey('8 the camp', 2600,
    [[0, 240, -12], ...bend([240, -12], [340, 0]), [340, 910, 0], [910, 1020, -206], ...bend([1020, -206], [1110, -230]), [1110, 1690, -230], ...bend([1690, -230], [1760, -206]), [1760, 1880, -206], [1970, 2032, -186, 'c'], [2160, 2222, -94, 'c'], [2350, 3230, 0]],
    // (and out of the camp TWO DEAD BOUGHS, the second the high leap: land, and go. Under them a bough that holds, and steps up round by it)
    [[907, 1150, 210], [254, 720, 300], [870, 1150, 310], [1115, 1210, 90], [1905, 2330, -285], [2360, 2422, -200], [2440, 2502, -100]],
    (q) => {
      marks.bell = { x: q.x(1380), y: q.y(-230) - 150 };
      return {
        tugs: [{ kind: 'drawer', x: q.x(710), floor: q.y(0), side: q.on, refuse: true, id: 'no' }],
        nets: [{ ...span(q.x(910), q.x(1102)), top: q.y(70), bottom: q.y(-206) }],
        climbs: [{ x: q.x(230), top: q.y(300), bottom: q.y(-12) }],
        steam: [{ x: q.x(2545), floor: q.y(0), top: q.y(780), ...(easy ? {} : { breath: { rest: 1.6 } }) }],
        // the trunk itself, hollow at its foot (it lays its own solid): everyone goes on through the arch where the empty chair stands
        backdrops: [{ kind: 'treeArch', x: q.x(1380), floor: q.y(-230) }],
        lights: [{ kind: 'lamp', x: q.x(2466), floor: q.y(0) }],
        sleepers: [...([[978, -206], [1154, -230], [1535, -230], [1635, -230]] as const).map(([u, h]) => ({ x: q.x(u), floor: q.y(h), face: u < 1380 ? q.on : q.back })), { x: q.x(1380), floor: q.y(-230), face: q.back, note: 'w5_note', stop: true }],
        petals: [{ x: q.x(2096), floor: q.y(-94) - 60, n: 1 }],
        // (he asks as he comes in among them; he sits, the note is his, and she answers as he gets up, before the climb goes on: asked at the
        //  chair and answered on the road, a quick child was at the pot before her turn came, and never heard her)
        says: [q.say(1130, -230, 'Pokey', 'note'), q.say(1395, -230, 'Dot', 'note2')],
        flags: q.flag(350, 1845, 2404),
      };
    }, undefined, [
      // (the road's own limb goes out low, behind the bough under the leaps, so the dead boughs stand clear of it)
      { root: [[1500, -370, 94], [1820, -372, 84], [2120, -318, 78], [2290, -150, 74]], walk: [[2350, 0, 62], [3230, 0, 21]] },
      // (that bough grows out of it, and the two steps round grow up off the bough)
      { root: [[1836, -366, 44], [1872, -320, 48]], walk: [[1905, -285, 46], [2330, -285, 20]] },
      { root: [[2284, -300, 30], [2330, -262, 26]], walk: [[2360, -200, 27], [2422, -200, 14]] }, { root: [[2388, -214, 22], [2418, -158, 24]], walk: [[2440, -100, 26], [2502, -100, 14]] },
      { root: [[1250, 0, 52], [1190, 66, 38], [1096, 98, 26], [896, 85, 11]], net: [910, 1102, 70] }]);

  // 9 THE LEAVES: three of 5-4's singing leaves, the only way over the break. He watches, then goes; a miss lands on the bough hung right
  //   under them, and the small boughs of the way up bring him back
  storey('9 the leaves', 2270, [[247, 382, 0], [900, 1040, 160], ...bend([1040, 160], [1180, 60]), [1180, 1472, 60], [1572, 2290, 60]], [[530, 1148, -290], [1392, 1650, -22]],
    // (the long road after the leaves is broken once, before the place a miss at the crux lands: a bough hangs close under the break)
    (q) => ({ pads: [{ id: 'nine', at: ([[458, 42, 0], [634, 92, 2], [810, 142, 4]] as const).map(([u, h, n]) => ({ x: q.x(u), y: q.y(h), n })) }], petals: [...q.pet([1010], 60)], lights: [{ kind: 'lamp', x: q.x(2170), floor: q.y(60) }], flags: q.flag(310, 2100) }));
  // 10 THE CRUX, and no words: small boughs, every other one crumbling, straight after a flag; storey 9's road lies right under all of it, by the way up. Then the
  //    bough is broken off past a chest: Dot, who would not at the camp, gives the ribbon its tug without being asked twice; or a hop
  //    (three high leaps, each higher than the last; a bough hangs close under them all)
  storey('10 on up again', 2070, [[60, 300, 0], [428, 530, 74], [658, 750, 166], [878, 972, 258], [1040, 1290, 0], [1370, 2050, 0]], [[270, 830, -106], [1287, 1370, 210]],
    (q) => ({ tugs: [{ kind: 'drawer', x: q.x(1090), floor: q.y(0), side: q.on, id: 'again' }], petals: [{ x: q.x(364), floor: q.y(74) - 60, n: 1 }, { x: q.x(594), floor: q.y(166) - 60, n: 1 }, { x: q.x(814), floor: q.y(258) - 60, n: 1 }, ...q.pet([1390], 100)], lights: [{ kind: 'lamp', x: q.x(1905), floor: q.y(0) }], flags: q.flag(288, 1560) }));
  // 11 THE TOP BOUGH: it lifts out over the valley, and on Normal it is broken three times: leaps on the open leaf, one after the other, straight
  //    after a flag. Under them hangs a bough with a vine straight back up. Easy walks it. She speaks once he is over
  storey('11 the top bough', 2620, [[96, 560, 0], ...bend([560, 0], [900, 60]), [900, TOP.road, 60], [TOP.bough[0], TOP.bough[1], TOP.high], [TOP.next[0], TOP.next[1], TOP.over], [TOP.door, 2840, TOP.up]], [[TOP.road - 96, 2690, -190]],
    (q) => { marks.exit = { x: q.x(2590), y: q.y(TOP.up) }; return {
      // (the way back up from the bough under it all, well in from the road's end: a vine at the edge caught his jump and threw him back)
      ...(easy ? { nets: [{ ...span(q.x(TOP.road - 60), q.x(TOP.bough[0] - EASY_REACH - 2)), top: q.y(TOP.high + NET_OVER), bottom: q.y(-190) }] } : { climbs: [{ x: q.x(TOP.road - 80), top: q.y(60) - 30, bottom: q.y(-190) - 6 }] }),
      petals: [{ x: q.x(1424), floor: q.y(TOP.high) - 60, n: 1 }, { x: q.x(1654), floor: q.y(TOP.over) - 60, n: 1 }, { x: q.x(TOP.leaves[0][0]), floor: q.y(TOP.leaves[0][1]) - 60, n: 1 }, { x: q.x(TOP.leaves[1][0]), floor: q.y(TOP.leaves[1][1]) - 60, n: 1 }],
      pads: [{ id: 'crux', at: ([[378, 385, 1], [554, 430, 3], [730, 475, 5]] as const).map(([u, h, n]) => ({ x: q.x(u), y: q.y(h - 850), n })) }, { id: 'moon', at: TOP.leaves.map(([u, h, n]) => ({ x: q.x(u), y: q.y(h), n })) }],
      says: [q.say(TOP.door + 30, TOP.up, 'Dot', 'top')], lights: [{ kind: 'lantern', x: q.x(1090), floor: q.y(60) }, { kind: 'lamp', x: q.x(TOP.road - 28), floor: q.y(-190) }], flags: q.flag(1000, 1180) }; },
    undefined, [
      // (the door's limb goes out low, behind the bough under it all, and comes up only past the leaves: rising behind them it looked like a ramp to walk)
      { root: [[2030, -214, 40], [2160, -130, 62], [2250, 90, 72], [2238, 310, 66]], walk: [[TOP.door, TOP.up, 60], [2840, TOP.up, 21]] },
      ...(easy ? [{ ...hangs(TOP.road - 60, TOP.bough[0] - EASY_REACH - 2, TOP.high), net: [TOP.road - 60, TOP.bough[0] - EASY_REACH - 2, TOP.high + NET_OVER] as const }] : []),
    ]);

  return { marks, layout: { width: T.width, height: T.height, spawn: f(T.left + 60, T.ground), exit: f(marks.exit.x, marks.exit.y), flagsMet: true, storeys: true,
      // (the light goes by how high he is, ENG-LIGHT's row, the lead's yes 12-22: warm at the foot, night in the middle, the moon at the door)
      light: [{ x: 0, mood: 'dusk' }, { x: 1560, mood: 'evening' }, { x: 5000, mood: 'moon' }], lightBy: 'height', crown: { from: 340, over: 420 }, ...(easy ? { fall: 'rest' as const } : {}), beats } };
}
const N = build57('normal'), E = build57('easy');
export const MARKS_57: Record<Setting, Marks57> = { normal: N.marks, easy: E.marks };
export const LEVEL_57: DirectLevel = { id: '5-7', layouts: [{ normal: N.layout, easy: E.layout }] };
