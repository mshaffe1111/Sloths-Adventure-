import '../../../../src/game/headlessDom.ts';
import { stageSheets } from '../../../../src/game/stageSheets.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
for (const id of ['4-8', '4-6', '5-1', '5-6', '5-7']) console.log(id, stageSheets(generateAllLevels().find((l) => l.id === id)!, { hand: true, paint: true, ctest: false }).join(' '));
