/**
 * A FALL IN A LEVEL OF ROUNDS (8-10, monarch.ts; ENG-W6MUD, on the lead's word of 12-26, 5:45 PM). The level check refuses a floor's end where he walks in under the next one and falls further than one hop back
 * (levelCheck.ts thinSteps), for on a road such a fall costs the way. In a wood where she comes to him there is no road: up and down is the play. So here the rule's own reason is asked, and of MORE places: of EVERY floor's
 * end he can walk off, in every wood and in both worlds,
 *   no heart    he lands on a floor, or the mist sets him back (dreamPiece.ts: it takes nothing); a hole with neither is red
 *   the way     from where he lands he is on the floor he left again, or on one he can be beside her from, in `most` s of an ordinary hand
 * dreamCheck.ts asks it of a level with her rounds (GeneratedStage.monarch), by its kind and not by its name. That there is a way to her from every floor at all, it asks there too.
 */
import type { CheckGraph } from './levelCheck.ts';
import type { Platform } from './types.ts';
import { WALL_H } from './physics.ts';
import { THIN_STEP } from './walkBand.ts';

/** an ordinary hand (px/s, s): it runs slower than he can (250), each hop has the look before it, and what takes a double jump takes it a second try. monarchCheck.test.ts holds these to the real engine: the hand there is never slower than what is
 *  said here */
export const HAND = { runs: 200, hop: 0.6, /** higher than one hop */ high: 4, turns: 0.5, /** down in the mist and set back again */ mist: 2.5, /** no fall may cost more */ most: 6 } as const;
export interface RoundFall { from: Platform; way: 1 | -1; /** where he comes down; null: the mist, or nothing at all */ on: Platform | null; x: number; seconds: number }

/** every floor's end he can walk off, and what it costs. `goals`: the floors he can be beside her from */
export function roundFalls(g: Pick<CheckGraph, 'plats' | 'adj' | 'key' | 'seen'>, goals: ReadonlySet<string>, mist: number | undefined): RoundFall[] {
  const P = g.plats.filter((p) => !p.broken), by = new Map(P.map((p) => [g.key(p), p])), out: RoundFall[] = [], foot = THIN_STEP.foot;
  const clamp = (x: number, p: Platform) => Math.max(p.x + 8, Math.min(p.x + p.width - 8, x));
  /** from this floor, standing at x, to `ends`: the shortest way, in seconds */
  const seconds = (on: Platform, x0: number, ends: ReadonlySet<string>): number => {
    const best = new Map<string, { t: number; x: number }>([[g.key(on), { t: HAND.turns, x: x0 }]]), done = new Set<string>();
    for (;;) {
      let k: string | null = null; for (const [q, b] of best) if (!done.has(q) && (k === null || b.t < best.get(k)!.t)) k = q;
      if (k === null) return Infinity;
      const at = best.get(k)!, p = by.get(k)!; if (ends.has(k)) return at.t; done.add(k);
      for (const to of g.adj.get(k) ?? []) { const q = by.get(to); if (!q || done.has(to)) continue;
        const land = clamp(at.x, q), off = clamp(land, p), t = at.t + (Math.abs(off - at.x) + Math.abs(land - off)) / HAND.runs + (p.y - q.y > THIN_STEP.back ? HAND.high : HAND.hop), was = best.get(to); if (!was || t < was.t) best.set(to, { t, x: land }); }
    }
  };
  for (const b of P) if (g.seen.has(g.key(b))) for (const way of [1, -1] as const) {
    const end = way > 0 ? b.x + b.width : b.x;
    // (a wall there, or a floor as high as his, and he walks into it or on)
    if (P.some((w) => w !== b && w.height >= WALL_H && w.y < b.y - 20 && w.y + w.height > b.y - 60 && w.x < end + THIN_STEP.under[0] && w.x + w.width > end - THIN_STEP.under[0])) continue;
    if (P.some((q) => q !== b && Math.abs(q.y - b.y) <= 14 && q.x < end + THIN_STEP.hold && q.x + q.width > end - THIN_STEP.hold && (way > 0 ? q.x + q.width > end + foot : q.x < end - foot))) continue;
    let worst: RoundFall | null = null;
    for (let u: number = THIN_STEP.under[0]; u <= THIN_STEP.under[1]; u += 6) {
      const x = end + way * u; if (P.some((w) => w.height >= WALL_H && w.y < b.y - 20 && w.y + w.height > b.y && x > w.x - 22 && x < w.x + w.width + 22)) break;
      const on = P.filter((q) => q !== b && q.y > b.y && x > q.x - foot && x < q.x + q.width + foot && (mist === undefined || q.y < mist)).sort((p, q) => p.y - q.y)[0] ?? null;
      const t = on ? seconds(on, x, new Set([...goals, g.key(b)])) : mist === undefined ? Infinity : HAND.mist; if (!worst || t > worst.seconds) worst = { from: b, way, on, x, seconds: t };
    }
    if (worst) out.push(worst);
  }
  return out;
}
export const fallFault = (f: RoundFall, said: string): string | null => f.seconds <= HAND.most ? null : `${said}: off the ${f.way > 0 ? 'right' : 'left'} end of floor ${f.from.id} (x ${Math.round(f.way > 0 ? f.from.x + f.from.width : f.from.x)}, y ${Math.round(f.from.y)}) ${f.on ? `he falls to y ${Math.round(f.on.y)}, and ${Number.isFinite(f.seconds) ? `is ${f.seconds.toFixed(1)} s from the floor he left and from her: ${HAND.most} at most` : 'there is no way back up, nor to her'}` : 'there is nothing under him'}`;
