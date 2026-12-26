/** 8-2's road as a hand walks it that knows it (DIRECT-59's hand8.mjs, carried on; DIRECT-65): for its test and for tools/testlink/dreamplay.mts. Where he runs and where he flicks: how a player answers, not what the rule says */
import { chairToy } from './direct/chairsToy.ts';
import { DREAM_TOY, dreamLayout, type DreamWay } from './direct/dreamHarness.ts';
import { FIRST, level82Layout, SECOND, LEDGE, RETURNS, WALK_AT } from './direct/level82.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import { TAPIR, type Bough } from './dream.ts';
import type { Pad } from './realPlay.ts';

/** in this world, from x to x, his feet from y to y: which way, and how many flicks (0, 1, 2). The first that fits */
type Rule = readonly [world: 'awake' | 'dream', x0: number, x1: number, y0: number, y1: number, way: -1 | 0 | 1, flicks: 0 | 1 | 2];
const D = 'dream', A = 'awake', ALL = 99999;
export const ROAD: readonly Rule[] = [
  [D, 0, 830, 0, ALL, 1, 0], [D, 830, 900, 0, ALL, 1, 1], [D, 900, 1180, 0, ALL, 1, 0], [D, 1180, 1300, 0, ALL, 1, 1], [D, 1300, 1900, 0, ALL, 1, 0],
  [A, 1300, 1575, 0, ALL, 1, 0], [A, 1575, 1620, 0, ALL, 1, 1], [A, 1620, 1835, 0, ALL, 1, 0], [A, 1835, 1880, 0, ALL, 1, 1], [A, 1880, 2075, 0, ALL, 1, 0], [A, 2075, 2130, 0, ALL, 1, 1], [A, 2130, 2280, 0, ALL, 1, 0],
  [D, 1900, 2540, 0, ALL, 1, 0], [D, 2540, 2610, 0, ALL, 1, 1], [D, 2610, 2830, 0, ALL, 1, 0], [D, 2830, 2890, 0, ALL, 1, 1], [D, 2890, 3270, 0, ALL, 1, 0], [D, 3270, 3400, 0, ALL, 1, 1],
  /* (off its back, and down beside it: back on to it) */ [A, 2600, 3215, 1750, ALL, 1, 0], [A, 3215, 3284, 1750, ALL, 1, 2], [A, 3284, 3460, 1750, ALL, -1, 0], [A, 3460, 3500, 1750, ALL, -1, 2],
  [A, 3300, 3425, 0, ALL, 1, 0], [A, 3425, 3500, 1400, ALL, 1, 2], [A, 3500, 3655, 0, ALL, 1, 0], [A, 3655, 3700, 0, ALL, 1, 1], [A, 3700, 3920, 0, ALL, 1, 0],
  [D, 3590, 3850, 0, ALL, 1, 0], [D, 3850, 3900, 0, ALL, 1, 1], [D, 3900, 4200, 0, ALL, 1, 0], [D, 4200, 4250, 0, ALL, 1, 1], [D, 4250, 4365, 0, ALL, 1, 0], [D, 4365, 4425, 0, ALL, 1, 1], [D, 4425, 4655, 0, ALL, 1, 0], [D, 4655, 4860, 0, ALL, 1, 1], [D, 4860, 5060, 0, ALL, 0, 1],
  [A, 3925, 4030, 1650, ALL, -1, 2], [A, 4030, 4310, 0, ALL, -1, 2], [A, 4810, 4940, 0, ALL, 1, 0], [A, 4940, 5020, 0, ALL, 1, 2], [A, 5020, 5355, 0, ALL, 1, 0], [A, 5355, 5405, 0, ALL, 1, 1], [A, 5405, 5995, 0, ALL, 1, 0], [A, 5995, 6067, 0, ALL, 1, 2], [A, 6067, 6175, 0, ALL, 1, 0], [A, 6175, 6250, 0, ALL, 1, 2],
  [A, 6250, 6385, 0, ALL, 1, 0], [A, 6385, 6440, 0, ALL, 1, 2], [A, 6440, 6645, 1700, ALL, 0, 1],
  [D, 5060, 5465, 0, ALL, 1, 0], [D, 5465, 5510, 0, ALL, 1, 1], [D, 5510, 5625, 0, ALL, 1, 0], [D, 5625, 5675, 0, ALL, 1, 1], [D, 5675, 5835, 0, ALL, 1, 0], [D, 5835, 5890, 0, ALL, 1, 1], [D, 5890, 6020, 0, ALL, 1, 0], [D, 6020, 6072, 0, ALL, 1, 1], [D, 6072, 6150, 0, ALL, 1, 0], [D, 6150, 6280, 0, ALL, 0, 0],
];
/** the first fruit has it: back to the flower over the floor that leads there */
export const BACK: readonly Rule[] = [[D, 5060, 5465, 0, ALL, 1, 0], [D, 5465, 5510, 0, ALL, 1, 1], [D, 5510, 5625, 0, ALL, 1, 0], [D, 5625, 5675, 0, ALL, 1, 1], [D, 6130, 6290, 0, ALL, -1, 0], [D, 6085, 6130, 0, ALL, -1, 1], [D, 5990, 6085, 0, ALL, -1, 0], [D, 5945, 5990, 0, ALL, -1, 1], [D, 5815, 5945, 0, ALL, -1, 0], [D, 5760, 5815, 0, ALL, 0, 2], [D, 5660, 5760, 0, ALL, 1, 0]];
export interface DreamSees { x: number; /** his feet, as he last stood */ y: number; world: string; eats: number | null; gone: ReadonlySet<number> | readonly number[]; boughs?: readonly Bough[]; /** what is ground in this world now, the tapir's back among it; the flowers; where the tapir is */ /** what he has found */ finds?: number; stands?: boolean; ground?: readonly Bough[]; blooms?: ReadonlyArray<{ x: number; y: number }>; tapir?: number }
interface Does { way: -1 | 0 | 1; flicks: number; /** the bough he hops to, from x to x: past it in the air, he steers back */ to?: readonly [number, number] }
/** THE NEW HALF, where he finds his way by looking: to the place at `x` (its height `y`, if there are two over each other there), bough by bough. `keep`: he likes the higher ones, or the lower */
function walk(s: DreamSees, x: number, keep: 'high' | 'low', into = false): Does | null {
  const G = s.ground ?? [], me = G.filter((q) => s.x > q[0] - 24 && s.x < q[0] + q[2] + 24 && Math.abs(q[1] - s.y) < 10)[0]; if (!me) return null;
  if (x > me[0] - 20 && x < me[0] + me[2] + 20 && (!into || (s.blooms ?? []).some((f) => Math.abs(f.x - x) < 5 && me[1] - f.y < 330 && me[1] > f.y + 30))) return Math.abs(x - s.x) < 16 ? { way: 0, flicks: into ? ((s.blooms ?? []).some((f) => Math.abs(f.x - x) < 5 && me[1] - f.y > 265) ? 2 : 1) : 0 } : { way: x > s.x ? 1 : -1, flicks: G.some((q) => q[2] === TAPIR.w && Math.abs(me[1] - q[1] - TAPIR.h) < 3 && (x > s.x ? q[0] - s.x > 0 && q[0] - s.x < 70 : s.x - q[0] - q[2] > 0 && s.x - q[0] - q[2] < 70)) ? 2 : 0 }; // (it lies in his way: up on it)
  // (it hangs right under where he stands: off the end by it, and it catches him)
  if (Math.abs(x - s.x) < 60 && (s.blooms ?? []).some((f) => Math.abs(f.x - x) < 5 && f.y > me[1])) return { way: x > me[0] + me[2] / 2 ? 1 : -1, flicks: 0 };
  const w = x > s.x ? 1 : -1, end = w > 0 ? me[0] + me[2] : me[0];
  // the next bough that way that two flicks reach
  const near = (q: Bough) => (w > 0 ? q[0] - end : end - q[0] - q[2]), can = G.filter((q) => q !== me && near(q) > -Math.min(q[2], 200) && near(q) < 300 - Math.max(0, me[1] - q[1]) * 0.5 && me[1] - q[1] < 170 && q[1] - me[1] < 330 && (w > 0 ? q[0] + q[2] > end + 20 : q[0] < end - 20)); if (!can.length) return { way: w, flicks: 0 };
  const flat = can.filter((q) => q[1] - me[1] < (keep === 'high' ? 100 : 180)), best = (flat.length ? flat : can).sort((a, b) => (Math.abs(near(a) - near(b)) > 90 ? near(a) - near(b) : keep === 'high' ? a[1] - b[1] : b[1] - a[1]))[0], up = me[1] - best[1], edge = Math.abs(end - s.x);
  return { way: w, to: [best[0], best[0] + best[2]], flicks: edge > 48 ? 0 : up > 88 || near(best) > 135 ? 2 : (up < -100 && near(best) < 30) || (up < -120 && near(best) < 80) ? 0 : 1 };
}
export interface DreamHand { /** his thumb is so late, every time he has to look (s) */ late: number; /** two fruits: he stands and waits, or leads it past the near one, to the find */ fork?: 'waits' | 'find'; past?: 'low' | 'high'; /** he flicks up to so many px too soon or too late (px) */ off?: number; /** his second flick comes 0.23 to 0.5 s after the first */ loose?: boolean }
/** what his thumbs do here */
export function thumbs(s: DreamSees, h: DreamHand): Does | null {
  if (s.world === 'hill') {
    const q = (s.boughs ?? []).filter((o) => o[1] < s.y - 45 && Math.max(o[0] - s.x, s.x - o[0] - o[2], 0) < (s.y > 1390 ? 900 : 260)).sort((a, b) => b[1] - a[1])[0]; if (!q) return { way: 0, flicks: 0 };
    const d = q[0] + q[2] / 2 - s.x, edge = Math.max(q[0] - s.x, s.x - q[0] - q[2], 0); return { way: Math.abs(d) < 18 ? 0 : d > 0 ? 1 : -1, flicks: edge < 60 ? (s.y - q[1] > 78 ? 2 : 1) : 0 };
  }
  const gone0 = Array.isArray(s.gone) ? s.gone.includes(0) : (s.gone as ReadonlySet<number>).has(0);
  if (s.world === 'dream' && s.x > 5060 && s.x <= 6640 && (gone0 || s.x > 6290)) return walk(s, gone0 || s.eats === 0 ? 5790 : 6200, 'low', gone0 || s.eats === 0); // (out of the hole behind the first ledge)
  if (s.world === 'awake' && s.x > 2175 && s.x < 2345 && Math.abs((s.tapir ?? 0) - 2440) < 120) return walk(s, 2150, 'low', true); // (it lies in the trunk: he dreams)
  if (s.world === 'awake' && s.x > 2275 && s.x < 2605 && s.y < 1700) return { way: 1, flicks: 0 }; // (through the trunk)
  if (s.world === 'awake' && s.x > 3700 && s.x < 3960 && s.y < 1600) return walk(s, 3720, 'low', true); // (back up from under the wrong flower)
  // (on the stump before it, and it lies elsewhere: the flower over it calls him, and brings it)
  if (s.world === 'awake' && s.x > 4745 && s.x < 5060 && s.y > 1700 && Math.abs((s.tapir ?? 4870) - 4870) > 200) return walk(s, 4890, 'low', true);
  // (awake at the ledge with no flower by it, and no step there: he dreams again)
  if (s.world === 'awake' && s.x > 5420 && s.x < 6250 && s.y > 1410 && Math.abs((s.tapir ?? 6155) - 6155) > 80) return walk(s, 5790, 'low', true);
  if (s.x > 6440) {
    const B = s.blooms ?? [], X = (x: number) => B.find((f) => f.x === x)!, awake = s.world === 'awake', t = s.tapir ?? 0;
    // (fallen into the hole behind the first ledge, or not over it yet)
    if (s.x < 6640 && s.y > 1400) return awake ? walk(s, 6545, 'low', true) : walk(s, 5790, 'high');
    const had = (k: number) => (s.gone instanceof Set ? s.gone.has(k) : (s.gone as readonly number[]).includes(k));
    if (s.x < 7900) {
      if (!awake) {
        if (had(2)) return walk(s, 9310, 'high'); // (he is past it already, and has come back)
        // (it is at one of them: back to the flower. Down in the hollow: to the one there)
        if (s.eats !== null) return s.y > 1500 ? walk(s, 7230, 'low', true) : walk(s, 7080, 'high', true);
        return h.fork === 'find' || had(1) || s.y > 1500 ? walk(s, 7570, 'high') : { way: 0, flicks: 0 }; // (he stands and waits; or goes on at once, and waits beyond the far one)
      }
      if (s.y < 1100) return walk(s, 8000, 'high'); // (the shelf)
      if (Math.abs(t - 6830) < 60 && s.y < 1310 && s.x < 7160) return s.y < 1250 ? { way: 1, flicks: s.x < 6860 ? 0 : 2 } : s.x > 6980 ? { way: -1, flicks: 0 } : { way: -1, flicks: 1 };
      if (Math.abs(t - 7420) < 60) { // (up on it, up to the twig, back to what there is to find, and out)
        if (s.y > 1310) return s.y > 1500 ? walk(s, 7420, 'low') : walk(s, 7660, 'high');
        return s.finds ? walk(s, 8000, 'high') : s.y > 1250 && s.x < 7160 ? { way: 1, flicks: 0 } : walk(s, 7480, 'high');
      }
      return s.y > 1310 ? walk(s, 7230, 'low', true) : walk(s, 7080, 'low', true);
    }
    const legs = [[8200, 9310, 8420], [9860, 11280, 10080]] as const, L = legs.find((q) => s.x < q[1] + 170);
    if (!L) return walk(s, 14000, 'high') && (Math.abs(s.x - B.at(-1)!.x) < 60 && awake ? { way: 1, flicks: 1 } : { way: 1, flicks: 0 });
    if (!awake) { // (past two: over the first, under the second)
      const on = L[0] === 9860 && h.past !== 'low' ? (s.x < 10560 ? 'high' : 'low') : (h.past ?? 'high'); return walk(s, L[1], on, Math.abs(s.x - L[1]) < 130); }
    if (s.x < L[1] - 150 && !(s.y > 1400 && s.x > L[1] - 215)) return walk(s, L[0], 'high', true); // (on a twig under a fruit: back up)
    if (Math.abs(t - L[1]) < 60) return s.y > 1480 ? walk(s, L[1], 'low') /* (beside it: up on it first) */ : walk(s, L[1] + 600, 'high');
    return walk(s, L[1], 'low', true);
  }
  const rules: readonly Rule[] = s.world === 'dream' && s.eats !== null ? BACK : ROAD;
  const q = rules.find((r) => r[0] === s.world && s.x >= r[1] && s.x < r[2] && s.y >= r[3] && s.y < r[4]);
  return q ? { way: q[5], flicks: q[6] } : null;
}
/** in the level (direct/level82.ts): up the tree, by the boughs of whichever world he is in, to the flower at their end */
function climbs(s: DreamSees): Does | null {
  // (not on to a bough it lies on: on to its back)
  const all = s.ground ?? [], G = all.filter((q) => !all.some((o) => o[2] === TAPIR.w && Math.abs(q[1] - o[1] - TAPIR.h) < 3 && o[0] < q[0] + q[2] && o[0] + o[2] > q[0] && q[2] < 200)), me = G.find((q) => s.x > q[0] - 24 && s.x < q[0] + q[2] + 24 && Math.abs(q[1] - s.y) < 10); if (!me) return null;
  const off = (q: Bough) => Math.max(q[0] - s.x, s.x - q[0] - q[2], 0), over = (far: number) => G.filter((q) => me[1] - q[1] > 45 && me[1] - q[1] < 175 && off(q) < far && q[2] < 600).sort((a, b) => b[1] - a[1] || off(a) - off(b))[0];
  const f = (s.blooms ?? []).filter((q) => me[1] - q.y > 60 && me[1] - q.y < 420 && Math.abs(q.x - s.x) < 420).sort((a, b) => b.y - a.y)[0], up = over(300) ?? (f ? undefined : over(700));
  if (up) { const d = up[0] + up[2] / 2 - s.x, edge = d > 0 ? me[0] + me[2] - s.x : s.x - me[0]; return { way: Math.abs(d) < 14 ? 0 : d > 0 ? 1 : -1, flicks: off(up) < 62 || (edge < 42 && off(up) < 230) ? (me[1] - up[1] > 88 || off(up) > 40 ? 2 : 1) : 0, to: [up[0], up[0] + up[2]] }; }
  if (!f) return null;
  const d = f.x - s.x; return Math.abs(d) < 34 ? { way: 0, flicks: me[1] - f.y > 265 ? 2 : 1 } : { way: d > 0 ? 1 : -1, flicks: (d > 0 ? me[0] + me[2] - s.x : s.x - me[0]) < 42 ? 2 : 0, to: [f.x - 40, f.x + 40] };
}
/** up through the crown, to the right, from bough to bough */
function strolls(s: DreamSees): Does | null {
  const G = s.ground ?? [], me = G.find((q) => s.x > q[0] - 24 && s.x < q[0] + q[2] + 24 && Math.abs(q[1] - s.y) < 10); if (!me) return null;
  const q = G.filter((o) => o !== me && o[0] + o[2] > s.x + 60 && Math.abs(me[1] - o[1]) < 170 && (me[1] > o[1] || o[0] > me[0] + me[2] - 40) && o[0] - s.x < 700).sort((a, b) => a[0] - b[0])[0]; if (!q) { // (he has fallen beside the last one: back to it)
    const b = G.filter((o) => me[1] - o[1] > 45 && me[1] - o[1] < 150).sort((a, c) => Math.abs(a[0] + a[2] / 2 - s.x) - Math.abs(c[0] + c[2] / 2 - s.x))[0]; if (!b) return { way: 1, flicks: 0 };
    const d = b[0] + b[2] / 2 - s.x, off = Math.max(b[0] - s.x, s.x - b[0] - b[2], 0); return { way: Math.abs(d) < 12 ? 0 : d > 0 ? 1 : -1, to: [b[0], b[0] + b[2]], flicks: off < 62 ? 2 : 0 };
  }
  const gap = q[0] - s.x, up = me[1] - q[1], end = me[0] + me[2] - s.x; return { way: 1, to: [q[0], q[0] + q[2]], flicks: gap < 95 || end < 40 ? (up > 88 || gap > 150 ? 2 : 1) : 0 };
}
const T82 = { first: FIRST.dx, foot: WALK_AT[1], top: WALK_AT[1] + 695 };
/** the walk before the tree: from bough to bough, and at the last one of either world up into the flower */
function walks(s: DreamSees): Does | null {
  const me = (s.ground ?? []).find((q) => s.x > q[0] - 24 && s.x < q[0] + q[2] + 24 && Math.abs(q[1] - s.y) < 10), f = (s.blooms ?? []).find((q) => q.x > WALK_AT[0] && q.x < WALK_AT[1] && (s.world === 'awake') === (q.x < WALK_AT[0] + 1300)); if (!me || !f) return null;
  if (me[0] < f.x && me[0] + me[2] > f.x) { const d = f.x - s.x; return { way: Math.abs(d) < 20 ? 0 : d > 0 ? 1 : -1, flicks: Math.abs(d) < 20 ? 1 : 0 }; } // (under it)
  return me[0] < f.x && f.x - me[0] - me[2] < 160 ? { way: 1, flicks: me[0] + me[2] - s.x < 45 ? 1 : 0 } : strolls(s);
}
/** what his thumbs do in the level: the heart's two halves as in the toy, the rest by looking */
export function thumbs82(s: DreamSees, h: DreamHand): Does | null {
  const at = (dx: number, dy: number): DreamSees => ({ ...s, x: s.x - dx, y: s.y - dy, tapir: s.tapir === undefined ? undefined : s.tapir - dx, ground: s.ground?.map((q) => [q[0] - dx, q[1] - dy, q[2]] as const), boughs: s.boughs?.map((q) => [q[0] - dx, q[1] - dy, q[2]] as const), blooms: s.blooms?.map((q) => ({ x: q.x - dx, y: q.y - dy })) });
  // (he has let go once more in one of the first two flowers, and stands on the low bough under it: up into it again)
  const low = s.world === 'awake' ? RETURNS.awake : s.world === 'dream' ? RETURNS.dream : null, over = low && Math.abs(s.y - low[1]) < 10 && s.x > low[0] - 24 && s.x < low[0] + low[2] + 24 ? low[0] + low[2] / 2 - s.x : null;
  if (over !== null) return { way: Math.abs(over) < 20 ? 0 : over > 0 ? 1 : -1, flicks: Math.abs(over) < 20 ? 1 : 0 };
  if (s.x < T82.first + 660 && s.world === 'awake') return s.x > T82.first + 510 ? { way: 1, flicks: 1 } : s.x > T82.first + 60 ? { way: 1, flicks: 0 } : strolls(s);
  if (s.x > WALK_AT[0] - (s.world === 'awake' ? 395 : -700) && s.x < T82.foot && Math.abs(s.y - 3198) < 200) return walks(s);
  if (s.x >= T82.foot && s.x < T82.top - 5 && s.y < 440 + FIRST.dy) { if (s.world === 'awake' && ((s.y < SECOND.dy + 400 + 130 && s.x > T82.foot + 440) || (Math.abs(s.y - LEDGE[1]) < 10 && s.x < LEDGE[0] + 180))) return walk(s, T82.top + 200, 'high'); return climbs(s); }
  const P = s.x < T82.foot ? FIRST : SECOND, q = thumbs(at(P.dx, P.dy - 900), h); return q?.to ? { ...q, to: [q.to[0] + P.dx, q.to[1] + P.dx] } : q;
}
/** in the air: on as he set off, and back if he is past where he meant to land */
export const aloft = (x: number, d: Does | null): -1 | 0 | 1 => (!d ? 0 : !d.to ? d.way : d.way > 0 ? (x > d.to[1] - 12 ? -1 : x > d.to[1] - 45 ? 0 : 1) : d.way < 0 ? (x < d.to[0] + 12 ? 1 : x < d.to[0] + 45 ? 0 : -1) : 0);
/** the whole road on the real engine; `pauses`: as he lands on its back he stands there so long first (s); `lost`: from when to when he runs, hops, hangs and lets go as it comes (s) */
export function dreamWalk(h: DreamHand & { pauses?: number; seed?: number; lost?: readonly [number, number]; /** in the dream he stands so long on every bough he comes to (s) */ lingers?: number }, setting: 'normal' | 'easy' = 'normal', most = 200, way: DreamWay | 'level' = 'road', watch?: (t: number, H: DreamPiece, p: { x: number; y: number; grounded: boolean; vy: number }, pad: Pad) => void) {
  const sim = chairToy(DREAM_TOY, (s) => (way === 'level' ? level82Layout(s) : dreamLayout(s, way)), setting), brain = way === 'level' ? thumbs82 : thumbs, H = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece, p = sim.p, touch = (on: boolean) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = on ? 1 : 0; };
  let seed = h.seed ?? 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, late = () => h.late * (0.7 + 0.6 * rnd());
  let err = 0, fell = 0, still = 0, lastX = 0, foot = p.y, idle = 0, hang = -1, next = 0, press = 0, hold = 0, second = 0, going: Does | null = null, t = 0, on = 0, rest = 0, stray = 0, bough = -1, stay = 0; const end = (sim.stage as { exitTotemX: number });
  for (let i = 0; i < most * 30; i++) {
    t = i / 30; let pad: Pad = {}, thumb = true;
    if (p.grounded && !H.hangs) foot = p.y;
    still = p.grounded && !H.hangs && Math.abs(p.x - lastX) < 2 ? still + 1 : 0; lastX = p.x; if (still > 24 || H.falls !== fell) err = 0; fell = H.falls; // (he stands and nothing comes of it: he looks where he is)
    const back = p.grounded && !H.hangs && H.row.tapirId !== null && (sim.e as unknown as { standingOnId: number }).standingOnId === H.row.tapirId; if (back && !on) rest = t + (h.pauses ?? late()); on = back ? on + 1 : 0;
    const under = p.grounded && !H.hangs ? (sim.e as unknown as { standingOnId: number }).standingOnId : -1; if (h.lingers && under >= 0 && under !== bough) { bough = under; if (H.world === 'dream') stay = t + h.lingers; }
    if (h.lost && t >= h.lost[0] && t < h.lost[1]) { if (i % 14 === 0) { stray = Math.floor(rnd() * 8); if (stray < 5 && p.grounded) hold = 9; press = stray < 5 ? 1 : 0; } pad = stray % 4 < 2 ? { right: true } : stray % 4 === 2 ? { left: true } : {}; if (press) { press = 0; pad = { ...pad, press: true, jump: true, up: true }; } else if (hold > 0) { hold--; pad = { ...pad, jump: true }; } if (H.hangs) { thumb = Math.floor(t / 2.2) % 2 === 0; if (!thumb) pad = {}; } hang = H.hangs ? H.hangs.i : -1; next = t + 0.5; second = 0; }
    else if (H.hangs) { if (hang !== H.hangs.i) { hang = H.hangs.i; idle = t + late(); } if (t >= idle) thumb = false; next = t + late(); press = hold = second = 0; }
    else {
      if (hang >= 0) { hang = -1; next = t + late(); }
      if (H.fresh.holds()) next = t + late(); // (set back: a fresh thumb)
      const q = t < next || t < stay || (back && t < rest) || H.lid >= 0 ? null : brain({ x: p.x + err, y: foot, world: H.world, eats: H.eats, gone: H.gone, finds: H.found.size, stands: p.grounded, boughs: H.row.hill ? [...H.row.hill.boughs, H.row.hill.lid] : [], blooms: H.row.blooms, tapir: H.tapir?.x, ground: [...H.row.both, ...(H.world === 'awake' ? [...H.row.awake, ...(H.tapir ? [[H.tapir.x - TAPIR.w / 2, H.tapir.y - TAPIR.h, TAPIR.w] as const] : [])] : H.row.dream)] }, h);
      if (q && p.grounded) going = q; else if (!q && !p.grounded && t >= next) { const a = aloft(p.x + err, going); if (a) pad = a > 0 ? { right: true } : { left: true }; }
      if (q) { if (q.way) pad = q.way > 0 ? { right: true } : { left: true }; if (q.flicks && p.grounded && !press && !hold) { press = 1; second = q.flicks > 1 ? (h.loose ? 7 + Math.floor(9 * rnd()) : 10) : 0; } }
      if (press) { pad = { ...pad, press: true, jump: true, up: true }; press = 0; err = (h.off ?? 0) * (2 * rnd() - 1); hold = 8 + Math.floor(4 * rnd()); /* (a flick that is lifted at once is a whole jump all the same: touchGestures.ts) */ }
      else if (hold > 0) { hold--; pad = { ...pad, jump: true }; }
      if (second > 0 && p.grounded && hold <= 0) second = 0; // (landed already: no second flick)
      if (second > 0 && --second === 0) press = 1;
    }
    touch(thumb); sim.frame(thumb ? pad : {});
    watch?.(t, H, p, pad);
    if (H.world === 'awake' && end.exitTotemX < 1e5 && p.x > end.exitTotemX - 40 && p.grounded) return { won: true, t, falls: H.falls, doors: H.doors, finds: H.found.size, log: H.log };
  }
  return { won: false, t, falls: H.falls, doors: H.doors, finds: H.found.size, log: H.log };
}
