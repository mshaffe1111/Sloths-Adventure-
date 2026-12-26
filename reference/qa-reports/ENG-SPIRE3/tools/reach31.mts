// ENG-SPIRE3 job 1, the lead's condition (2): does the REAL ENGINE reach 3-1 Easy's ledges the head's level check stopped crediting
// (layout 4: p77; layout 5: p80, p97)? RealReach (realReach.ts: the engine's own moves, glides out and back included) over the stage;
// the platforms it stood on are read. npx tsx reach31.mts <layout> <ids...>
import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealReach } from '../../../../src/game/realReach.ts';
const [lay, ...ids] = process.argv.slice(2);
setDifficulty('easy');
const r = new RealReach('3-1', Number(lay)).search();
console.log(`3-1 easy L${lay}: RealReach stood on ${r.platforms.size} platforms; trials ${r.trials}; shrine ${r.exitReached}; ${ids.map((i) => `p${i} ${r.platforms.has(Number(i)) ? 'REACHED' : 'never reached'}`).join('; ')}`);
