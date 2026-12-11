import '../../../../../src/game/headlessDom.ts';
import { generateStage } from '../../../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { validateStage } from '../../../../../src/game/levelCheck.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '3-7')!, unlocked: true };
const st = generateStage(cfg, 'normal');
for (const d of st.letDowns ?? []) { const v = st.vines.find((q) => q.id === d.vineId)!; console.log('letdown vine', v.id, v.x, v.off, (v as any).wakes); }
st.spawnX = 10100; st.spawnY = 1600;
console.log(validateStage(st as never, { rooms: false }).errors);
