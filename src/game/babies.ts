/**
 * babies — NOW THE BABIES WANT IT, AND HE IS THE THROWER (8-3's last thirty seconds, in gray, ENG-W5E). He hangs by his feet from a bough and swings; a baby drops into his arms; a flick up lets it go.
 * Four mothers hang round him, and ONE at a time has her eyes open: throw to her. It is the monkeys' own law read from the other side: shut eyes don't catch (the baby bounces off, delighted, and climbs
 * back into the row). Each one caught, another opens hers, and the swing goes a little faster. From the sixth on the two high ones wake as well: they are out of reach of a plain swing (lean). The last baby holds on.
 */
import { TROOP, throwAt, flyStep, type Fly } from './troop.ts';

export interface BabiesRow { /** in the level: Dot says the few words, not the picture */ level?: true; /** the bough he hangs from */ x: number; y: number; /** the floor under it */ floor: number; count: number; /** their mother, who waits for the last one, by the way out */ home: number; /** from this many caught on, one of the other troop hangs where the first mother hung, her hands always out: what she gets she tosses back on to his bough */ pale?: number }
/** the turns in which she has lent him her light (by their row; smallest.ts) */
export const LENT = new WeakSet<object>();
export const BABIES = {
  /** from the bough to his paws; how hard he throws, plain and leaned */
  arm: { L: 104, v: [600, 860] },
  /** one swing, for the first and the last of them (s); on Easy so much longer */
  T: [1.5, 0.95], easy: 1.25,
  /** the high mothers wake after this many */
  high: 5,
  /** a baby takes this long to drop into his arms (s) */
  drop: 0.26,
  /** the last one: so many flicks, or so long (s), and he gives up */
  holds: 3, holdsFor: 5,
  reach: 60,
  /** a high mother he cannot reach stretches so much further (px); nobody leans for `does` s: he does it by himself, for `keep` s */
  stretch: 74, does: 8, keep: 4,
  /** he stands still by himself while the last one goes to her mother and gives him her light (s) */
  still: 2.3,
} as const;
/** the mothers, from the bough's own place: low left, low right, high left, high right */
export const MOTHERS = [{ x: -212, y: -118 }, { x: 212, y: -118 }, { x: -226, y: -290 }, { x: 226, y: -290 }] as const;
export const beatFor = (caught: number, count: number, easy: boolean): number => (BABIES.T[0] + (BABIES.T[1] - BABIES.T[0]) * Math.min(1, caught / Math.max(1, count - 2))) * (easy ? BABIES.easy : 1);
/** which mother a thrown baby comes to, and when (s); -1 none */
export function comesTo(row: BabiesRow, q0: Fly, secs = 1.3): { by: number; at: number } {
  const q = { ...q0 }, dt = 1 / 60;
  for (let s = dt; s < secs; s += dt) { flyStep(q, dt); const by = nearMother(row, q); if (by >= 0) return { by, at: s }; }
  return { by: -1, at: secs };
}
/** ... leaned, only as hard as is needed (as the monkeys, troop.ts hurl): of all speeds from his whole lean down, the hardest that comes to her whose eyes are open; else his whole lean */
export function babyHurl(row: BabiesRow, f: number, lean: number, open: number): { fly: Fly; by: number } {
  const whole = babyThrow(row, f, lean), by = comesTo(row, whole).by; if (lean < 0.02 || by === open) return { fly: whole, by };
  const v = BABIES.arm.v[0] + (BABIES.arm.v[1] - BABIES.arm.v[0]) * lean, least = BABIES.arm.v[0] * (TROOP.least / TROOP.v[0]);
  for (let w = v - TROOP.try; ; w -= TROOP.try) { const k = Math.max(w, least) / v, q = { ...whole, vx: whole.vx * k, vy: whole.vy * k }; if (comesTo(row, q).by === open) return { fly: q, by: open }; if (w <= least) return { fly: whole, by }; }
}
export const nearMother = (row: BabiesRow, q: { x: number; y: number }): number => MOTHERS.findIndex((m) => Math.hypot(q.x - row.x - m.x, q.y - row.y - m.y - TROOP.L) < BABIES.reach);
export const babyThrow = (row: BabiesRow, f: number, lean: number): Fly => throwAt(row, f, lean, BABIES.arm);
