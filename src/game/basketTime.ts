/**
 * basketTime — HOW LONG THE BASKETS HOLD HIM (basketRow.ts; DIRECT-65, 12-23): the one definition both clocks read (stageTime.ts, and the inspector's
 * route clock), as diveTime.ts is for her dives. A model that walks a floor knows nothing of a basket: 6-5 read 91 s, and its real runs take 168 to 236.
 * Over each watched stretch, from the row's own numbers: he shuffles at the basket's speed (the same for every player: it is the basket's), and he
 * stands for every look he meets, the ears as well (they tell him to freeze); the quick player shuffles on through the ears. Less the walk already counted.
 * A FLOOR: getting in, waiting at a lip for the end of a look, the line pulled back under him, being caught and every other wait are left out, and the
 * leap from one basket to the next is counted at a walk. So it can only come in under a real run. Pure; no stage id, world number, seed or x.
 */
import { BASKET, DRIFT, lookTimes, type LunchRow } from './basketRow.ts';
import { PHYS } from './physics.ts';

/** out of one basket, over, and into the next: this much of the stretch he is not in one (px) */
const OVER = 320;
/** the seconds the rows add over a walk of `walk` px/s; `quick`: he uses the ears' time too */
export function basketSeconds(rows: readonly LunchRow[] | undefined, walk: number, quick = false, easy = false): number {
  let sum = 0;
  for (const r of rows ?? []) {
    if (r.drift) { sum += Math.max(0, (r.drift.x1 - r.drift.x0 - DRIFT.w) / DRIFT.v - (r.drift.x1 - r.drift.x0) / walk); continue; } // (it carries him, whatever they do)
    if (r.sweep) continue; // (he runs it: a light may be on the other side as he comes)
    // (a line that is drawn on toward its far end carries him: that much of it he does not shuffle)
    const t = lookTimes(r, easy), far = r.queue?.eats ? r.queue : null, speed = PHYS.maxRun * BASKET.speed, lift = far ? ((far.x1 - far.x0) * far.pitch) / ((t.free + (quick ? t.ears : 0)) * speed + far.pitch) : 0;
    const px = Math.max(0, Math.min(r.breaks ?? r.x1, r.x1) - r.x0 - OVER * (r.at.length - 1)), moves = Math.max(0, px - lift) / speed;
    const go = t.free + (quick ? t.ears : 0), first = t.first + (quick ? t.ears : 0), looks = moves > first ? Math.ceil((moves - first) / go) : 0;
    sum += Math.max(0, moves + looks * (t.look + (quick ? 0 : t.ears)) - px / walk);
  }
  return sum;
}
