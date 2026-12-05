// What does a player who never takes a root (but the stream's, the only way over) get? The bots on 3-2 with every other root taken out.
import '../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../src/game/direct/registry.ts';
import { LEVEL_32 } from '../../../src/game/direct/level32.ts';
import { castRun } from '../../../tools/inspect/castBots.ts';
const strip = (L: any) => ({ ...L, beats: L.beats.map((b: any) => ({ ...b, roots: (b.roots ?? []).filter((r: any) => r.required) })) });
DIRECT_LEVELS['3-2'] = { id: '3-2', layouts: [{ normal: strip(LEVEL_32.layouts[0].normal), easy: strip(LEVEL_32.layouts[0].easy) }] };
for (const [bot, setting] of [['expert', 'normal'], ['adult', 'normal'], ['adult', 'easy'], ['kid', 'easy']] as const) {
  const r = castRun(bot, setting, '3-2', 1);
  console.log(`${bot} ${setting}, floor only: ${r.end} in ${r.time} s, hits ${r.hits}, lives ${r.lives}, rescues ${r.rescues}`);
}
