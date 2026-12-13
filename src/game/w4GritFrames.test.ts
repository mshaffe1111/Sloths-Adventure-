/**
 * World 4's rock grit picks a frame for every cycle a rock can be in (ENG-41A; w4Grit.ts gritOf): the first cycle's idle is cycle -1
 * (sinceWarn), and `(k * 5 + cycle) % n` read frame -1, undefined, so drawRockFx threw every frame a rock stood in view before its first
 * fall (a sideways screen sees one from a stage's start: the engine's frame guard swallowed the throw and the picture froze, 4-82's stills).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gritOf } from './w4Grit.ts';
import { W4_CHIPS, W4_PEBBLES } from './w4GritData.ts';

test('a grit frame for every whole number, negative ones too, the list repeating both ways', () => {
  for (const list of [W4_PEBBLES, W4_CHIPS]) {
    for (let i = -3 * list.length; i <= 3 * list.length; i++) assert.ok(gritOf(list, i), `frame ${i}`);
    for (let i = 0; i < list.length * 2; i++) assert.equal(gritOf(list, i), list[i % list.length]);
    assert.equal(gritOf(list, -1), list[list.length - 1]);
  }
});

test('w4Grit.ts indexes its frame lists only through gritOf (a raw `% length` index reads past the list for a negative cycle)', () => {
  const src = fs.readFileSync(new URL('./w4Grit.ts', import.meta.url), 'utf8');
  assert.deepEqual(src.match(/W4_(PEBBLES|CHIPS)\[[^\]]*\]/g) ?? [], []);
});
