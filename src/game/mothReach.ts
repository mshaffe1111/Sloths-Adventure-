/**
 * mothReach: WHERE THE OFFENDED MOTH BRINGS HIM (8-5; ENG-W5F), for the level check (levelCheck.ts): by each row of hers, from which floor to which. Only as the rows say it: a bank that does not stand where the row
 * thinks it does is not linked, and the check is red. That he really gets there is played by a hand on the real engine: directLevel85.test.ts, both settings.
 */
import type { GreatMoth, MothRow } from './moth.ts';

type Floor = { x: number; y: number; width: number };
/** places on floors: x, and about how high (y); the floor taken is the highest one there not over it */
export interface Ride { from: { x: number; y: number }; to: { x: number; y: number } }
export function mothRides(rows: readonly MothRow[], great?: GreatMoth): Ride[] {
  const out: Ride[] = [];
  for (const m of rows) {
    // (off her flower on the wood's roof, up on to the bank behind it)
    if (m.meets) out.push({ from: { x: m.x, y: m.meets.roof }, to: { x: m.x1 + 40, y: m.meets.top } });
    // (over a gap from flower to flower; or up the cliff in her feet)
    else if (m.buds.length) { const far = m.x1 + 40 + 60; out.push({ from: { x: m.x - 200, y: m.y }, to: m.lift ? { x: m.lift.x, y: m.lift.y } : { x: far, y: m.y - 400 } }); }
    // (home with her: over the last gap)
    else if (m.along) out.push({ from: { x: m.x1 - 700, y: m.y }, to: { x: m.x1 + 60, y: m.y - 400 } });
    else if (m.quiet) out.push({ from: { x: m.x, y: m.quiet.floor }, to: { x: (m.quiet.bough.x0 + m.quiet.bough.x1) / 2, y: m.quiet.bough.y } });
    // (off a light, or from light to light, on to the ledge past the last one over that gap)
    else if (m.lamps) { let from = m.lamps[0].waits; for (const L of m.lamps) { if (!L.after) from = L.jar ?? L.waits; if (L.until) out.push({ from: { x: L.after || !L.jar ? from.x - 60 : from.x, y: from.y }, to: { x: L.until + 80, y: L.y - 200 } }); } }
    else if (m.fly) out.push({ from: { x: m.fly.x - 60, y: m.fly.y }, to: { x: m.fly.ledge + 60, y: m.fly.top } });
    // (round the great one, and down at his door)
    if (m.ends && great?.lands) out.push({ from: { x: m.x, y: m.y }, to: { x: great.lands.x, y: great.lands.y } });
  }
  return out;
}
/** the floor a ride begins or ends on: the highest one at that x that does not lie over that height */
export const floorOf = <F extends Floor>(floors: readonly F[], at: { x: number; y: number }): F | undefined => floors.filter((q) => at.x >= q.x && at.x <= q.x + q.width && q.y >= at.y - 4).sort((a, b) => a.y - b.y)[0];
