// one phone stage load in a fresh process (engine.ts:1340-1343's own lines), timed: npx tsx loadone.ts <stage> <easy|normal>
import './src/game/headlessDom.ts';
import { generateAllLevels } from './src/game/worldsData.ts';
import { generateStage } from './src/game/stageGenerator.ts';
import { easyStage } from './src/game/easyMode.ts';
import { withGoals } from './src/game/goals.ts';
import { applySetting } from './src/game/settingDials.ts';
const [id, setting] = process.argv.slice(2);
const config = { ...generateAllLevels().find((c) => c.id === id)!, unlocked: true };
const t0 = performance.now();
applySetting(setting === 'easy' ? 'easy' : 'normal');
const st = setting === 'easy' ? easyStage(withGoals(generateStage(config, 'easy'))) : withGoals(generateStage(config, 'normal'));
const ms = performance.now() - t0;
console.log(`LOAD ${id} ${setting} ms=${Math.round(ms)} plats=${st.platforms.length}`);
