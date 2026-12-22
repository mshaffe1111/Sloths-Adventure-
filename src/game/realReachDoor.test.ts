/**
 * ENG-SPIRE2 job 4 (realReach.ts workDoors): RealReach goes through a spire door the way the game asks, Up held in its mouth (the slide
 * up on the glass), and what the far mouth opens is reached. On the door toy (direct/spireDoorHarness.ts, 4-98) two buttresses bar the
 * walk round the near face, so the shrine is reached only through the door: before workDoors RealReach never reached it (4-9: "seed 1:
 * the shrine is never reached", 62 petals missed, all past door 1's far mouth). The dead end is gone into too and gives nothing new.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { SPIRE_DOOR_TOY, spireDoorLayout, spireDoorSpec } from './direct/spireDoorHarness.ts';
import { RealReach } from './realReach.ts';

const [DEAD, THROUGH] = spireDoorSpec().doors!;

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: on the door toy RealReach goes through the door (Up in its mouth) and reaches the shrine; nothing missed, no trap`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[SPIRE_DOOR_TOY] = { id: SPIRE_DOOR_TOY, layouts: [{ normal: spireDoorLayout('normal'), easy: spireDoorLayout('easy') }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(SPIRE_DOOR_TOY), () => new RealReach(SPIRE_DOOR_TOY, 1).search());
      const doors = r.notes.filter((n) => n.startsWith('door'));
      console.log(`# ${s}: shrine ${r.exitReached}, missed ${r.missed.length}, traps ${r.traps.map((a) => a.key).join(' ') || 'none'}; ${doors.join(' | ') || 'no door gone through'}`);
      assert.ok(doors.some((n) => n.startsWith(`door at x ${THROUGH.x}: from `)), `${s}: the door at x ${THROUGH.x} is gone through`);
      assert.ok(!doors.some((n) => n.startsWith(`door at x ${DEAD.x}: from `)), `${s}: the dead end at x ${DEAD.x} gives nothing new`);
      assert.ok(!doors.some((n) => /did not take him in/.test(n)), `${s}: Up in a mouth always takes him in`);
      assert.equal(r.exitReached, true, `${s}: the shrine is reached`);
      assert.deepEqual(r.missed.map((c) => `${c.type}#${c.id}`), [], `${s}: missed`);
      assert.deepEqual(r.traps.map((a) => a.key), [], `${s}: traps`);
    } finally {
      delete DIRECT_LEVELS[SPIRE_DOOR_TOY];
      setDifficulty('normal');
    }
  });
}
