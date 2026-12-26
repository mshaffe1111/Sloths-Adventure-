/** Why does a SURE hand miss 6 to 8 in 100 (the lead, 12-23)? tools/difficulty/hand.ts as it stands, and again without its habit of going now and then without looking:
 * and once more never setting out onto a light-only petal after 0.55 of its light, when the flower has begun to fold (a copy of the hand with that one line, _hand58.ts, never committed):
 *   npx tsx reference/qa-reports/DIRECT-58/sure/sure.ts <part> <of> */
import '../../../../src/game/headlessDom.ts';
import { cross, crossings, HANDS, misses } from '../../../../tools/difficulty/_hand58.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
const [part, of] = process.argv.slice(2).map(Number);
setDifficulty('normal');
const all = (await crossings('5-8', 'normal', 1)).filter((c) => !c.skip);
for (const [i, c] of all.entries()) {
  if (i % of !== part) continue;
  const one = (early: number, late = 9) => {
    (globalThis as { LATE?: number }).LATE = late; const was = HANDS.sure.early; HANDS.sure.early = early; try { return cross(new RealPlay('5-8', 1), c.spots, 'sure', 'normal', 300); } finally { HANDS.sure.early = was; } };
  const a = one(40), b = one(Infinity), d = one(Infinity, 0.55);
  console.log(`x ${Math.round(c.spots[0].x)} to ${Math.round(c.spots.at(-1)!.x)}, ${c.spots.length - 1} leaps: as it is ${misses(a)} of 300 ${JSON.stringify(a.at)}, never blind ${misses(b)} of 300 ${JSON.stringify(b.at)} nor in the last of a light he can see folding ${misses(d)} of 300 ${JSON.stringify(d.at)}`);
}
