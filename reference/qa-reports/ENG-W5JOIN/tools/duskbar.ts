// The quick bot bar for the light's toy (5-80 gold to dusk): every cast bot, both settings, the seeds given; one JSON line a run, then COUNTS.
// bad = not a clean pass (the shrine, its goal, no rescue), or a life lost, or the firefly's 'light:dusk' never came.
//   npx tsx reference/qa-reports/ENG-W5JOIN/tools/duskbar.ts 1-2
import '../../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../../../src/game/threadFixtureStage.ts';
import { DUSK_TOY, duskToyLayout } from '../../../../src/game/direct/lightHarness.ts';
import type { Setting } from '../../../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const [a, b] = (process.argv[2] ?? '1-12').split('-').map(Number);
let runs = 0, bad = 0;
DIRECT_LEVELS[DUSK_TOY] = { id: DUSK_TOY, layouts: [{ normal: duskToyLayout('normal'), easy: duskToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(DUSK_TOY), () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (let seed = a; seed <= (b ?? a); seed++) {
    setDifficulty(s);
    let fly = false;
    firstTimer(DUSK_TOY, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => { if ((sim.e.w5 as unknown as { fireflyAt: number } | null)?.fireflyAt! >= 0) fly = true; } });
    const r = castRun(bot, s, DUSK_TOY, seed);
    const ok = r.pass && r.rescues === 0 && r.lives === 0 && fly;
    runs++;
    if (!ok) bad++;
    console.log(JSON.stringify({ toy: DUSK_TOY, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), fly, ok, ...(ok ? {} : { stuck: r.stuck.slice(0, 3) }) }));
  }
});
console.log(`COUNTS runs ${runs} bad ${bad}`);
