/**
 * HELP AT THE SECOND FALL (the lead, 12-22; DIRECT-53's thumb that jumps once at every edge and never a second time): on World 5's hand-made
 * levels, where a fall costs a heart, Dot says the move a piece asks at the 2nd put-back there, on both settings (fallPrice.ts WORLD_HELP_AT,
 * DirectLayout.helpAt; reference/specs/help.md §4). A real fall each time, in the engine. Planted: 3, the ladder's own, and it comes a fall later.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD_FALL } from './fallPrice.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { RUN_TOY } from './direct/feastHarness.ts';
import { MOVE_LINES, RUNGS } from './helpLadder.ts';

const stone = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
/** a ledge, then one 142 px up over nothing (5-3's middle step): only a second jump in the air gets on it */
const step = (helpAt?: number): DirectLayout => ({
  width: 2400, height: 1500, spawn: { x: 160, floor: 900 }, exit: { x: 2200, floor: 758 }, ...(helpAt === undefined ? {} : { helpAt }),
  beats: [
    { name: 'A the ledge', x0: 0, x1: 700, floors: [stone(0, 700, 900)], flags: [{ x: 300, floor: 900 }] },
    { name: 'B the step', x0: 700, x1: 2400, floors: [stone(800, 2400, 758)] },
  ],
});
/** he runs right and jumps once at the edge, every time: at which fall Dot says it (null: not in 5) */
const saidAtFall = (s: 'normal' | 'easy', helpAt?: number): number | null => {
  setDifficulty(s);
  DIRECT_LEVELS[RUN_TOY] = { id: RUN_TOY, layouts: [{ normal: step(helpAt), easy: step(helpAt) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(RUN_TOY), () => {
      const sim = new RealPlay(RUN_TOY, 1);
      sim.safe = false;
      for (let fall = 1; fall <= 4; fall++) {
        let out = false;
        for (let f = 0; f < 30 * 12; f++) {
          const at = sim.p.grounded && sim.p.x > 660;
          sim.frame({ right: true, ...(at ? { press: true, jump: true } : sim.p.vy < 0 ? { jump: true } : {}) });
          if (sim.p.y > 1000) out = true;
          if (out && sim.p.grounded && sim.p.y <= 901) break;
        }
        assert.ok(out, `${s}: fall ${fall} never came`);
        for (let f = 0; f < 10; f++) sim.frame({});
        if (sim.said.some((l) => l.text === MOVE_LINES.double.touch || l.text === MOVE_LINES.double.pad)) return fall;
      }
      return null;
    });
  } finally {
    delete DIRECT_LEVELS[RUN_TOY];
    setDifficulty('normal');
  }
};

for (const s of ['normal', 'easy'] as const) test(`${s}: the second jump is said at the 2nd fall in one place; planted, the ladder's own ${RUNGS.move}: at the ${RUNGS.move}rd`, () => {
  assert.equal(saidAtFall(s), 2);
  assert.equal(saidAtFall(s, RUNGS.move), RUNGS.move);
});

/** gray water in the level as it is written (its one hurt is a heart: direct/lay.ts) */
const grays = (id: string, s: 'normal' | 'easy') => DIRECT_LEVELS[id].layouts[0][s].beats.some((b) => b.water?.some((w) => w.kind === 'gray'));

test('only the hand-made levels where a fall or the gray water takes a heart carry it, and they say 2; every other stage nothing', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const got = generateAllLevels().filter((c) => generateStage(c, s).helpAt !== undefined).map((c) => [c.id, generateStage(c, s).helpAt]);
    assert.deepEqual(got, generateAllLevels().filter((c) => DIRECT_LEVELS[c.id] && (WORLD_FALL[c.worldIndex] === 'heart' || grays(c.id, s))).map((c) => [c.id, 2]), s);
  }
  setDifficulty('normal');
});
