import { generateAllLevels } from '../../../../src/game/worldsData.ts'; import { doubleAllowed } from '../../../../src/game/levelCheck.ts';
console.log('stages that do not count the double:', generateAllLevels().filter((c: any) => !c.secret && !doubleAllowed(c)).map((c: any) => `${c.id}${c.doubleTaught ? '*' : ''}`).join(' '));
