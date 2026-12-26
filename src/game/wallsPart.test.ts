/** THE LEVEL CHECK AND A WALL THAT STANDS (levelCheck.ts CheckOptions `parts`, wallOpeners.ts; ENG-W6HERD): it walked along two floors that meet at a wall's foot, and along one floor under it, right
 *  through. A wall he can't get over parts the floor now; who takes it down is named, and he has to get to them first */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';
import { wallOpeners } from './wallOpeners.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform, Vine } from './types.ts';

const cfg = (id: string) => generateAllLevels().find((l) => l.id === id)!, F = 1000;
const box = (id: number, x: number, up: number, width: number, height: number, more: Partial<Platform> = {}): Platform => ({ id, x, y: F - up, width, height, type: 'solid', style: 'moss_stone', ...more }) as Platform;
/** a bare level: he comes in at 200 and out at 1,800 */
const bare = (platforms: Platform[], vines: Vine[] = []) => ({ config: { ...cfg('3-3'), levelWidth: 2000, levelHeight: 1300 }, trees: [], platforms, vines, ropes: [], enemies: [], collectibles: [], checkpoints: [], spawnX: 200, spawnY: F, exitTotemX: 1800, exitTotemY: F }) as unknown as GeneratedStage;
const out = (st: GeneratedStage, opts = {}) => !validateStage(st, opts).errors.some((e) => /exit platform \d+ is not reachable/.test(e));
const ONE = [box(1, 0, 0, 2000, 300)], TWO = [box(1, 0, 0, 1000, 300), box(2, 1000, 0, 1000, 300)], APART = [box(1, 0, 0, 990, 300), box(2, 1010, 0, 990, 300)];

test('a wall too high for him stops the check as it stops him: in the middle of a floor, where two meet at its foot on either side of it, and over a gap; before, it walked through the first two', () => {
  for (const [say, floors, x] of [['one floor', ONE, 970], ['two, the wall on the second', TWO, 1000], ['two, the wall on the first', TWO, 940], ['two, the wall over both', TWO, 970], ['a gap under it', APART, 970]] as const) {
    assert.ok(out(bare([...floors])), say); assert.ok(!out(bare([...floors, box(9, x, 600, 60, 600)])), say);
    for (const no of [{ parts: false }, { rooms: false }, { slots: false }]) if (say === 'one floor' || say === 'two, the wall on the second') assert.ok(out(bare([...floors, box(9, x, 600, 60, 600)]), no), `${say}: who builds with the check has it as it was`);
  }
  // (a cliff of blocks, none too high alone; and one with a gap in it he fits through)
  const pile = [0, 1, 2, 3, 4].map((k) => box(20 + k, 960 + (k % 2) * 10, 100 * (k + 1), 80, 100)); assert.ok(!out(bare([...ONE, ...pile])), 'a pile'); assert.ok(out(bare([...ONE, pile[0]])), 'its first block alone'); assert.ok(out(bare([...ONE, ...pile.slice(2)])), 'its foot gone: he walks through under it');
});

test('what is no wall to him parts nothing: low enough to jump, hanging over his head, broken, a thin ledge; and there is a way over a high one if a vine goes up it', () => {
  for (const [say, p] of [['a hop', box(9, 970, 90, 60, 90)], ['two jumps', box(9, 970, 150, 60, 150)], ['over his head', box(9, 970, 700, 60, 620)], ['broken', box(9, 970, 600, 60, 600, { broken: true })], ['a ledge', box(9, 900, 60, 200, 24)]] as const) assert.ok(out(bare([...ONE, p])), say);
  const wall = box(9, 970, 600, 60, 600), up = (x: number) => [{ id: 1, x, topY: F - 610, bottomY: F - 10, vineType: 'tree_climb', width: 20 } as unknown as Vine];
  assert.ok(out(bare([...ONE, wall], up(930))), 'a vine on his side'); assert.ok(!out(bare([...ONE, wall], up(1500))), 'one behind it is no help');
});

test('3-3 and 3-9 can be walked, each wall taken down by the one who takes it down; that one gone, or out of his reach, it stands, and there is no way out', () => {
  for (const s of ['normal', 'easy'] as const) {
    const a = generateStage(cfg('3-3'), s) as GeneratedStage & { gaits: Array<{ from: number; closing?: object }> }; assert.deepEqual(validateStage(a).errors, []); assert.equal(wallOpeners(a).length, 1);
    assert.ok(!out({ ...a, gaits: a.gaits.map((g) => ({ ...g, closing: undefined })) } as never), 'no giant that stamps'); assert.ok(!out({ ...a, gaits: a.gaits.map((g) => (g.closing ? { ...g, from: a.exitTotemX } : g)) } as never), 'he would have to be past the wall to wake it');
    const b = generateStage(cfg('3-9'), s) as GeneratedStage & { proto: { wants: Array<{ id: string; wall?: number }>; leads: Array<{ id: string }> } }; assert.deepEqual(validateStage(b).errors, []); const five = wallOpeners(b); assert.equal(five.length, 5); assert.equal(new Set(five.map((q) => q.wall)).size, 5);
    for (const w of b.proto.wants) assert.ok(!out({ ...b, proto: { ...b.proto, wants: b.proto.wants.map((q) => (q === w ? { ...q, wall: undefined } : q)) } } as never), `nobody lifts ${w.id}'s wall`);
    assert.ok(!out({ ...b, ropes: [] } as never), 'no root beside the bat'); assert.ok(!out({ ...b, proto: { ...b.proto, leads: [] } } as never), 'no little one to lead home');
    // (each opener's place moved behind its own wall: he can't get there while it stands)
    for (const q of five) { const w = b.platforms.find((p) => p.id === q.wall)!; assert.ok(!out(b, { openers: five.map((k) => (k === q ? { ...k, places: k.places.map((p) => ({ ...p, x: w.x + w.width + 60, to: undefined })) } : k)) }), `${q.wall} opened from behind`); }
  }
});

test('who opens what, by name: a stone face its gate, the great door by its toe, a plate its door, a dug hall its first wall and never its second, the lean toys theirs; a thing that is not in the stage opens nothing', () => {
  const solid = (id: number, x: number, up: number, width: number, height: number, more = {}) => box(id, x, up, width, height, more), P = [solid(1, 0, 0, 4000, 300), solid(2, 300, 10, 80, 10), solid(3, 600, 200, 36, 200), solid(4, 900, 150, 250, 150, { shuts: true } as never), solid(5, 1500, 420, 40, 420), solid(6, 2000, 720, 30, 720), solid(7, 2600, 720, 30, 720), solid(8, 3000, 290, 26, 290)];
  const st = (more: object) => ({ platforms: P, ...more }) as Parameters<typeof wallOpeners>[0], walls = (more: object) => wallOpeners(st(more)).map((q) => [q.wall, ...q.places.map((p) => [p.x, p.y])]);
  assert.deepEqual(walls({ faces: [{ ask: 2, stone: 3, gate: { h: 200 } }] }), [[3, [340, F - 10]]]); assert.deepEqual(walls({ faces: [{ ask: 2, stone: 3 }] }), [], 'a face with no gate'); assert.deepEqual(walls({ faces: [{ ask: 99, stone: 3, gate: {} }] }), []);
  assert.deepEqual(walls({ greatDoors: [{ x: 1025, floor: F, toe: 860 }] }), [[4, [860, F]]]); assert.deepEqual(walls({ greatDoors: [{ x: 1400, floor: F, toe: 860 }] }), []);
  assert.deepEqual(walls({ heavy: [{ plate: { x0: 1300, x1: 1400, floor: F }, doorId: 5 }, { doorId: 6 }] }), [[5, [1350, F]]]); assert.deepEqual(walls({ dug: [{ x0: 1700, y: F, shut: [6, 7] }, { x0: 0, y: F }] }), [[6, [1760, F]]]);
  assert.deepEqual(walls({ rollers: [{ gateId: 8, stones: [{ x: 2800, floor: F }] }, { gateId: 8, edges: {}, stones: [] }] }), [[8, [2779, F]]]); assert.deepEqual(walls({}), []);
  // (and the check goes by it: the toe before the wall, or behind it)
  const door = (toe: number) => out({ ...bare([...ONE, box(9, 900, 600, 100, 600, { shuts: true } as never)]), greatDoors: [{ x: 950, floor: F, toe }] } as never); assert.ok(door(860)); assert.ok(!door(1200));
});
