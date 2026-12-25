/** STONE THAT HANGS IN THE AIR (hang.ts): every fault that got past the draw check and paintcheck in World 7, planted; and what may float, or does stand, left alone. The levels themselves: hangcheck.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import { boxOf, boxesOf, hanging, type Box, type Hang } from './hang.ts';
import type { Platform } from '../../src/game/types.ts';

let id = 0;
const slab = (x: number, y: number, width: number, height: number, more: object = {}) => ({ id: ++id, x, y, width, height, type: 'solid', style: 'moss_stone', ...more }) as unknown as Platform;
const ground = () => slab(0, 1000, 3000, 600);
const of = (platforms: Platform[], more: object = {}, column = false): Hang[] => hanging(boxesOf({ platforms, ...more } as Parameters<typeof boxesOf>[0], new Set(), () => column).boxes);
const names = (l: Hang[]) => l.map((q) => q.name);

test('a wall, a rock and a lump of earth in the air are named, with the air under them', () => {
  const [q, ...more] = of([ground(), slab(500, 400, 60, 480)]);
  assert.equal(more.length, 0); assert.equal(q.look, 'skinny'); assert.equal(q.gap, 120);
  assert.equal(of([ground(), slab(500, 400, 650, 220)])[0].look, 'rock'); // (7-1, x 12320)
  assert.equal(of([ground(), slab(500, 400, 578, 16)])[0].look, 'long slab');
});
test('what looks like a platform may float, and holds nothing by floating', () => {
  assert.deepEqual(of([ground(), slab(500, 700, 120, 24)]), []);
  assert.deepEqual(of([ground(), slab(500, 700, 120, 24), slab(540, 500, 40, 200)]).map((q) => q.look), ['skinny']);
  assert.equal(of([ground(), slab(500, 700, 120, 20, { type: 'fragile' }), slab(540, 500, 40, 200)]).length, 1, 'a tile that breaks holds nothing');
});
test('what stands on the ground, on a post, beside a wall or under a roof is held', () => {
  assert.deepEqual(of([ground(), slab(500, 600, 60, 400), slab(400, 540, 300, 60), slab(640, 600, 40, 160)]), []);
});
test('a wall on one thin beam stands on air (7-2, the two walls over the garden)', () => {
  const post = slab(400, 700, 60, 300), beam = slab(400, 676, 600, 24), wall = slab(700, 100, 200, 576);
  assert.deepEqual(of([ground(), post, beam, wall]).map((q) => [q.w, q.thin]), [[200, true]]);
  assert.deepEqual(of([ground(), post, beam, wall, slab(760, 700, 74, 300)]), [], 'a pillar under it carries it');
});
test('a tower held at one end only, its foot out over the road (7-2, the first wall)', () => {
  const wall = { wallWater: [{ x0: 900, x1: 950, top: 200, bottom: 900, stone: [700, 500] as const }] }, road = slab(0, 1020, 3000, 600), under = slab(1000, 900, 700, 720);
  const [q] = of([road, under, slab(200, 900, 800, 30)], wall);
  assert.equal(q.name, 'the old wall behind'); assert.deepEqual(q.over, [200, 1000]);
  assert.deepEqual(names(of([road, under, slab(200, 900, 800, 30), slab(210, 930, 74, 90), slab(600, 930, 74, 90)], wall)), []);
});
test('a floor of earth in the air, held at one end by a post beside it, 100 px thick (7-1, the last room)', () => {
  const l = [ground(), slab(480, 400, 40, 600), slab(520, 500, 760, 100)];
  assert.deepEqual(of(l).map((q) => [q.w, q.over]), [[760, [520, 1280]]]);
  assert.deepEqual(names(of(l, { houses: [{ x0: 700, x1: 1200, y0: 600, y1: 600, legs: [700, 1200], foot: 1000 }] })), []);
});
test('a painted house needs its legs, a column its foot (7-6; 7-7, the post by the thorn gate)', () => {
  const house = (legs: number[]) => ({ houses: [{ x0: 400, x1: 900, y0: 300, y1: 800, legs, foot: 1000 }] });
  assert.deepEqual(names(of([ground()], house([]))), ['painted building']); assert.deepEqual(of([ground()], house([420, 880])), []);
  const vine = (bottomY: number) => ({ vines: [{ id: 3, x: 600, topY: 700, bottomY }] }), by = [ground(), slab(1500, 900, 30, 100)];
  assert.deepEqual(names(of(by, vine(930))), ["vine 3's top"], 'a creeper that hangs from nothing'); assert.deepEqual(of([...by, slab(470, 690, 110, 24)], vine(930)), [], 'over the end of a slab');
  assert.deepEqual(of(by, vine(930), true).map((q) => [q.name, q.gap]), [["vine 3's column", 70]]); assert.deepEqual(of(by, vine(1000), true), []);
});
test('a gone or hidden stone is none, and a box says what it is', () => {
  assert.equal(boxOf(slab(0, 0, 10, 10, { broken: true }), 900), null); assert.equal(boxOf(slab(0, 0, 10, 10, { art: 'hidden' }), 900), null);
  const b = boxOf(slab(0, 500, 300, 60, { stone: 'court' }), 1500) as Box; assert.equal(b.name, 'court stone'); assert.equal(b.held, undefined);
});
test('a slab with a word: held by the gate it lies on, whatever step the gate stands on (7-5); beside it, or over it with air between, it hangs', () => {
  const step = { id: 1, type: 'solid', x: 800, y: 500, width: 400, height: 24 } as Platform, at = (x: number, y: number) => of([step], { exitTotemX: 1000, exitTotemY: 500, words: [{ word: 'FLOOR', x, y }] }).map((q) => q.look);
  assert.deepEqual(at(1000, 342), []);
  assert.deepEqual(at(700, 342), ['slab of a word']);
  assert.deepEqual(at(1000, 200), ['slab of a word']);
});
