/**
 * dream — LET GO, AND THERE'S A BRANCH WHERE THERE WAS NONE (8-2's toy; reference/design/v2/w8-picks.md). One tree, two sets of boughs: awake he stands on the one, asleep on the
 * other. A BLOOM is the door, both ways: he catches its stem and hangs there as long as a thumb is on the glass; both off, and the other world grows out of the flower till it is all there is, and
 * his hands open. A thumb back before that, and it all goes back into the flower. In the dream he plays as always. The other world always stands as a thin line.
 *
 * THE TAPIR sleeps across the road, awake as rock. In the dream it is awake, floats after him, and lies down under the bloom he wakes at: a wall, a step, a bridge.
 * THE LAST SLEEPER is a beetle: in its dream the mountain he climbs is himself, and the last ledge is his own eyelid.
 *
 * Pure: the rule and what is laid. pieces/dreamPiece.ts runs and draws it.
 */
import type { Platform } from './types.ts';

/** `hill`: the last sleeper's dream, a beetle's: there he climbs himself */
export type World = 'awake' | 'dream' | 'hill';
/** x, top, width; and how thick (unset: a bough) */
export type Bough = readonly [x: number, y: number, w: number, h?: number];
export interface Bloom { x: number; /** its head; he hangs DREAM.arm under it */ y: number; /** only the last: whose dream it opens on */ beetle?: true }
export interface DreamRow {
  /** boughs of the one world, of the other, and what is there in both (trunks, the ground) */
  awake: readonly Bough[]; dream: readonly Bough[]; both: readonly Bough[];
  blooms: readonly Bloom[];
  /** he begins hanging on this bloom, no thumb needed */
  opens?: number;
  tapir?: { x: number; floor: number };
  /** which way his road goes from here (the view opens that way); unset: right */
  way?: (x: number, y: number) => 1 | -1;
  /** below this he is caught by the mist and hangs on his last bloom again */
  mist: number;
  /** THE BEETLE'S DREAM: himself asleep, as big as a hill (his picture's top left corner, and how many px one of its is). Its boughs are places on him; `lid`: his own eyelid, the last of them. He
   *  pulls himself up on it, it opens, and he is awake, at `wakes` */
  hill?: { x: number; y: number; k: number; boughs: readonly Bough[]; lid: Bough; wakes: readonly [number, number] };
}
export const DREAM = {
  /** both thumbs off this long: the very first flower, and from the second on (s). Ruled 12-24 */
  first: 2, then: 1.2, quick: 1,
  /** A THUMB ON THE GLASS: the flower asks. Its ring starts, gets as far as his feet and falls back, again and again, like somebody nodding off and being nudged: how often (s), how far (px); and
   *  only after `words` s of it, words (ruled 12-24) */
  asks: { every: 1.5, far: 122, words: 6 },
  /** a thumb back: the other world is in the flower again (s) */
  back: 0.2,
  /** from its head to his feet (px); caught within this far across, up and down */
  arm: 102, near: 60, /** (whoever leaps over it touches it with his feet and belly: that is caught too, or he sails past the only way on) */ above: 146, below: 70,
  /** a thumb that never lifts: he nods off all the same (s) */
  rests: 14,
  bough: 30,
} as const;
export const TAPIR = { w: 176, h: 108, pace: 420, falls: 1500 } as const;
export interface DreamLaid extends DreamRow { ids: Record<World, number[]>; tapirId: number | null; lidId: number | null }
/** his picture on the hill: the sheet's part (px), where its closed eye is, and how long his eye takes (s): the lid stirs, it opens, it looks at him, its dark is all there is */
export const HILL = { from: [36, 212, 130, 162], eye: [98, 33], stirs: 0.5, opens: 0.5, looks: 0.9, dark: 0.5 } as const;

export function layDream(r: DreamRow, add: (q: Omit<Platform, 'id'>) => Platform): DreamLaid {
  if (r.hill && !r.blooms.some((q) => q.beetle)) throw new Error('dream: a hill, and no beetle dreams it');
  const lay = (q: Bough, broken = false) => add({ x: q[0], y: q[1], width: q[2], height: q[3] ?? DREAM.bough, type: 'solid', style: 'moss_stone', art: 'kit', ...(broken ? { broken: true } : {}) } as Omit<Platform, 'id'>).id;
  for (const q of r.both) lay(q);
  return { ...r, ids: { awake: r.awake.map((q) => lay(q)), dream: r.dream.map((q) => lay(q, true)), hill: (r.hill?.boughs ?? []).map((q) => lay(q, true)) }, lidId: r.hill ? lay(r.hill.lid, true) : null, tapirId: r.tapir ? lay([r.tapir.x - TAPIR.w / 2, r.tapir.floor - TAPIR.h, TAPIR.w, TAPIR.h]) : null };
}
/** how long he must have let go at the nth door (0, 1, 2 …) */
export const letGo = (door: number): number => (door < DREAM.quick ? DREAM.first : DREAM.then);
/** the count, one step: it runs while no thumb is on, and falls back fast when one is */
export const count = (c: number, off: boolean, need: number, dt: number): number => (off ? Math.min(need, c + dt) : Math.max(0, c - (need / DREAM.back) * dt));
/** how far the asking ring is out, t s after he caught it (px) */
export const asking = (t: number): number => { const u = (t % DREAM.asks.every) / DREAM.asks.every; return DREAM.asks.far * (u < 0.62 ? Math.sin((u / 0.62) * (Math.PI / 2)) : Math.max(0, 1 - ((u - 0.62) / 0.2) ** 2)); };
/** the first floor under (x, y) among these */
export function under(list: readonly Bough[], x: number, y: number): number | null {
  let best: number | null = null;
  for (const [a, t, w] of list) if (x >= a - 4 && x <= a + w + 4 && t >= y - 4 && (best === null || t < best)) best = t;
  return best;
}
