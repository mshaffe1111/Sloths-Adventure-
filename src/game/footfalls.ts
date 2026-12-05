/**
 * footfalls — the beat a walking giant gives the pieces around it (gait.ts walks it; pieces/gaitPiece.ts writes it each fixed step).
 *
 * The engine owns ONE of these a stage run and lends it on the piece hook (stagePiece.types.ts PieceHost.footfalls). The walker's piece
 * writes it; every other piece only reads it: a hanging thread swings by the time since the last landing and hangs still when nothing
 * walks, a line of frogs hops on each new landing. Game time only (the engine's fixed steps), so the same steps always give the same
 * beat, and a pause holds it.
 *
 * Pure data (no canvas, no engine). No stage id, world number, seed or x.
 */
export interface Footfalls {
  /** feet landed since the stage started (a reader tells a new landing by the count it last saw) */
  count: number;
  /** game time the last foot landed (-Infinity before the first), and the world x it landed at */
  at: number;
  x: number;
  /** how hard it landed: 1 a step, 0.5 a half-step, 2 a stamp */
  weight: number;
  /** a walker is walking this step (false: stopped, listening, resting, or the stage has none) */
  walking: boolean;
  /** seconds until its next foot lands while it walks (Infinity when nothing walks): a reader may lead its move by it */
  next: number;
  /** seconds between its footfalls on this setting (0: the stage has no walker) */
  every: number;
  /** game time of the last SPARED miss, a rumble with no cost: a reader flashes (-Infinity before one) */
  flashAt: number;
}

export const newFootfalls = (): Footfalls => ({ count: 0, at: -Infinity, x: 0, weight: 0, walking: false, next: Infinity, every: 0, flashAt: -Infinity });

/** back as a stage starts (the engine's one object is kept: every piece holds the same one) */
export function resetFootfalls(f: Footfalls): Footfalls {
  return Object.assign(f, newFootfalls());
}

/** a foot lands: one more on the count, when, where and how hard */
export function land(f: Footfalls, t: number, x: number, weight = 1): void {
  f.count += 1;
  f.at = t;
  f.x = x;
  f.weight = weight;
}

/** seconds since the last foot landed (Infinity before the first) */
export const sinceFootfall = (f: Footfalls, t: number): number => t - f.at;
