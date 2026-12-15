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
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';
import type { LevelConfig } from './types.ts';
import { SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';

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
