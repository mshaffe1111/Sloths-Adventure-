/** The word and the small picture beside a stage's number on the map: World 8 has its own (stagePlan.ts), every other world the word of its kind, as before */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PAINTED_NAMES } from './icons/PaintedIcon.tsx';
import { STAGE_TYPES } from './icons/stageTypes.ts';
import { generateAllLevels } from '../game/worldsData.ts';

const levels = generateAllLevels().filter((l) => l.miniIndex < 10);
test('World 8: nine words, none twice, none of a run or a race, 14 letters at the most, each with a painted icon', () => {
  const w = levels.filter((l) => l.worldIndex === 8); assert.equal(w.length, 9);
  for (const l of w) {
    assert.ok(l.map, l.id); const { word, icon } = l.map; assert.ok(word.length <= 14 && !/sprint|race|\brun/i.test(word), `${l.id}: ${word}`); assert.ok((PAINTED_NAMES as readonly string[]).includes(icon) && icon !== 'sprint', `${l.id}: ${icon}`);
  }
  assert.equal(new Set(w.map((l) => l.map!.word)).size, 9);
});
test('every other world says the word of its kind, and the map asks the stage first, in all three places', () => {
  for (const l of levels) if (l.worldIndex !== 8) assert.equal(l.map, undefined, l.id);
  assert.equal(STAGE_TYPES.sprint.label, 'Sprint');
  const src = readFileSync(new URL('./WorldMap.tsx', import.meta.url), 'utf8'); assert.equal(src.match(/map\?\.word \?\?/g)?.length, 2); assert.equal(src.match(/map\?\.icon as PaintedName \| undefined\) \?\?/g)?.length, 1); assert.equal(src.match(/stageTypeInfo\([^)]*\)\.label/g)?.length, 1);
});
