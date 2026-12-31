/** The word and the small picture beside a stage's number on the map: Worlds 8 and 9 have their own (stagePlan.ts), every other world the word of its kind, as before */
import '../game/headlessDom.ts';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PAINTED_NAMES } from './icons/PaintedIcon.tsx';
import { STAGE_TYPES, stageWord } from './icons/stageTypes.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { generateAllLevels } from '../game/worldsData.ts';

// (the map brings its style sheet along, which plain Node cannot read: an empty one)
registerHooks({ load: (url, ctx, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, ctx)) });
const { WorldMap } = await import('./WorldMap.tsx');

const levels = generateAllLevels().filter((l) => l.miniIndex < 10);
test('World 8: a word of its own for every level laid by hand, and for no other: the old 8-5 is no moth ride; none twice, none of a run or a race, 14 letters at the most, each with a painted icon', () => {
  const w = levels.filter((l) => l.worldIndex === 8), mine = w.filter((l) => DIRECT_LEVELS[l.id]); assert.equal(w.length, 9); assert.ok(mine.length >= 7);
  assert.deepEqual(w.filter((l) => l.map).map((l) => l.id), mine.map((l) => l.id));
  for (const l of mine) { const { word, icon } = l.map!; assert.ok(word.length <= 14 && !/sprint|race|\brun/i.test(word), `${l.id}: ${word}`); assert.ok((PAINTED_NAMES as readonly string[]).includes(icon) && icon !== 'sprint', `${l.id}: ${icon}`); }
  assert.equal(new Set(mine.map((l) => l.map!.word)).size, mine.length);
});
test('World 9 the same: every level laid by hand has its own word, no other has one, none twice, 14 letters at the most, each with a painted icon', () => {
  const w = levels.filter((l) => l.worldIndex === 9), mine = w.filter((l) => DIRECT_LEVELS[l.id]); assert.ok(['9-2', '9-3', '9-4', '9-8'].every((id) => mine.some((l) => l.id === id))); assert.deepEqual(w.filter((l) => l.map).map((l) => l.id), mine.map((l) => l.id));
  for (const l of mine) { const { word, icon } = l.map!; assert.ok(word.length <= 14 && !/sprint|race|\brun/i.test(word), `${l.id}: ${word}`); assert.ok((PAINTED_NAMES as readonly string[]).includes(icon) && icon !== 'sprint', `${l.id}: ${icon}`); }
  assert.equal(new Set(mine.map((l) => l.map!.word)).size, mine.length);
});
test('every other world says the word of its kind, and the map asks the stage first, in all three places', () => {
  for (const l of levels) if (l.worldIndex !== 8 && l.worldIndex !== 9) assert.equal(l.map, undefined, l.id);
  assert.equal(STAGE_TYPES.sprint.label, 'Sprint');
  const src = readFileSync(new URL('./WorldMap.tsx', import.meta.url), 'utf8'); assert.equal(src.match(/stageWord\(/g)?.length, 2); assert.doesNotMatch(src, /\.label\b/); assert.equal(src.match(/map\?\.icon as PaintedName \| undefined\) \?\?/g)?.length, 1);
  for (const l of levels) assert.equal(stageWord(l), l.map?.word ?? (l.id === '10-10' ? 'Boss' : STAGE_TYPES[l.objectiveType].label), l.id);
});
/** the card of the map as it is drawn with `id` picked, every level done in 80 s */
function card(id: string): string {
  const all = generateAllLevels(), world = all.find((l) => l.id === id)!.worldIndex, none = () => {};
  for (const l of all) Object.assign(l, { unlocked: true, completed: true, stars: 3, bestTime: 80, highScore: 100 });
  const page = renderToStaticMarkup(createElement(WorldMap, { levels: all, selectedWorldId: world, resumeId: id, onSelectWorld: none, onSelectLevel: none, onBackToTitle: none, onSaveLoaded: none, isMuted: false, onToggleMute: none }));
  const from = page.indexOf('wm-card-k'); assert.ok(from > 0, id); return page.slice(from, page.indexOf('</button>', from)).replace(/<[^>]*>/g, '|');
}
test('the card itself: a level without a clock (stagePlan.ts untimed) names no best time, 8-7 among them; one with a clock does; each says its own word', () => {
  const quiet = levels.filter((l) => l.untimed); assert.ok(quiet.some((l) => l.id === '8-7') && quiet.every((l) => l.timeLimit === 0));
  for (const l of quiet) { const c = card(l.id); assert.ok(!/Best/.test(c) && /100 pts/.test(c), `${l.id}: ${c}`); assert.ok(c.includes(l.map!.word), `${l.id}: ${c}`); }
  for (const id of ['7-1', '7-8', '6-10']) assert.match(card(id), /Best 1:20/, id); // (1-10 stood here, and 4-10 till it was a guardian without a clock too: "All guardians alike: 1-10 loses clock and best time on the map as 2-10, 3-10 and 8-10 do; a best time already saved stays in the save, untouched, only not shown", the lead, 12-30)
});
