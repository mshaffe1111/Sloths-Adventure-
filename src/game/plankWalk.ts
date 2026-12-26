/**
 * plankWalk — THE FLOOR THAT BREAKS (6-1's main; `planks: true` on a breaking floor, direct/lay.ts; the lead and DIRECT-61, 12-23): nine or ten old
 * planks on two ropes. LOOKS AND SOUND ONLY: when it breaks, how long it holds and what holds him are the engine's own (type 'fragile'), untouched.
 *   he lands      it sags about 14 px under him, one creak; he looks down
 *   0.4 s on      a deeper creak, dust out of every joint, the planks tip one by one from where he is; he looks up at us
 *   it breaks     all of it, outward from him, in a third of a second; the planks tumble and fall with him, their splashes come just after his; a few float
 * whole again whenever the engine makes the floor whole. Everything here is worked out from the time since he landed and since it broke; no clock of
 * its own, no stage id, world number or x. Drawn and run by pieces/plankPiece.ts.
 */
import { CRUMBLE_HOLD } from './regrow.ts';
import type { Platform } from './types.ts';

/** the walk (px, s) */
export const PLANKS = {
  /** a plank's share of the walk, and the gap between two */
  each: 76, gap: 7,
  /** the shortest walk (two short planks: 6-1's stump that looks like the walk), the deepest floor (it is a thin thing); a hung board, shortest and longest */
  least: 90, thin: 40, board: [100, 420],
  sag: 14, sagIn: 0.22, near: 130,
  /** with nothing beside an end and water or ground this near under it, that end is tied to an old post in it; further down it hangs */
  post: 84,
  creak2: 0.4, wave: 0.055, tip: 9, tipIn: 0.13, dust: 0.75,
  /** all of it has let go this long after it breaks; how it falls: a breath behind him, never ahead of him */
  let: 0.33, lag: 0.05, g: 2300, fall: 900,
  sink: 0.6, float: 3,
  /** he looks up at us this long into the fall */
  stare: 0.5,
} as const;

export const plankCount = (width: number): number => Math.max(1, Math.round(width / PLANKS.each));
/** a walk is two planks at the least: one is a stump */
export const planksOf = (width: number): number => Math.max(2, plankCount(width));
export const holdOf = (p: Platform): number => p.crumbleAfter ?? p.creak ?? p.hold ?? CRUMBLE_HOLD;
const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** a steady odd number for plank `i` of floor `id` (0..1) */
export const odd = (id: number, i: number, k = 0): number => { const v = Math.sin(id * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };

/** how far the ropes hang at x (px), `load` 0..1 of him on them at `at` */
export function sagAt(p: Pick<Platform, 'x' | 'width'>, x: number, at: number, load: number): number {
  const a = Math.max(p.x + 1, Math.min(p.x + p.width - 1, at)), x1 = p.x + p.width;
  const u = x < a ? (x - p.x) / (a - p.x) : (x1 - x) / (x1 - a);
  // (near an end the rope is short: it cannot sag so far)
  return PLANKS.sag * load * Math.max(0, Math.min(1, u)) ** 0.8 * Math.min(1, Math.min(a - p.x, x1 - a) / PLANKS.near);
}
/** how far his weight has come on, `s` seconds after he landed: down past it a little, and back */
export const loadAt = (s: number): number => { const u = Math.min(1, s / PLANKS.sagIn); return u + 0.22 * Math.sin(u * Math.PI) * (1 - u * 0.5); };

export interface PlankPose { x: number; y: number; turn: number; /** gone under: how much of it still shows (0..1) */ a: number }
/** plank `i` while it holds, `s` s since he landed (under 0: nobody has), him at `at`, his weight `load`: its middle, `y` px under the floor's top */
export function plankAt(p: Pick<Platform, 'id' | 'x' | 'width'>, i: number, s: number, at: number, load: number): PlankPose {
  const n = planksOf(p.width), w = p.width / n, x = p.x + (i + 0.5) * w;
  let turn = (odd(p.id, i) - 0.5) * 0.035, y = (odd(p.id, i, 1) - 0.5) * 2.4;
  if (load > 0) { const a = sagAt(p, x - w / 2, at, load), b = sagAt(p, x + w / 2, at, load); y += (a + b) / 2; turn += Math.atan2(b - a, w); }
  const mine = Math.max(0, Math.min(n - 1, Math.floor((at - p.x) / w))), far = Math.abs(i - mine);
  const t = s - PLANKS.creak2 - far * PLANKS.wave;
  if (s >= 0 && t > 0) {
    // (from him outward; the one he stands on only shivers, so his feet are never on air)
    const k = ease(t / PLANKS.tipIn), way = i === mine ? 0 : i < mine ? -1 : 1, by = i === mine ? 1.2 : PLANKS.tip * (0.55 + 0.6 * odd(p.id, i, 2));
    turn += ((by * Math.PI) / 180) * (way || 1) * k + Math.sin(t * 34 + i) * 0.012;
    y += (i === mine ? 0 : 3.5) * k + Math.sin(t * 41 + i * 2) * 0.7;
  }
  return { x, y, turn, a: 1 };
}

/** when plank `i` lets go (s after the break), him at `at` as it broke */
export function letGo(p: Pick<Platform, 'x' | 'width'>, i: number, at: number): number {
  const n = planksOf(p.width), x = p.x + ((i + 0.5) * p.width) / n, most = Math.max(at - p.x, p.x + p.width - at, 1);
  return PLANKS.lag + PLANKS.let * Math.min(1, Math.abs(x - at) / most) - PLANKS.lag * Math.min(1, Math.abs(x - at) / most);
}
/** how far a plank has dropped `t` s after it let go, and how long a drop of `d` takes it */
export const dropped = (t: number): number => { const t1 = PLANKS.fall / PLANKS.g; return t <= 0 ? 0 : t < t1 ? (PLANKS.g * t * t) / 2 : (PLANKS.fall * t1) / 2 + PLANKS.fall * (t - t1); };
export const dropTime = (d: number): number => { const t1 = PLANKS.fall / PLANKS.g, d1 = (PLANKS.fall * t1) / 2; return d <= 0 ? 0 : d < d1 ? Math.sqrt((2 * d) / PLANKS.g) : t1 + (d - d1) / PLANKS.fall; };
/** the planks that float afterwards: three (two on a short walk), spread out, none over his head */
export function floats(p: Pick<Platform, 'x' | 'width'>, at: number): number[] {
  const n = planksOf(p.width), mine = Math.floor(((at - p.x) / p.width) * n), out: number[] = [];
  for (const u of [0.18, 0.5, 0.82, 0.34, 0.66]) { const i = Math.round(u * (n - 1)); if (Math.abs(i - mine) > 1 && !out.includes(i)) out.push(i); }
  return out.slice(0, n > 6 ? PLANKS.float : 1);
}
/** plank `i`, `t` s after it broke with him at `at`, over water (or ground) whose top is `below` px under the floor's: where it is, and whether it has come down */
export function fallenAt(p: Pick<Platform, 'id' | 'x' | 'width'>, i: number, t: number, at: number, hold: number, below: number, wet: boolean): PlankPose & { down: number } {
  const from = plankAt(p, i, hold, at, 1), t0 = letGo(p, i, at), v = t - t0;
  if (v <= 0) return { ...from, down: -1 };
  const way = from.x < at ? -1 : 1, land = dropTime(below - from.y), air = Math.min(v, land), spin = (1.6 + 2.6 * odd(p.id, i, 3)) * way, down = v - land;
  const x = from.x + way * (12 + 46 * odd(p.id, i, 4)) * air, turn = from.turn + spin * air;
  if (down < 0) return { x, y: from.y + dropped(v), turn, a: 1, down };
  if (wet && floats(p, at).includes(i)) {
    // (under, up again, and it lies there rocking)
    const y = below + 5 + 26 * Math.exp(-3.2 * down) * Math.sin(down * 6) + 1.6 * Math.sin(down * 1.9 + i), flat = Math.round(turn / Math.PI) * Math.PI;
    return { x: x + way * 3 * Math.min(down, 8), y, turn: turn + (flat - turn) * ease(down / 0.5) + 0.05 * Math.sin(down * 1.6 + i), a: 1, down };
  }
  return { x, y: below + (wet ? 70 * down : 0), turn, a: Math.max(0, 1 - down / PLANKS.sink), down };
}

/** A HUNG BOARD (`hung: 'board'`, World 6's floating ledges): it always holds him; in the picture alone it gives `dip` px as he lands, comes back to `stay` while he stands, and leans his way */
export const BOARD = { dip: 9, stay: 4, lean: 0.03, settle: 0.7, back: 0.25 } as const;
/** how far it is down (px), `s` s after he landed on it */
export const dipAt = (s: number): number => BOARD.stay + (Math.min(1, s / 0.08) - 1) * BOARD.stay + (s < BOARD.settle ? (BOARD.dip - BOARD.stay) * Math.sin(Math.min(1, s / BOARD.settle) * Math.PI * 3) * (1 - s / BOARD.settle) : 0);

/** what is wrong with a `planks` floor or a hung board, in words (direct/lay.ts throws it), or null */
export function plankFault(f: { x0: number; x1: number; y?: number; crumble?: boolean; thin?: number; planks?: true; hung?: true | 'board'; ropes?: true | number }): string | null {
  if (f.ropes !== undefined && !f.planks && f.hung !== 'board') return 'ropes on a floor that hangs on none: they are for `planks` and a hung board';
  if (typeof f.ropes === 'number' && f.y !== undefined && f.ropes > f.y - 60) return `its ropes are tied at y ${f.ropes}, no way over it (y ${f.y}): 60 px or more`;
  if (f.hung === 'board') {
    const w = f.x1 - f.x0, [a, b] = PLANKS.board;
    if (f.crumble || f.planks) return 'a hung board that breaks: a floor that breaks is `planks`, a hung board always holds him';
    if (w < a || w > b) return `a hung board ${w} px long: ${a} to ${b}`;
    return f.thin !== undefined && f.thin <= PLANKS.thin ? null : `a hung board is thin (thin: ${PLANKS.thin} or less)`;
  }
  if (!f.crumble) return 'planks on a floor that does not break (crumble: true)';
  if (f.x1 - f.x0 < PLANKS.least) return `a plank walk ${f.x1 - f.x0} px long: ${PLANKS.least} or more, or it is no walk`;
  if (!(f.thin !== undefined && f.thin <= PLANKS.thin)) return `a plank walk is thin (thin: ${PLANKS.thin} or less), never a block of earth`;
  return null;
}
