import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { easyStage } from '/home/user/Sloths-Adventure-/src/game/easyMode.ts';
import { validateStage } from '/home/user/Sloths-Adventure-/src/game/levelCheck.ts';
const cfg = generateAllLevels().find((l) => l.id === '3-1')!;
console.log('travel', cfg.travel, 'objective', cfg.objectiveType);
for (const [name, st] of [['normal', generateStage(cfg)], ['easy-gen', generateStage(cfg, 'easy')], ['easy', easyStage(generateStage(cfg, 'easy'))]] as const) {
  const g = (st as any).gen2;
  console.log(name, 'seed', g?.seed, 'routed', !!g?.tower?.route, 'flow', g?.graph?.flow, 'cps', JSON.stringify((st.checkpoints ?? []).map((c) => [Math.round(c.x), Math.round(c.y)])));
  console.log('  errors', JSON.stringify(validateStage(st).errors ?? []).slice(0, 400));
}
