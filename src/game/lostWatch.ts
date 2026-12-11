/**
 * lostWatch — DOT'S HELP WHEN HE IS LOST (3-7's pieces, ENG-37B P6). Not falls (helpLadder.ts counts put-backs at a piece) and not going
 * back and forth with no progress by x (dotGuideWatch.ts StruggleWatch: on a loop, going west IS the way): LOST is time with no NEW
 * GROUND, ground being a coarse grid of cells of the world, a cell new the first time his feet stand in it.
 *
 * The level names its PLACES in the order he meets them (direct/lay.ts layout row `places`, each with the level's own words for it): the
 * next place is the first one he has not yet come near. After `rung1` s of play with no new cell, Dot NAMES the next place (rung 1, its
 * words). If he finds no new ground for `rung2` s more, she FLIES a little way toward it (rung 2: a point `fly` px from him toward it,
 * never past it), saying its short words again. Each rung is said once a place; new ground restarts the clock (not the rungs: a player
 * lost again before reaching the place hears the next rung, not the first again). Easy steps in sooner than Normal.
 *
 * A quick player never hears it (he finds new ground every few seconds); a wanderer pacing ground already seen hears rung 1, then rung 2.
 * Pure: game time in, at most one rung out per step; the engine sends it through Dot's one queue (one voice at a time). No stage ids.
 */

/** one place the level names (world px): where it is, the level's words for it, and how near counts as reaching it */
export interface LostPlace { x: number; y: number; say: string; /** rung 2's words (she flies toward it); unset: `say` again */ fly?: string; r?: number }

/** the clocks (s of play with no new cell) and the grid, by setting */
export const LOST = {
  cell: { w: 200, h: 150 },
  /** how near (world px, to his middle) is reaching a place, unless the place says */
  reach: 220,
  /** how far toward the place she flies at rung 2 (world px) */
  fly: 300,
  normal: { rung1: 20, rung2: 12 },
  easy: { rung1: 12, rung2: 8 },
} as const;

export interface LostRung { rung: 1 | 2; place: number; text: string; key: string; /** rung 2: where she flies to (world px) */ at?: { x: number; y: number } }

export class LostWatch {
  private seen = new Set<number>();
  private quiet = 0;
  private reached = 0;
  /** the rungs said at each place (0, 1 or 2) */
  private said: number[];
  private readonly clocks: { rung1: number; rung2: number };

  constructor(private readonly places: readonly LostPlace[], easy: boolean) {
    this.said = places.map(() => 0);
    this.clocks = easy ? LOST.easy : LOST.normal;
  }

  /** the place he is heading for now (its index), or -1 once every place is reached */
  get next(): number {
    return this.reached < this.places.length ? this.reached : -1;
  }

  /** s of play since he last stood on new ground */
  get lostFor(): number {
    return this.quiet;
  }

  /**
   * One step of play (`dt` s): his feet at (x, feet), standing (`ground`: his feet on something, a floor, a root, a climb; in the air a
   * cell is not stood in). Returns a rung to say now, or null.
   */
  step(dt: number, x: number, feet: number, ground: boolean): LostRung | null {
    // (a place he comes near is reached, and every place before it: he is past them in the level's order)
    for (let i = this.places.length - 1; i >= this.reached; i--) {
      const p = this.places[i];
      if (Math.hypot(x - p.x, feet - 50 - p.y) <= (p.r ?? LOST.reach)) {
        this.reached = i + 1;
        this.quiet = 0;
        this.rung1Now = false;
        break;
      }
    }
    if (ground) {
      const k = Math.floor(x / LOST.cell.w) * 100003 + Math.floor(feet / LOST.cell.h);
      if (!this.seen.has(k)) {
        this.seen.add(k);
        this.quiet = 0;
        this.rung1Now = false;
        return null;
      }
    }
    this.quiet += dt;
    const i = this.next;
    if (i < 0) return null;
    const rung = this.said[i];
    // (rung 2 comes rung2 s after rung 1 when both fall in this lost spell; after rung2 s of a new spell when rung 1 was said in an earlier one)
    const due = rung === 0 ? this.clocks.rung1 : rung === 1 ? (this.rung1Now ? this.clocks.rung1 : 0) + this.clocks.rung2 : Infinity;
    if (this.quiet < due) return null;
    const p = this.places[i];
    this.said[i] = rung + 1;
    if (rung === 0) {
      this.rung1Now = true;
      return { rung: 1, place: i, text: p.say, key: `struggle:lost:${i}:1` };
    }
    const d = Math.hypot(p.x - x, p.y - (feet - 50)) || 1;
    const f = Math.min(LOST.fly, d) / d;
    return { rung: 2, place: i, text: p.fly ?? p.say, key: `struggle:lost:${i}:2`, at: { x: Math.round(x + (p.x - x) * f), y: Math.round(feet - 50 + (p.y - (feet - 50)) * f) } };
  }

  /** rung 1 was said in this lost spell (since the last new cell) */
  private rung1Now = false;
}
