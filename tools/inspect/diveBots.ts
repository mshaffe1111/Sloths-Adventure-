/**
 * The bots on 4-6's dive toys (ENG-46A: her line 4-90, the wake 4-91, let go early 4-92, the crosswind 4-93, her great dive 4-94;
 * direct/diveHarness.ts DIVE_TOYS): castBots' tier bots and first-timers (castRun) on the real engine, both settings, the toy found by id
 * while the run lasts (realPlay.ts withFixtureConfig). A run PASSES when it reaches the shrine with no rescue (castRun's pass); it is
 * CLEAN when it passes with no hit too (her dive never met him: the skills worked). One JSON line a run, then a summary per bot and
 * setting, then the counts.
 *   npx tsx tools/inspect/diveBots.ts [--seeds 1-12] [--toy 4-91] [--bots kid,adult,child,middle,expert] [--input fake|touch|pad]
 * (`--input touch`: the bot's pads reach the engine through the game's own touch layer (InputEngine), as on the page)
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { DIVE_TOYS } from '../../src/game/direct/diveHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(',');
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
const input = (arg('--input') ?? 'fake') as CastInput;
let lines = 0, passes = 0, clean = 0;
for (const [id, lay] of DIVE_TOYS) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  const sum: Record<string, { runs: number; pass: number; clean: number; times: number[] }> = {};
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed, input);
        console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, turnBacks: r.turnBacks, lives: r.lives, hits: r.hits, hitBy: r.hitBy, stuck: r.stuck, verdict: r.pass ? 'PASS' : 'FAIL' }));
        lines++; if (r.pass) passes++; if (r.pass && r.hits === 0) clean++;
        const s = (sum[`${id} ${bot} ${setting}`] ??= { runs: 0, pass: 0, clean: 0, times: [] });
        s.runs++; if (r.pass) s.pass++; if (r.pass && r.hits === 0) s.clean++; s.times.push(Math.round(r.time));
      }
    }
  });
  delete DIRECT_LEVELS[id];
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, ${s.clean}/${s.runs} CLEAN, times ${s.times.join(',')} s`);
}
console.log(`diveBots ${input} input, seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS, ${clean}/${lines} CLEAN`);
