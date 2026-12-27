/**
 * chain — THE CHAIN OF MONKEYS (8-3 in gray, ENG-W5E, the lead's yes of 12-24): here a flick does not let go, it GRABS ON. One monkey hangs from the great bough and has him. Others hang at the ends of his swing,
 * each a little further out than the last; as he comes past one she reaches for him, and a flick there and then: she has him, the one before has her feet, and the chain is one longer, its swing wider and slower.
 * A flick with nobody there pumps: the swing goes wider for a while. When all of them are on, a flick at the right moment is what it always was: they let go. With `all` it is the whole chain that lets go at once.
 * AT THE OTHER END WAITS A PALE ONE (`pale`), and she reaches too, one hand over her mouth and shaking with laughter before he is anywhere near: so nobody needs the colour. Grab her, and she steals the last
 * one out of it, dangles her at her side, laughing, and lets her hop home: the chain is one shorter. Whom he does not grab matters. It never costs a heart, nor drops him (the lead, 12-24).
 * And who grabs her every time is not kept there for ever: after the second time she laughs too hard to reach, both hands over her mouth. Nobody says so.
 */
import { TROOP, type Fly } from './troop.ts';

export interface ChainRow { /** who waits, in order: at the right end of the swing (1) or the left (-1) */ joins: Array<1 | -1>; /** at whose turns (0 the first) a pale one hangs at the opposite end */ pale?: number[]; /** she has shaken somebody off this often: now she laughs too hard to reach (2) */ tires?: number; /** at the end the whole chain lets go of the bough and flies with him */ all?: true }
export const CHAIN = {
  /** from one pair of hands to the next, and how big they are drawn (they hold each other tight) */
  link: 112, size: 0.75,
  /** one swing there and back with so many on (s): longer and slower */
  T: [1.5, 1.5, 1.72, 1.92, 2.1, 2.28],
  /** how wide it swings (rad); each one down the chain comes a little after the one above her (rad of the swing) */
  wide: 1.0, lag: 0.13,
  /** she hangs so far out along the swing (rad), and has him when his hands come this near hers */
  out: 0.86, reach: 70,
  /** she takes her place in the chain in this long (s) */
  joins: 0.42,
  /** and it draws him up again, along its own line, in this long when one is stolen out of it (s) */
  shrinks: 0.5,
  /** how hard a chain throws him; and the whole chain, let go at once: hard, and falling slowly, right across the moon */
  /** before the whole chain is let go, the picture goes over to where it will come down, and back (s) */
  looks: 1.6,
  /** a flick with nobody there: so much of a wider swing (of `more`, times the swing), and how fast it goes again (1/s) */
  pump: 0.55, more: 0.2, calms: 0.3,
  /** the pale one pulls the last one out to her side (s), dangles her there and laughs till `laughs`, and by `back` that one has hopped back to her own bough; and how often she can, before she laughs too hard */
  /** (and before anybody is pulled: the one above has him by one paw, then by the other, for he is in somebody's hands all the time) */
  grabs: 0.18, pulls: 0.5, laughs: 1.35, back: 1.9, tires: 2,
  v: 740, all: { v: 900, g: 560 },
} as const;
/** where the hands of the lowest of `n` are at phase `f` (n may lie between two: one is just taking her place), and how far she hangs out */
export function chainAt(f: number, n: number, big = 0): { x: number; y: number; a: number } {
  let x = 0, y = 0, a = 0;
  for (let i = 0; i < Math.ceil(n - 1e-6); i++) { const k = Math.min(1, n - i); a = CHAIN.wide * (1 + CHAIN.more * big) * Math.sin(f - i * CHAIN.lag); x += Math.sin(a) * CHAIN.link * k; y += Math.cos(a) * CHAIN.link * k; }
  return { x, y, a };
}
/** where the hands of number `k` of those who wait are (0 the first): at the end of the swing of the chain as it is when her turn comes */
export function waitsAt(row: ChainRow, k: number, pale = false): { x: number; y: number } {
  const R = (k + 1) * CHAIN.link, s = pale ? -row.joins[k] : row.joins[k];
  return { x: s * R * Math.sin(CHAIN.out), y: R * Math.cos(CHAIN.out) };
}
export const beatOf = (n: number): number => CHAIN.T[Math.min(CHAIN.T.length - 1, Math.max(1, Math.round(n)))];
/** he comes past her at phase `f` */
export function nearHer(row: ChainRow, k: number, f: number, big = 0, pale = false): boolean { const h = chainAt(f, k + 1, big), w = waitsAt(row, k, pale); return Math.hypot(h.x - w.x, h.y - w.y) < CHAIN.reach; }
/** they let him go at phase `f` (from the bough at `m`): off the way he is swinging */
export function chainThrow(m: { x: number; y: number }, row: ChainRow, f: number, n = row.joins.length + 1, big = 0): Fly {
  const h = chainAt(f, n, big), d = Math.cos(f - (n - 1) * CHAIN.lag - TROOP.late * Math.PI * 2) >= 0 ? 1 : -1, v = row.all ? CHAIN.all.v : CHAIN.v;
  return { x: m.x + h.x, y: m.y + h.y, vx: d * Math.cos(h.a) * v, vy: -d * Math.sin(h.a) * v, ...(row.all ? { g: CHAIN.all.g } : {}) };
}
