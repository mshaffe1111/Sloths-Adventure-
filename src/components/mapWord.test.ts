/** The word and the small picture beside a stage's number on the map: a level may have its own (stagePlan.ts `map`), every other one says the word of its kind */
import '../game/headlessDom.ts';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PAINTED_NAMES } from './icons/PaintedIcon.tsx';
import { STAGE_TYPES } from './icons/stageTypes.ts';
import { generateAllLevels } from '../game/worldsData.ts';

// (the map brings its style sheet along, which plain Node cannot read: an empty one)
registerHooks({ load: (url, ctx, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, ctx)) });
const { WorldMap } = await import('./WorldMap.tsx');

const levels = generateAllLevels().filter((l) => l.miniIndex < 10);
test('the levels with a word of their own on the map: today 8-2, 8-7 and 8-8, the ones of World 8 laid by hand; none twice, none of a run or a race, 14 letters at the most, each with a painted icon', () => {
  const w = levels.filter((l) => l.map); assert.deepEqual(w.map((l) => l.id), ['8-2', '8-7', '8-8']);
  for (const l of w) { const { word, icon } = l.map!; assert.ok(word.length <= 14 && !/sprint|race|\brun/i.test(word), `${l.id}: ${word}`); assert.ok((PAINTED_NAMES as readonly string[]).includes(icon) && icon !== 'sprint', `${l.id}: ${icon}`); }
  assert.equal(new Set(w.map((l) => l.map!.word)).size, w.length);
});
test('every other level says the word of its kind, and the map asks the stage first, in all three places', () => {
  assert.equal(STAGE_TYPES.sprint.label, 'Sprint');
  const src = readFileSync(new URL('./WorldMap.tsx', import.meta.url), 'utf8'); assert.equal(src.match(/map\?\.word \?\?/g)?.length, 2); assert.equal(src.match(/map\?\.icon as PaintedName \| undefined\) \?\?/g)?.length, 1); assert.equal(src.match(/stageTypeInfo\([^)]*\)\.label/g)?.length, 1);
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
  for (const id of ['7-1', '7-8', '1-10']) assert.match(card(id), /Best 1:20/, id);
});
