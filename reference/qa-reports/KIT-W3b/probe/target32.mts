import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { readyDraft } from '/home/user/Sloths-Adventure-/tools/engine/draft.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { targetSeconds } from '/home/user/Sloths-Adventure-/src/game/stageTime.ts';
readyDraft('3-2');
const c: any = generateAllLevels().find((x: any) => x.id === '3-2' && !x.secret);
console.log('3-2 objectiveType', c.objectiveType, 'world', c.worldIndex, 'mini', c.miniIndex, 'target', targetSeconds(c.worldIndex, c.miniIndex, c.objectiveType), 'stealth', targetSeconds(3, 2, 'stealth'));
