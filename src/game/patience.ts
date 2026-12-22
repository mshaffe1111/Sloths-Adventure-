/**
 * patience — World 4's quiet rule: some things only happen for someone who is not in a hurry. Grandma said the Heartbloom only opens for
 * people who aren't in a hurry, and "slow is not stopped" about a fern frond that unrolled an inch while nobody watched (World 4's memory).
 *
 * A patience spot has a place to stand. While Pokey stands still there, it fills; when he moves, it stops where it is. Full, it does its
 * work, and what it has done stays (the lead's ruling 12-17, Matt's play of 0.10.14: "once you're on the ledge, the clouds never clear
 * up... you're just guessing"):
 *   frond  a curled fern frond unrolls into a little leafy bridge (4-1's exit): once unrolled it stays, so nothing is ever undone
 *   mist   the mist settles and the hidden ledges show (4-6, 4-3): once fully settled it stays settled for the rest of the visit, a lost
 *          life included (the stage's pieces are laid afresh only at its start: engine.ts startStage, new W4Play)
 *   bud    a closed bud opens while he waits on it (4-3), and, open, its pad lifts him one storey (`rise`) while he keeps still: the same
 *          rule, so moving stops it where it is and it never sinks under him. Left EMPTY, its pad settles back to its floor, its bloom
 *          still open, so a second wait lifts him again (a pad that stayed up stranded one who walked back off its near end, the lead
 *          12-15; the level check walks that back: patienceLocks). A bud that only opens (`rise` 0): the
 *          great bud at the exit (`exit`: the shrine stays shut until it is open, and Dot says why: `say`), Meeca's broad leaf (`say` is
 *          her note, read word for word as it opens)
 *
 *   stump  STAND-TO-FIND (World 5, ENG-W5A; w5Play.ts runs it from W5Extras.stumps): a bare stump with a sparkle; stand still against it
 *          and, full, a hidden petal pops out of it. Done for good. Never on soft ground: World 5 hands `here` false while he is on soft
 *          (w5Kit.ts SOFT), so the timing below is the only timing a stump has (W4Play and W5Play both step through stepPatience)
 *
 * SHADE: growing one spot can shade others (`shades`, their places in the stage's list): once it is full, a spot in its shade no longer
 * fills, so the order matters (the shaded one first). What a spot has already done stays done. The level check proves no order of
 * growing leaves him unable to reach the exit (puzzleCheck.ts patienceLocks).
 *
 * Pure (no canvas, no engine): the stage builder, the engine and the tests agree on what a spot is doing.
 */

export type PatienceKind = 'frond' | 'mist' | 'bud' | 'stump';

export interface PatienceSpot {
  kind: PatienceKind;
  /** the level's own name for it (lay.ts PatienceRow.id): as it finishes, the engine's moment `patience:<id>:done`, which a level's Dot line
   *  can wait on (wayside.ts dotOn; the lead 12-15: 4-3's molting line after bud r7b) */
  id?: string;
  /** where to stand: his middle within [x0, x1], and his feet within `reach` px above or below `y` */
  x0: number;
  x1: number;
  y: number;
  /** seconds of standing still it takes to fill */
  fill: number;
  /** frond: the platform it becomes (its id), solid only once unrolled. bud: its pad (its id), the floor he stands on, which it lifts */
  platformId?: number;
  /** mist: the ledges it hides (platform ids), solid all along but only seen while the mist is down */
  hides?: number[];
  /**
   * mist: the band of mist this spot settles, across the whole stage (heights: top above bottom). With a band the mist is one bank
   * drawn over everything in it (ledges, trunks), so it does not give the hidden ledges away; without one, a puff over each hidden ledge.
   * `x0`/`x1` (4-9): the band covers only that stretch of the stage (fading out past its ends), not the whole width
   */
  area?: { top: number; bottom: number; x0?: number; x1?: number };
  /** mist: where the view drifts to while he stands here (the middle of the way it shows him), so the whole way fits on a phone */
  view?: { x: number; y: number };
  /** frond: which way it unrolls from the spot (+1: across to the right of x1, -1: to the left of x0) */
  dir?: 1 | -1;
  /** bud: how far its pad lifts him once open (px up: one storey); 0 or unset: it only opens */
  rise?: number;
  /** bud: the shrine stays shut until this bud is open (the great bud before the exit) */
  exit?: true;
  /** bud: Dot's words: a great bud's, while the shrine is shut; a leaf's note, read word for word as it opens */
  say?: string;
  /** bud: how it is drawn ('bud' unset: a bud; 'great': the great bud at the exit; 'leaf': Meeca's broad leaf) */
  look?: 'bud' | 'great' | 'leaf';
  /**
   * bud: a find (finds.ts: a note of the stage's world) kept SILENTLY into the satchel as it opens: no Keeper's Bell to touch, no card,
   * because Dot reads its words off the leaf (`say`) as it opens. Kept once (the app keeps a find it already holds as it is)
   */
  find?: string;
  /** the spots this one shades once it is full (their places in the stage's patience list): a spot in shade no longer fills */
  shades?: number[];
}

export const PATIENCE = {
  /** feet this far above or below the spot still count as standing on it (px) */
  reach: 40,
  /** slower than this (px/s), on the ground, is standing still */
  still: 18,
  /** how long he must hold still before it starts (s): a sloth that merely pauses mid-run does not set a frond going */
  settle: 0.35,
  /** bud: how fast an open bud's pad lifts him while he keeps still (px/s) */
  lift: 60,
  /**
   * bud: how fast an EMPTY lifted pad settles back to its floor (px/s), once it has been empty `sinkAfter` s; never while he is on it or
   * over it in a jump. Its bloom stays open, so a second wait lifts him again: a pad left at its top was a dead end for one who walked
   * back off its near end (DIRECT-43, the lead's ruling 12-15). As fast as it lifted: it goes back the way it came, a storey in about
   * 4 s, so one who stepped off below is not kept waiting long; far slower than a fall, so it reads as settling
   */
  sink: 60,
  sinkAfter: 0.8,
} as const;

export interface PatienceState {
  /** 0..1 */
  level: number;
  /** seconds he has been still on the spot in a row */
  stillFor: number;
  /** frond: it has unrolled (for good). bud: it is open and its pad is at the top (while it stays there: an empty pad settles back) */
  done: boolean;
  /** bud: how far its pad has lifted (px, 0 .. rise) */
  lift: number;
  /** bud: how long its lifted pad has been empty (s): it settles back once this passes PATIENCE.sinkAfter */
  empty?: number;
}

export const newPatience = (): PatienceState => ({ level: 0, stillFor: 0, done: false, lift: 0 });

/** where the spot's ground is now: a bud's pad as high as it has lifted (y up is negative) */
export const spotY = (s: PatienceSpot, st?: PatienceState): number => s.y - (s.kind === 'bud' ? (st?.lift ?? 0) : 0);

/** is he standing on the spot? (his middle x, his feet y; a bud's spot is on its pad, wherever it has lifted to) */
export function onSpot(s: PatienceSpot, px: number, feetY: number, st?: PatienceState): boolean {
  return px >= s.x0 && px <= s.x1 && Math.abs(feetY - spotY(s, st)) <= PATIENCE.reach;
}

/** is he standing still? */
export function isStill(p: { vx: number; grounded: boolean }): boolean {
  return p.grounded && Math.abs(p.vx) < PATIENCE.still;
}

/**
 * one frame: returns the new state (the old one is not changed). `shaded`: a spot that has grown shades this one, so it does not fill.
 * `over`: he is on a bud's pad or over it in a jump (an empty lifted pad settles back to its floor; never under him). Unset: as `here`
 */
export function stepPatience(s: PatienceSpot, st: PatienceState, here: boolean, still: boolean, dt: number, shaded = false, over = here): PatienceState {
  const rise = s.kind === 'bud' ? Math.max(0, s.rise ?? 0) : 0;
  // (a bud whose pad lifts is never done for good: left empty, its pad settles back to its floor, and a second wait lifts him again)
  if (st.done && !(rise > 0)) return st;
  const waiting = here && still && !shaded;
  const stillFor = waiting ? st.stillFor + dt : 0;
  let level = st.level;
  let lift = st.lift ?? 0;
  let empty = 0;
  if (rise > 0 && lift > 0 && !over) {
    empty = (st.empty ?? 0) + dt;
    if (empty > PATIENCE.sinkAfter) lift = Math.max(0, lift - dt * PATIENCE.sink);
  }
  // (a bud opens first, then its pad lifts; time left over from the frame it opens goes on lifting)
  if (waiting && stillFor >= PATIENCE.settle) {
    const open = Math.min(1, level + dt / s.fill);
    const spare = level + dt / s.fill - open;
    level = open;
    if (s.kind === 'bud' && level >= 1 && rise > 0) lift = Math.min(rise, lift + (spare > 0 ? spare * s.fill : dt) * PATIENCE.lift);
  }
  // (a frond, a mist, a bud or a stump that has started and is left just stops where it is: slow is not stopped, and a mist never rises
  //  again. A frond unrolled, a mist settled or a stump's petal out is done for good; an empty pad settles, above)
  const done = ((s.kind === 'frond' || s.kind === 'mist' || s.kind === 'stump') && level >= 1) || (s.kind === 'bud' && level >= 1 && lift >= rise);
  return { level, stillFor, done, lift, ...(empty ? { empty } : {}) };
}

/** is spot `i` in shade (a full spot that shades it)? The states are the stage's, in its list's order */
export function inShade(spots: readonly PatienceSpot[], states: readonly PatienceState[], i: number): boolean {
  return spots.some((q, j) => j !== i && (q.shades ?? []).includes(i) && !!states[j] && full(q, states[j]));
}

/** has the spot done its work? (a frond unrolled, a bud open and at its top, the mist settled) */
export const full = (s: PatienceSpot, st: PatienceState): boolean => (s.kind === 'mist' ? st.level >= 1 : st.done);

/** bud: how open it is (0 shut .. 1 open) */
export const budOpen = (st: PatienceState): number => Math.max(0, Math.min(1, st.level));

/** frond: is the bridge there to stand on? */
export const frondSolid = (st: PatienceState): boolean => st.done;

/** mist: how clearly the hidden ledges show (0 hidden .. 1 plain). They fade in over the last half of the fill, so a glimpse comes first */
export const mistReveal = (st: PatienceState): number => Math.max(0, Math.min(1, (st.level - 0.5) / 0.5));
