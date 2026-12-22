// ENG-LOADFAST: phone loads of many stages in ONE process (engine.ts's lines), after each: the air test's held memory and the heap after GC
import './src/game/headlessDom.ts';
import { generateAllLevels } from './src/game/worldsData.ts';
import { generateStage } from './src/game/stageGenerator.ts';
import { easyStage } from './src/game/easyMode.ts';
import { withGoals } from './src/game/goals.ts';
import { applySetting } from './src/game/settingDials.ts';
import { airReachHeld } from './src/game/levelCheck.ts';
import { airPrintsHeld } from './src/game/airPath.ts';
const ids = process.argv.slice(2);
const all = generateAllLevels();
for (const id of ids) for (const setting of ['normal', 'easy'] as const) {
  const config = { ...all.find((c) => c.id === id)!, unlocked: true };
  applySetting(setting);
  setting === 'easy' ? easyStage(withGoals(generateStage(config, 'easy'))) : withGoals(generateStage(config, 'normal'));
  (globalThis as any).gc(); (globalThis as any).gc();
  const h = airReachHeld(), p = airPrintsHeld();
  console.log(`${id} ${setting} sets=${h.keys} reachBytes=${h.bytes} floods=${h.floods} floodRows=${h.floodRows} quickKeys=${h.aliases} agrees=${h.agrees} recent=${h.recent} prints=${p.prints} printChars=${p.chars} heapMB=${(process.memoryUsage().heapUsed / 1048576).toFixed(1)}`);
}
console.log('EXIT 0');
