/**
 * The builder's bead check (ENG-38A; beadCheck.ts, run by direct/lay.ts layDirect): on the bead hall (direct/beadHarness.ts, 3-83), both
 * settings, every light-only ledge has a toss or throw from the room's ground that the game's flight lands on it, lit by the bead lying
 * there; a ledge set where no throw can send the bead (over any toss's top) refuses the level, named.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { BEAD_LEDGE_IDS, layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BEAD_ROW as T, BEAD_TOY, beadToyLayout } from './direct/beadHarness.ts';
import { beadThrows } from './beadCheck.ts';
import { THROW } from './puzzleKit.ts';
import type { RoomSpec } from './puzzleKit.ts';

for (const setting of ['easy', 'normal'] as const) {
  test(`bead check ${setting}: the bead hall lays clean, and each of its four ledges has a throw that lands the bead on it, lit`, () => {
    const st = layDirect(threadFixtureLevel(BEAD_TOY), beadToyLayout(setting), setting) as unknown as { kit: { rooms: RoomSpec[] }; platforms: never[] };
    const ri = st.kit.rooms.findIndex((r) => r.id.startsWith('beads-'));
    const { found, none } = beadThrows(st.kit.rooms[ri], ri, st.platforms);
    assert.deepEqual(none, []);
    assert.deepEqual(found.map((f) => f.ledge), ['ledge1', 'ledge2', 'ledge3', 'ledge4']);
  });

  test(`bead check ${setting}, planted: a ledge over any toss's top (apex ~${Math.round((THROW.up.vy ** 2) / (2 * THROW.gravity) + THROW.handY)} px over his feet) refuses the level, named`, () => {
    const L = beadToyLayout(setting);
    const row = L.beats[0].beads![0];
    row.up = 800;
    row.ledges!.push({ x: 1800, y: T.shelf - 360, w: 120 });
    assert.throws(() => layDirect(threadFixtureLevel(BEAD_TOY), L, setting), /bead room beads-1: no toss or throw from its ground lands the bead on the light-only ledge at x 1800 y 130/);
  });
}

// ENG-38B follow-up (2): a bead room takes up to 32 light-only ledges (BEAD_LEDGE_IDS), each its own plain-word id, none taken by the room's
// other pieces (its drip, its bead, its cradles and their gates); a 33rd refuses the level, named
test('a bead room lays 32 light-only ledges with 32 distinct ids, none another piece\'s; a 33rd refuses the level', () => {
  assert.equal(BEAD_LEDGE_IDS.length, 32);
  assert.equal(new Set(BEAD_LEDGE_IDS).size, 32, 'the ids are distinct');
  const L = beadToyLayout('normal');
  const row = L.beats[0].beads![0];
  // (32 ledges a toss from the floor lands on: 40 px over the drip's floor, one every 110 px across the drip's room; a long floor)
  L.width = 4600;
  L.beats[0].floors = [{ x0: 0, x1: 4600, y: T.low }];
  L.beats.splice(1);
  L.beats[0].x1 = 4600;
  L.exit = { x: 4500, floor: T.low };
  row.x1 = 4540;
  row.ledges = Array.from({ length: 32 }, (_, k) => ({ x: 560 + 110 * k, y: T.low - 40, w: 90 }));
  row.cradles = [{ x: 4300, floor: T.low, gate: { x: 4440 } }];
  const st = layDirect(threadFixtureLevel(BEAD_TOY), L, 'normal') as unknown as { kit: { rooms: RoomSpec[] } };
  const room = st.kit.rooms.find((r) => r.id.startsWith('beads-'))!;
  const ledges = room.pieces.filter((p) => p.kind === 'ledge').map((p) => p.id);
  assert.deepEqual(ledges, [...BEAD_LEDGE_IDS], 'the 32 ledges carry the 32 ids, in order');
  const ids = room.pieces.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, `every piece's id is its own (${ids.filter((x, i) => ids.indexOf(x) !== i).join(', ')})`);
  for (const id of ['drip', 'bead', 'cradle1', 'gate1']) assert.ok(ids.includes(id) && !BEAD_LEDGE_IDS.includes(id as never), `${id} is laid and is no ledge's id`);
  row.ledges.push({ x: 560 + 110 * 32, y: T.low - 40, w: 90 });
  assert.throws(() => layDirect(threadFixtureLevel(BEAD_TOY), L, 'normal'), /33 ledges \(32 at most in one room\)/);
});
