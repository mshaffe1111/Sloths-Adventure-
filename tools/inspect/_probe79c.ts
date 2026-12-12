import '../../src/game/headlessDom.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
// trace: patch RealPlay.frame to log hero vs ball around act
const orig = RealPlay.prototype.frame;
let n = 0;
(RealPlay.prototype as any).frame = function (pad: any = {}) {
  const e = (this as any).e; const m = e.cast?.members?.[0]; const p = e.player;
  if (m && (process.argv[5] ? Math.abs(p.x - Number(process.argv[5])) < 90 : m.s.phase === 'act' && m.s.passes > 0)) console.log(n, m.s.phase, m.s.passes, 'hero', Math.round(p.x), Math.round(p.y), p.grounded ? 'G' : 'air', 'w', p.width, 'ball', Math.round(m.s.x), m.s.facing, JSON.stringify(pad), 'inv', p.invincibleTimer.toFixed(2));
  n++;
  return orig.call(this, pad);
};
withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => {
  const r: any = firstTimer(PANGOLIN_TOY, Number(process.argv[4] ?? 1), CAST_BOTS[process.argv[2] ?? 'kid'][(process.argv[3] ?? 'normal') as 'normal'], { cap: 1200, dotSetting: true });
  console.log(r.end, r.time, JSON.stringify(r.harms));
});
