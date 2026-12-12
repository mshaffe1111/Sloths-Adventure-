/**
 * The bots on the want kit's toys (ENG-39A; src/game/direct/wantHarness.ts: 3-81 the bat, 3-80 the cub): castBots' tier bots and the
 * first-timer (castRun), both settings, on the real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). One
 * JSON line a run: its end, time, hits, lives, the want moves (hangs, sits, dodges, calmed). Then each bot and setting PASS or FAIL, and
 * EXIT 1 on any FAIL. A run passes when castBots' row does (the door, no rescue) AND every want on the toy was calmed.
 *   npx tsx tools/inspect/wantBots.ts --toy 3-81 [--seeds 1-12] [--bots kid,adult] [--off]   (--off: SKILLS.want off, the planted run)
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { SKILLS } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { WANT_BAT_TOY, WANT_CUB_TOY, batToyLayout, cubToyLayout } from '../../src/game/direct/wantHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
if (process.argv.includes('--off')) (SKILLS as { want: boolean }).want = false;
const TOYS: Record<string, typeof batToyLayout> = { [WANT_BAT_TOY]: batToyLayout, [WANT_CUB_TOY]: cubToyLayout };
const id = arg('--toy') ?? WANT_BAT_TOY;
if (!TOYS[id]) throw new Error(`no want toy ${id} (${Object.keys(TOYS).join(', ')})`);
DIRECT_LEVELS[id] = { id, layouts: [{ normal: TOYS[id]('normal'), easy: TOYS[id]('easy') }] };
const wantsOnToy = (TOYS[id]('normal').beats.flatMap((q) => q.wants ?? [])).length;
let fails = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot]?.[setting]) continue;
    let ok = 0;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      const w = r.wants ?? { hangs: 0, sits: 0, dodges: 0, calmed: 0 };
      const pass = r.pass && w.calmed === wantsOnToy;
      if (pass) ok++;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass, time: +r.time.toFixed(1), hits: r.hits, lives: r.lives, hitBy: r.hitBy, rescues: r.rescues, wants: w, stuck: r.stuck, ...(r.error ? { error: r.error } : {}) }));
    }
    const line = `${bot} ${setting}: ${ok}/${seeds.length} ${ok === seeds.length ? 'PASS' : 'FAIL'}`;
    if (ok !== seeds.length) fails++;
    console.log(line);
  }
});
console.log(`want toy ${id}, skill ${SKILLS.want ? 'on' : 'OFF (planted)'}: ${fails} bot/setting lines FAIL`);
process.exitCode = fails ? 1 : 0;
