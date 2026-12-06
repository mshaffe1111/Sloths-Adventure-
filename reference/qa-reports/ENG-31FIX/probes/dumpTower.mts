// ENG-31FIX probe: the tower lay's own input on a listed 3-1 build (needs the TEMP dump hook in tower.ts towerCatches; not on the line)
//   npx tsx reference/qa-reports/ENG-31FIX/probes/dumpTower.mts <layout> <normal|easy> <out.json>
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const [v, d, out] = [Number(process.argv[2]), process.argv[3] as 'normal' | 'easy', process.argv[4]];
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const dump: any[] = ((globalThis as any).__towerDump = []);
setLayoutVariant(v);
let err = '';
try { generateStage(cfg, d); } catch (e) { err = String((e as Error).message); }
console.log(`3-1 ${d} ${v}: ${dump.length} tower lay call(s); settings ${dump.map((q) => q.setting).join(',')}; ${err ? 'THROWS ' + err.slice(0, 200) : 'built'}`);
dump.forEach((q, i) => fs.writeFileSync(out.replace('.json', `.${i}.json`), JSON.stringify(q)));
