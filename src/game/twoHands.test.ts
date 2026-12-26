/** A THING IN EACH HAND (twoHands.ts; World 9; ENG-W5D). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { comesHome, deadEnds, HAND, wayOut, type HoardMap } from './hoardWays.ts';
import { hoardFaults, TwoHands, type HandsEvent, type HandsHim, type HoardRow } from './twoHands.ts';

const DT = 1 / 30, F = 1000, LOW = 1300;
const ROW: HoardRow = {
  things: [{ kind: 'lid', x: 100, floor: F }, { kind: 'stick', x: 200, floor: F }, { kind: 'sock', x: 300, floor: F }],
  shapes: [{ kind: 'stick', x: 500, floor: F }], doors: [{ x: 600, top: F - 150, floor: F, by: [0] }], cracks: [{ x0: 700, x1: 728, floor: F }],
};
/** the floor, with a shaft at 800-880 down to a lower one */
const floor = (x: number, y: number) => (y < F && !(x > 800 && x < 880) ? F : y < LOW ? LOW : Infinity);
const him = (x: number, y = F, o: Partial<HandsHim> = {}): HandsHim => ({ x, y, facing: 1, climbing: false, ...o });
const play = () => {
  const h = new TwoHands(ROW, floor), all: HandsEvent['what'][] = [];
  const at = (q: HandsHim, s = DT) => { for (let k = 0; k < Math.round(s / DT); k++) for (const e of h.step(DT, q)) all.push(e.what); };
  return { h, all, at, walk: (a: number, z: number) => { for (let x = a; x !== z; x += Math.sign(z - a) * Math.min(10, Math.abs(z - x))) at(him(x)); at(him(z)); }, tap: (q: HandsHim) => { const e = h.tap(q); for (const w of e ?? []) all.push(w.what); return e; } };
};
const kinds = (h: TwoHands) => h.held.map((i) => h.things[i].kind);

test('he takes up what he walks over, one in each hand; for a third he has none', () => {
  const p = play();
  p.walk(50, 400);
  assert.deepEqual(kinds(p.h), ['lid', 'stick']);
  assert.equal(p.h.things[2].is, 'lies');
});

test('a tap puts down what he took last, and he does not take it up again before he has gone off it; with empty hands a tap is not ours', () => {
  const p = play();
  p.walk(50, 400);
  p.tap(him(400)); p.at(him(400), 1);
  assert.deepEqual(kinds(p.h), ['lid']);
  assert.equal(p.h.things[1].is, 'lies');
  p.walk(400, 300); p.walk(300, 430);
  assert.deepEqual(kinds(p.h), ['lid', 'sock'], 'the sock lay on the way');
  p.tap(him(430)); p.tap(him(430));
  assert.equal(p.tap(him(430)), null);
});

test('THE SHAPE IS THE LOCK: it takes only its own thing; the door is open as long as it is in, and he can always take it out again', () => {
  const p = play();
  p.walk(50, 400); p.walk(400, 500);
  p.tap(him(500)); p.at(him(500));
  assert.deepEqual(kinds(p.h), ['lid'], 'the stick went in');
  assert.deepEqual(p.tap(him(500)), [], 'a tap too many takes nothing out');
  p.at(him(500), 1);
  assert.equal(p.h.open(0), true);
  p.walk(500, 650); p.walk(650, 500);
  assert.equal(p.h.things[1].is, 'in', 'he walks by, and it stays in');
  p.tap(him(500)); p.at(him(500));
  assert.deepEqual(kinds(p.h), ['lid', 'stick']);
  assert.equal(p.h.open(0), false);
  // (another thing does not go in: it is only put down)
  p.tap(him(400)); p.at(him(400), 1); assert.deepEqual(kinds(p.h), ['lid']);
  p.tap(him(500)); p.at(him(500), 1); assert.equal(p.h.open(0), false);
});

test('both full, he takes the vine: one goes down the shaft, and it is not lost; with one he climbs', () => {
  const p = play();
  p.walk(50, 400);
  p.at(him(840, F + 4, { climbing: true }), 0.5);
  assert.equal(p.h.held.length, 2, 'he only touches it');
  p.at(him(840, F + 40, { climbing: true }), 1);
  assert.deepEqual(kinds(p.h), ['stick'], 'he keeps what he took last');
  assert.equal(p.h.things[0].is, 'lies');
  assert.equal(p.h.things[0].y, LOW);
  assert.equal(p.all.filter((w) => w === 'throws').length, 1);
});

test('what is lost comes home: down a crack he walks over, it lies again where it lay', () => {
  const p = play();
  p.walk(50, 150);
  p.tap(him(680)); p.at(him(680), 0.7);
  assert.ok(p.all.includes('lost'));
  p.at(him(680), 1.2);
  assert.deepEqual([p.h.things[0].is, p.h.things[0].x], ['lies', 100]);
});

test('a row that cannot be played is said', () => {
  assert.deepEqual(hoardFaults(ROW), []);
  assert.equal(hoardFaults({ ...ROW, doors: [{ x: 600, top: 0, floor: F, by: [4] }] }).length, 1);
  assert.equal(hoardFaults({ ...ROW, things: ROW.things.slice(0, 1) }).length, 1);
});

/** two rooms and a door that wants the stick; the lid is a tool he needs to go on. Laid as data: any level's rooms can stand here */
const MAP: HoardMap = {
  places: [{ name: 'a', x0: 0, x1: 600, top: 0, floor: F }, { name: 'b', x0: 600, x1: 800, top: 0, floor: F }, { name: 'out', x0: 800, x1: 900, top: 0, floor: F }],
  ways: [{ from: 0, to: 1, open: 0, at: 560 }, { from: 1, to: 0, open: 0, at: 640 }, { from: 1, to: 2, needs: 'lid', at: 760 }], end: 2,
};
test('IS THERE A WAY: the shortest, move by move; and which states have none', () => {
  const way = wayOut(ROW, MAP, { him: 0, at: [0, 0, 0], held: [] })!;
  assert.deepEqual(way.map((m) => m.do), ['take', 'take', 'fit', 'go', 'go']);
  assert.deepEqual(deadEnds(ROW, MAP, { him: 0, at: [0, 0, 0], held: [] }).dead, [], 'here every order can be undone');
  // (with the door's own way back taken away, a lid left behind is a dead end, and the check says so)
  const oneWay: HoardMap = { ...MAP, ways: MAP.ways.filter((w) => w.to !== 0) };
  assert.ok(deadEnds(ROW, oneWay, { him: 0, at: [0, 0, 0], held: [] }).dead.length > 0);
  assert.equal(wayOut(ROW, oneWay, { him: 1, at: [0, 100, 0], held: [] }), null);
});

test('NOBODY IS LOCKED OUT: with no way left, what he lacks comes home, no more than he needs; and what is in his hands stays there', () => {
  // (he is in b, with the sock; the stick lies in b, so the door is shut, and the lid is behind it)
  const lost = { him: 1, at: [0, 1, HAND], held: [2] };
  assert.ok(wayOut(ROW, MAP, lost) === null);
  assert.deepEqual(comesHome(ROW, MAP, lost, [1, 0, 0]), [0], 'a lid whose home is in b would do');
});

test('... in play: he stands behind a door that lets nobody back, the lid is before it, and a moment later it lies where it lay at first', () => {
  const row: HoardRow = { ...ROW, things: [{ kind: 'lid', x: 700, floor: F }, ...ROW.things.slice(1)], cracks: [], map: { ...MAP, ways: MAP.ways.filter((w) => w.to !== 0) } };
  const h = new TwoHands(row, floor), all: string[] = [];
  Object.assign(h.things[0], { x: 100 }); Object.assign(h.things[1], { is: 'in', shape: 0, x: 500 });
  for (let k = 0; k < 90; k++) for (const e of h.step(DT, him(640))) all.push(`${e.what}${'thing' in e ? e.thing : ''}`);
  assert.deepEqual(all.filter((w) => w === 'calls0' || w === 'home0'), ['calls0', 'home0']);
  assert.equal(h.things[0].x, 700);
  assert.equal(h.things[1].is, 'in', 'the stick stays where it does its work');
});

test('HOOKS: who goes past them hangs up all he still has, one on each, and goes on with empty hands; back again, he may take it down', () => {
  const h = new TwoHands({ ...ROW, hooks: { x: 450, at: [360, 420], floor: F } }, floor), all: string[] = [], go = (a: number, z: number) => { for (let x = a; x !== z; x += Math.sign(z - a) * Math.min(10, Math.abs(z - x))) for (const e of h.step(DT, him(x))) all.push(e.what); };
  go(50, 440); assert.equal(h.held.length, 2);
  go(440, 520); assert.equal(h.held.length, 0); assert.equal(all.filter((q) => q === 'hangs').length, 2);
  assert.deepEqual(h.things.filter((q) => q.hung).map((q) => q.x).sort(), [360, 420]);
  go(520, 340); assert.equal(h.held.length, 2); assert.ok(h.things.every((q) => !q.hung));
});
test('A DOOR THAT KEEPS stays open whatever he takes out again; one that falls shut BEHIND him does it once, for good; and what is FREED gets down by itself', () => {
  const h = new TwoHands({ ...ROW, doors: [{ ...ROW.doors[0], keeps: true }, { x: 900, top: F - 150, floor: F, by: [], behind: true }], frees: { thing: 1, past: 1200 } }, floor);
  Object.assign(h.things[1], { is: 'in', shape: 0, x: 500, y: F });
  h.step(DT, him(620)); assert.ok(h.open(0) && h.open(1));
  Object.assign(h.things[1], { is: 'held', shape: -1 }); h.held.push(1); h.step(DT, him(620)); assert.ok(h.open(0), 'kept');
  h.held.length = 0; Object.assign(h.things[1], { is: 'in', shape: 0 });
  h.step(DT, him(940)); assert.ok(h.open(1), 'he is hardly through'); h.step(DT, him(980)); assert.ok(!h.open(1)); h.step(DT, him(600)); assert.ok(!h.open(1), 'for good');
  h.step(DT, him(1210)); assert.equal(h.things[1].is, 'gone'); assert.ok(h.open(0));
});
