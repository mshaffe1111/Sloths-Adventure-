import '../../src/game/headlessDom.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => {
  const r: any = firstTimer(PANGOLIN_TOY, 1, CAST_BOTS[process.argv[2] ?? 'kid'][(process.argv[3] ?? 'normal') as 'normal'], { cap: 1200, dotSetting: true });
  console.log(r.end, r.time, JSON.stringify(r.harms), JSON.stringify(r.jumps?.slice?.(0, 20) ?? null), Object.keys(r).join(','));
});
