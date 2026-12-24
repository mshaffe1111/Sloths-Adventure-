/** which stages hold a web over a solid floor, as bufferedJump.test.ts needs, and what sheets a generated World 5 stage asks for */
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
for (const l of generateAllLevels()) { if (l.objectiveType === 'boss_lair') continue; const st: any = generateStage(l, 'normal'); const w = (st.zones ?? []).filter((z: any) => z.kind === 'web').length; if (w) console.log(l.id, l.secret ? 'secret' : '', 'webs', w, 'direct', !!st.direct); }
