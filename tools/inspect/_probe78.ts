import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SALAMANDER_TOY, salamanderToyLayout } from '../../src/game/direct/salamanderHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const slow = process.argv[3] === 'slow';
setDifficulty(setting);
DIRECT_LEVELS[SALAMANDER_TOY] = { id: SALAMANDER_TOY, layouts: [{ normal: salamanderToyLayout('normal'), easy: salamanderToyLayout('easy') }] };
const r = withFixtureConfig(threadFixtureLevel(SALAMANDER_TOY), () => new RealPlay(SALAMANDER_TOY, 1));
const e = r.e as any;
let last = '';
for (let i = 0; i < 60 * 30; i++) {
  const q = e.leads[0];
  const go = slow ? (Math.hypot(q.l.x - e.player.x, q.l.y - e.player.y) < 150 || q.l.phase === 'wait') && q.l.phase !== 'doze' : true;
  r.frame(go ? { right: true } : {});
  if (q.l.phase !== last) { console.log((i / 30).toFixed(1), 'hero', Math.round(e.player.x), 'sal', q.l.phase, Math.round(q.l.x), Math.round(q.l.y)); last = q.l.phase; }
}
