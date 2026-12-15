/**
 * The bots on 4-2's toys (ENG-42A P8: the feather 4-84, the leaf over moss hollows 4-85, the spray lift 4-86, the first gust 4-87, and the
 * way back 4-89; tools/inspect/toys42.ts lists them): castBots' tier bots and first-timers (castRun) on the real engine, both settings,
 * the toy found by id while the run lasts (realPlay.ts withFixtureConfig). A story panel holds play; the bot waits it out. A run PASSES
 * when it reaches the shrine with no rescue (castRun's pass). One JSON line a run, then a summary per bot and setting, then the count.
 *   npx tsx tools/inspect/fallsBots.ts [--seeds 1-12] [--toy 4-85] [--bots kid,adult,child,middle,expert]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { TOYS_42 } from './toys42.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(',');
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
let lines = 0, passes = 0;
for (const [id, lay] of TOYS_42) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  const sum: Record<string, { runs: number; pass: number; times: number[] }> = {};
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed);
        console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, turnBacks: r.turnBacks, lives: r.lives, hits: r.hits, stuck: r.stuck, verdict: r.pass ? 'PASS' : 'FAIL' }));
        lines++; if (r.pass) passes++;
        const s = (sum[`${id} ${bot} ${setting}`] ??= { runs: 0, pass: 0, times: [] });
        s.runs++; if (r.pass) s.pass++; s.times.push(Math.round(r.time));
      }
    }
  });
  delete DIRECT_LEVELS[id];
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, times ${s.times.join(',')} s`);
}
console.log(`fallsBots seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS`);
console.log(`EXIT ${passes === lines ? 0 : 1}`);
process.exit(passes === lines ? 0 : 1);
