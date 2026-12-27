/**
 * NO LEVEL SHIPS IN GRAY (the lead, 12-24): `gray` in a level's file draws it as the flat stand-in it was built in; it goes out in the same commit as the paint comes in, and a merge once brought it
 * back unseen (7-1). Every level of the game is asked as it is built, both settings, every layout of its own.
 *   npx tsx --test src/game/noGray.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';

const GRAY = ['gray', 'farGray'] as const;
const laid = (q: object): string[] => GRAY.filter((k) => (q as Record<string, unknown>)[k]);

test('no level of the game is laid in gray, nor built in it, on either setting', () => {
  const bad: string[] = [], direct = generateAllLevels().filter((l) => !l.secret && DIRECT_LEVELS[l.id]);
  assert.ok(direct.length >= 45, `${direct.length} levels asked`);
  for (const l of direct) for (const s of ['normal', 'easy'] as const) {
    DIRECT_LEVELS[l.id].layouts.forEach((q, i) => { for (const k of [...laid(q[s]), ...q[s].beats.flatMap(laid)]) bad.push(`${l.id} ${s}, layout ${i + 1}: its file says ${k}`); });
    for (const k of laid(generateStage(l, s))) bad.push(`${l.id} ${s}: built with ${k}`);
  }
  assert.deepEqual(bad, []);
});

test('planted: a level with the word in its file is named', () => {
  const l = generateAllLevels().find((q) => DIRECT_LEVELS[q.id])!, q = DIRECT_LEVELS[l.id].layouts[0], had = q.normal;
  q.normal = { ...had, gray: true };
  try { assert.deepEqual([laid(q.normal), laid(generateStage(l, 'normal') as GeneratedStage)], [['gray'], ['gray']]); } finally { q.normal = had; }
});
