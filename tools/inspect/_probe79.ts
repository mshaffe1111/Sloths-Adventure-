import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
const e = r.e as any; (r as any).safe = false; e.player.invincibleTimer = 0;
console.log('cast', !!e.cast, e.cast?.members?.length, e.enemies.map((q: any) => q.type));
let last = '';
for (let i = 0; i < 900; i++) {
  const m = e.cast?.members?.[0];
  r.frame(e.player.x < Number(process.argv[3] ?? 99999) ? { right: true } : {});
  const s = m?.s;
  const line = s ? `${s.phase} x${Math.round(s.x)} f${s.facing} passes${s.passes}` : 'none';
  if (line.split(' ')[0] !== last) { console.log((i / 30).toFixed(1), 'hero', Math.round(e.player.x), line, 'hp', e.player.health, e.player.hp, e.lives, e.player.invincibleTimer); last = line.split(' ')[0]; }
}
