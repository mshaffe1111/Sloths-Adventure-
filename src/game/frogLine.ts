/**
 * frogLine — THE FROG LINE (W3-KIT K7; 3-3.md beats 2, 4, 7): a line of small pale cave frogs that live in a walker's prints. Scenery
 * that teaches: they show the rule a beat ahead of him. No hit box: they never block him, never hurt him, and nothing reads them.
 *
 *   - they HOP WHEN THE WALKER LAYS A NEW PRINT, on the beat they are handed (footBeat.ts: any walker's): print to print behind the
 *     walker, one hop a new print, and FREEZE in its stop. A landing on a print already made (a hind foot's, a half-step's) is no
 *     hop: a frog that sits still sits ON a print, never between two. As a footfall nears (`next`) each crouches;
 *   - a STAMP (a landing of weight 2) bounces each straight up and back down on its own print, unhurt;
 *   - on its cue the line SCATTERS into a side pool; the frogs its row says `stay` keep the line.
 *
 * Pure: the numbers and one frog's step (pieces/frogLinePiece.ts runs the line; frogLineArt.ts draws it). No canvas, no engine, no stage.
 */

export interface Spot2 { x: number; y: number }

/** what sets a line scattering: another piece's cue (scatterFrogs), or the walker's landing reaching `past` (world x, along its way) */
export type ScatterOn = 'cue' | { past: number };

export interface FrogLine {
  id: number;
  /** the beat they hop on (footBeat's name: the walker's) */
  beat: string;
  /** the walker's prints in the order it lays them: the ONLY places a frog sits (x, and the floor's y there). For a giant these are
   *  the prints its feet land on (gait.ts usedPrints), not a place every stride: direct/lay.ts refuses a seat that is not a print */
  prints: readonly Spot2[];
  /** each frog's place in the line: how many prints behind the walker's newest print it keeps (1 or more; a gap in the list is a
   *  print left empty: Pokey's place in the line, 3-3.md beat 4 "a frog ahead, a frog behind") */
  slots: readonly number[];
  /** the print the walker stands on at the start (index). Unset: the largest slot, so the last frog starts on the first print */
  from?: number;
  /** the scatter: when, the pool they go to, and how many frogs (the nearest the walker) stay in the line */
  scatter?: { on: ScatterOn; pool: Spot2; stay?: number };
}

export const FROG = {
  /** a cave frog's drawn height as a share of Pokey's (89 px): small, a quarter of him (frog-atlas#idle, 85 px tall, drawn 22) */
  tall: 0.25,
  /** a hop: the crouch before it, its time in the air, the landing's squash (s). 0.42 s in the air: over before the next footfall of
   *  any walk a level may write (a hop still in the air at the next footfall hops again the frame it lands: none is ever skipped) */
  prep: 0.16,
  air: 0.42,
  land: 0.14,
  /** how high a hop goes: this share of its length, at least `liftMin` px, at most `liftMax` */
  lift: 0.22,
  liftMin: 14,
  liftMax: 46,
  /** a stamp's bounce: how high (px) and how long in the air (s) */
  bounceUp: 44,
  bounceAir: 0.5,
  /** a landing this heavy or more is a stamp (footBeat.ts weight: 1 a step, 2 a stamp) */
  stamp: 1.5,
  /** the scatter: each frog goes in this many hops, each this long in the air, the next frog starting this long after the one before */
  fleeHops: 3,
  fleeAir: 0.3,
  fleeGap: 0.11,
  /** its plop into the pool: the ring's seconds */
  plop: 0.35,
} as const;

export type FrogPhase = 'sit' | 'prep' | 'air' | 'land' | 'bounce' | 'flee' | 'plop' | 'gone';

/** one frog as it runs */
export interface Frog {
  /** its slot (prints behind the walker) and the print it sits on, or hops FROM (index) */
  slot: number;
  i: number;
  phase: FrogPhase;
  /** seconds into the phase */
  t: number;
  /** hops still owed (a footfall that landed while it was in the air) */
  owed: number;
  /** a scatter: where its hops go from and to, the hop it is on, and its wait before the first */
  from: Spot2;
  to: Spot2;
  hop: number;
  wait: number;
  /** it faces the way it last moved (1 along the prints' x, -1 against) */
  facing: 1 | -1;
}

export const newFrog = (line: Pick<FrogLine, 'slots' | 'from' | 'prints'>, k: number): Frog => {
  const from = line.from ?? Math.max(...line.slots);
  const i = Math.max(0, Math.min(line.prints.length - 1, from - line.slots[k]));
  const a = line.prints[i], b = line.prints[Math.min(line.prints.length - 1, i + 1)];
  return { slot: line.slots[k], i, phase: 'sit', t: 0, owed: 0, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, hop: 0, wait: 0, facing: b.x >= a.x ? 1 : -1 };
};

/** the print nearest a landing (index) */
export function printAt(prints: readonly Spot2[], x: number): number {
  let best = 0;
  for (let i = 1; i < prints.length; i++) if (Math.abs(prints[i].x - x) < Math.abs(prints[best].x - x)) best = i;
  return best;
}

/** how high a hop of this length goes (px) */
export const hopLift = (len: number): number => Math.max(FROG.liftMin, Math.min(FROG.liftMax, Math.abs(len) * FROG.lift));

/** where a frog is now (world px: its feet) and how far off the floor */
export function frogAt(line: Pick<FrogLine, 'prints'>, f: Frog, out: Spot2 & { lift: number }): Spot2 & { lift: number } {
  const p = line.prints[f.i];
  out.x = p.x;
  out.y = p.y;
  out.lift = 0;
  if (f.phase === 'air') {
    const q = line.prints[Math.min(line.prints.length - 1, f.i + 1)], u = Math.min(1, f.t / FROG.air);
    out.x = p.x + (q.x - p.x) * u;
    out.y = p.y + (q.y - p.y) * u;
    out.lift = Math.sin(u * Math.PI) * hopLift(q.x - p.x);
  } else if (f.phase === 'bounce') {
    out.lift = Math.sin(Math.min(1, f.t / FROG.bounceAir) * Math.PI) * FROG.bounceUp;
  } else if (f.phase === 'flee' && f.t >= 0) {
    const u = Math.min(1, f.t / FROG.fleeAir), a = (f.hop + u) / FROG.fleeHops;
    out.x = f.from.x + (f.to.x - f.from.x) * a;
    out.y = f.from.y + (f.to.y - f.from.y) * a;
    out.lift = Math.sin(u * Math.PI) * hopLift((f.to.x - f.from.x) / FROG.fleeHops);
  } else if (f.phase === 'flee') {
    out.x = f.from.x;
    out.y = f.from.y;
  } else if (f.phase === 'plop' || f.phase === 'gone') {
    out.x = f.to.x;
    out.y = f.to.y;
  }
  return out;
}

/** the walker has laid a new print, `walker` (index): the frog owes a hop if its place is still ahead of it */
export function frogStepped(f: Frog, walker: number): void {
  if (f.phase === 'flee' || f.phase === 'plop' || f.phase === 'gone') return;
  // (one hop a new print, and never onto the walker's own print: its place is `slot` prints behind the landing)
  if (f.i + f.owed + (f.phase === 'air' ? 1 : 0) < walker - f.slot) f.owed++;
}

/** a stamp has landed: a frog on the ground is bounced up, on its own print (one in the air already is not) */
export function frogStamped(f: Frog): boolean {
  if (f.phase !== 'sit' && f.phase !== 'prep' && f.phase !== 'land') return false;
  f.phase = 'bounce';
  f.t = 0;
  return true;
}

/** the line scatters: this frog goes to the pool from where it is, after its wait */
export function frogFlee(line: Pick<FrogLine, 'prints'>, f: Frog, pool: Spot2, wait: number, at: Spot2 & { lift: number }): void {
  if (f.phase === 'flee' || f.phase === 'plop' || f.phase === 'gone') return;
  frogAt(line, f, at);
  f.from = { x: at.x, y: at.y };
  f.to = { x: pool.x, y: pool.y };
  f.facing = pool.x >= at.x ? 1 : -1;
  f.phase = 'flee';
  f.hop = 0;
  f.t = -wait;
  f.owed = 0;
}

/**
 * one fixed step of a frog. `walking`: its walker walks; `next`: seconds to the walker's next landing (Infinity in a stop).
 * Returns true the step a forward hop STARTS (the piece counts them against the footfalls).
 */
export function frogStep(line: Pick<FrogLine, 'prints'>, f: Frog, dt: number, walking: boolean, next: number): boolean {
  f.t += dt;
  let hopped = false;
  if (f.phase === 'sit' || f.phase === 'prep') {
    if (f.owed > 0 && f.i < line.prints.length - 1) {
      f.owed--;
      f.phase = 'air';
      f.t = 0;
      f.facing = line.prints[f.i + 1].x >= line.prints[f.i].x ? 1 : -1;
      hopped = true;
    } else {
      f.owed = 0;
      // (the crouch: a footfall is a moment off and the walker walks; in a stop it sits, frozen)
      const want = walking && next <= FROG.prep ? 'prep' : 'sit';
      if (want !== f.phase) { f.phase = want; f.t = 0; }
    }
  } else if (f.phase === 'air') {
    if (f.t >= FROG.air) { f.i = Math.min(line.prints.length - 1, f.i + 1); f.phase = 'land'; f.t = 0; }
  } else if (f.phase === 'bounce') {
    if (f.t >= FROG.bounceAir) { f.phase = 'land'; f.t = 0; }
  } else if (f.phase === 'land') {
    if (f.t >= FROG.land || f.owed > 0) { f.phase = 'sit'; f.t = 0; }
  } else if (f.phase === 'flee') {
    if (f.t >= FROG.fleeAir) {
      f.hop++;
      f.t = 0;
      if (f.hop >= FROG.fleeHops) { f.phase = 'plop'; }
    }
  } else if (f.phase === 'plop') {
    if (f.t >= FROG.plop) { f.phase = 'gone'; f.t = 0; }
  }
  return hopped;
}

/** what is wrong with a line, in words (none: it may be laid) */
export function checkFrogLine(l: FrogLine): string[] {
  const bad: string[] = [];
  if (l.prints.length < 2) bad.push(`frog line ${l.id}: it needs two prints or more`);
  if (!l.slots.length) bad.push(`frog line ${l.id}: no frogs (slots)`);
  if (l.slots.some((s) => !(s >= 1) || !Number.isInteger(s))) bad.push(`frog line ${l.id}: a slot is a whole number of prints behind the walker, 1 or more (never on its own print)`);
  if (new Set(l.slots).size !== l.slots.length) bad.push(`frog line ${l.id}: two frogs on one slot`);
  const from = l.from ?? Math.max(0, ...l.slots);
  if (l.slots.some((s) => from - s < 0)) bad.push(`frog line ${l.id}: the walker starts on print ${from}, and a frog ${Math.max(...l.slots)} prints behind it has no print to sit on`);
  if (from > l.prints.length - 1) bad.push(`frog line ${l.id}: the walker starts on print ${from} of ${l.prints.length}`);
  if (l.scatter?.stay !== undefined && !(l.scatter.stay >= 0 && l.scatter.stay <= l.slots.length)) bad.push(`frog line ${l.id}: ${l.scatter.stay} frogs cannot stay of ${l.slots.length}`);
  return bad;
}

const CUES = new WeakMap<object, Set<number>>();

/** another piece scatters a `cue` line of this stage (its frogs go from the frog piece's next step) */
export function scatterFrogs(stage: object, lineId: number): void {
  let s = CUES.get(stage);
  if (!s) CUES.set(stage, (s = new Set()));
  s.add(lineId);
}

/** the cues asked for since the last take (the frog piece's, once a step) */
export function takeScatterCues(stage: object): ReadonlySet<number> | undefined {
  const s = CUES.get(stage);
  if (!s?.size) return undefined;
  CUES.set(stage, new Set());
  return s;
}
