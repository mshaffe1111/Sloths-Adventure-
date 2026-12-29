/**
 * dream — LET GO, AND THERE'S A BRANCH WHERE THERE WAS NONE (8-2's toy; reference/design/v2/w8-picks.md). One tree, two sets of boughs: awake he stands on the one, asleep on the
 * other. A BLOOM is the door, both ways: he catches its stem and hangs there as long as a thumb is on the glass; both off, and the other world grows out of the flower till it is all there is, and
 * his hands open. A thumb back before that, and it all goes back into the flower. In the dream he plays as always. The other world always stands as a thin line.
 *
 * THE TAPIR sleeps across the road, awake as rock. In the dream it is awake, floats after him, and lies down under the bloom he wakes at: a wall, a step, a bridge.
 *   IT HAS A WILL (the lead, 12-24): it follows him because it is lonely, and FRUIT IS BETTER THAN HE IS. Led by one, close behind him, it stops, its nose goes up, and it goes there and stays, and sleeps there when he
 *   wakes. A fruit it has slept by is eaten: the next dream it follows him again (and by the one after, the fruit has grown back: no dead end). So he leads it to one, or past one.
 *   IT TURNS OVER in its sleep, from `restless` on: who stands on its back too long is shrugged off; an ear, and a grunt, `warns` s before. Awake only: asleep nothing can cost him anything.
 * THE LAST SLEEPER is a beetle: in its dream the mountain he climbs is himself, and the last ledge is his own eyelid.
 *
 * Pure: the rule and what is laid. pieces/dreamPiece.ts runs and draws it.
 */
import type { Platform } from './types.ts';

/** `hill`: the last sleeper's dream, a beetle's: there he climbs himself */
export type World = 'awake' | 'dream' | 'hill';
/** x, top, width; and how thick (unset: a bough) */
export type Bough = readonly [x: number, y: number, w: number, h?: number];
export interface Bloom { /** asleep here he sees from x to x before he goes on: what there is to choose from */ sees?: readonly [number, number]; x: number; /** its head; he hangs DREAM.arm under it */ y: number; /** it takes only who hops up to it: he falls past it (down in a hollow) */ low?: true; /** only the last: whose dream it opens on */ beetle?: true; /** a flower that leads nowhere he wants: not there on Easy */ decoy?: true }
export interface DreamRow {
  /** boughs of the one world, of the other, and what is there in both (trunks, the ground) */
  awake: readonly Bough[]; dream: readonly Bough[]; both: readonly Bough[];
  blooms: readonly Bloom[];
  /** (8-10) this row is one of several woods of its stage: from x to x. While he is not in it, it does nothing and draws nothing, and who brings him there hangs him up */
  within?: readonly [number, number];
  /** (8-10's round two, DIRECT-65) awake, nothing is drawn of the boughs that are only in the dream */
  bare?: true;
  /** in paint (pictures/dreamArt.ts), not in gray; and where somebody small lives in the wood beside the way (x, y) */
  painted?: true;
  /** its petals: where each floats, and in which world it is there at all (the stage's own petals, by their x) */
  petals?: ReadonlyArray<readonly [x: number, y: number, world: 'awake' | 'dream']>;
  nooks?: ReadonlyArray<readonly [number, number]>;
  /** he begins hanging on this bloom, no thumb needed */
  opens?: number;
  tapir?: { x: number; floor: number };
  /** WHAT A TAPIR DREAMS OF: fruits, there only in the dream; `step`: by this one it lies as his step, and stays at it till he is past it */
  fruits?: ReadonlyArray<{ x: number; y: number; step?: true; /** from so near (px; unset: TAPIR.smells): who only stands on the way past it never loses it there */ smells?: number; /** and only once HE is so near it (px): he sees that he led it there (W8-PITCH-2, the lead, 12-25) */ shown?: number }>;
  /** from this x on it turns over in its sleep */
  restless?: number;
  /** something to find, off the short way: a small light that goes with him */
  finds?: ReadonlyArray<{ x: number; y: number }>;
  /** how long he lets go at the nth door (s), the last for all after it; unset, as DREAM has it */
  doors?: readonly number[];
  /** a trunk behind it all, in both worlds: nothing to stand on (x, top, width, height) */
  trunks?: ReadonlyArray<readonly [number, number, number, number]>;
  /** so far under the last place he stood on he is caught too (px; unset, only by the mist): in a tall tree nobody falls for ever */
  deep?: number;
  /** DOT, who sits by the first flower, `at` its index, while he falls asleep there; he yawns, and a second later so does she */
  dot?: { x: number; y: number; at: number };
  /** THE VERY END, awake for good: the tapir lies before the door, at `x`; he comes, it opens one eye, shuffles over to `to`, and sleeps on. The one time it moves awake. And beside the door two huge eyes open, `eyes` */
  doze?: { x: number; y: number; to: number; eyes: readonly [number, number] };
  /** below this he is caught by the mist and hangs on his last bloom again */
  mist: number;
  /** THE BEETLE'S DREAM: himself asleep, as big as a hill (his picture's top left corner, and how many px one of its is). Its boughs are places on him; `lid`: his own eyelid, the last of them. He
   *  pulls himself up on it, it opens, and he is awake, at `wakes` */
  hill?: { /** the line of his back, up to his head (x, y): who hops off it slides down it on to the next place, and does not fly past; and how far to the right he gets up there */ back?: ReadonlyArray<readonly [number, number]>; lip?: readonly [x: number, y: number]; x: number; y: number; k: number; boughs: readonly Bough[]; lid: Bough; wakes: readonly [number, number] };
}
export const DREAM = {
  /** both thumbs off this long: the very first flower, and from the second on (s). Ruled 12-24 */
  first: 2, then: 1.2, quick: 1, /** on Easy that much longer: time to put a thumb back */ easy: 1.4,
  /** A THUMB ON THE GLASS: the flower says it, with its petals, and nothing else is drawn (the lead, 12-24; before, a ring grew out of it and fell back, again and again). They close round him as he takes hold (s), and
   *  then they open, slowly, and stand open: it is time. Only after `words` s of it, words (ruled 12-24; W8-PITCH-2: "perhaps 4") */
  asks: { closes: 0.45, shut: 0.75, opens: 0.9, words: 4.3 },
  /** a thumb back: the other world is in the flower again (s) */
  back: 0.2,
  /** from its head to his feet (px); caught within this far across, up and down */
  /** the very first time he takes hold he yawns: from when to when (s); till it is widest a thumb lifted opens nothing */
  yawn: { from: 0.35, to: 2.1, wide: 1.15 },
  arm: 102, near: 60, /** (whoever leaps over it touches it with his feet and belly: that is caught too, or he sails past the only way on) */ above: 146, below: 70,
  /** a thumb that never lifts: he nods off all the same (s) */
  rests: 14,
  bough: 30,
} as const;
export const TAPIR = { /** as wide as his back is level in the painting (ART-W6, 12-25) */ w: 158, h: 114, /** and all of him, lying, from his rump to his nose, seen from the middle of his back (px): so much room he needs where he sleeps; rolled up, a ball half so high as this twice */ rump: 116, nose: 165, ball: 62, pace: 420, /** he falls asleep further from it than this: it comes in from so far behind him (px) */ lost: 1400, comes: 800, /** it smells a fruit from here, and only when he has led it: it is no further behind him than this (px); its nose goes up so long first (s) */ smells: 300, led: 380, sniffs: 0.6, /** it eats so long, then it looks up, licks, so long, and comes after him (s) */ eats: 4, licks: 0.9, /** he has fallen so far under its fruit, and has nobody there: it comes (px) */ leaves: 700, /** and so long after it has gone to the one of two fruits it still minds him, if he runs to the other (s) */ minds: 2.5, /** he may stand on its back so long, an ear and a grunt so long before the end, and it is over so long (s) */ stands: 1.9, warns: 0.8, turns: 0.7, /** it draws in, head and all, in so long, the last of the warning, and he goes up with it (s) */ curls: 0.35, /** at the very end: he is so near (px); it looks at him, moves over, and is asleep again, so long after (s) */ near: 230, looks: 0.8, moves: 2, /** the two eyes beside the door open, look at him, and shut, and only then the door takes him (s); it does not stir so long */ eyes: 1.7, waits: 1.1, settles: 0.4 } as const;
export interface DreamLaid extends DreamRow { ids: Record<World, number[]>; tapirId: number | null; lidId: number | null }
/** his picture on the hill (assets/w8/giant.webp; reference/art/w8-blooms/giant.py): how big the drawing is that it came from (its own px), where its closed eye is, and how long his eye takes (s): the lid stirs, it opens, it looks at him, its dark is all there is */
export const HILL = { from: [0, 0, 295, 275], eye: [197, 104], stirs: 0.5, opens: 0.5, looks: 0.9, dark: 0.5, /** he breathes: a breath (s), how far his chest goes up and down with it (px), and where on him that is (its middle and half its height, the sheet's px) */ breath: 4.2, chest: 20, mid: 158, half: 74 } as const;
/** how far the place at `y` (the sheet's px, from his picture's top) has gone up at t (px) */
export const breathe = (y: number, t: number): number => { const u = Math.abs(y - HILL.mid) / HILL.half; return u >= 1 ? 0 : HILL.chest * (0.5 + 0.5 * Math.cos(Math.PI * u)) * Math.sin((t / HILL.breath) * Math.PI * 2); };

export function layDream(r: DreamRow, add: (q: Omit<Platform, 'id'>) => Platform): DreamLaid {
  if (r.hill && !r.blooms.some((q) => q.beetle)) throw new Error('dream: a hill, and no beetle dreams it');
  const lay = (q: Bough, broken = false) => add({ x: q[0], y: q[1], width: q[2], height: q[3] ?? DREAM.bough, type: 'solid', style: 'moss_stone', art: 'kit', ...(broken ? { broken: true } : {}) } as Omit<Platform, 'id'>).id;
  for (const q of r.both) lay(q);
  return { ...r, ids: { awake: r.awake.map((q) => lay(q)), dream: r.dream.map((q) => lay(q, true)), hill: (r.hill?.boughs ?? []).map((q) => lay(q, true)) }, lidId: r.hill ? lay(r.hill.lid, true) : null, tapirId: r.tapir ? lay([r.tapir.x - TAPIR.w / 2, r.tapir.floor - TAPIR.h, TAPIR.w, TAPIR.h]) : null };
}
/** how long he must have let go at the nth door (0, 1, 2 …) */
export const letGo = (door: number, easy = false, doors?: readonly number[]): number => (doors ? doors[Math.min(door, doors.length - 1)] : door < DREAM.quick ? DREAM.first : DREAM.then) * (easy ? DREAM.easy : 1);
/** the count, one step: it runs while no thumb is on, and falls back fast when one is */
export const count = (c: number, off: boolean, need: number, dt: number): number => (off ? Math.min(need, c + dt) : Math.max(0, c - (need / DREAM.back) * dt));
/** how open the flower he hangs in is, t s after he took hold: 0, shut round him; 1, it is time */
export const petals = (t: number): number => { const A = DREAM.asks, u = t < A.closes ? 1 - t / A.closes : Math.max(0, Math.min(1, (t - A.closes - A.shut) / A.opens)); return u * u * (3 - 2 * u); };
/** the first floor under (x, y) among these */
export function under(list: readonly Bough[], x: number, y: number): number | null {
  let best: number | null = null;
  for (const [a, t, w] of list) if (x >= a - 4 && x <= a + w + 4 && t >= y - 4 && (best === null || t < best)) best = t;
  return best;
}

/** which way the tapir lies at (x, y) with its nose on the bough and not in the rock (1, -1; `face`, as it swam in, if both will do); 0: there is no room. `all`: the boughs he stands on awake, and what is there in both worlds */
export function lyingAt(all: readonly Bough[], x: number, y: number, face: 1 | -1): 1 | -1 | 0 {
  const S = 8, holds = (u: number) => all.some((o) => Math.abs(o[1] - y) < 3 && u >= o[0] - S && u <= o[0] + o[2] + S);
  const free = (d: number) => holds(x + d * TAPIR.nose) && holds(x - d * TAPIR.rump) && holds(x + (d * TAPIR.nose) / 2) && !all.some((o) => o[3] !== undefined && o[1] < y - 10 && o[1] + o[3] > y - TAPIR.h + 30 && (d > 0 ? o[0] > x && o[0] < x + TAPIR.nose - 6 : o[0] + o[2] < x && o[0] + o[2] > x - TAPIR.nose + 6));
  return free(face) ? face : free(-face) ? ((-face) as 1 | -1) : 0;
}
/** where it lies down who wakes over x: on the first bough under (x, from) that holds all of it, or the nearest there is that does (`now`: how high it is) */
export function bedAt(all: readonly Bough[], x: number, from: number, now: number, face: 1 | -1): [number, number] {
  const y = under(all, x, from), lying = (u: number, v: number) => lyingAt(all, u, v, face);
  // (his nose, too, needs a place to lie: on a bough too short for all of him he does not lie down)
  if (y !== null) for (let d = 0; d <= 64; d += 4) for (const u of d ? [x - d, x + d] : [x]) if (lying(u, y)) return [u, y];
  // (nothing under it there that holds him: on the nearest bough there is that does, never back where the level began, or he had lost it for good)
  const L = TAPIR.rump + TAPIR.nose, fits = all.filter((o) => o[2] >= L - 24), c = (o: Bough) => Math.max(o[0] - x, x - o[0] - o[2], 0) + 0.5 * Math.abs(o[1] - now), o = fits.reduce((a, b) => (c(b) < c(a) ? b : a));
  const at = Math.max(o[0] + TAPIR.rump, Math.min(o[0] + o[2] - TAPIR.rump, x)); for (let d = 0; d <= 64; d += 4) for (const u of [at - d, at + d]) if (lying(u, o[1])) return [u, o[1]]; return [at, o[1]];
}
/** where a dream level's door really is: while he sleeps, and till he may go in, the stage has it far away (pieces/dreamPiece.ts) */
export const DOORS = new WeakMap<object, number>();
export const doorOf = (stage: { exitTotemX?: number }): number | undefined => DOORS.get(stage) ?? stage.exitTotemX;
