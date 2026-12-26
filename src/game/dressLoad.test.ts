/**
 * A LEVEL LOADS A DRESSING SHEET ONLY IF IT LAYS A PIECE OF IT ([ENG-W6MUD] 12-25, the lead's order: the levels of Worlds 4 to 7, all direct
 * ones, each fetched their world's dressing sheet, 0.3 to 0.5 MB, before they opened, and lay nothing from it). Read off the stages themselves:
 *   1. whatever a stage lays, on Easy and on Normal, its sheet is on the stage's list (stageSheets.ts): no piece pops in late;
 *   2. a direct level's list names no dressing sheet it lays nothing from;
 *   3. and the recorded list of files (stageFiles.json, what the phone fetches ahead) names none its sheets do not.
 *   npx tsx --test src/game/dressLoad.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DRESS_FRAMES } from './dressAtlasData.ts';
import { DRESS_NEW_FRAMES } from './dressNewData.ts';
import { easyStage } from './easyMode.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { stageSheets } from './stageSheets.ts';
import { generateAllLevels } from './worldsData.ts';

const on = { hand: true, paint: true, ctest: false };
const levels = generateAllLevels();
const sheetsOf = (l: (typeof levels)[number]) => stageSheets(l, on).filter((k) => k === 'dress' || k.startsWith('dress:'));
/** the dressing sheets a built stage draws from: every name of a piece it holds, wherever it holds it */
function laidFrom(st: unknown): Set<string> {
  const out = new Set<string>(), seen = new Set<unknown>();
  const walk = (o: unknown, k: number): void => {
    if (typeof o === 'string') {
      const f = (DRESS_NEW_FRAMES as Record<string, { world?: number }>)[o];
      if (f) out.add(`dress:${f.world}`);
      else if ((DRESS_FRAMES as Record<string, unknown>)[o]) out.add('dress');
    } else if (o && typeof o === 'object' && k < 9 && !seen.has(o)) {
      seen.add(o);
      for (const v of Object.values(o)) walk(v, k + 1);
    }
  };
  walk(st, 0);
  return out;
}
const laid = new Map<string, Set<string>>();
for (const l of levels) {
  const has = new Set<string>();
  for (const v of DIRECT_LEVELS[l.id] ? [null] : [1, 7]) for (const s of ['easy', 'normal'] as const) {
    setLayoutVariant(v);
    const st = generateStage({ ...l, unlocked: true }, s);
    for (const k of laidFrom(s === 'easy' ? easyStage(st) : st)) has.add(k);
  }
  laid.set(l.id, has);
}
setLayoutVariant(null);

test('whatever a stage lays, its dressing sheet is on the stage\'s list', () => {
  for (const l of levels) for (const k of laid.get(l.id)!) assert.ok(sheetsOf(l).includes(k), `${l.id} lays a piece of ${k} and does not load it`);
  assert.ok(levels.some((l) => laid.get(l.id)!.size), 'no stage lays any dressing: this test holds nothing');
});

test('a direct level loads no dressing sheet it lays nothing from', () => {
  const direct = levels.filter((l) => DIRECT_LEVELS[l.id]);
  assert.ok(direct.length > 0);
  for (const l of direct) assert.deepEqual(sheetsOf(l).filter((k) => !laid.get(l.id)!.has(k)), [], `${l.id} loads it for nothing`);
});

test('the recorded list of files names no dressing sheet the stage does not load', () => {
  const Q = JSON.parse(readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> };
  for (const l of levels) for (const g of Q.levels[l.id] ?? []) for (const f of g.map((i) => Q.files[i])) {
    const m = /^props\/dress(?:new-w(\d+))?\.webp$/.exec(f);
    if (m) assert.ok(sheetsOf(l).includes(m[1] ? `dress:${m[1]}` : 'dress'), `${l.id}: ${f}`);
  }
});
