/**
 * A LEVEL'S LIST OF FILES HOLDS WHAT ANY OF ITS LAYOUTS CAN ASK FOR ([ENG-W6A] 12-26; tools/perf/anyLayout.ts). 10-9 lays a mushroom in some of its layouts and none in most: its list was recorded from one without, so the
 * mushroom's picture was not fetched ahead for who got one of the others (ENG-W6MUD, 12-25). Cured by: npx tsx tools/perf/anyLayout.ts --write (it asks forty layouts of each; here the first few)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { every, filesOf, lacks, readLists, rolled, sheetsOf } from '../../tools/perf/anyLayout.ts';

const L = readLists(), FEW = 3;
test('no level\'s list lacks a picture that it asks for, a rolled one in any of its first layouts', () => {
  const ids = every(), many = new Set(rolled()); assert.ok(many.size > 0 && many.size < ids.length);
  assert.deepEqual(ids.flatMap((id) => lacks(L, id, filesOf(id, sheetsOf(id, many.has(id) ? FEW : 1))).map((f) => `${id} ${f}`)), []);
});
test('and it is seen when one is missing (planted): the mushroom taken off the list of a level that lays one', () => {
  const at = L.files.findIndex((f) => f.endsWith('/bounce.webp')), id = rolled().find((q) => sheetsOf(q, 1).has('bounce')); assert.ok(at >= 0 && id);
  const cut = { files: L.files, levels: { ...L.levels, [id]: L.levels[id].map((g) => g.filter((i) => i !== at)) } };
  assert.deepEqual(lacks(cut, id, filesOf(id, sheetsOf(id, 1))), [L.files[at]]);
});
