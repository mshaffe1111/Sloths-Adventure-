/**
 * The bots on 4-7's toys (ENG-47A: the moss slide 4-95, and each piece after it; tools/inspect/toys47.ts lists them):
 * castBots' tier bots and first-timers (castRun) on the real engine, both settings,
 * the toy found by id while the run lasts (realPlay.ts withFixtureConfig). A story panel holds play; the bot waits it out. A run PASSES
 * when it reaches the shrine with no rescue (castRun's pass) AND no life lost (a slide toy's miss is a fall: a run that loses a life at a
 * lip did not make the move), no heart lost (a rock across a slope touched him: he did not jump it) AND no valley set-back (engine.ts mossSetBack, the lead's ruling (A): a clean ride never needs one; each
 * run's count is on its line and in the summary). One JSON line a run, then a summary per bot and setting, then the count.
 *   npx tsx tools/inspect/slideBots.ts [--seeds 1-12] [--toy 4-95] [--bots kid,adult,child,middle,expert]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { TOYS_47 } from './toys47.ts';
import { GameEngine } from '../../src/game/engine.ts';

// (every valley set-back the engine makes, counted: its own method, wrapped for the count only)
let setBacks = 0;
const proto = GameEngine.prototype as unknown as { mossSetBack: (this: unknown) => void };
const setBack = proto.mossSetBack;
proto.mossSetBack = function (this: unknown) { setBacks++; return setBack.call(this); };

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(',');
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
let lines = 0, passes = 0, allBacks = 0;
for (const [id, lay] of TOYS_47) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  const sum: Record<string, { runs: number; pass: number; times: number[] }> = {};
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const seed of seeds) {
        setBacks = 0;
        const r = castRun(bot, setting, id, seed);
        const ok = r.pass && r.lives === 0 && r.hits === 0 && setBacks === 0;
        allBacks += setBacks;
        console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, turnBacks: r.turnBacks, lives: r.lives, hits: r.hits, setBacks, stuck: r.stuck, verdict: ok ? 'PASS' : 'FAIL' }));
        lines++; if (ok) passes++;
        const s = (sum[`${id} ${bot} ${setting}`] ??= { runs: 0, pass: 0, times: [] });
        s.runs++; if (ok) s.pass++; s.times.push(Math.round(r.time));
      }
    }
  });
  delete DIRECT_LEVELS[id];
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, times ${s.times.join(',')} s`);
}
console.log(`slideBots seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS, valley set-backs ${allBacks}`);
console.log(`EXIT ${passes === lines ? 0 : 1}`);
process.exit(passes === lines ? 0 : 1);
