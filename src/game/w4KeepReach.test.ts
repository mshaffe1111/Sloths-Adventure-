/**
 * THE REALREACH BOT ON THE GENERAL'S CAPUCHINS (ENG-48H; realReach.ts REACH_KEEP; 4-8's pieces, capuchin.ts, direct/cliffKeep.ts), on
 * each piece's own toy (tools/inspect/toys48.ts, both settings): the engine itself lets him reach the shrine, and
 *   - the collared lookout (4-60): he knocks its fruit down and walks on while it eats; REACH_KEEP.fruit planted off, the shrine is
 *     never reached (RED);
 *   - the horn lookout (4-64): he goes cover to cover only while it is turned away and is never seen (its horn never blows);
 *     REACH_KEEP.hide planted off, it is seen and blows (RED);
 *   - the guard (4-61, the wind either way) and two on one ledge (4-63): he pushes on into the guard until a gust knocks it over.
 * w4RealReach.test.ts plays the whole 4-8 the same way.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealReach, REACH_KEEP, type ReachReport } from './realReach.ts';
import { TOYS_48 } from '../../tools/inspect/toys48.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';

const toy = (label: string) => TOYS_48.find((t) => t[1] === label)!;

/** RealReach on a toy, on a setting: its report and the horn's blows */
function reach(label: string, setting: 'normal' | 'easy'): { r: ReachReport; blows: number } {
  const [id, , lay] = toy(label);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const rr = new RealReach(id, 1, {});
      const r = rr.search();
      return { r, blows: (rr.sim.w4 as unknown as { hornBlows: number }).hornBlows };
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

const sum = (r: ReachReport) => `shrine ${r.exitReached}, missed ${r.missed.length}, traps ${r.traps.length}; ${r.notes.join('; ')}`;

for (const label of ['lookout', 'horn lookout', 'guard wind right', 'guard wind left', 'two on one ledge']) {
  for (const setting of ['normal', 'easy'] as const) {
    test(`RealReach on the ${label} toy (${setting}): the shrine reached, nowhere stranded${label === 'horn lookout' ? ', never seen' : ''}`, () => {
      const { r, blows } = reach(label, setting);
      assert.ok(r.exitReached && r.traps.length === 0, sum(r));
      if (label === 'horn lookout') assert.equal(blows, 0, `the horn blew ${blows} times`);
    });
  }
}

test('REACH_KEEP.fruit planted off: the collared lookout never lets him by (RED)', () => {
  REACH_KEEP.fruit = false;
  try {
    for (const setting of ['normal', 'easy'] as const) {
      const { r } = reach('lookout', setting);
      assert.ok(!r.exitReached, `${setting}: reached the shrine with the fruit skill off (${sum(r)})`);
    }
  } finally {
    REACH_KEEP.fruit = true;
  }
});

test('REACH_KEEP.hide planted off: walking on in the horn lookout\'s sight, it blows (RED)', () => {
  REACH_KEEP.hide = false;
  try {
    for (const setting of ['normal', 'easy'] as const) {
      const { blows } = reach('horn lookout', setting);
      assert.ok(blows >= 1, `${setting}: never seen with the hide skill off`);
    }
  } finally {
    REACH_KEEP.hide = true;
  }
});
