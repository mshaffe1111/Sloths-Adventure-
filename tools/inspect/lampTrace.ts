import '../../src/game/headlessDom.ts';
import { CAST_BOTS } from './castBots.ts';
import { firstTimer } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LAMP_TOY, lampToyLayout } from '../../src/game/direct/lampHarness.ts';
const id = LAMP_TOY;
// (NOLAMP=1: the same toy with its lamp row taken out: what the lamp changes for the bots)
const lay = (s: 'normal' | 'easy') => { const L = lampToyLayout(s); if (process.env.NOLAMP) for (const b of L.beats) delete b.lamp; return L; };
DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of ['expert', 'middle', 'child']) for (const seed of [1, 2, 3]) {
    const r = firstTimer(id, seed, CAST_BOTS[bot].normal!, { cap: 1200, dotSetting: true });
    console.log(bot, seed, JSON.stringify(r.harms.map((h) => ({ k: h.kind, x: Math.round(h.x), y: Math.round(h.y), c: h.cause, t: +h.t.toFixed(1) }))));
  }
});
