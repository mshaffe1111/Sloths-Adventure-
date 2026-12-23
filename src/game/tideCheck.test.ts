/**
 * THE LEVEL CHECK ON A LEVEL WITH A TIDE (tideCheck.ts, ENG-W6MUD; the lead's order of 12-23: "levelCheck walks a level with a tide TWICE, tide out up
 * to what brings the sea, tide in from there to the door"). One small level: a door on the left bank, a stair down to a dry sea floor, a wall of mud at
 * its far end. He digs it, the sea comes in, and he goes home over it. And it is broken in every way the one old walk could not see.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import type { DirectLayout, Floor, Setting } from './direct/lay.ts';
import { TIDE_TOYS } from './direct/tideHarness.ts';
import { MILL_TOYS } from './direct/millHarness.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { withSetting } from './settingDials.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { stageAt } from './tide.ts';

const ID = TIDE_TOYS[0][0], S = { land: 700, bed: 1060, mark: 716, x0: 500, x1: 2700, far: 2700, mud: [2380, 2480] } as const;
/** the small level; `more`: what a plant puts in it */
function small(tweak?: (L: DirectLayout) => void): (s: Setting) => DirectLayout {
  return () => {
    const stair: Floor[] = [0, 1, 2].map((i) => ({ x0: S.x0 + i * 120, x1: S.x0 + (i + 1) * 120, y: S.land + 90 * (i + 1) }));
    const L: DirectLayout = {
      width: 3300, height: 1500, spawn: { x: 1000, floor: S.bed }, exit: { x: 160, floor: S.land },
      beats: [{
        name: 'the bay', x0: 0, x1: 3300,
        floors: [{ x0: 0, x1: S.x0, y: S.land }, ...stair, { x0: S.x0 + 360, x1: S.x1, y: S.bed }, { x0: S.x1, x1: 3300, y: S.land }, { x0: S.mud[0], x1: S.mud[1], y: 600, thin: 330 }],
        digs: [{ id: 'sea', kind: 'wall', x0: S.mud[0], x1: S.mud[1], top: 930, floor: S.bed }],
        petals: [{ x: 1300, floor: S.bed, n: 2 }],
        tides: [{ id: 'sea', x0: S.x0, x1: S.x1, bed: S.bed, from: 'dry', moves: [{ when: { open: 'sea', at: { x: S.mud[0] - 30, floor: S.bed } }, to: S.mark, back: { x: 3000, floor: S.land } }], petals: [[1700, 860]] }],
      }],
    };
    tweak?.(L);
    return L;
  };
}
/** a toy's stage; `change` breaks it after it is laid, as no row could be laid */
function laid(layout: (s: Setting) => DirectLayout, setting: Setting = 'normal', id: string = ID, change?: (st: GeneratedStage) => void): GeneratedStage {
  const st = withSetting(setting, () => directStage(threadFixtureLevel(id), setting, { ...DIRECT_LEVELS, [id]: { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] } }))!;
  change?.(st);
  return st;
}
const errors = (st: GeneratedStage, setting: Setting = 'normal') => withSetting(setting, () => validateStage(st, { slots: false }).errors);
const door = (e: string[]) => e.filter((q) => /door|exit/.test(q));

test('a level with a tide is walked with the water out and with it in: the small one, the low water toy and the mill are whole on both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    assert.deepEqual(errors(laid(small(), s), s), [], `the small one, ${s}`);
    for (const [id, layout] of [TIDE_TOYS[0], MILL_TOYS[0]]) assert.deepEqual(errors(laid(layout, s, id), s), [], `${id}, ${s}`); // (the mill: three wheels in any order, a pool that clears by thirds, a raft in its tank)
  }
});

test('planted: a level he can cross only while the sea is out, after it has come in, is red', () => {
  // (the sea that comes is gray: the floor he came by is gone, and nobody swims in it)
  const st = laid(small(), 'normal', ID, (q) => { q.tides![0].gray = true; });
  // the one walk with the sea out comes to the door: it saw nothing wrong
  assert.deepEqual(door(errors(stageAt(st, () => false))), [], 'the old walk, sea out');
  const e = errors(st);
  assert.ok(e.includes("after 'sea' is dug open there is no floor and no water under him at x 2350, y 1060"), e.join('; '));
  assert.ok(e.includes("after 'sea' is dug open and he is put back at his flag he cannot come to the door from x 3000, y 700"), e.join('; '));
  // and where he does stand over it: the plug on a rock in the bay, and gray between him and the door
  const rock = door(errors(laid(small((L) => { L.beats[0].floors!.push({ x0: 2150, x1: 2370, y: 660, thin: 40 }, { x0: 2020, x1: 2140, y: 860, thin: 30 }, { x0: 2300, x1: 2370, y: 960, thin: 30 }); }), 'normal', ID, (q) => { q.tides![0].gray = true; (q.tides![0].moves[0].when as { at: { x: number; floor: number } }).at = { x: 2260, floor: 660 }; })));
  assert.ok(rock.includes("after 'sea' is dug open he cannot come to the door from x 2260, y 660"), rock.join('; '));
});

test('planted: put back at his flag he must come home too; and a way that only the shut plug bars is no way', () => {
  // (a wall on the far bank between him and the sea, 600 px over it)
  const shut = door(errors(laid(small((L) => { L.beats[0].floors!.splice(5, 1, { x0: S.x1, x1: 2760, y: S.land }, { x0: 2760, x1: 2840, y: 100 }, { x0: 2840, x1: 3300, y: S.land }); }))));
  assert.deepEqual(shut, ["after 'sea' is dug open and he is put back at his flag he cannot come to the door from x 3000, y 700"]);
  // (the wall the plug lies in goes up out of his reach and he comes in on its far side: the door is not to be had without digging, and the sea he lets in brings him)
  const inside = (more?: (L: DirectLayout) => void) => small((L) => { L.spawn = { x: 2580, floor: S.bed }; L.beats[0].floors![6] = { x0: S.mud[0], x1: S.mud[1], y: 100, thin: 830 }; (L.beats[0].tides![0].moves[0].when as { at: { x: number } }).at.x = S.mud[1] + 30; more?.(L); });
  assert.deepEqual(door(errors(laid(inside()))), [], 'dug, and home');
  // a rock between him and the plug: nothing brings the sea, and the plug is no way
  const never = door(errors(laid(inside((L) => { L.spawn.x = 2640; }), 'normal', ID, (q) => {
    const bed = q.platforms.find((p) => p.y === S.bed)!, piece = (id: number, x0: number, x1: number, y: number) => ({ ...bed, id, x: x0, width: x1 - x0, y });
    q.platforms = [...q.platforms.filter((p) => p !== bed), piece(901, bed.x, 2550, S.bed), piece(902, 2590, bed.x + bed.width, S.bed), { ...piece(903, 2550, 2590, 100), height: 1400, bed: undefined }];
  })));
  assert.equal(never.length, 1, never.join('; '));
  assert.match(never[0], /exit platform \d+ is not reachable/);
});

test('planted: the mill, its wheels in any order: a raft that no longer comes to its rim, or waits for a wheel nobody can turn, shuts the door', () => {
  const [id, layout] = MILL_TOYS[0];
  const e = (change: (st: GeneratedStage) => void) => door(errors(laid(layout, 'normal', id, change)));
  assert.ok(e((q) => { q.tanks![0].high = q.tanks![0].low - 60; }).length > 0, 'the raft');
  assert.ok(e((q) => { q.wheels!.find((w) => w.id === q.tanks![0].wheel)!.floor = 100; }).length > 0, 'its wheel out of reach');
});

test('a petal one of the walks comes to is his; one neither does is red; and a pickup is in the open where it is laid', () => {
  // (the one over the dry floor out of a jump, fetched from the water once it is in; the ones on the floor are there before it)
  const put = (x: number, y: number) => errors(laid(small(), 'normal', ID, (q) => { q.collectibles.push({ ...q.collectibles.find((c) => c.type === 'flower')!, id: 999, x, y }); })).filter((e) => e.includes('#999'));
  assert.deepEqual(put(2000, 780), [], 'high over the dry floor, in the water');
  assert.ok(put(2000, 250).some((e) => e.includes('out of reach')), 'over the water, out of any leap');
  assert.ok(put(1000, 1200).some((e) => e.includes('inside platform')), 'in the earth under the sea floor');
  assert.ok(put(1705, 862).some((e) => e.includes('overlap')), 'on another deep in the water');
  assert.deepEqual(put(1700, 960), [], 'a body under another in the water: the top of it is where the walk asks for both, not where they lie');
});

test('whoever asks for the walk gets one graph of them all: from where he comes in, over the plug he digs, to the door', () => {
  const st = laid(small((L) => { L.spawn = { x: 2580, floor: S.bed }; L.beats[0].floors![6] = { x0: S.mud[0], x1: S.mud[1], y: 100, thin: 830 }; (L.beats[0].tides![0].moves[0].when as { at: { x: number } }).at.x = S.mud[1] + 30; }));
  let g: CheckGraph | null = null;
  withSetting('normal', () => validateStage(st, { slots: false, inspect: (x) => { g = x; } }));
  const q = g! as CheckGraph, at = (x: number, y: number) => q.plats.filter((p) => x >= p.x && x <= p.x + p.width && Math.abs(p.y - y) < 6).map((p) => q.key(p)), from = at(st.spawnX, st.spawnY)[0], met = new Set([from]);
  for (const k of met) for (const n of q.adj.get(k) ?? []) met.add(n);
  assert.ok(at(st.exitTotemX, st.exitTotemY).some((k) => met.has(k)));
});

test('nothing is past the door on a level that goes up: the game holds him at the door only on one that runs', () => {
  const go = (travel: 'up' | 'right') => errors(laid(small(), 'normal', ID, (q) => { q.config = { ...q.config, travel }; })).filter((e) => e.includes('past the shrine'));
  assert.deepEqual(go('up'), []);
  assert.ok(go('right').length > 0);
});

/** a bay he swims once wheel 'fill' has filled it, wheel 'chain' on a ledge in it `under` px under its top, and buckets that wheel sets going: the only way up to the door */
const hoist = (under: number, tweak?: (L: DirectLayout) => void) => (): DirectLayout => {
  const H = 1000, mark = H + 20, ledge = mark + under, L: DirectLayout = {
    width: 3000, height: 1800, spawn: { x: 120, floor: H }, exit: { x: 2300, floor: 400 },
    beats: [{
      name: 'the bay and the hoist', x0: 0, x1: 3000,
      floors: [{ x0: 0, x1: 600, y: H }, { x0: 600, x1: 780, y: ledge }, ...[1, 2, 3].map((i) => ({ x0: 660 + i * 120, x1: 780 + i * 120, y: ledge + 90 * i })), { x0: 1140, x1: 1500, y: H + 420 }, { x0: 1500, x1: 1580, y: H }, { x0: 1580, x1: 1700, y: H + 90 }, { x0: 1700, x1: 3000, y: 400 }],
      wheels: [{ id: 'fill', x: 330, floor: H, pipe: [[330, H + 80], [700, H + 80]], shows: { x: 1100, y: H + 100 } }, { id: 'chain', x: 690, floor: ledge, pipe: [[690, H + 200], [1640, H + 200]], shows: { x: 1640, y: 700 } }],
      buckets: [{ id: 'up', wheel: 'chain', x: 1640, w: 96, bottom: H + 86, top: 230, speed: 90, every: 230 }],
      tides: [{ id: 'bay', x0: 600, x1: 1500, bed: H + 420, from: 'dry', moves: [{ when: { wheel: 'fill' }, to: mark }] }],
    }],
  };
  tweak?.(L);
  return L;
};
test('buckets a wheel has set going are a way up to every floor beside them he has the time to step off onto; the door over them is his (6-7\'s last climb, DIRECT-56)', () => {
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(errors(laid(hoist(30), s), s), [], s);
  const e = (change: (st: GeneratedStage) => void) => door(errors(laid(hoist(30), 'normal', ID, change)));
  assert.ok(e((q) => { q.buckets![0].top = 300; }).length > 0, 'planted: they go over before he can step off up there');
  assert.ok(e((q) => { q.buckets![0].x -= 600; }).length > 0, 'planted: they hang in the bay, nowhere near the door');
  assert.ok(e((q) => { q.wheels!.find((w) => w.id === 'chain')!.floor = 100; }).length > 0, 'planted: nobody can turn their wheel');
});
test('a wheel on a ledge just under the water: too shallow to swim in, he stands there and goes on from there; at swimming depth he has no footing to push it, and that is red', () => {
  for (const under of [10, 28, 29, 30, 31, 45, 55]) assert.deepEqual(errors(laid(hoist(under))), [], `${under} px under`);
  for (const under of [56, 70, 90]) assert.ok(door(errors(laid(hoist(under)))).length > 0, `${under} px under`);
});
test('buckets on a level with no tide are asked for as well', () => {
  const dry = laid(hoist(30, (L) => { const b = L.beats[0]; b.tides = undefined; b.wheels = b.wheels!.filter((w) => w.id === 'chain'); b.floors = [{ x0: 0, x1: 1580, y: 1000 }, ...b.floors!.slice(-2)]; b.wheels[0] = { ...b.wheels[0], floor: 1000 }; }));
  assert.deepEqual(errors(dry), []);
  dry.buckets![0].top = 300;
  assert.ok(door(errors(dry)).length > 0);
});
