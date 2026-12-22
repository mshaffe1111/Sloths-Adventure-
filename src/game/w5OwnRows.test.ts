/** World 5's own rows, as zones.test.ts asks them of every hand-made World 5 level (w5OwnRowsHarness.ts): the list is whole, and it goes red.
 *  A file of its own: the toys need the engine, and with it the stage list gains 4-D and 5-M, which zones.test.ts does not judge */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './headlessDom.ts';
import type { generateStage } from './stageGenerator.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { SOFT_TOY } from './direct/softHarness.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { W5_OTHER, W5_ROWS, w5Faults, type W5Built } from './w5OwnRowsHarness.ts';

test("World 5's own rows are every World 5 piece lay.ts builds: a new one is counted, or named as none of the world's own", () => {
  const src = readFileSync(new URL('./direct/lay.ts', import.meta.url), 'utf8');
  const line = src.split('\n').find((l) => l.includes('const w5Rows = '));
  assert.ok(line, 'lay.ts builds its World 5 lists in w5Rows');
  const lists = [...line!.matchAll(/\.\.\.\([^?]*\? \{ (\w+)/g)].map((m) => m[1]).sort();
  assert.ok(lists.length >= 14, `every list is read: ${lists.join(', ')}`);
  assert.deepEqual(lists, [...new Set([...Object.values(W5_ROWS).map((r) => r.built), ...W5_OTHER])].sort());
});

test('planted: a hand-made World 5 level with none of its things is red, and so is one that lost a piece or laid it out of reach', () => {
  const bark = (x0: number, x1: number, y = 900) => ({ x0, x1, y, style: 'moss_stone' as const });
  const flat = (more: object, floors = [bark(0, 3000)]): DirectLayout => ({ width: 3000, height: 1300, spawn: { x: 160, floor: 900 }, exit: { x: 2800, floor: 900 }, beats: [{ name: 'A', x0: 0, x1: 3000, floors, ...more }] });
  const run = (L: DirectLayout, edit?: (s: ReturnType<typeof generateStage>) => void) => withFixtureConfig(threadFixtureLevel(SOFT_TOY), () => {
    const s = layDirect(threadFixtureLevel(SOFT_TOY), L, 'normal') as ReturnType<typeof generateStage>;
    edit?.(s);
    return w5Faults('planted', L.beats, s);
  });
  const bed = { softBeds: [{ kind: 'mossBed' as const, x: 900, floor: 900 }] };
  const all = { ...bed, trolleys: [{ x0: 1300, x1: 1700, floor: 900 }] };
  assert.deepEqual(run(flat(all)), []);
  // (bare ground, and ground with only what any world has: a stump, a pot, a shy orchid)
  assert.match(run(flat({})).join(), /lays none of World 5's kinds/);
  assert.match(run(flat({ stumps: [{ x: 700, floor: 900 }], props: [{ kind: 'pot', x: 1100, floor: 900 }], shyOrchids: [{ x: 1500, floor: 900 }] })).join(), /lays none of World 5's kinds/);
  // (its trolley lost on the way from the data to the stage)
  assert.deepEqual(run(flat(all), (s) => { delete (s as { proto?: { w5?: W5Built } }).proto!.w5!.trolleys; }), ['planted: its data lays 1 trolleys (trolley), its stage has 0']);
  // (a bed he comes to, and one on a far shelf no jump gets to)
  assert.deepEqual(run(flat({ softBeds: [...bed.softBeds, { kind: 'mossBed' as const, x: 2200, floor: 300 }] }, [bark(0, 3000), bark(2000, 2400, 300)])), ['planted: the soft bed at 2200 is never reached']);
});
