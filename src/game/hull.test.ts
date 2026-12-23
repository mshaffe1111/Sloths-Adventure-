/**
 * WHAT HOLDS A STEP UP, AND A WRECK'S WOOD (boards.ts, hull.ts; ENG-W6TIDE): the look only, never the floor.
 *   boards   a step near a wall is held by it (a beam and a brace into it), one with none stands on posts down to the first ground under each; nothing is left hanging
 *   hull     pieces that touch are one ship; its tops are where no wood lies over it; no sand and no weed on it under water, the floor beside it as ever
 *   both     change nothing he stands on: the same colliders with the word and without it. A bad row is refused, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layBoards } from './boards.ts';
import { hullsOf, onEnd, topsOf, woodAt } from './hull.ts';
import { bedsOf } from './pieces/openWaterPiece.ts';
import { BoardsPiece } from './pieces/boardsPiece.ts';
import { HullPiece } from './pieces/hullPiece.ts';
import { setPlace } from './w6StiltArt.ts';
import { drawStilt } from './w6Stilt.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MILL_TOY, millToyLayout } from './direct/millHarness.ts';
import type { Platform } from './types.ts';

const p = (x: number, y: number, width: number, height: number, more: object = {}) => ({ id: x * 7 + y, type: 'solid', x, y, width, height, ...more }) as unknown as Platform;

test('boards: held by the wall beside them, by both, or on posts down to the ground', () => {
  const ground = p(0, 1000, 2000, 300), step = p(300, 700, 160, 30), left = p(100, 400, 180, 600), right = p(500, 400, 100, 600), deep = p(700, 600, 200, 30);
  const one = layBoards([step], [ground, step, left], 1300).by[0];
  assert.deepEqual([one.left, one.right, one.posts.length], [true, false, 0]);
  assert.deepEqual((({ left: l, right: r }) => [l, r])(layBoards([step], [ground, step, left, right], 1300).by[0]), [true, true]);
  const free = layBoards([deep], [ground, deep], 1300);
  assert.equal(free.by[0].posts.length, 2);
  for (const q of free.by[0].posts) assert.ok(q.foot === 1000 && q.x > 700 && q.x < 900, JSON.stringify(q));
  // (a wall too far off, or that ends over the step, holds nothing; a pit under it: the posts go on out of the picture)
  assert.equal(layBoards([deep], [deep, p(200, 400, 200, 600), p(910, 300, 90, 310)], 1300).by[0].posts[0].foot, 1300);
  for (const h of layBoards([step], [ground, step, left], 1300).holds) assert.ok(h.to![0] < 280 && h.to![0] > 200 && h.to![1] > 700, `into the wall: ${h.to}`);
});

test('boards and hull are drawn, every one of them, on every layer they have', () => {
  const ground = p(0, 1000, 2000, 300), ctx = document.createElement('canvas').getContext('2d')!, view = { x: 0, y: 300, w: 2400, h: 1200, zoom: 1 };
  const laid = layBoards([p(300, 700, 160, 30), p(700, 600, 420, 30), p(1300, 600, 90, 30)], [ground, p(100, 400, 180, 600)], 1300);
  const boards = new BoardsPiece(laid), hull = new HullPiece(hullsOf([p(500, 500, 320, 140), p(820, 400, 100, 330)]));
  hull.settle();
  for (const q of [boards, hull]) for (const l of q.layers) assert.doesNotThrow(() => q.draw(ctx, l, { view } as never), `${q.kind}, ${l}`);
  for (const l of laid.ledges) { const q = setPlace(l.set!, l.x, l.y, l.w, l.over ?? 1, l.flip, l.cut); assert.ok(q.left <= l.x + 2 && q.left + q.width >= l.x + l.w - 2, 'wood under him from end to end'); }
});

test('a post whose deck lies right on the sea\'s top stands in it, down to the ground it is on; the sea low, it is the same post', () => {
  const calls: Array<[number, number]> = [], ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : k === 'drawImage' ? (...a: number[]) => { calls.push([a[6], a[6] + a[8]]); } : () => undefined), set: (o, k: string, v) => { o[k] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  const seen = (y: number | null) => { calls.length = 0; drawStilt(ctx, {} as HTMLImageElement, { x: 500, top: 832, foot: 1450, w: 62, v: 0 }, { x0: 0, x1: 1000, y0: 0, y1: 2000 }, y === null ? undefined : { y, deep: 1560 - y, gray: false, moves: true, to: 1396 }); return calls.length ? [832 + Math.min(...calls.map((c) => c[0])), 832 + Math.max(...calls.map((c) => c[1]))].map(Math.round) : null; };
  assert.deepEqual(seen(820), [832, 1396], 'the sea over its lashing: from there to the ground');
  assert.deepEqual(seen(1100), [832, 1396], 'half way');
  assert.deepEqual(seen(null), [832, 1450], 'dry: on into the earth in front of it');
});

test('hull: what touches is one ship; its tops; its wood at a height', () => {
  const deck = p(2150, 980, 320, 140), bow = p(2150, 860, 50, 120), post = p(2470, 790, 100, 330), keel = p(2920, 680, 240, 780), all = hullsOf([deck, keel, bow, post]);
  assert.equal(all.length, 2);
  const ship = all.find((h) => h.parts.length === 3)!;
  assert.deepEqual([ship.x0, ship.x1, ship.y0, ship.y1], [2150, 2570, 790, 1120]);
  assert.deepEqual(topsOf(ship), [{ x0: 2150, x1: 2200, y: 860 }, { x0: 2200, x1: 2470, y: 980 }, { x0: 2470, x1: 2570, y: 790 }]);
  assert.deepEqual(woodAt(ship, 1000), [[2150, 2570]]);
  assert.deepEqual(woodAt(ship, 900), [[2150, 2200], [2470, 2570]]);
});

test('hull: it knows the sea that comes over it, and whether it stands on the ground or hangs; a tall piece is one on end', () => {
  const ground = p(2800, 1310, 600, 400), keel = p(2920, 680, 240, 630, { hull: true }), rib = p(9811, 450, 250, 770, { hull: true }), seas = [{ x0: 360, x1: 15426, y: 820 }];
  const [a, b] = hullsOf([keel, rib], [ground, keel, rib], seas);
  assert.deepEqual([a.mark, a.stands, b.mark, b.stands], [820, true, 820, undefined]);
  assert.equal(hullsOf([keel], [keel], [])[0].mark, undefined);
  assert.equal(hullsOf([p(2150, 980, 320, 140)], [], seas)[0].mark, undefined, 'all of it under the sea: no mark on it');
  assert.ok(onEnd(a.parts[0]) && onEnd(b.parts[0]) && !onEnd({ x0: 0, x1: 320, y0: 0, y1: 140 }) && !onEnd({ x0: 0, x1: 100, y0: 0, y1: 330 }));
  const piece = new HullPiece([a, b]), ctx = document.createElement('canvas').getContext('2d')!;
  piece.settle();
  for (const l of piece.layers) assert.doesNotThrow(() => piece.draw(ctx, l, { view: { x: 2500, y: 300, w: 8000, h: 1300, zoom: 1 } } as never));
});

test('no sand and no weed on a wreck\'s deck under water, and the sea floor beside it has its own', () => {
  const row = { kind: 'clear' as const, x0: 0, x1: 1000, y: 500, bed: 1000 }, floor = p(0, 1000, 1000, 300);
  const beds = (hull: boolean) => bedsOf(row, [floor, p(400, 700, 200, 120, hull ? { hull: true } : {})]).filter((b) => b.y === 700);
  assert.ok(beds(true).length === 1 && beds(true)[0].bare && beds(true)[0].wood);
  assert.ok(beds(false).length === 1 && !beds(false)[0].bare);
  assert.ok(bedsOf(row, [floor, p(400, 700, 200, 120, { hull: true })]).some((b) => b.y === 1000 && !b.wood));
});

test('looks only: the same colliders with the words and without; a bad row is refused', () => {
  const lay = (more: object[], strip = false) => { const L: DirectLayout = millToyLayout('normal'); L.beats[0].floors!.push(...(more.map((f) => ({ ...f })) as never[])); if (strip) for (const b of L.beats) for (const f of b.floors ?? []) { delete f.boards; delete f.hull; } return layDirect(threadFixtureLevel(MILL_TOY), L, 'normal'); };
  const wreck = { x0: 1000, x1: 1200, y: 300, thin: 120, hull: true }, bare = (s: ReturnType<typeof lay>) => s.platforms.map((q) => [q.id, q.x, q.y, q.width, q.height, q.type]);
  assert.deepEqual(bare(lay([wreck])), bare(lay([wreck], true)));
  assert.equal(lay([wreck]).hulls!.length, 1);
  assert.ok(lay([]).boards!.by.length >= 10);
  assert.throws(() => lay([{ ...wreck, thin: 40 }]), /no foot of its own/);
  assert.throws(() => lay([{ ...wreck, crumble: true }]), /or breaks/);
  assert.throws(() => lay([{ x0: 1000, x1: 1200, y: 300, thin: 120, boards: true }]), /no thin one/);
  assert.throws(() => lay([{ x0: 1000, x1: 1040, y: 300, thin: 30, boards: true }]), /40 px wide/);
  assert.throws(() => lay([{ x0: 1000, x1: 1200, y: 300, thin: 30, boards: true, crumble: true }]), /that breaks/);
});
