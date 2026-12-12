/**
 * The bots on the bead hall (ENG-38A; src/game/direct/beadHarness.ts, 3-83): castBots' tier bots and the first-timer (castRun), both
 * settings, on the real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). One JSON line a run: its end,
 * time, lives, the bead's moves (fetch, refetch, set down, toss, throw) and how often he was PUT PAST a puzzle room (0 here, or the
 * run fails). Then a summary, each bot and setting PASS or FAIL, and EXIT 1 on any FAIL.
 *   npx tsx tools/inspect/beadBots.ts [--seeds 1-12] [--off]     (--off: SKILLS.bead off, the planted run: every run must FAIL)
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { SKILLS } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { BEAD_TOY, beadToyLayout } from '../../src/game/direct/beadHarness.ts';
import { SHAFT_TOY, shaftToyLayout } from '../../src/game/direct/shaftHarness.ts';
import { firstTimer } from './firsttimer.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
if (process.argv.includes('--off')) (SKILLS as { bead: boolean }).bead = false;
// (--toy 3-82: the shaft hall, ENG-38B: the cradles and the shaft; default the bead hall)
const TOYS: Record<string, typeof beadToyLayout> = { [BEAD_TOY]: beadToyLayout, [SHAFT_TOY]: shaftToyLayout };
const id = arg('--toy') ?? BEAD_TOY;
if (!TOYS[id]) throw new Error(`no bead toy ${id} (${Object.keys(TOYS).join(', ')})`);
DIRECT_LEVELS[id] = { id, layouts: [{ normal: TOYS[id]('normal'), easy: TOYS[id]('easy') }] };
let fails = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    const who = CAST_BOTS[bot]?.[setting];
    if (!who) continue;
    let ok = 0;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      // (put past a puzzle room: the first-timer's own count, read from the same run the cast row is made from)
      const putPast = firstTimer(id, seed, who, { cap: 1200, dotSetting: true }).puzzles.length;
      const pass = r.pass && putPast === 0;
      if (pass) ok++;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass, time: +r.time.toFixed(1), lives: r.lives, rescues: r.rescues, putPast, beads: r.beads ?? null, stuck: r.stuck }));
    }
    const line = `${bot} ${setting}: ${ok}/${seeds.length} ${ok === seeds.length ? 'PASS' : 'FAIL'}`;
    if (ok !== seeds.length) fails++;
    console.log(line);
  }
});
console.log(`bead toy ${id}, skill ${SKILLS.bead ? 'on' : 'OFF (planted)'}: ${fails} bot/setting lines FAIL`);
process.exitCode = fails ? 1 : 0;
