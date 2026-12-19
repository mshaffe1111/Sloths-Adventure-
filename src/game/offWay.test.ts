// The first-timer bots re-plan on a let-down (ENG-WIND job 8, the lead 12-15: "after a ride or a fall takes him off the traced route, the
// bots don't re-anchor to it ... fix it in the bots, once, for every level"; DIRECT-43's 4-3 rooms 6-7, castBots seeds 1-2, 1-4 rescues a
// run). tools/inspect/firsttimer.ts:
//  - OFF THE WAY, OVER IT (downEnd): a ride set him on wood the way never crosses, over it (a bud's lift to a petal shelf the route goes
//    under). He takes his wood's end toward the way and steps off it, as down a tower; he paced under the way's x until rescued.
//  - OFF THE WAY, UNDER IT (offWayUp, Progress.via): a fall set him on wood the way never crosses, the way a storey over him. His way on
//    is his wood's bud; every reader of the way on took the route's point overhead and he walked back into the face he fell from.
//  - A still spot's aim drops on a let-down: he fell off its height (the frond on a crumbling shelf), so its wait is over.
// Each rule has its plant (FirstTimer.noOffWayDown, noOffWayUp, noAimLetDown). Castbots' own call (firstTimer, cap 1200, dotSetting).
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstTimer, FirstTimerRun } from '../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';
import type { LevelConfig } from './types.ts';
import { SHADE_ROW, SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';
import { STILL_ROW, STILL_TOY, stillToyLayout } from './direct/stillHarness.ts';

/** the crumble toy (4-3's room 7 in small, level43.ts '7 the crumble'): the upper floor ends at a crumbling shelf over the storey under it;
 *  on Normal a frond on the shelf unrolls a bridge to the far upper floor; bud r7b at the lower floor's far end lifts him a storey, to it */
const CRUMBLE_TOY = '4-38';
const C = { width: 2600, height: 1300, spawn: 160, exit: 2400, up: 640, low: 900, shelf0: 1000, shelf1: 1160, far: 1860, bud: 150 } as const;
function crumbleToyLayout(setting: Setting): DirectLayout {
  const easy = setting === 'easy';
  return {
    width: C.width, height: C.height, spawn: { x: C.spawn, floor: C.up }, exit: { x: C.exit, floor: C.up },
    beats: [
      { name: 'A the upper floor', x0: 0, x1: C.shelf0, floors: [{ x0: 0, x1: C.shelf0, y: C.up, style: 'moss_stone' }] },
      {
        name: 'B the crumble', x0: C.shelf0, x1: C.far,
        floors: [{ x0: C.shelf0, x1: C.shelf1, y: C.up, thin: 30, style: 'moss_stone', crumble: true }, { x0: C.shelf0, x1: C.far, y: C.low, style: 'moss_stone' }],
        patience: [
          ...(easy ? [] : [{ id: 'r7', kind: 'frond' as const, x0: C.shelf0 + 20, x1: C.shelf1 - 20, floor: C.up, fill: 3, span: C.far - (C.shelf1 - 20) }]),
          { id: 'r7b', kind: 'bud' as const, x0: C.far - C.bud, x1: C.far, floor: C.low, fill: easy ? 1.5 : 2.5, rise: C.low - C.up },
        ],
      },
      { name: 'C the far floor', x0: C.far, x1: C.width, floors: [{ x0: C.far, x1: C.width, y: C.up, style: 'moss_stone' }], flags: [{ x: C.far + 200, floor: C.up }] },
    ],
  };
}

/** every tier's run on a toy, seeds given: the runs that needed a rescue */
function rescued(id: string, cfg: LevelConfig, seeds: number[]): string[] {
  const out: string[] = [];
  for (const [bot, sets] of Object.entries(CAST_BOTS)) for (const [setting, who] of Object.entries(sets)) for (const s of seeds) {
    const r = withFixtureConfig(cfg, () => firstTimer(id, s, who!, { cap: 1200, dotSetting: true }));
    if (r.rescues) out.push(`${bot} ${setting} s${s}: ${r.rescues} rescue(s) at ${r.stuck.map((q) => `${q.x} (${q.what})`).join('; ')}`);
  }
  return out;
}

test('off the way, over it (the shade toy 4-31: bud B lifts him to its petal shelf, the way goes under): every tier steps off the end, no rescue', () => {
  DIRECT_LEVELS[SHADE_TOY] = { id: SHADE_TOY, layouts: [{ normal: shadeToyLayout('normal'), easy: shadeToyLayout('easy') }] };
  try {
    assert.deepEqual(rescued(SHADE_TOY, threadFixtureLevel(SHADE_TOY), [1, 2]), []);
  } finally {
    delete DIRECT_LEVELS[SHADE_TOY];
  }
});

test('off the way, under it (the crumble toy: off the crumbling shelf to the storey under it): every tier takes bud r7b up, never back to the face, no rescue', () => {
  DIRECT_LEVELS[CRUMBLE_TOY] = { id: CRUMBLE_TOY, layouts: [{ normal: crumbleToyLayout('normal'), easy: crumbleToyLayout('easy') }] };
  // (on World 4's own config, as the toy rows of World 4 are: 4-1's)
  const cfg = { ...generateAllLevels().find((l) => l.id === '4-1')!, id: CRUMBLE_TOY, miniIndex: 9, unlocked: true, asides: false } as LevelConfig;
  try {
    assert.deepEqual(rescued(CRUMBLE_TOY, cfg, [1, 2]), []);
  } finally {
    delete DIRECT_LEVELS[CRUMBLE_TOY];
  }
});

// ON the way under a rise's slant is no let-down (OFF_REANCHOR): the route draws a bud's lift as a slant over the floor he walks to it,
// so its points ahead are over his head while he walks ON the way (the still toy 4-32, the floor before bud 'bud'). Read by the route's
// points alone, every such floor was a let-down and the re-anchor sent the bots at buds early: 109 of 594 rows worse (ENG-WIND job 8 step 4)
test("on the way under a rise's slant (the still toy 4-32's bud floor): no re-anchor", () => {
  DIRECT_LEVELS[STILL_TOY] = { id: STILL_TOY, layouts: [{ normal: stillToyLayout('normal'), easy: stillToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(STILL_TOY), () => {
      type Bot = { sim: { stand(x: number, y: number): void; frame(p?: object): void; p: { x: number; y: number } }; prog: { via: unknown; relocate(p: object): void; off(p: object): number }; pad(): object };
      const b = new FirstTimerRun(STILL_TOY, 1, CAST_BOTS.middle.normal!) as unknown as Bot;
      for (let f = 0; f < 150; f++) b.sim.frame({});
      const T = STILL_ROW;
      // (on the floor between the frond's far side and the bud, a third of the way: the route's slant to the bud's top starts behind him)
      const x = T.edge + T.gap + Math.round((T.pad0 - T.edge - T.gap) / 3);
      b.sim.stand(x, T.low);
      b.sim.frame({});
      b.prog.relocate(b.sim.p);
      b.pad();
      assert.equal(b.prog.via, null, `no re-anchor on the way (${Math.round(b.prog.off(b.sim.p))} px off it, under the slant)`);
    });
  } finally {
    delete DIRECT_LEVELS[STILL_TOY];
  }
});

// Off the way OVER it is a RIDE's let-down only (RIDE_REANCHOR_S): set on the petal shelf without filling the bud (as a perch climbed to,
// 4-2's trunk tops over the way), he is left to the way as before; on it after bud B's ride, its end is his way down (ENG-WIND job 8 step 4:
// read anywhere, 4-2 middle Normal 1 walked off trunk perches, 0 -> 4 rescues)
test('off the way over it reads only a ride: on the petal shelf with no ride no end is taken; after the bud, the end toward the way', () => {
  DIRECT_LEVELS[SHADE_TOY] = { id: SHADE_TOY, layouts: [{ normal: shadeToyLayout('normal'), easy: shadeToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(SHADE_TOY), () => {
      type Bot = { sim: { stand(x: number, y: number): void; frame(p?: object): void; p: { x: number; y: number } }; readonly t: number; prog: { relocate(p: object): void }; rode: { t: number; top: number } | null; downEnd(p: object): number };
      const b = new FirstTimerRun(SHADE_TOY, 1, CAST_BOTS.middle.normal!) as unknown as Bot;
      for (let f = 0; f < 150; f++) b.sim.frame({});
      const T = SHADE_ROW;
      b.sim.stand(Math.round((T.pad1 + T.shelf1) / 2), T.high);
      b.sim.frame({});
      b.prog.relocate(b.sim.p);
      assert.equal(b.downEnd(b.sim.p), 0, 'no ride: the shelf is left to the way as before');
      b.rode = { t: b.t, top: T.high };
      assert.equal(b.downEnd(b.sim.p), 1, "after the bud's ride: the shelf's end toward the way (right)");
    });
  } finally {
    delete DIRECT_LEVELS[SHADE_TOY];
  }
});

// The page bot runs firsttimer.ts in a browser, where there is no `process`: every read of process.env is behind a typeof guard (the
// lead 12-15: DIRECT-43's real-page run on 4-3 died at 68 s, "process is not defined", on the unguarded FT_BROKEN read in the "fell back
// down" stall). Run with `process` taken away, a run that reaches that stall (the still toy 4-32, child Normal seed 2) plays to its end.
// (The stall is this test's means, not its point: a child who does NOT know the leaf, set here (`knows: []`), falls back down the 540 px
//  wall 8 times. Since ENG-46A's taughtBefore a bot on 4-32 brings 4-2's leaf, rides up the wall and never falls back, so the run no
//  longer reached the read under test; the premise is now stated, the assertion is the same. ENG-BOTLEAF2, REL-45 12-19)
test('the bot reads no process in the browser: with `process` taken away, a run that falls back down to its stall plays to the end', () => {
  DIRECT_LEVELS[STILL_TOY] = { id: STILL_TOY, layouts: [{ normal: stillToyLayout('normal'), easy: stillToyLayout('easy') }] };
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'process')!;
  let r: ReturnType<typeof firstTimer> | null = null, err: unknown = null;
  try {
    withFixtureConfig(threadFixtureLevel(STILL_TOY), () => {
      Object.defineProperty(globalThis, 'process', { value: undefined, configurable: true, writable: true });
      try { r = firstTimer(STILL_TOY, 2, CAST_BOTS.child.normal!, { cap: 1200, dotSetting: true, knows: [] }); } catch (e) { err = e; } finally { Object.defineProperty(globalThis, 'process', saved); }
    });
  } finally {
    Object.defineProperty(globalThis, 'process', saved);
    delete DIRECT_LEVELS[STILL_TOY];
  }
  assert.equal(err, null, `it threw: ${String((err as Error | null)?.message ?? err)}`);
  assert.ok(r && (r as { stuck: Array<{ what: string }> }).stuck.some((q) => /fell back down/.test(q.what)), 'the run reached the fall-back stall');
});
