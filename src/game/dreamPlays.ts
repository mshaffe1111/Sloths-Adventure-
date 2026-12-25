/** 8-2's road as a hand walks it that knows it (DIRECT-59's hand8.mjs, carried on; DIRECT-65): for its test and for tools/testlink/dreamplay.mts. Where he runs and where he flicks: how a player answers, not what the rule says */
import { chairToy } from './direct/chairsToy.ts';
import { DREAM_TOY, dreamLayout, type DreamWay } from './direct/dreamHarness.ts';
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
  [A, 3925, 4030, 1650, ALL, -1, 2], [A, 4030, 4180, 0, ALL, -1, 2], [A, 4810, 4940, 0, ALL, 1, 0], [A, 4940, 5020, 0, ALL, 1, 2], [A, 5020, 5355, 0, ALL, 1, 0], [A, 5355, 5405, 0, ALL, 1, 1], [A, 5405, 5995, 0, ALL, 1, 0], [A, 5995, 6067, 0, ALL, 1, 2], [A, 6067, 6175, 0, ALL, 1, 0], [A, 6175, 6250, 0, ALL, 1, 2],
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
/** the climb over the shelf: his feet's height, which way on, from which x, to which */
const CLIMB: ReadonlyArray<readonly [number, -1 | 1, number, number]> = [[1060, 1, 7130, 7315], [945, 1, 7325, 7495], [830, -1, 7475, 7315], [715, -1, 7295, 7140]];
export interface DreamHand { /** his thumb is so late, every time he has to look (s) */ late: number; fork?: 'low' | 'high'; past?: 'low' | 'high'; /** he flicks up to so many px too soon or too late (px) */ off?: number; /** his second flick comes 0.23 to 0.5 s after the first */ loose?: boolean }
/** what his thumbs do here */
export function thumbs(s: DreamSees, h: DreamHand): Does | null {
  if (s.world === 'hill') {
    const q = (s.boughs ?? []).filter((o) => o[1] < s.y - 45 && Math.max(o[0] - s.x, s.x - o[0] - o[2], 0) < (s.y > 1390 ? 900 : 190)).sort((a, b) => b[1] - a[1])[0]; if (!q) return { way: 0, flicks: 0 };
    const d = q[0] + q[2] / 2 - s.x, edge = Math.max(q[0] - s.x, s.x - q[0] - q[2], 0); return { way: Math.abs(d) < 18 ? 0 : d > 0 ? 1 : -1, flicks: edge < 60 ? (s.y - q[1] > 84 ? 2 : 1) : 0 };
  }
  const gone0 = Array.isArray(s.gone) ? s.gone.includes(0) : (s.gone as ReadonlySet<number>).has(0);
  if (s.world === 'dream' && s.x > 5060 && s.x <= 6640 && (gone0 || s.x > 6290)) return walk(s, gone0 || s.eats === 0 ? 5790 : 6200, 'low', gone0 || s.eats === 0); // (out of the hole behind the first ledge)
  if (s.world === 'awake' && s.x > 3700 && s.x < 3960 && s.y < 1600) return walk(s, 3720, 'low', true); // (back up from under the wrong flower)
  // (awake at the ledge with no flower by it, and no step there: he dreams again)
  if (s.world === 'awake' && s.x > 5420 && s.x < 6250 && s.y > 1430 && Math.abs((s.tapir ?? 6155) - 6155) > 80) return walk(s, 5790, 'low', true);
  if (s.x > 6440) {
    const B = s.blooms ?? [], X = (x: number) => B.find((f) => f.x === x)!, awake = s.world === 'awake', t = s.tapir ?? 0;
    // (fallen into the hole behind the first ledge, or not over it yet)
    if (s.x < 6640 && s.y > 1400) return awake ? walk(s, 6545, 'low', true) : walk(s, 5790, 'high');
    const had = (k: number) => (s.gone instanceof Set ? s.gone.has(k) : (s.gone as readonly number[]).includes(k)), to = h.fork === 'high' && s.y < 1500 && !had(1) ? 6765 : 7790;
    if (s.x < 7900) {
      if (!awake && had(2)) return walk(s, 9310, 'high'); // (he is past it already, and has come back)
      if (!awake && s.eats === 2 && s.x < 7430) return s.y > 1500 ? walk(s, 7230, 'low', true) : { way: s.x > 7230 ? -1 : 1, flicks: 0 }; // (off the end, and down into it)
      if (!awake) return s.eats === null ? walk(s, to, 'low') : s.eats === 1 ? (s.y > 1500 ? walk(s, 7600, 'high') : walk(s, 7080, 'high', true)) : s.eats === 2 ? walk(s, 7230, 'low', s.y > 1550) : walk(s, to, 'low');
      if (!s.finds && s.x < 7760) { // (up the crown to what there is to find: from each step to the middle of the next)
        const c = CLIMB.find((q) => Math.abs(q[0] - s.y) < 20); if (c) { const d = c[3] - s.x; return s.stands === false ? { way: Math.abs(d) < 16 ? 0 : d > 0 ? 1 : -1, flicks: 0 } : (s.x - c[2]) * c[1] < 0 ? { way: c[1], flicks: 0 } : c[0] === 1060 && s.x > 7215 ? { way: -1, flicks: 0 } : { way: c[1], flicks: 2 }; }
        if (s.y < 620) return { way: s.x < 7130 ? 1 : -1, flicks: 0 };
      }
      if (s.eats === 1 && s.y < 1310) return s.y < 1100 ? walk(s, 8000, 'high') : s.y < 1250 ? (s.x < 6785 ? { way: 1, flicks: 0 } : { way: 1, flicks: 2 }) : s.x > 6915 ? { way: -1, flicks: 0 } : { way: -1, flicks: 1 };
      if (s.y > 1400) return t > 7600 && s.eats === 2 ? (s.y < 1500 ? { way: 1, flicks: s.x > 7825 ? 2 : 0 } : { way: 1, flicks: s.x > 7630 ? 1 : 0 }) : walk(s, 7230, 'low', true);
      return walk(s, 7080, 'low', true);
    }
    const legs = [[8200, 9310, 8420], [9860, 11280, 10080]] as const, L = legs.find((q) => s.x < q[1] + 170);
    if (!L) return walk(s, 14000, 'high') && (Math.abs(s.x - B.at(-1)!.x) < 60 && awake ? { way: 1, flicks: 1 } : { way: 1, flicks: 0 });
    if (!awake) { // (past two: over the first, under the second)
      const on = L[0] === 9860 && h.past !== 'low' ? (s.x < 10560 ? 'high' : 'low') : (h.past ?? 'high'); return walk(s, L[1], on, Math.abs(s.x - L[1]) < 130); }
    if (s.x < L[1] - 150) return walk(s, L[0], 'high', true); // (on a twig under a fruit: back up)
    if (Math.abs(t - L[1]) < 60) return walk(s, L[1] + 600, 'high');
    return walk(s, L[1], 'low', true);
  }
  const rules: readonly Rule[] = s.world === 'dream' && s.eats !== null ? BACK : ROAD;
  const q = rules.find((r) => r[0] === s.world && s.x >= r[1] && s.x < r[2] && s.y >= r[3] && s.y < r[4]);
  return q ? { way: q[5], flicks: q[6] } : null;
}
/** in the air: on as he set off, and back if he is past where he meant to land */
export const aloft = (x: number, d: Does | null): -1 | 0 | 1 => (!d ? 0 : !d.to ? d.way : d.way > 0 ? (x > d.to[1] - 12 ? -1 : x > d.to[1] - 45 ? 0 : 1) : d.way < 0 ? (x < d.to[0] + 12 ? 1 : x < d.to[0] + 45 ? 0 : -1) : 0);
/** the whole road on the real engine; `pauses`: as he lands on its back he stands there so long first (s); `lost`: from when to when he runs, hops, hangs and lets go as it comes (s) */
export function dreamWalk(h: DreamHand & { pauses?: number; seed?: number; lost?: readonly [number, number] }, setting: 'normal' | 'easy' = 'normal', most = 200, way: DreamWay = 'road', watch?: (t: number, H: DreamPiece, p: { x: number; y: number; grounded: boolean; vy: number }, pad: Pad) => void) {
  const sim = chairToy(DREAM_TOY, (s) => dreamLayout(s, way), setting), H = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece, p = sim.p, touch = (on: boolean) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = on ? 1 : 0; };
  let seed = h.seed ?? 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, late = () => h.late * (0.7 + 0.6 * rnd());
  let err = 0, fell = 0, still = 0, lastX = 0, foot = p.y, idle = 0, hang = -1, next = 0, press = 0, hold = 0, second = 0, going: Does | null = null, t = 0, on = 0, rest = 0, stray = 0; const end = (sim.stage as { exitTotemX: number });
  for (let i = 0; i < most * 30; i++) {
    t = i / 30; let pad: Pad = {}, thumb = true;
    if (p.grounded && !H.hangs) foot = p.y;
    still = p.grounded && !H.hangs && Math.abs(p.x - lastX) < 2 ? still + 1 : 0; lastX = p.x; if (still > 24 || H.falls !== fell) err = 0; fell = H.falls; // (he stands and nothing comes of it: he looks where he is)
    const back = p.grounded && !H.hangs && H.row.tapirId !== null && (sim.e as unknown as { standingOnId: number }).standingOnId === H.row.tapirId; if (back && !on) rest = t + (h.pauses ?? late()); on = back ? on + 1 : 0;
    if (h.lost && t >= h.lost[0] && t < h.lost[1]) { if (i % 14 === 0) { stray = Math.floor(rnd() * 8); if (stray < 5 && p.grounded) hold = 9; press = stray < 5 ? 1 : 0; } pad = stray % 4 < 2 ? { right: true } : stray % 4 === 2 ? { left: true } : {}; if (press) { press = 0; pad = { ...pad, press: true, jump: true, up: true }; } else if (hold > 0) { hold--; pad = { ...pad, jump: true }; } if (H.hangs) { thumb = Math.floor(t / 2.2) % 2 === 0; if (!thumb) pad = {}; } hang = H.hangs ? H.hangs.i : -1; next = t + 0.5; second = 0; }
    else if (H.hangs) { if (hang !== H.hangs.i) { hang = H.hangs.i; idle = t + late(); } if (t >= idle) thumb = false; next = t + late(); press = hold = second = 0; }
    else {
      if (hang >= 0) { hang = -1; next = t + late(); }
      if (H.fresh.holds()) next = t + late(); // (set back: a fresh thumb)
      const q = t < next || (back && t < rest) || H.lid >= 0 ? null : thumbs({ x: p.x + err, y: foot, world: H.world, eats: H.eats, gone: H.gone, finds: H.found.size, stands: p.grounded, boughs: H.row.hill ? [...H.row.hill.boughs, H.row.hill.lid] : [], blooms: H.row.blooms, tapir: H.tapir?.x, ground: [...H.row.both, ...(H.world === 'awake' ? [...H.row.awake, ...(H.tapir ? [[H.tapir.x - TAPIR.w / 2, H.tapir.y - TAPIR.h, TAPIR.w] as const] : [])] : H.row.dream)] }, h);
      if (q && p.grounded) going = q; else if (!q && !p.grounded && t >= next) { const a = aloft(p.x + err, going); if (a) pad = a > 0 ? { right: true } : { left: true }; }
      if (q) { if (q.way) pad = q.way > 0 ? { right: true } : { left: true }; if (q.flicks && p.grounded && !press && !hold) { press = 1; second = q.flicks > 1 ? (h.loose ? 7 + Math.floor(9 * rnd()) : 10) : 0; } }
      if (press) { pad = { ...pad, press: true, jump: true, up: true }; press = 0; err = (h.off ?? 0) * (2 * rnd() - 1); hold = 8 + Math.floor(4 * rnd()); /* (a flick that is lifted at once is a whole jump all the same: touchGestures.ts) */ }
      else if (hold > 0) { hold--; pad = { ...pad, jump: true }; }
      if (second > 0 && --second === 0) press = 1;
    }
    touch(thumb); sim.frame(thumb ? pad : {});
    watch?.(t, H, p, pad);
    if (H.world === 'awake' && end.exitTotemX < 1e5 && p.x > end.exitTotemX - 40 && p.grounded) return { won: true, t, falls: H.falls, doors: H.doors, finds: H.found.size, log: H.log };
  }
  return { won: false, t, falls: H.falls, doors: H.doors, finds: H.found.size, log: H.log };
}
