/**
 * A LEVEL'S LIST OF FILES HOLDS WHAT ANY OF ITS LAYOUTS CAN ASK FOR ([ENG-W6A] 12-26; tools/perf/anyLayout.ts). 10-9 lays a mushroom in some of its layouts and none in most: its list was recorded from one without, so the
 * mushroom's picture was not fetched ahead for who got one of the others (ENG-W6MUD, 12-25). Cured by: npx tsx tools/perf/anyLayout.ts --write (it asks forty layouts of each; here the first few)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filesOf, lacks, readLists, rolled, sheetsOf } from '../../tools/perf/anyLayout.ts';

const L = readLists(), FEW = 3;
test('no rolled level\'s list lacks a picture that one of its first layouts asks for', () => {
  const ids = rolled(); assert.ok(ids.length > 0);
  assert.deepEqual(ids.flatMap((id) => lacks(L, id, filesOf(id, sheetsOf(id, FEW))).map((f) => `${id} ${f}`)), []);
});
test('and it is seen when one is missing (planted): the mushroom taken off the list of a level that lays one', () => {
  const at = L.files.findIndex((f) => f.endsWith('/bounce.webp')), id = rolled().find((q) => sheetsOf(q, 1).has('bounce')); assert.ok(at >= 0 && id);
  const cut = { files: L.files, levels: { ...L.levels, [id]: L.levels[id].map((g) => g.filter((i) => i !== at)) } };
  assert.deepEqual(lacks(cut, id, filesOf(id, sheetsOf(id, 1))), [L.files[at]]);
});
