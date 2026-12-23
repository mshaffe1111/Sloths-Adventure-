/**
 * World 5's RUDE pieces, the rules only (ENG-W5G; 5-6 "No tea, thank you" and 5-7 "Just for a minute"): the long tablecloth he creeps under,
 * the butler who pours tea where he was a beat ago (and the thirsty flower that late pour waters), the butler who offers a cup, Dot's tug,
 * the pot with a tag, and the sleepers' camp with the note on its empty chair.
 *
 * Nothing here costs a heart. The world's one rule is reused, not copied: a laid cloth's top is SOFT ground (w5Kit.ts SOFT, stepSoft), a
 * bare table, a drawer and a chest are hard wood, safe forever.
 *
 * Pure (no canvas, no engine). Every row's memory is ONE state from one maker (newCloth, newPourer, newCupper, newThirsty, newTug, newCamp),
 * counted by its own clock from 0, so a room can put it back to its start in one call (ROOM-RESTART: w5RudePlay.ts restartRoom).
 */
import { PHYS } from './physics.ts';

/** Dot's lines, the lead's words (direct-56.txt and his message of 12-22; w5Rude.test.ts holds them verbatim): held here only */
export const RUDE_LINES = {
  cloth: 'Slide down and creep under the cloth.',
  tug: "Stand by the ribbon. I'll do it.",
  pour: 'He pours, then he rests. Go then.',
  cup: "Stand still. He'll take the hint.",
  /** a ribbon she will not pull (a tug's `refuse`), unless its row says its own */
  refuse: "Not here. They'd wake.",
  /** the first butler over a trolley's rail (the lead's words, 12-22) */
  duck: 'Duck! Your leaf will keep you dry.',
} as const;

/** the moment a named piece publishes as it does its one thing (a level's line may wait on it: lay.ts Say.on): a tug pulled (or refused), a cup put
 *  away, a flower standing up; and 'note', the camp's note given */
export const rudeMoment = (id: string): string => `rude:${id}`;

/** half his body for a wall's side (engine.ts's side-wall `half`) */
export const HALF = 19;

// ───────────────────────────── the long tablecloth ─────────────────────────────
//
// A long low table under a hanging cloth, a solid block from the sides. Ducked near either mouth he creeps, and goes in under it; under it he
// stays low by himself (he may let the duck go), a jump does nothing, and he turns round and leaves by either end as he likes. So he can
// never stand up into the table and never be stuck. Over the top works too: the cloth is SOFT ground, and a butler above pours true there.

export type ClothTint = 'rose' | 'honey';
export interface Cloth {
  x0: number;
  x1: number;
  /** the floor it stands on */
  y: number;
  id?: string;
  /** its cloth's colour (white when unset): baked into its one picture (w5RudeLook.ts CLOTH_TINT) */
  tint?: ClothTint;
  /** the level says this cloth's lesson itself, by a line of its own at its own place: the piece does not call it from 560 px off (5-6's first, told over the dip before it) */
  told?: true;
  /** its two bodies' platform ids, one of them solid at a time: the laid cloth (its top soft) and the bare table (its top hard) */
  soft?: number;
  bare?: number;
}
export const CLOTH = {
  /** its top over the floor (px): over WALL_H, so solid from the sides; under a plain hop's rise, so one hop lands on it */
  up: 72,
  /** how fast he creeps (px/s): a third of his run */
  creep: 95,
  /** a duck this close to an end (px, his side to the cloth's) creeps, and goes in under it: a child who ducks early or late gets in */
  mouth: 110,
  /** and one ducked further off who steers toward it creeps up to it from here (px): he never sits ducked in the road, a step short */
  early: 340,
  /** clear over its top (px): Pokey standing on it. A lower ceiling is allowed where the level means him to go under (`Cloth` rows' `low`) */
  headroom: 110,
  /** the shortest (three of him) and the bark clear beyond each end, where he ducks and stands up again */
  min: 200,
  bark: 130,
  /** the hem hangs this far over the floor (px): his paws and his tail show under it */
  hem: 12,
} as const;

export interface ClothState {
  /** he is in it (or creeping at its mouth) */
  under: boolean;
  /** Dot has whipped the cloth off (a tug's): the bare table, hard on top */
  off: boolean;
}
export const newCloth = (): ClothState => ({ under: false, off: false });

export interface ClothInput {
  x: number;
  feet: number;
  grounded: boolean;
  /** the duck held (a slide down, the down key) */
  down: boolean;
  /** the way he steers */
  steer?: -1 | 0 | 1;
}
/** his body overlaps the table's span */
export const inSpan = (c: Pick<Cloth, 'x0' | 'x1'>, x: number): boolean => x + HALF > c.x0 + 1 && x - HALF < c.x1 - 1;
/** he is on the cloth's floor, near enough one of its ends for a duck to creep */
export const atMouth = (c: Cloth, p: Pick<ClothInput, 'x' | 'feet' | 'grounded'>): boolean =>
  p.grounded && Math.abs(p.feet - c.y) <= 4 && p.x + HALF > c.x0 - CLOTH.mouth && p.x - HALF < c.x1 + CLOTH.mouth;
/** one frame: under it stays under it until he is out past an end; outside, only while the duck is held */
export function stepCloth(c: Cloth, s: ClothState, p: ClothInput): ClothState {
  const near = atMouth(c, p) || (!!p.steer && p.grounded && Math.abs(p.feet - c.y) <= 4 && (p.steer > 0 ? c.x0 - p.x > 0 && c.x0 - p.x < CLOTH.early : p.x - c.x1 > 0 && p.x - c.x1 < CLOTH.early));
  return { ...s, under: near && ((s.under && inSpan(c, p.x)) || p.down) };
}

// ───────────────────────────── the pouring butler ─────────────────────────────
//
// He stands on a perch over the road and pours on a slow count: he LIFTS the pot, TIPS it, POURS, and RESTS. He is so polite that he follows
// Pokey along with the spout, always a beat late: he aims where Pokey was `late` seconds ago, and once he tips he does not move. So going on
// always beats him. Up on a cloth's top there is no lateness: he pours true. A pour never costs a heart: it sits him down a moment.

export interface Pourer {
  /** where the spout may stand (its x), and the floor the pour falls to */
  x0: number;
  x1: number;
  y: number;
  /** his bough (his feet): the piece's own, painted, never a floor Pokey can stand on */
  perch: number;
  /** which side of his spout he stands on (1 right, facing left: ahead of one coming from the left, so he is on the screen as he pours behind him;
   *  -1 left, for a range that ends at a ledge) */
  side: -1 | 1;
  /** seconds into his count at the start */
  start?: number;
  /** HOT TEA (the lead's yes, 12-22): caught, it costs him a heart on Normal and he goes on; on Easy he only sits. Under a table's cloth it is never a heart */
  hot?: true;
  /** OVER A TROLLEY'S RAIL (the lead's yes, 12-22): he pours on his own beat (RAIL_POUR) at one place (x0 is x1), at the ride going by under him; only one ducked
   *  low on the tray is missed. `fall`: how far down the tea goes when nothing is under it (y) */
  rail?: { fall: number };
  id?: string;
  /** THE ENDS OF THE TABLES ON HIS WAY (x, and which way is out: 1 right, -1 left; the lead, 12-23): one who stands against a table's end is not poured on; the tea falls on the
   *  cloth beside him (POUR.beside, POUR.onto). "Wait under the table", Dot says, and touching it was burnt */
  ends?: ReadonlyArray<readonly [number, 1 | -1]>;
}
export const POUR = {
  /** this near a table's end (px from it, his middle) he is standing at the table; and how far in over the cloth the tea falls then */
  beside: 60,
  onto: 22,
  /** the count (s), Normal and Easy: a slow three he can be read by, and the rest to go in */
  rest: [1.7, 2.2],
  lift: [0.7, 0.8],
  tip: [0.6, 0.8],
  pour: [0.9, 0.8],
  /** he aims where Pokey was this long ago (s): with the tip, about 100 px behind a creeper as it falls, still on an upright phone's screen */
  late: 0.4,
  /** and he never tips till the spout is this far behind one who is going on (px): clear of the pour already, and only further as he goes */
  behind: 31,
  /** how fast he walks his perch (px/s): under his own run, and quicker when Pokey is up on the cloth in front of him */
  speed: 170,
  keen: 300,
  /** the pour's half width (px), and Pokey's own for it */
  half: 11,
  body: 14,
  /** the spout over his feet, and how far in front of his middle it is (px) */
  spoutUp: 42,
  spoutOut: 64,
  /** poured on: he sits this long, then wakes by himself (s), and no pour takes him again for a while after */
  sit: 1.2,
  spare: 1.6,
  /** the shortest range; the bark before it to wait on, and past it to stand clear on, where no pour ever reaches (px) */
  min: 120,
  bark: 90,
  clear: 48,
  /** his bough over the floor (px): over Pokey standing on a cloth, and low enough that he and his pot are on a SIDEWAYS phone's screen, under the
   *  HUD (it shows about 265 px over the road there): his count must be read in both shapes */
  high: [175, 215],
  /** his bough past each end of his walk (px) */
  bough: 44,
  /** he and his pot, over his bough (px): what a sideways screen must show under the progress plank */
  tall: 100,
} as const;
export type PourPhase = 'rest' | 'lift' | 'tip' | 'pour';
const NEXT: Record<PourPhase, PourPhase> = { rest: 'lift', lift: 'tip', tip: 'pour', pour: 'rest' };
export interface PourerState {
  phase: PourPhase;
  /** seconds in this phase, and since the start */
  t: number;
  clock: number;
  /** where the spout is (x) */
  x: number;
  /** where Pokey was, a sample every frame for POUR.late seconds: [clock, x] */
  trail: Array<readonly [number, number]>;
  /** this pour has sat him once already */
  hit: boolean;
  /** he pours for a flower out of sheer politeness (Thirsty.polite): its x */
  aim: number | null;
}
/** the beat of a butler over a rail (s), Normal and Easy: a tip to be read from the bank, and a pour so long that one who stands is mostly caught */
export const RAIL_POUR = { rest: [0.6, 0.9], lift: [0.6, 0.7], tip: [0.6, 0.7], pour: [1.6, 1.5], /** from a bank to where he pours, and between two of them (px) */ bank: 150, apart: 300 } as const;
export const newPourer = (b: Pourer): PourerState => ({ phase: 'rest', t: b.start ?? 0, clock: 0, x: (b.x0 + b.x1) / 2, trail: [], hit: false, aim: null });
export interface PourInput {
  x: number;
  feet: number;
  grounded: boolean;
  easy: boolean;
  /** ducked low (on a trolley's tray) */
  low?: boolean;
}
/** the ends of his bough (x): his walk, where he stands on it, and a little past */
export const boughSpan = (b: Pourer): { x0: number; x1: number } => ({ x0: b.x0 - POUR.bough - (b.side < 0 ? POUR.spoutOut + 18 : 0), x1: b.x1 + POUR.bough + (b.side > 0 ? POUR.spoutOut + 18 : 0) });
export const pourSecs = (phase: PourPhase, easy: boolean, rail = false): number => (rail ? RAIL_POUR : POUR)[phase][easy ? 1 : 0];
/** his whole count (s) */
export const pourCycle = (easy: boolean, rail = false): number => (['rest', 'lift', 'tip', 'pour'] as const).reduce((n, q) => n + pourSecs(q, easy, rail), 0);
/** `start` seconds into his count: which part, and how far in */
export function pourAt(start: number, easy: boolean, rail = false): { phase: PourPhase; t: number } {
  let t = start % pourCycle(easy, rail);
  for (const phase of ['rest', 'lift', 'tip', 'pour'] as const) { const n = pourSecs(phase, easy, rail); if (t < n) return { phase, t }; t -= n; }
  return { phase: 'rest', t: 0 };
}
/** he is up on something in front of the butler (a cloth's top), not on the road */
export const upInFront = (b: Pourer, feet: number): boolean => feet < b.y - CLOTH.up + 6 && feet > b.perch;
/** is his body in the stream standing at `sx` */
export const inPour = (b: Pourer, sx: number, p: Pick<PourInput, 'x' | 'feet'>): boolean =>
  Math.abs(p.x - sx) < POUR.half + POUR.body && p.feet > b.perch && p.feet <= b.y + 4;

/** where he means to pour for one who is at `x`: there, but on the cloth for one who stands against a table's end */
export function pourAim(b: Pourer, x: number): number {
  for (const [at, out] of b.ends ?? []) { const off = (x - at) * out; if (off >= 0 && off < POUR.beside) return at - out * POUR.onto; }
  return x;
}
export function stepPourer(b: Pourer, s0: PourerState, p: PourInput, dt: number): { s: PourerState; poured: boolean; hit: boolean; tipped: boolean } {
  const s: PourerState = { ...s0, t: s0.t + dt, clock: s0.clock + dt, trail: [...s0.trail, [s0.clock + dt, p.x] as const] };
  while (s.trail.length > 1 && s.trail[1][0] <= s.clock - POUR.late) s.trail.shift();
  let poured = false, tipped = false;
  if (b.rail) {
    // (over a rail: his own beat, one place, whoever comes. `start` is anywhere in the count)
    if (s0.clock === 0) Object.assign(s, pourAt(b.start ?? 0, p.easy, true));
    if (s.t >= pourSecs(s.phase, p.easy, true)) {
      s.t = 0;
      s.phase = NEXT[s.phase];
      poured = s.phase === 'pour';
      tipped = s.phase === 'tip';
      s.hit = false;
    }
    const got = s.phase === 'pour' && !s.hit && !p.low && inPour(b, s.x, p);
    if (got) s.hit = true;
    return { s, poured, hit: got, tipped };
  }
  const up = upInFront(b, p.feet);
  // (he never tips AHEAD of one who is going on: not till the spout is behind him; nor beside the place he means. Late, always)
  const from = s.trail[0][1], want = Math.max(b.x0, Math.min(b.x1, s.aim ?? (up ? p.x : pourAim(b, from))));
  const going = Math.sign(p.x - from) * +(Math.abs(p.x - from) > 6);
  const ready = up || s.aim !== null ? Math.abs(s.x - want) < 14 : going ? (p.x - s.x) * going > POUR.behind || p.x < b.x0 - POUR.half - POUR.body || p.x > b.x1 + POUR.half + POUR.body : Math.abs(s.x - want) < 14;
  if (s.t >= pourSecs(s.phase, p.easy) && (s.phase !== 'lift' || ready)) {
    s.t = 0;
    s.phase = NEXT[s.phase];
    poured = s.phase === 'pour';
    tipped = s.phase === 'tip';
    s.hit = false;
  }
  // (tipped or pouring he stands where he is, except for one who is up on the cloth in front of him: then only the pour itself is still)
  if (s.phase === 'rest' || s.phase === 'lift' || (up && s.phase === 'tip')) {
    const step = (up ? POUR.keen : POUR.speed) * dt;
    s.x += Math.max(-step, Math.min(step, want - s.x));
  }
  const hit = s.phase === 'pour' && !s.hit && p.grounded && inPour(b, s.x, p);
  if (hit) s.hit = true;
  return { s, poured, hit, tipped };
}

// ───────────────────────────── tea for the flower ─────────────────────────────
//
// A wilted bounce bloom in a pot. The butler's own late pour, falling on it, waters it: `need` pours and it stands up, a bounce bloom that
// tosses him over a ledge too high to jump. It stays up until he respawns before it. If he has been by it a good while and it still droops,
// the butler waters it himself, out of politeness: nobody is stranded.

export interface Thirsty {
  x: number;
  y: number;
  id?: string;
  /** its bounce cap (a bouncy platform), there only once it stands */
  bloom?: number;
}
export const THIRST = {
  /** pours it takes: Normal, Easy */
  need: [2, 2],
  /** the pour's middle this close to its middle waters it (px) */
  reach: 36,
  /** its cap over the floor (px) and wide, and how long it takes to stand up (s) */
  up: 64,
  w: 70,
  rise: 0.7,
  /** seconds he has been near it (within `near` px, on its floor) before the butler does it himself: Normal, Easy */
  polite: [28, 14],
  near: 520,
} as const;
export interface ThirstyState {
  drunk: number;
  /** seconds since it had enough (-1: it still droops) */
  up: number;
  /** seconds he has been near it */
  near: number;
}
export const newThirsty = (): ThirstyState => ({ drunk: 0, up: -1, near: 0 });
export const thirstNeed = (easy: boolean): number => THIRST.need[easy ? 1 : 0];
/** it stands: its cap is a floor that bounces him */
export const bloomUp = (s: ThirstyState): boolean => s.up >= THIRST.rise;
/** `pours`: where a pour began this frame (each butler's spout x, on this flower's floor) */
export function stepThirsty(f: Thirsty, s0: ThirstyState, inp: { x: number; feet: number; easy: boolean; pours: readonly number[] }, dt: number): { s: ThirstyState; drank: boolean; stood: boolean } {
  const s = { ...s0 };
  const by = Math.abs(inp.x - f.x) < THIRST.near && inp.feet > f.y - 200 && inp.feet <= f.y + 12;
  if (s.up < 0 && by) s.near += dt;
  if (s.up >= 0) s.up += dt;
  const drank = s.up < 0 && inp.pours.some((x) => Math.abs(x - f.x) <= THIRST.reach);
  if (drank) s.drunk++;
  const stood = s.up < 0 && s.drunk >= thirstNeed(inp.easy);
  if (stood) s.up = 0;
  return { s, drank, stood };
}
/** he has been by it so long that the butler sees to it himself */
export const politeNow = (s: ThirstyState, easy: boolean): boolean => s.up < 0 && s.near >= THIRST.polite[easy ? 1 : 0];

// ───────────────────────────── the butler with the cup ─────────────────────────────
//
// He stands in the path and holds out a cup. Standing still in front of him is "No tea, thank you": he takes the hint, tucks the cup away and
// it is gone for good. Walked into, it is drunk: a sleepy moment (POUR.sit), and it is gone too. Hopping over him works. He is never solid.
// The last one (`bow`) bows, a real bow, once, however he was passed.

export interface Cupper {
  x: number;
  y: number;
  /** the way he faces (toward the way Pokey comes) */
  dir: -1 | 1;
  bow?: boolean;
  id?: string;
}
export const CUP = {
  /** he holds it out to one this close in front of him (px), over `tell` seconds */
  offer: 210,
  tell: 0.5,
  /** the cup's middle in front of his (px), over the floor, and how near his body drinks it */
  out: 44,
  up: 42,
  touch: 22,
  /** seconds of standing still in front of him before he takes the hint */
  hint: 0.8,
  tuck: 0.4,
  bow: 1.8,
  /** passed this far behind him (px), he is done */
  past: 50,
} as const;
export type CupPhase = 'idle' | 'offer' | 'tuck' | 'bow' | 'done';
export interface CupperState {
  phase: CupPhase;
  t: number;
  still: number;
  /** what happened: he drank it, he said no by standing still, or he went by */
  how: 'drank' | 'still' | 'past' | null;
}
export const newCupper = (): CupperState => ({ phase: 'idle', t: 0, still: 0, how: null });
/** where the cup is, and how far out (0 tucked .. 1 held out) */
export function cupAt(b: Cupper, s: CupperState): { x: number; y: number; out: number } {
  const out = s.phase === 'offer' ? Math.min(1, s.t / CUP.tell) : s.phase === 'tuck' ? Math.max(0, 1 - s.t / CUP.tuck) : 0;
  return { x: b.x + b.dir * (14 + (CUP.out - 14) * out), y: b.y - CUP.up, out };
}
export function stepCupper(b: Cupper, s0: CupperState, p: { x: number; feet: number; grounded: boolean; still: boolean }, dt: number): { s: CupperState; drank: boolean; bowed: boolean; offered: boolean } {
  const s = { ...s0, t: s0.t + dt };
  const go = (phase: CupPhase) => { s.phase = phase; s.t = 0; };
  let drank = false, bowed = false, offered = false;
  const front = b.dir * (p.x - b.x);
  const on = p.feet <= b.y + 8 && p.feet > b.y - 200;
  const after = () => { if (b.bow) { go('bow'); bowed = true; } else go('done'); };
  if (s.phase === 'idle' || s.phase === 'offer') {
    if (on && front < -CUP.past) { s.how = 'past'; go('tuck'); }
    else if (s.phase === 'idle') {
      if (on && front > 0 && front < CUP.offer) { go('offer'); offered = true; s.still = 0; }
    } else {
      s.still = p.still && front > 0 && front < CUP.offer + 40 ? s.still + dt : 0;
      const c = cupAt(b, s);
      if (c.out >= 0.9 && p.feet > b.y - 30 && p.feet <= b.y + 4 && Math.abs(p.x - c.x) < CUP.touch) { drank = true; s.how = 'drank'; go('tuck'); }
      else if (s.still >= CUP.hint) { s.how = 'still'; go('tuck'); }
      else if (!on || front > CUP.offer + 160) go('idle');
    }
  } else if (s.phase === 'tuck' && s.t >= CUP.tuck) after();
  else if (s.phase === 'bow' && s.t >= CUP.bow) go('done');
  return { s, drank, bowed, offered };
}

// ───────────────────────────── Dot's tug ─────────────────────────────
//
// A ribbon marks a drawer (in a camp chest) or a cloth's corner. Pokey stands still near it: Dot looks at him, sighs, flies over and yanks. The
// drawer comes out, a hard step; or the cloth whips off and the table is bare, hard wood. It stays so until he respawns before it. Standing in
// the drawer's way he is eased a step back along his own floor first: it never comes out onto him. On Easy she goes by herself after a while
// near it; on Normal she goes and waits at the ribbon, so he sees where to stand. A ribbon she will not pull (`refuse`): she shakes her head.

export interface Tug {
  kind: 'drawer' | 'cloth';
  /** the ribbon's x (a drawer: its chest's middle) and the floor he stands on */
  x: number;
  y: number;
  /** a drawer: the side it comes out on, and its top over the floor */
  side?: -1 | 1;
  up?: number;
  refuse?: boolean;
  say?: string;
  id?: string;
  /** a drawer: its platform (there only once it is out; its chest is dressing, behind him); a cloth: which cloth (its place in the stage's list) */
  step?: number;
  cloth?: number;
}
export const TUG = {
  /** standing still this near the ribbon (px, his middle), this long (s) */
  reach: 150,
  ask: 0.8,
  /** she looks at him and sighs, flies over, yanks, and comes back (s); or shakes her head */
  look: 0.6,
  fly: 0.6,
  yank: 0.3,
  back: 0.6,
  shake: 1.2,
  /** near it (px), standing or hopping, this long (s) unasked: she sets off to do it herself, on Easy and on Normal; on Normal she waits at
   *  the ribbon first (`show`) to show him, and it is out between 10 and 11 s (the errand itself takes 1.5). The lead's ruling, 12-22: a
   *  piece never holds a player for good (DIRECT-56's find: one who hopped at the ledge for 140 s and never stood still) */
  near: 320,
  alone: { easy: 4, normal: 9 },
  show: 5,
  /** the chest and its drawer (px): the drawer's top over the floor by default, one hop up */
  chestW: 96,
  chestH: 150,
  w: 64,
  h: 26,
  up: 78,
  /** a step a plain hop reaches (px), and the bark needed past the drawer's end for him to stand on */
  upMax: 96,
  bark: 80,
  /** eased out of its way at this speed (px/s), to this far clear of it (px) */
  ease: 150,
  clear: 5,
} as const;
export type TugPhase = 'in' | 'look' | 'fly' | 'yank' | 'back' | 'out' | 'shake' | 'no';
export interface TugState {
  phase: TugPhase;
  t: number;
  still: number;
  near: number;
}
export const newTug = (): TugState => ({ phase: 'in', t: 0, still: 0, near: 0 });
/** the pulled drawer's span (x) */
export function drawerSpan(g: Tug): { x0: number; x1: number } {
  const side = g.side ?? -1;
  const e = g.x + (side * TUG.chestW) / 2;
  return side < 0 ? { x0: e - TUG.w, x1: e } : { x0: e, x1: e + TUG.w };
}
/** it has been pulled (the step is there) */
export const tugOut = (s: TugState): boolean => s.phase === 'back' || s.phase === 'out';
/** on Normal, unasked a while: she waits at the ribbon */
export const tugShows = (g: Tug, s: TugState, easy: boolean): boolean => s.phase === 'in' && !g.refuse && !easy && s.near >= TUG.show;
/** he stands in the drawer's way: how far to ease him clear (px, signed; 0: he is clear), away from the chest */
export function inWay(g: Tug, p: { x: number; feet: number }): number {
  if (g.kind !== 'drawer' || p.feet > g.y + 6 || p.feet < g.y - (g.up ?? TUG.up) + 4) return 0;
  const d = drawerSpan(g);
  if (p.x + HALF + TUG.clear <= d.x0 || p.x - HALF - TUG.clear >= d.x1) return 0;
  return (g.side ?? -1) < 0 ? d.x0 - HALF - TUG.clear - p.x : d.x1 + HALF + TUG.clear - p.x;
}
export interface TugInput {
  x: number;
  feet: number;
  still: boolean;
  easy: boolean;
  /** he is under the marked cloth: it is never whipped off over his head */
  under: boolean;
  /** in a hop: the floor he took off from (without it, where his feet are) */
  stood?: number;
}
export function stepTug(g: Tug, s0: TugState, p: TugInput, dt: number): { s: TugState; asked: boolean; pulled: boolean; refused: boolean; ease: number } {
  const s = { ...s0, t: s0.t + dt };
  const go = (phase: TugPhase) => { s.phase = phase; s.t = 0; };
  const floor = p.stood ?? p.feet;
  const level = Math.abs(floor - g.y) < 40 || (g.kind === 'cloth' && Math.abs(floor - (g.y - CLOTH.up)) < 8);
  const d = Math.abs(p.x - g.x);
  let asked = false, pulled = false, refused = false, ease = 0;
  if (s.phase === 'in') {
    s.still = level && d < TUG.reach && p.still ? s.still + dt : 0;
    if (level && d < TUG.near) s.near += dt;
    if (s.still >= TUG.ask || (!g.refuse && s.near >= TUG.alone[p.easy ? 'easy' : 'normal'])) { go(g.refuse ? 'shake' : 'look'); asked = true; refused = !!g.refuse; }
  } else if (s.phase === 'shake') {
    if (s.t >= TUG.shake) go('no');
  } else if (s.phase === 'look' || s.phase === 'fly' || s.phase === 'yank') {
    const off = inWay(g, p);
    if (off) ease = Math.sign(off) * Math.min(Math.abs(off), TUG.ease * dt);
    if (s.phase === 'look' && s.t >= TUG.look) go('fly');
    else if (s.phase === 'fly' && s.t >= TUG.fly && !off && !p.under) go('yank');
    else if (s.phase === 'yank' && (off || p.under)) go('fly');
    else if (s.phase === 'yank' && s.t >= TUG.yank) { go('back'); pulled = true; }
  } else if (s.phase === 'back' && s.t >= TUG.back) go('out');
  return { s, asked, pulled, refused, ease };
}
/** a respawn at `at`: is he back BEFORE a thing at x, y (the way on goes `way`)? Then it is put back as it was. On its far side it stays */
export const respawnedBefore = (at: { x: number; y: number }, thing: { x: number; y: number }, way: -1 | 1): boolean =>
  (thing.x - at.x) * way > 0 || at.y > thing.y + 100;

// ───────────────────────────── the pot with the tag, and the sleepers ─────────────────────────────

/** a warm pot on a little stool, with a tag the game writes */
export interface TagPot {
  x: number;
  y: number;
  tag: string;
}
/** a soldier asleep in a soft chair, cup halfway up. Dressing: no touch, and he never wakes. */
export interface Sleeper {
  x: number;
  y: number;
  dir: -1 | 1;
  chair: 'pink' | 'lilac';
}
/** the camp's EMPTY chair, holding a note under a pink bell: stand still beside it and the note lifts into Dot's claws, and is his */
export interface NoteChair extends Sleeper {
  /** the find's collectible (lay.ts) */
  note?: number;
  /** JUST FOR A MINUTE (5-7, the lead, 12-23): he cannot go by it. Come to its middle, walking or in a hop, he sits down in it till the note is his */
  stop?: true;
}
export const CAMP = {
  /** the chair as wide as drawn, the note over the floor on its seat, the bell over it (px) */
  w: 84,
  seat: 40,
  bell: 150,
  /** standing still this near it (px), this long (s): the note lifts to Dot, and she brings it to him */
  reach: 90,
  fill: 0.8,
  lift: 0.7,
  bring: 0.8,
  /** a chair that stops him (NoteChair.stop): this near its middle (px); up again this long after the note is his (s) */
  sit: 14,
  up: 0.7,
  /** the bell is seen, small, from this far off (px), fading in over the last `fade` */
  far: 4200,
  fade: 500,
} as const;
export interface CampState {
  phase: 'lie' | 'lift' | 'bring' | 'given';
  t: number;
  still: number;
}
export const newCamp = (): CampState => ({ phase: 'lie', t: 0, still: 0 });
export function stepCamp(c: NoteChair, s0: CampState, p: { x: number; feet: number; still: boolean; /** he has sat down in it (NoteChair.stop) */ sat?: boolean }, dt: number): { s: CampState; lifted: boolean; given: boolean } {
  const s = { ...s0, t: s0.t + dt };
  let lifted = false, given = false;
  if (s.phase === 'lie') {
    s.still = Math.abs(p.x - c.x) < CAMP.reach && Math.abs(p.feet - c.y) < 12 && p.still ? s.still + dt : 0;
    if (s.still >= CAMP.fill || p.sat) { s.phase = 'lift'; s.t = 0; lifted = true; }
  } else if (s.phase === 'lift' && s.t >= CAMP.lift) { s.phase = 'bring'; s.t = 0; }
  else if (s.phase === 'bring' && s.t >= CAMP.bring) { s.phase = 'given'; s.t = 0; given = true; }
  return { s, lifted, given };
}

/**
 * where the bell is DRAWN for a view (its middle and half size, world px): at its own place when that is on the screen; further off it is
 * seen small through the leaves toward it, inside the view, sliding smoothly to its true place as he nears. `size` 1 near .. 0.6 far
 */
export function bellSeen(bell: { x: number; y: number }, view: { x: number; y: number; hw: number; hh: number }): { x: number; y: number; size: number; alpha: number } | null {
  const dx = bell.x - view.x, dy = bell.y - view.y;
  const d = Math.hypot(dx, dy);
  if (d > CAMP.far) return null;
  // (soft: a true place up to 0.55 of the half view, then closing on 0.72 of it, clear of the HUD's band along the top)
  const soft = (v: number, h: number) => {
    const a = Math.abs(v), k = h * 0.55, m = h * 0.17;
    return a <= k ? v : Math.sign(v) * (k + m * (1 - Math.exp(-(a - k) / (m * 6))));
  };
  const out = Math.max(Math.abs(dx) - view.hw, Math.abs(dy) - view.hh, 0);
  return { x: view.x + soft(dx, view.hw), y: view.y + soft(dy, view.hh), size: Math.max(0.6, 1 - out / 1500), alpha: Math.min(1, (CAMP.far - d) / CAMP.fade) };
}

/** everything of this file's a stage lays (W5Extras.rude: laid by data, w5RudeLay.ts) */
export interface RudeRows {
  cloths?: Cloth[];
  pourers?: Pourer[];
  thirsty?: Thirsty[];
  cuppers?: Cupper[];
  tugs?: Tug[];
  tagPots?: TagPot[];
  sleepers?: Sleeper[];
  noteChairs?: NoteChair[];
}

/** his creep as a share of his run (engine.ts dragSpeed) */
export const creepShare = CLOTH.creep / PHYS.maxRun;
