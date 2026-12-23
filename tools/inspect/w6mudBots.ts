/**
 * THE BOTS ON SOFT MUD AND DOT'S PLACE (ENG-W6MUD: 6-70, 6-71; direct/softMudHarness.ts, dotPlaceHarness.ts): swimBots.ts's runner on this lane's
 * toys. A run PASSES when it reaches the shrine with no rescue. `--nomud`: the control, the skill for mud turned off (mudSkill.ts).
 *   npx tsx tools/inspect/w6mudBots.ts [--nomud] [--seeds 1-12] [--toy 6-70] [--bots kid,adult,child,middle,expert] [--input touch|fake|pad] [--quiet]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SOFT_MUD_TOYS } from '../../src/game/direct/softMudHarness.ts';
import { DOT_PLACE_TOYS } from '../../src/game/direct/dotPlaceHarness.ts';
import { MUD_SKILL } from './mudSkill.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number), seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(','), bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(','), input = (arg('--input') ?? 'touch') as CastInput, quiet = process.argv.includes('--quiet');
if (process.argv.includes('--nomud')) MUD_SKILL.on = false;
let lines = 0, passes = 0, clean = 0;
for (const [id, lay] of [...SOFT_MUD_TOYS, ...DOT_PLACE_TOYS]) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      const times: number[] = []; let pass = 0, tidy = 0;
      for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed, input), ok = r.pass && r.hits === 0 && r.lives === 0 && !(r.putBacks?.length);
        if (!quiet || !r.pass) console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, lives: r.lives, hits: r.hits, putBacks: r.putBacks ?? [], stuck: (r as unknown as { stuck?: unknown }).stuck }));
        lines++; times.push(Math.round(r.time)); if (r.pass) { pass++; passes++; } if (ok) { tidy++; clean++; }
      }
      console.log(`${id} ${bot} ${setting}: ${pass}/${seeds.length} PASS, ${tidy}/${seeds.length} CLEAN, times ${times.join(',')} s`);
    }
  });
  delete DIRECT_LEVELS[id];
}
console.log(`w6mudBots ${input} input${MUD_SKILL.on ? '' : ' (mud skill OFF)'}, seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS, ${clean}/${lines} CLEAN`);
console.log(`EXIT ${passes === lines ? 0 : 1}`);
