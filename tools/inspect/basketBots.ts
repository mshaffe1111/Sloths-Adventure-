/**
 * THE BOTS AND THE BASKET (ENG-W6BASKET: 6-77, 6-78; direct/basketHarness.ts): castBots' tier bots and first-timers on the real engine, both settings.
 * A run PASSES when it reaches the shrine with no rescue; CLEAN when it was never caught, hurt or put back either. One JSON line a run that was not
 * clean, a summary a bot and setting, the counts. `--noskill`: the control, basketSkill.ts off. `--part i/n`: this share of the seeds (one process a core).
 *   npx tsx tools/inspect/basketBots.ts --toy 6-77 [--seeds 1-12] [--bots kid,adult,child,middle,expert] [--input touch] [--noskill] [--part 1/4]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LUNCH_TOYS } from '../../src/game/direct/basketHarness.ts';
import { BASKET_SKILL } from './basketSkill.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number), [part, of] = (arg('--part') ?? '1/1').split('/').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i).filter((_, i) => i % of === part - 1);
const only = arg('--toy')?.split(','), bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(','), input = (arg('--input') ?? 'touch') as CastInput;
if (process.argv.includes('--noskill')) BASKET_SKILL.on = false;
let runs = 0, passes = 0, clean = 0, backs = 0;
for (const [id, lay] of LUNCH_TOYS) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      const s = { runs: 0, pass: 0, clean: 0, times: [] as number[] };
      for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed, input), back = r.putBacks?.length ?? 0, ok = r.pass && !r.hits && !r.lives && !back;
        if (!ok) console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, lives: r.lives, hits: r.hits, hitBy: r.hitBy, putBacks: r.putBacks ?? [], stuck: r.stuck.slice(0, 3), verdict: r.pass ? 'PASS' : 'FAIL' }));
        runs++; s.runs++; backs += back; if (r.pass) { passes++; s.pass++; } if (ok) { clean++; s.clean++; } s.times.push(Math.round(r.time));
      }
      console.log(`${id} ${bot} ${setting}: ${s.pass}/${s.runs} PASS, ${s.clean}/${s.runs} CLEAN, times ${s.times.join(',')} s`);
    }
  });
  delete DIRECT_LEVELS[id];
}
console.log(`COUNT ${passes}/${runs} PASS, ${clean}/${runs} CLEAN, ${backs} put-backs`);
process.exit(passes === runs ? 0 : 1);
