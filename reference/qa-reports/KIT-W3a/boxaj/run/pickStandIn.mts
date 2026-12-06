// R-165.661: 3-1's stand-in from its NEW list: the first listed seed whose proven plan is its own first roll (no reroll: it packs as the
// list packs it, firstRun11.ts's rule for 1-1's), written to src/game/gen2/worlds/standIn31.ts.  npx tsx pickStandIn.mts
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import fs from 'node:fs';
import { loadSeedList, provenPlan, provenSeeds } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
await loadSeedList('3-1');
const seeds = provenSeeds('3-1');
const i = seeds.findIndex((s) => provenPlan('3-1', s)!.seed === s);
const s = seeds[i], r = provenPlan('3-1', s)!;
fs.writeFileSync('/home/user/Sloths-Adventure-/src/game/gen2/worlds/standIn31.ts', `/**
 * 3-1's STAND-IN (R-165.661; seedList.ts's contract, its header: a stage whose list is not in memory, a load that failed or is held back
 * past the app's wait, plays ONE listed seed whose proven plan is in the main script, never a search roll off the list). Picked by
 * KIT-W3a-aj (12-01) from the list rebuilt under the finish probe (tools/engine/finishProbe.ts): the first listed seed whose plan is its
 * own first roll (no reroll, so it packs as the list packs it; standIn31.test.ts holds it to the list's entry). List index ${i}, seed ${s}.
 * A list rebuild that drops or re-plans this seed fails standIn31.test.ts: re-pick it with reference/qa-reports/KIT-W3a/boxaj/run/pickStandIn.mts.
 */
import type { BuildRequest } from '../types.ts';

export const STAND_IN_31: NonNullable<BuildRequest['replay']> = ${JSON.stringify(r)};
`);
console.log(`3-1 stand-in: list index ${i}, seed ${s} (its own roll), ${JSON.stringify(r).length} bytes of plan`);
