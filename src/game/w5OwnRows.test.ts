/** World 5's own rows, as zones.test.ts asks them of every hand-made World 5 level (w5OwnRowsHarness.ts): the list is whole, and it goes red.
 *  A file of its own: the toys need the engine, and with it the stage list gains 4-D and 5-M, which zones.test.ts does not judge */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './headlessDom.ts';
import type { generateStage } from './stageGenerator.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import * as CH from './direct/chairsHarness.ts';
import * as DA from './direct/dareHarness.ts';
import * as FE from './direct/feastHarness.ts';
import * as MO from './direct/moonHarness.ts';
import * as RO from './direct/roomsHarness.ts';
import { RUDE_TOYS } from './direct/rudeHarness.ts';
import { SOFT_TOY } from './direct/softHarness.ts';
import { TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';
import { VOICE_TOY, voiceToyLayout } from './direct/voiceHarness.ts';
import { WEB_TOYS } from './direct/webHarness.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { newFeastRow } from './w5Feast.ts';
import { W5_FEAST_OTHER, W5_FEAST_OWN, W5_OTHER, W5_ROWS, w5Faults, type W5Built } from './w5OwnRowsHarness.ts';

test("World 5's own rows are every World 5 piece lay.ts builds: a new one is counted, or named as none of the world's own", () => {
  const src = readFileSync(new URL('./direct/lay.ts', import.meta.url), 'utf8');
  const line = src.split('\n').find((l) => l.includes('const w5Rows = '));
  assert.ok(line, 'lay.ts builds its World 5 lists in w5Rows');
  const lists = [...line!.matchAll(/\.\.\.\((?:[^?]|\?\.)*\? (?:\{\} : )?\{ (\w+)/g)].map((m) => m[1]).sort();
  assert.equal(lists.length, line!.split('...(').length - 1, `every list is read: ${lists.join(', ')}`);
  // (a list laid after that line, ENG-W5T's butlers and figures: `Object.assign(w5Rows, { name`; a new way of adding one is caught by the count)
  const after = [...src.matchAll(/Object\.assign\(w5Rows, \{ (\w+)/g)].map((m) => m[1]);
  assert.equal(after.length, src.split('w5Rows, {').length - 1, `every later list is read: ${after.join(', ')}`);
  lists.push(...after);
  lists.sort();
  assert.deepEqual(lists, [...new Set([...Object.values(W5_ROWS).map((r) => r.built).filter((q) => q !== 'dare'), ...W5_OTHER])].sort());
  assert.deepEqual(Object.keys(newFeastRow()).sort(), [...W5_FEAST_OWN, ...W5_FEAST_OTHER].sort(), "the feast's own lists, each counted or named");
  // (5-5's are built beside w5Rows, in the stage's own `dare`: w5Dare.ts DareLaid, whose lists are the three rows counted)
  assert.match(readFileSync(new URL('./w5Dare.ts', import.meta.url), 'utf8'), /export interface DareLaid \{ posts: Post\[\]; steams: Steam\[\]; baskets: Basket\[\] \}/);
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

test("every toy of World 5's pieces lays what its data says, each thing built and reached, on both settings", () => {
  const TOYS: Record<string, (s: Setting) => DirectLayout> = {
    [CH.CHAIR_TOY]: CH.chairToyLayout, [CH.CHAIRS_TOY]: CH.chairsToyLayout, [CH.DINING_TOY]: CH.diningToyLayout, [CH.LADDER_TOY]: (q) => CH.ladderToyLayout(q),
    [FE.JELLY_TOY]: FE.jellyToyLayout, [FE.HILL_TOY]: FE.hillToyLayout, [FE.COOKIE_TOY]: FE.cookieToyLayout, [FE.FEAST_TOY]: FE.feastToyLayout,
    [DA.POSTS_TOY]: DA.postsToyLayout, [DA.STEAM_TOY]: DA.steamToyLayout, [DA.BREATH_TOY]: DA.breathToyLayout, [DA.BASKET_TOY]: DA.basketToyLayout, [DA.DARE_TOY]: DA.dareToyLayout,
    ...Object.fromEntries(Object.values(RUDE_TOYS).filter((q) => q.id !== RUDE_TOYS.camp.id && q.id !== RUDE_TOYS.tree.id).map((q) => [q.id, q.layout as (s: Setting) => DirectLayout])),
    [MO.MOON_TOY]: MO.moonToyLayout, [MO.WAVE_TOY]: MO.waveToyLayout, [MO.WALKON_TOY]: MO.walkOnToyLayout, [RO.ROOMS_TOY]: (q) => RO.roomsToyLayout(q), [RO.CROWD_TOY]: RO.crowdToyLayout,
    ...WEB_TOYS, [TROLLEY_TOY]: trolleyToyLayout, [VOICE_TOY]: voiceToyLayout,
  };
  for (const [id, lay] of Object.entries(TOYS)) for (const d of ['normal', 'easy'] as const) {
    const L = lay(d);
    const s = withFixtureConfig(threadFixtureLevel(id), () => layDirect(threadFixtureLevel(id), L, d)) as ReturnType<typeof generateStage>;
    assert.deepEqual(w5Faults(`${id} (${d})`, L.beats, s), []);
  }
});
