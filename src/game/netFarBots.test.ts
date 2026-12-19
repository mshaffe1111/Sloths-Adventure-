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

// GRABBED AT A NET'S TOP FROM THE LEDGE BESIDE IT (ENG-BOTLEAF2; 4-5 child Normal 28 and middle Normal 30, rescued at the top corner,
// x 16788, 'on a trunk'): the engine vaults him off a net's top only after a climb on it (engine.ts: netTravel over 4 px, so a grab there
// never bounces him straight back), and the net bot pressed on at the top, where he had climbed nothing, to the rescue. The toy: a net
// whose top meets a ledge, the exit along the ledge; he takes the net at its top from the ledge's end (a grab, travel 0), then plays on.
// With climbFirst he climbs down a step, up and over onto the ledge, and on; plant: NET_SKILL.climbFirst off, he stays at the top
test('grabbed at a net\'s top from the ledge beside it, he climbs a step first and vaults onto the ledge (NET_SKILL.climbFirst; RED with it off)', async () => {
  const { FirstTimerRun, FT_CHILD } = await import('../../tools/inspect/firsttimer.ts');
  const { NET_SKILL } = await import('../../tools/inspect/netBot.ts');
  const play = (on: boolean) => {
    const was = NET_SKILL.climbFirst;
    NET_SKILL.climbFirst = on;
    try {
      const run = new FirstTimerRun('4-5', 1, FT_CHILD, { route: Array.from({ length: 80 }, (_, i) => ({ x: 1000 + i * 24, y: 600 })), cap: 8, rescueAfter: 1000 });
      const plat = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' as const });
      run.sim.bare([plat(1, 1000, 600, 2000, 900), plat(2, 0, 1300, 1000, 200)]);
      const e = run.sim.e as unknown as { nets: unknown[]; currentStage: object };
      e.nets = [{ id: 901, x0: 800, x1: 1000, top: 530, bottom: 1300 }];
      Object.assign(e.currentStage, { exitTotemX: 2900, exitTotemY: 600 });
      run.sim.stand(1004, 600);
      for (let f = 0; f < 60 && !run.sim.p.climbing; f++) run.sim.frame({ up: true });
      const p = run.sim.p as { climbing?: boolean; netTravel?: number; x: number; y: number; grounded: boolean };
      assert.ok(p.climbing && (p.netTravel ?? 0) === 0, `the toy: he holds the net at its top with no climb behind him (${JSON.stringify({ c: p.climbing, t: p.netTravel })})`);
      run.prog.relocate(run.sim.p);
      const r = run.play();
      return { x: Math.round(r.sim.p.x), y: Math.round(r.sim.p.y), climbing: !!r.sim.p.climbing };
    } finally {
      NET_SKILL.climbFirst = was;
    }
  };
  const a = play(true);
  assert.ok(!a.climbing && a.y === 600 && a.x > 1400, `off the net onto the ledge and on toward the exit (${JSON.stringify(a)})`);
  const b = play(false);
  assert.ok(b.climbing && b.x <= 1000, `RED: with NET_SKILL.climbFirst off he stays at the net's top (${JSON.stringify(b)})`);
});
