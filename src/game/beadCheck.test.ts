/**
 * The builder's bead check (ENG-38A; beadCheck.ts, run by direct/lay.ts layDirect): on the bead hall (direct/beadHarness.ts, 3-83), both
 * settings, every light-only ledge has a toss or throw from the room's ground that the game's flight lands on it, lit by the bead lying
 * there; a ledge set where no throw can send the bead (over any toss's top) refuses the level, named.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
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
