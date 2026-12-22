// one phone stage load in a fresh process (engine.ts's own lines), with each top-level validateStage call timed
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
const cs = (globalThis as any).__checks as Array<{ ms: number; opts: string; caller: string }>;
const sum = cs.reduce((a, c) => a + c.ms, 0);
console.log(JSON.stringify({ id, setting, load: +ms.toFixed(1), checks: cs.map((c) => +c.ms.toFixed(1)), sum: +sum.toFixed(1), rest: +(ms - sum).toFixed(1), callers: cs.map((c) => c.opts + ' | ' + c.caller) }));
