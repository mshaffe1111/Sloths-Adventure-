/**
 * hornTime — HOW LONG A HORN LOOKOUT HOLDS HIM (capuchin.ts HORN, the horn lookout: World 4's keep, 4-8's floor V), the one definition
 * the time model (stageTime.ts modelStage) and the quick route model (tools/inspect/eraRoll.ts variantRoute) read, as diveTime.ts is for
 * her dives and gaitTime.ts for a walking giant. ENG-48D: both models walked a horn stretch as open floor, while every real run waits
 * behind the falling water for it to turn away (the kid's quickest on 4-8 stood 32 s behind its veils).
 *
 * THE RULE (capuchin.ts:49-55, 116-142; w4Play.ts hornCovers): the lookout watches its stretch (x0..x1) `look` s, then turns away `away`
 * s, on a clock from its laid `offset`. Out on its floor in the open while it watches, he is caught and sent back; inside a veil (a fall
 * with `veil` over the stretch, on its floor) or past either end of the stretch he is hidden. So each OPEN leg, veil to veil, is crossed
 * inside one turn-away, and he waits in a veil for the next one when what is left of this one is too short. Walking through a veil, and
 * from the last veil out past the stretch's end, he is free to walk at any time. Reaching `fumble` it never blows again: the stretch ends
 * there (or at x1, the nearer).
 *
 * `legTime(a, b)`: his own seconds from x a to x b along the floor (the time model: its walk speed; the route model: its route's own
 * clock). He meets the clock at no particular point of it: `best` is the soonest over every arrival (a floor: the quick player comes in
 * just as it turns away), `mean` the average over arrivals spread evenly over its cycle (the typical player). Each is the HOLD: the time
 * across the stretch less his plain walk across it, which the models already count. Pure; no stage id, world number, seed or x.
 */
import type { Capuchin } from './capuchin.ts';

/** a fall as a horn lookout's cover reads it (w4Play.ts W4Extras falls) */
export interface HornVeil { x: number; width: number; bottom: number; veil?: boolean }

/** how finely an arrival is spread over the look clock (arrivals per cycle) */
const PHASES = 240;

/** one horn lookout's stretch as he crosses it: its open legs and the veils between, in order, as [x0, x1, open] */
export function hornStretch(m: Capuchin, falls: readonly HornVeil[]): Array<[number, number, boolean]> {
  const h = m.horn!;
  const x0 = m.x0 ?? m.x, end = Math.min(m.x1 ?? m.x, h.fumble);
  const veils = falls
    .filter((w) => w.veil && w.x + w.width > x0 && w.x < end && Math.abs(w.bottom - h.ground) < 2)
    .map((w) => [Math.max(x0, w.x), Math.min(end, w.x + w.width)] as [number, number])
    .sort((a, b) => a[0] - b[0]);
  const out: Array<[number, number, boolean]> = [];
  let at = x0;
  for (const [a, b] of veils) {
    if (a > at) out.push([at, a, true]);
    out.push([Math.max(at, a), b, false]);
    at = Math.max(at, b);
  }
  if (end > at) out.push([at, end, true]);
  return out;
}

/** the seconds across a horn lookout's stretch from an arrival at `phase` s into its look clock (watching first, then turned away) */
function across(look: number, away: number, parts: ReadonlyArray<[number, number, boolean]>, legTime: (a: number, b: number) => number, phase: number): number {
  const T = look + away;
  let t = phase;
  for (const [a, b, open] of parts) {
    const d = Math.max(0, legTime(a, b));
    if (!open) { t += d; continue; }
    // (an open leg: inside one turn-away; wait in cover for the next when what is left of this one is too short. A leg longer than a
    //  whole turn-away cannot be crossed unseen: it is taken from a turn-away's start, as the best a player can do)
    for (let k = 0; k < 64; k++) {
      const u = ((t % T) + T) % T;
      const left = u < look ? 0 : T - u;
      if (left >= d || (left === away && d > away)) break;
      t += u < look ? look - u : T - u + look;
    }
    t += d;
  }
  return t - phase;
}

/** the hold one horn lookout puts on him: `best` (soonest over every arrival) and `mean` (over arrivals spread over its cycle), less his
 *  plain walk across the stretch */
export function hornHold(m: Capuchin, falls: readonly HornVeil[], legTime: (a: number, b: number) => number): { best: number; mean: number } {
  if (!m.horn) return { best: 0, mean: 0 };
  const { look, away } = m.horn;
  const parts = hornStretch(m, falls);
  if (!parts.length) return { best: 0, mean: 0 };
  const walk = parts.reduce((s, [a, b]) => s + Math.max(0, legTime(a, b)), 0);
  let best = Infinity, sum = 0;
  for (let i = 0; i < PHASES; i++) {
    const t = across(look, away, parts, legTime, (i / PHASES) * (look + away));
    best = Math.min(best, t);
    sum += t;
  }
  return { best: Math.max(0, best - walk), mean: Math.max(0, sum / PHASES - walk) };
}

/** what of a stage the horn time reads: World 4's lookouts and falls (protoStage.ts W4Extras) */
export interface HornTimeStage { proto?: { w4?: { monkeys?: readonly Capuchin[]; falls?: readonly HornVeil[] } } }

/** every horn lookout's hold on the stage, summed: `best` for the quick floor, `mean` for the typical time */
export function hornSeconds(st: HornTimeStage, legTime: (a: number, b: number) => number, kind: 'best' | 'mean'): number {
  const w4 = st.proto?.w4;
  let t = 0;
  for (const m of w4?.monkeys ?? []) if (m.horn) t += hornHold(m, w4?.falls ?? [], legTime)[kind];
  return t;
}
