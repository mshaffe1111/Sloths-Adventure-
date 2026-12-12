/**
 * parade — THE OUTFLOW PARADE (ENG-39C B4; 3-9 beats 1 and 10, reference/design/v2/3-9.md §2): little animals run past him AGAINST the
 * way he goes, out of the dark toward the level's start. Scenery only: no hit box, never blocks, never hurts, and nothing reads them.
 *
 *   - A row (direct/lay.ts Beat.parades) runs its runners from `x0` to `x1` on its floor (a bat flies `up` px over it), each `gap` s after
 *     the one before, at `speed` px/s, once he passes `trigger` (the way he walks: from x1's side toward x0). `on`: only while that
 *     Wire is on (e.g. `want:bat`: only the calmed ones come out).
 *   - `look` (beat 10, "each looks at him once"): once a runner has passed him by LOOK.past px, it stops, turns its face back to him for
 *     LOOK.secs s and runs on. Once each.
 *   - `bloom`: it wears the want kit's calmed bloom (wantArt.ts drawBloomAt), so the player knows who it is.
 *   - He comes back behind the trigger (a lost heart): the row is put back and runs again when he passes it again.
 *
 * Pure: the row, its runners (a FIXED pool made once: nothing is made in a step) and one step. pieces/paradePiece.ts runs it, paradeArt.ts
 * draws it. No canvas, no engine, no stage.
 */
import type { Wire } from './puzzleKit.ts';

/** what a runner is: the catalog's pictures it is drawn from (paradeArt.ts) */
export type RunnerLook = 'beetle' | 'frog' | 'bat' | 'cub' | 'mum' | 'ball' | 'pup' | 'sal';

export interface ParadeRow {
  id: number;
  /** its run along the floor: from x0 (out of the dark) to x1 (toward the level's start) */
  x0: number;
  x1: number;
  /** the floor's y (their feet) */
  floor: number;
  /** it starts once he is at or past this x, the way he walks (from x1's side toward x0) */
  trigger: number;
  /** and only while this Wire is on (puzzleKit.ts evalWire; `want:<id>` reads the want kit). Unset: always */
  on?: Wire;
  /** px/s, and seconds between one runner's start and the next's */
  speed: number;
  gap: number;
  /** its runners in the order they come; `up`: a flyer's height over the floor (px); `pace`: its own speed, a share of the row's (a
   *  crowd overtakes itself) */
  runners: ReadonlyArray<{ look: RunnerLook; up?: number; pace?: number }>;
  /** each looks back at him once as it passes */
  look?: true;
  /** each wears the calmed bloom */
  bloom?: true;
}

export const PARADE = {
  /** a runner looks once it is this far past him (px, along its run) and no more than `near` px from him */
  past: 30,
  near: 120,
  /** it slows to a stop over `slow` s, looks back `secs` s, and picks up again over `slow` s */
  slow: 0.18,
  secs: 0.5,
  /** most runners one row may have (the pool's size) */
  most: 24,
} as const;

export type RunnerPhase = 'wait' | 'run' | 'look' | 'done';

/** one runner as it runs */
export interface Runner {
  phase: RunnerPhase;
  /** seconds in the phase */
  t: number;
  /** where it is along the run (world x), and how far it has run in all (px: its gait's count) */
  x: number;
  ran: number;
  /** it has looked at him (once) */
  looked: boolean;
  /** the way it faces: the way it runs, or back at him while it looks */
  facing: 1 | -1;
  /** how fast it goes now, a share of its row's speed (slowing into a look, picking up after) */
  pace: number;
}

/** a row as it runs: started (and at what game time), and its runners */
export interface ParadeRun {
  started: boolean;
  at: number;
  runners: Runner[];
}

/** the way a row runs (-1: toward smaller x) */
export const runDir = (r: Pick<ParadeRow, 'x0' | 'x1'>): 1 | -1 => (r.x1 >= r.x0 ? 1 : -1);

export function newParadeRun(r: ParadeRow): ParadeRun {
  const dir = runDir(r);
  return { started: false, at: 0, runners: r.runners.map(() => ({ phase: 'wait', t: 0, x: r.x0, ran: 0, looked: false, facing: dir, pace: 1 })) };
}

/** put a row back as it was laid (in place: the pool is kept) */
export function resetParade(r: ParadeRow, run: ParadeRun): void {
  const dir = runDir(r);
  run.started = false;
  run.at = 0;
  for (const q of run.runners) {
    q.phase = 'wait';
    q.t = 0;
    q.x = r.x0;
    q.ran = 0;
    q.looked = false;
    q.facing = dir;
    q.pace = 1;
  }
}

/** is he at or past the row's trigger, the way he walks? */
export const pastTrigger = (r: Pick<ParadeRow, 'x0' | 'x1' | 'trigger'>, heroX: number): boolean => (heroX - r.trigger) * -runDir(r) >= 0;

/**
 * One fixed step. `heroX` his x; `on` its Wire now (true when the row has none); `t` the game time. A row that has not started starts
 * when he is past its trigger with its Wire on; a row he has come back behind (a respawn) is put back.
 */
export function paradeStep(r: ParadeRow, run: ParadeRun, dt: number, t: number, heroX: number, on: boolean): void {
  if (!run.started) {
    if (!on || !pastTrigger(r, heroX)) return;
    run.started = true;
    run.at = t;
  }
  const dir = runDir(r), len = Math.abs(r.x1 - r.x0);
  for (let i = 0; i < run.runners.length; i++) {
    const q = run.runners[i];
    q.t += dt;
    if (q.phase === 'wait') {
      if (t - run.at < i * r.gap) continue;
      q.phase = 'run';
      q.t = 0;
    }
    if (q.phase === 'done') continue;
    if (q.phase === 'look') {
      // (slowing into the stop, looking back, picking up again: its pace eases, its face is back at him while it stands)
      const u = q.t;
      q.pace = u < PARADE.slow ? 1 - u / PARADE.slow : u < PARADE.slow + PARADE.secs ? 0 : Math.min(1, (u - PARADE.slow - PARADE.secs) / PARADE.slow);
      q.facing = u >= PARADE.slow * 0.6 && u < PARADE.slow + PARADE.secs ? (-dir as 1 | -1) : dir;
      if (u >= PARADE.slow * 2 + PARADE.secs) { q.phase = 'run'; q.t = 0; q.pace = 1; q.facing = dir; }
    }
    const step = r.speed * (r.runners[i].pace ?? 1) * q.pace * dt;
    q.x += dir * step;
    q.ran += step;
    if (Math.abs(q.x - r.x0) >= len) { q.x = r.x1; q.phase = 'done'; q.t = 0; continue; }
    // (it has passed him, near: it looks back once)
    if (r.look && !q.looked && q.phase === 'run') {
      const by = (heroX - q.x) * -dir;
      if (by >= PARADE.past && by <= PARADE.near) { q.looked = true; q.phase = 'look'; q.t = 0; }
    }
  }
}

/** the row is out (started, its runners not all gone): the piece draws it */
export const paradeOut = (run: ParadeRun): boolean => run.started && run.runners.some((q) => q.phase !== 'done');

/** what is wrong with a row, in words (none: it may be laid). direct/lay.ts throws on any */
export function paradeFaults(r: Omit<ParadeRow, 'id'>, width: number): string[] {
  const out: string[] = [];
  if (!(r.x0 >= 0 && r.x0 <= width && r.x1 >= 0 && r.x1 <= width)) out.push(`its run (x ${r.x0}..${r.x1}) is outside the world (0..${width})`);
  if (r.x0 === r.x1) out.push('its run has no length');
  if (!(r.speed > 0)) out.push(`its speed ${r.speed} is not over 0`);
  if (!(r.gap >= 0)) out.push(`its gap ${r.gap} is under 0`);
  if (!r.runners.length) out.push('it has no runners');
  if (r.runners.length > PARADE.most) out.push(`${r.runners.length} runners (${PARADE.most} at most)`);
  return out;
}

/**
 * THE PROWLER'S HALL MOUTH (3-9 beat 10): the far-back dark at the level's end that everyone runs out of and Pokey walks into. An arch
 * in the rock, its rim lit faintly from outside; inside, the painted lair (src/assets/lairs/prowler-lair.webp) cropped to the dark
 * passage between its sky shafts, graded nearly black and darker inward (friendsArt.ts bakes it once). Far back: behind every floor, on a layer that scrolls slower than his ground (eyes.ts
 * eyeDrawn). The level lays an eye pair (eyes.ts) inside it. Scenery: nothing reads it
 */
export interface HallRow {
  /** its middle along the way, and the floor line its foot stands on (world px) */
  x: number;
  y: number;
  /** its drawn width (px); its height follows the crop */
  w: number;
  /** its share of his ground's scroll (unset: HALL.depth) */
  depth?: number;
}

export const HALL = {
  /** the crop of the lair painting (shares of its width and height): the back wall under the shafts, the floor's dim pools */
  crop: { x0: 0.37, x1: 0.63, y0: 0.3, y1: 0.92 },
  /** its colour kept (0..1) and its light kept (0..1): nearly black, a dim room far off */
  colour: 0.35,
  light: 0.24,
  depth: 0.6,
} as const;
