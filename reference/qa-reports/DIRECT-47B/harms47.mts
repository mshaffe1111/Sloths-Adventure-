// DIRECT-47B: where each castBots 'other' hit on 4-7 lands, against the slide rocks (firsttimer.ts causeNow reads only World 4's clock
// rocks, proto.w4.rocks, so a moss slide rock's hit is counted 'other'). npx tsx harms47.mts <bot> <setting> <seed>[,<seed>..] [fake|touch]
import '../../../src/game/headlessDom.ts';
import { firstTimer } from '../../../tools/inspect/firsttimer.ts';
import { CAST_BOTS, realInputOf } from '../../../tools/inspect/castBots.ts';
import { MARKS_47 } from '../../../src/game/direct/level47.ts';
const [bot, setting, seeds, input = 'fake'] = process.argv.slice(2) as [string, 'normal' | 'easy', string, 'fake' | 'touch'];
const M = MARKS_47[setting];
const rocks = [...M.rocks, ...M.rocks2, ...M.rocks3];
for (const seed of seeds.split(',').map(Number)) {
  const real = realInputOf(input);
  const r = firstTimer('4-7', seed, CAST_BOTS[bot][setting]!, { cap: 1200, dotSetting: true, ...(real !== undefined ? { realInput: real } : {}) });
  for (const h of r.harms as any[]) {
    const near = rocks.reduce((a, x) => (Math.abs(x - h.x) < Math.abs(a - h.x) ? x : a), rocks[0]);
    console.log(bot, setting, input, 's' + seed, h.kind, h.cause, `x ${Math.round(h.x)} y ${Math.round(h.y)}`, `nearest slide rock ${near} (${Math.round(h.x - near)} px)`);
  }
}
