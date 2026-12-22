/**
 * THE LEVEL CHECK IN ONE-SCREEN ROOMS (ENG-AIRREACH, the lead 12-22; found on 5-9): a room whose chair or whose light makes the way is
 * traced, and never as a free pass; a walk in under a step that only puts him back at the room's door is no walk-under slot.
 * Three rooms, one after the other, shapes 5-9 lays: a chair that comes to its ledge, a petal that is there only in the light, three leaves.
 *   - the check finds the way on both settings, by the wooden back, the petal and the leaves
 *   - PLANTED, a chair one jump too far: the maker refuses the row by the chair's own rule (w5Chairs.ts chairFaults), and the check itself, handed
 *     the stage with that ledge a jump higher, or a chair that never comes, calls the exit unreachable
 *   - PLANTED, a light too short: the maker refuses it by the light's own rule (w5Moon.ts crossShare), so no stage has one; a petal a hop from
 *     nothing the same, and one that only the far side reaches: laid, and the check calls the exit unreachable
 *   - a fall that only puts him back at the room's door: w5Rooms.ts fallsToDoor, on the lines its run uses, against the real engine; the same
 *     floors with no room are red
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DT, RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage, walkUnderSlotsAll } from './levelCheck.ts';
import { MOON5 } from './w5Moon.ts';
import { fallsToDoor, ROOM, type RoomRow, type W5Rooms } from './w5Rooms.ts';
import type { W5Play } from './w5Play.ts';
import type { Beat, DirectLayout, Floor, Setting } from './direct/lay.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

const ID = '5-57', BOTH = ['normal', 'easy'] as const;
interface Plant { /** the chair's ledge this much higher */ ledge?: number; /** the petal this much further on, and higher */ petal?: [number, number] }
/** a plain foot, the three rooms, a plain top */
function layout(s: Setting, plant: Plant = {}): DirectLayout {
  const beats: Beat[] = [], moss = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const chairUp = (s === 'easy' ? 170 : 220) + (plant.ledge ?? 0), doorUp = 226, tuneUp = 200, [far, high] = plant.petal ?? [0, 0];
  const y0 = 1500, y1 = y0 - chairUp, y2 = y1 - doorUp, y3 = y2 - tuneUp, A = 700, B = A + ROOM.w, C = B + ROOM.w, D = C + ROOM.w;
  beats.push({ name: 'the foot', x0: 0, x1: A, floors: [moss(0, A, y0)], flags: [{ x: 500, floor: y0 }] });
  const room = (id: string, x0: number, door: number, out: number): RoomRow => ({ id, x0, x1: x0 + ROOM.w, top: out - 105, bottom: door + 40, door: { x: x0 + 20, floor: door }, out: { x: x0 + ROOM.w - 40, floor: out } });
  beats.push({
    name: 'a chair', x0: A, x1: B, floors: [moss(A, A + 370, y0), moss(A + 370, B + 102, y1)], rooms: [room('chair', A, y0, y1)],
    chairs: [{ x0: A + 110, x1: A + 306, floor: y0, at: [A + 149], id: 'chair', ladder: { x: A + 370, floor: y1 } }],
  });
  beats.push({
    name: 'a light', x0: B, x1: C, floors: [moss(B + 372, C + 90, y2, 150)], rooms: [room('light', B, y1, y2)],
    moons: [{ x: B + 60, floor: y1, pool: { x0: B + 90, x1: B + 90 + 400 + far }, steps: [{ x: B + 246 + far, y: y1 - 60 - high, w: 72, only: 'light' }] }],
  });
  beats.push({ name: 'leaves', x0: C, x1: D, floors: [moss(C + 364, D, y3, 150)], rooms: [room('leaves', C, y2, y3)], pads: [{ id: 'tune', at: [138, 226, 314].map((x, i) => ({ x: C + x, y: y2 - 50 * (i + 1), n: i })) }] });
  beats.push({ name: 'the top', x0: D, x1: D + 900, floors: [moss(D, D + 900, y3)], flags: [{ x: D + 200, floor: y3 }] });
  return { width: D + 900, height: 1800, spawn: { x: 160, floor: y0 }, exit: { x: D + 650, floor: y3 }, beats };
}
/** the toy laid on this setting (`plant`: with a fault): `st` the stage as laid, the check's own; `play` it in the real engine */
function on<X>(s: Setting, fn: (st: GeneratedStage, play: () => RealPlay) => X, plant?: Plant): X {
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout('normal', s === 'normal' ? plant : {}), easy: layout('easy', s === 'easy' ? plant : {}) }] };
  try { return withFixtureConfig(threadFixtureLevel(ID), () => { setDifficulty(s); return fn(generateStage({ ...threadFixtureLevel(ID), unlocked: true }, s), () => new RealPlay(ID, 1)); }); } finally { delete DIRECT_LEVELS[ID]; setDifficulty('normal'); }
}
const roomsOf = (sim: RealPlay): W5Rooms => (sim.e as unknown as { w5: W5Play }).w5.rooms!;
const rowOf = (st: GeneratedStage) => (st as unknown as { proto: { w5: { rooms: { rooms: RoomRow[] } } } }).proto.w5.rooms.rooms;
const noExit = (st: GeneratedStage) => validateStage(st).errors.some((e) => /^exit platform \d+ is not reachable/.test(e));
const moved = (st: GeneratedStage, pick: (p: Platform) => boolean, by: Partial<Platform> | ((p: Platform) => Partial<Platform>)) => {
  let n = 0;
  const out = { ...st, platforms: st.platforms.map((p) => (pick(p) ? (n++, { ...p, ...(typeof by === 'function' ? by(p) : by) }) : p)) } as GeneratedStage;
  assert.ok(n > 0, 'the plant touched something');
  return out;
};

for (const s of BOTH) test(`${s}: a chair, a light and three leaves, each the only way up its room: the check finds them, and calls nothing in a room a slot`, () => {
  on(s, (st) => {
    assert.deepEqual(validateStage(st).errors, []);
    // (never by a way round: without its piece each room is shut. Easy's chair ledge a good double jump makes too, the piece's own rule)
    const [chair, light, leaves] = rowOf(st), inside = (r: RoomRow) => (p: Platform) => p.style === 'log' && p.x >= r.x0 && p.x + p.width <= r.x1;
    for (const [what, r] of [['the chair', chair], ['the light', light], ['the leaves', leaves]] as const) {
      if (s === 'easy' && r === chair) continue;
      // (taken out altogether: a petal and a leaf come back by their own rows)
      const without = { ...st, platforms: st.platforms.filter((p) => !inside(r)(p)) } as GeneratedStage;
      assert.ok(without.platforms.length < st.platforms.length);
      assert.ok(noExit(without), `without ${what}: no way`);
    }
  });
});

test('PLANTED, a chair one jump too far: refused by the chair\'s own rule, and by the check on the stage itself', () => {
  for (const s of BOTH) {
    assert.throws(() => on(s, () => 0, { ledge: 100 }), /its ledge is \d+ px up; (Normal|Easy) takes/, s);
    on(s, (st) => {
      const [chair] = rowOf(st);
      // (its ledge and everything after it a plain jump higher; and the maker's own highest ledge still passes)
      const past = (p: Platform) => p.x >= chair.x0 + 370 - 1;
      const up = (by: number) => ({ ...moved(st, past, (p) => ({ y: p.y - by, ...(p.height >= 50 ? { height: p.height + by } : {}) })), exitTotemY: st.exitTotemY - by, checkpoints: st.checkpoints?.map((c) => (c.x > chair.x1 ? { ...c, y: c.y - by } : c)), proto: undefined } as unknown as GeneratedStage);
      const lit = (q: GeneratedStage) => moved(q, (p) => p.style === 'log' && p.x > chair.x1, { broken: false });
      assert.equal(noExit(lit(up(s === 'normal' ? 16 : 18))), false, `${s}: the highest ledge the piece allows`);
      assert.ok(noExit(lit(up(100))), `${s}: a jump higher`);
      // (a chair that never comes to the ledge: Normal has no other way up)
      if (s === 'normal') assert.ok(noExit(moved(st, (p) => p.style === 'log' && p.x > chair.x0 && p.x + p.width < chair.x1, { broken: true })), 'the chair never comes');
    });
  }
});

test('PLANTED, a light too short to cross in: refused by the light\'s own rule; a petal a hop too far: refused, and no exit', () => {
  for (const s of BOTH) {
    // (its light 0.1 s, coming and going in 0.4: the petal is there 0.9 s, and he needs it 0.7 from a moment he cannot choose. No stage is laid)
    const was = { ...MOON5[s] };
    Object.assign(MOON5[s], { light: 0.1, over: 0.4 });
    try { assert.throws(() => on(s, () => 0), /he may set off to cross them in \d+% of a breath, under 15%/, s); } finally { Object.assign(MOON5[s], was); }
    assert.throws(() => on(s, () => 0, { petal: [0, 40] }), /a hop from nothing/, `${s}: 100 up`);
    // (120 px higher it is a hop under the door it leads to, and the maker's rule asks a hop from either side; from the floor he comes from it is
    //  out of reach, and that is the check's to say)
    on(s, (st) => assert.ok(noExit(st), `${s}: a petal only the far side reaches`), { petal: [0, 120] });
  }
});

test('a fall that is only the room\'s miss: the rule and the real engine agree, in under the first leaf on both settings', () => {
  for (const s of BOTH) on(s, (st, play) => {
    const sim = play(), r = rowOf(st)[2], rooms = roomsOf(sim), end = r.x0 + 90, y = r.door.floor;
    assert.ok(st.platforms.some((p) => Math.abs(p.x - end) <= 6 && p.y === y - 50 && p.height < 50), 'the first leaf stands at the floor\'s end, 50 px up');
    assert.ok(fallsToDoor(rowOf(st), end + 30, y, [], 11, end - 1));
    sim.safe = false;
    sim.stand(r.door.x, y);
    for (let t = 0; t < 0.5; t += DT) sim.frame();
    const n = rooms.misses, hp = sim.p.hp;
    for (let t = 0; t < 3 && rooms.misses === n; t += DT) sim.frame({ right: true });
    assert.equal(rooms.misses, n + 1, `${s}: he walks in under it and it is a miss`);
    assert.ok(Math.abs(sim.p.x - r.door.x) < 12 && sim.p.y === y && sim.p.hp === hp && !sim.died, `${s}: at the door, nothing lost`);
    // (the very same floors with no room about them: a slot, as before)
    const bare = { ...st, proto: { ...(st as unknown as { proto: object }).proto, w5: { ...(st as unknown as { proto: { w5: object } }).proto.w5, rooms: undefined } } } as unknown as GeneratedStage;
    assert.deepEqual(walkUnderSlotsAll(st).map((q) => q.id), [], s);
    assert.ok(walkUnderSlotsAll(bare).some((q) => q.id.includes(`|x${end}|`)), `${s}: without its room it is one`);
  });
});

test('never a free pass: a hollow in the room, a fall past its open door, a floor under its foot', () => {
  const P = (id: number, x0: number, x1: number, y: number, height: number) => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid' }) as Platform;
  const room: RoomRow = { id: 'r', x0: 1000, x1: 1440, top: 700, bottom: 1240, door: { x: 1020, floor: 1000 }, out: { x: 1400, floor: 800 } };
  const slots = (more: Platform[], r: RoomRow = room, joint = 1200) => walkUnderSlotsAll({ config: { id: 'toy', worldIndex: 5 }, direct: true, platforms: [P(1, 1000, joint, 1000, 24), P(2, joint, joint + 100, 950, 24), ...more], proto: { w5: { rooms: { rooms: [r] } } } } as unknown as GeneratedStage).length;
  assert.equal(slots([]), 0, 'nothing under him to the foot: a miss');
  assert.equal(slots([P(3, 1150, 1400, 1180, 24)]), 1, 'a hollow 180 px down, over the foot: he is in it, and no jump brings him back');
  // (5-9's room 12: off the leaf over the door he comes down on the floor the door stands on, where a miss would set him)
  const low = { ...room, door: { x: 1250, floor: 1180 } };
  assert.equal(slots([P(3, 1150, 1400, 1180, 24)], low), 0, 'the floor its door in stands on: he is at the door');
  assert.equal(slots([P(3, 1150, 1400, 1180, 24)], { ...low, door: { x: 1420, floor: 1180 } }), 1, 'another floor at the door\'s height is not the door\'s');
  assert.equal(slots([P(3, 1150, 1400, 1180, 24), P(4, 1210, 1300, 1140, 24)], low), 1, 'a ledge over the door\'s floor catches him first');
  assert.equal(slots([P(3, 1150, 1400, 1180 + 100, 24)]), 0, 'the same floor under the foot\'s line: the miss comes first');
  assert.equal(slots([], { ...room, x0: 1210, x1: 1650 }), 1, 'the joint is outside the room');
  assert.equal(slots([], { ...room, bottom: 990 }), 1, 'the floor he walks on is under the room\'s foot: he is in no room there');
  assert.equal(slots([], { ...room, out: { x: 1400, floor: 1000 } }, 1400), 1, 'by its open door: he falls out of the room');
  assert.equal(slots([], room, 1400), 0, 'by a side that is shut: it holds him, and it is a miss');
});
