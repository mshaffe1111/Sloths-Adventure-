/**
 * The bots on 4-8's toys (ENG-48A: the collared lookout 4-60, the guard at the stair-head 4-61 with the wind either way; tools/inspect/
 * toys48.ts lists them): castBots' tier bots and first-timers (castRun) on the real engine, both settings, the toy found by id while the
 * run lasts (realPlay.ts withFixtureConfig). A run PASSES when it reaches the shrine with no rescue (castRun's pass). One JSON line a run
 * (with the KEEP_SKILL moves Dot taught it: learned), then a summary per toy, bot and setting, then the count.
 * Both shapes: every run sideways and upright (--shapes sideways,upright). On the touch layer his punch is the touch tap (castRun taps).
 *   npx tsx tools/inspect/bots48.ts [--seeds 1-12] [--toy 4-60] [--bots kid,adult,child,middle,expert] [--input fake|touch|pad] [--shapes ...]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { TOYS_48 } from './toys48.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(',');
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
const input = (arg('--input') ?? 'fake') as 'fake' | 'touch' | 'pad';
const shapes = (arg('--shapes') ?? 'sideways,upright').split(',');
let lines = 0, passes = 0;
for (const [id, label, lay] of TOYS_48) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  const sum: Record<string, { runs: number; pass: number; times: number[] }> = {};
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const shape of shapes) for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed, input, shape === 'upright', input !== 'fake');
        console.log(JSON.stringify({ toy: id, label, bot, setting, shape, seed, input, end: r.end, time: Math.round(r.time), rescues: r.rescues, turnBacks: r.turnBacks, lives: r.lives, hits: r.hits, stuck: r.stuck, verdict: r.pass ? 'PASS' : 'FAIL' }));
        lines++; if (r.pass) passes++;
        const s = (sum[`${id} (${label}) ${bot} ${setting}`] ??= { runs: 0, pass: 0, times: [] });
        s.runs++; if (r.pass) s.pass++; s.times.push(Math.round(r.time));
      }
    }
  });
  delete DIRECT_LEVELS[id];
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, times ${s.times.join(',')} s`);
}
console.log(`bots48 seeds ${seeds[0]}-${seeds[seeds.length - 1]} input ${input}: ${passes}/${lines} PASS`);
console.log(`EXIT ${passes === lines ? 0 : 1}`);
process.exit(passes === lines ? 0 : 1);
