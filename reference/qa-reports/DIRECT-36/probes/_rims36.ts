// DIRECT-36 probe: every dark rim of 3-6 as built (gen2/dark.ts darkRims: the ones Dot's light does not show), with its landing
// npx tsx reference/qa-reports/DIRECT-36/probes/_rims36.ts [normal|easy]
import '../../../../src/game/headlessDom.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { darkRims } from '../../../../src/game/gen2/dark.ts';
const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const st = generateStage({ ...generateAllLevels().find((l) => l.id === '3-6')!, unlocked: true }, s);
for (const r of darkRims(st as never).filter((q) => q.dir > 0)) console.log(`rim x ${r.x} y ${r.y} -> land x ${r.land.x} y ${r.land.y} (down ${r.land.y - r.y}, across ${r.land.x - r.x})${r.drop ? ' drop' : ' gap'} light ${r.light ? `${r.light.x},${r.light.y}${r.light.sleep ? ' asleep' : ' awake'}` : 'none'}`);
