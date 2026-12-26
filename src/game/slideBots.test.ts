/**
 * THE BOTS ON 4-7's TOYS (ENG-47A piece 7, landing with each piece; tools/inspect/slideBots.ts is the full run, every bot, seeds 1-12):
 * the tier bots and the first-timers (castBots.ts castRun) on the real engine, both settings, seed 1 of each:
 *   - the moss slide (4-95), and every toy after it: every bot passes with no life lost, no heart lost and no valley set-back (ride;
 *     leaf over the gap off the lip);
 *   - two roads at a lip (4-40): every bot passes with no life lost and no set-back, and each one that sees the high ledge's petals jumps
 *     at the lip for them: the petals are picked up (the high road), and the bot that rides on takes the low road safely;
 *   - the real-engine search (realReach.ts) on every toy, both settings: the shrine is reached, no pickup is missed, no place strands him.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { castRun, CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { TOYS_47 } from '../../tools/inspect/toys47.ts';
import { GameEngine } from './engine.ts';
import { ROADS_ROW, ROADS_TOY } from './direct/roadsHarness.ts';
import { RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';

let setBacks = 0;
const proto = GameEngine.prototype as unknown as { mossSetBack: (this: unknown) => void };
const setBack = proto.mossSetBack;
proto.mossSetBack = function (this: unknown) { setBacks++; return setBack.call(this); };

for (const [id, lay] of TOYS_47) {
  test(`${id}: every bot, both settings, seed 1: the shrine, no life lost, no heart lost, no valley set-back`, () => {
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(id), () => {
        for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
          if (!CAST_BOTS[bot]?.[setting]) continue;
          setBacks = 0;
          const r = castRun(bot, setting, id, 1);
          // (no heart lost either, as slideBots.ts counts a pass: a rock across a slope touched him means he did not jump it. With the
          //  moves his world taught before (firsttimer.ts taughtBefore: the leaf, from 4-2) the middle bot Easy flicked the leaf over the
          //  moss's run-up as if over a drop and took 4-41's first rock, ENG-47B)
          assert.ok(r.pass && r.lives === 0 && r.hits === 0 && setBacks === 0, `${bot} ${setting}: ${JSON.stringify({ end: r.end, rescues: r.rescues, lives: r.lives, hits: r.hits, setBacks, stuck: r.stuck })}`);
        }
      });
    } finally {
      delete DIRECT_LEVELS[id];
    }
  });
}

test('4-40: a bot that sees the petals on the high ledge jumps at the lip and stands on the ledge (the high road)', () => {
  const lay = TOYS_47.find(([i]) => i === ROADS_TOY)![1];
  DIRECT_LEVELS[ROADS_TOY] = { id: ROADS_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(ROADS_TOY), () => {
      for (const bot of ['middle', 'expert'] as const) {
        let ledge = false;
        firstTimer(ROADS_TOY, 1, CAST_BOTS[bot].normal!, { cap: 60, dotSetting: true, onFrame: (sim) => { ledge ||= sim.p.grounded && Math.abs(sim.p.y - ROADS_ROW.high) < 2; } });
        assert.ok(ledge, `${bot} never stood on the high ledge`);
      }
    });
  } finally {
    delete DIRECT_LEVELS[ROADS_TOY];
  }
});

for (const [id, lay] of TOYS_47) {
  test(`${id}: the real-engine search, both settings: the shrine, every pickup, no trap`, () => {
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    try {
      for (const s of ['normal', 'easy'] as const) {
        setDifficulty(s);
        const r = withFixtureConfig(threadFixtureLevel(id), () => new RealReach(id, 1).search());
        assert.ok(r.exitReached, `${s}: the shrine is never reached: ${JSON.stringify(r.notes)}`);
        assert.deepEqual(r.missed.map((c) => `${c.type}@${Math.round(c.x)}`), [], s);
        assert.deepEqual(r.traps.map((a) => a.key), [], s);
      }
    } finally {
      setDifficulty('normal');
      delete DIRECT_LEVELS[id];
    }
  });
}
