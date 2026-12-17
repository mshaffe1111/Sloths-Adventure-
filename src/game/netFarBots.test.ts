/**
 * THE BOTS TAKE ONLY DOT'S WORK THEY CAN REACH (ENG-45A job 5; DIRECT-45 on 4-5, 0/40: tools/inspect/netBot.ts took every tied knot and
 * slit ahead as its task and walked for the nearest however far, into the wall under the first net). On the toy 4-55
 * (direct/netFarHarness.ts): once the first knot is free, the second knot's spot is up on the high ledge across the wall; a bot that walks
 * for it strands at the wall. Now he takes a task only where he can reach it from where he is (his floor, or the nets he is on or can
 * take), and climbs on toward the exit otherwise: every tier plays it through with no rescue, both settings.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { NET_FAR_TOY, netFarToyLayout } from './direct/netFarHarness.ts';

const RUNS: Array<[string, 'normal' | 'easy']> = [['child', 'normal'], ['middle', 'normal'], ['expert', 'normal'], ['kid', 'easy'], ['adult', 'normal'], ['middle', 'easy']];
for (const [bot, setting] of RUNS) {
  test(`4-55: the ${bot} on ${setting} frees the first knot, climbs the net, frees the second from the ledge and reaches the exit, no rescue`, () => {
    DIRECT_LEVELS[NET_FAR_TOY] = { id: NET_FAR_TOY, layouts: [{ normal: netFarToyLayout('normal'), easy: netFarToyLayout('easy') }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(NET_FAR_TOY), () => castRun(bot, setting, NET_FAR_TOY, 1));
      assert.ok(r.pass, `${bot} ${setting}: ${r.end}, ${r.rescues} rescues, stuck ${JSON.stringify(r.stuck)}`);
    } finally {
      delete DIRECT_LEVELS[NET_FAR_TOY];
    }
  });
}
