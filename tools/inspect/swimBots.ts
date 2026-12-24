/**
 * THE BOTS IN OPEN WATER (ENG-SWIM: 6-60 the gift, 6-61 two waters, 6-62 mud; direct/swimHarness.ts): castBots' tier bots and first-timers
 * on the real engine, both settings, each toy found by id while the run lasts. A run PASSES when it reaches the shrine with no rescue; CLEAN
 * when it passes with no life or heart lost and was never put back (gray water puts him back on his root: a drop's price, not a life). One JSON line a run, a summary a bot and setting, the counts.
 * `--norings`: the control, the skill for what comes up out of the gray turned off (ringsSkill.ts); `--nolight`: for light on gray (lightSkill.ts); `--nov`: for the V (vSkill.ts).
 *   npx tsx tools/inspect/swimBots.ts [--norings] [--nolight] [--nov] [--seeds 1-12] [--toy 6-60] [--bots kid,adult,child,middle,expert] [--input fake|touch|pad] [--quiet]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SWIM_TOYS } from '../../src/game/direct/swimHarness.ts';
import { RINGS_SKILL } from './ringsSkill.ts';
import { V_SKILL } from './vSkill.ts';
import { V_TOYS } from '../../src/game/direct/theVHarness.ts';
import { LIGHT_SKILL } from './lightSkill.ts';
import { HERD_SKILL } from './herdSkill.ts'; // (ENG-W6HERD)
import { LIGHT_TOYS } from '../../src/game/direct/waterLightHarness.ts';
import { RINGS_TOYS } from '../../src/game/direct/ringsHarness.ts'; // (ENG-W6A)
import { CLAW_CLIMB_TOY, clawClimbLayout, CLAW_LIANA_TOYS, clawLianaLayout, CLAW_ROOT_TOY, clawRootToyLayout } from '../../src/game/direct/clawRootHarness.ts'; // (ENG-W6CLAW)
import { CLAW_SKILL } from './clawSkill.ts';
import { TIDE_TOYS } from '../../src/game/direct/tideHarness.ts'; // [ENG-W6TIDE]
import { MILL_TOYS } from '../../src/game/direct/millHarness.ts'; // [ENG-W6TIDE]
import { TIDE_SKILL } from './tideSkill.ts'; // [ENG-W6TIDE]
import { ROOF_TOYS } from '../../src/game/direct/roofLeafHarness.ts'; // (ENG-W6LEAF)
import { ROOF_SKILL } from './roofLeafSkill.ts'; // (ENG-W6LEAF: `--noroof`)
import { HERD_TOYS } from '../../src/game/direct/herdHarness.ts'; // (ENG-W6HERD)

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const only = arg('--toy')?.split(','), bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
const input = (arg('--input') ?? 'fake') as CastInput, quiet = process.argv.includes('--quiet');
if (process.argv.includes('--norings')) RINGS_SKILL.on = false;
if (process.argv.includes('--nolight')) LIGHT_SKILL.on = false;
if (process.argv.includes('--nov')) V_SKILL.on = false;
if (process.argv.includes('--noclaw')) CLAW_SKILL.on = false; // (the control for the marked roots, clawSkill.ts)
if (process.argv.includes('--notide')) TIDE_SKILL.on = false; // [ENG-W6TIDE]
if (arg('--order')) TIDE_SKILL.order = arg('--order')!.split(','); // [ENG-W6TIDE] (the wheels, in this order)
if (process.argv.includes('--noroof')) ROOF_SKILL.on = false; // (ENG-W6LEAF)
if (process.argv.includes('--noherd')) HERD_SKILL.on = false; // (ENG-W6HERD)
let lines = 0, passes = 0, clean = 0, backs = 0;
for (const [id, lay] of [...SWIM_TOYS, ...RINGS_TOYS, ...LIGHT_TOYS, ...HERD_TOYS, ...ROOF_TOYS, ...V_TOYS, ...TIDE_TOYS, ...MILL_TOYS, [CLAW_ROOT_TOY, clawRootToyLayout] as const, [CLAW_CLIMB_TOY, clawClimbLayout] as const, ...CLAW_LIANA_TOYS.map((id, i) => [id, (s: 'normal' | 'easy') => clawLianaLayout(s, i ? -1 : 1)] as const)]) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  const sum: Record<string, { runs: number; pass: number; clean: number; times: number[] }> = {};
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const seed of seeds) {
        const r = castRun(bot, setting, id, seed, input, false, input === 'touch'), back = r.putBacks?.length ?? 0, ok = r.pass && r.hits === 0 && r.lives === 0 && back === 0;
        if (!quiet || !ok) console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), goal: r.goal, rescues: r.rescues, turnBacks: r.turnBacks, lives: r.lives, hits: r.hits, hitBy: r.hitBy, putBacks: r.putBacks ?? [], stuck: r.stuck.slice(0, 4), at: r.rescueXs, verdict: ok ? 'CLEAN' : r.pass ? 'PASS' : 'FAIL' }));
        lines++; backs += back; if (r.pass) passes++; if (ok) clean++;
        const s = (sum[`${id} ${bot} ${setting}`] ??= { runs: 0, pass: 0, clean: 0, times: [] });
        s.runs++; if (r.pass) s.pass++; if (ok) s.clean++; s.times.push(Math.round(r.time));
      }
    }
  });
  delete DIRECT_LEVELS[id];
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, ${s.clean}/${s.runs} CLEAN, times ${s.times.join(',')} s`);
}
console.log(`swimBots ${input} input, seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS, ${clean}/${lines} CLEAN, ${backs} put-backs`);
if (!lines) console.log(`no such toy here: ${only} (the basket's are basketBots.ts's, the fireflies' firefliesBots.ts's)`);
console.log(`EXIT ${lines && passes === lines ? 0 : 1}`);
