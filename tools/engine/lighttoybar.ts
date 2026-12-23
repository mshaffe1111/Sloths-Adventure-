// The toy bar for ENG-LIGHT's toys (5-80 gold to dusk, 5-90 lamps to evening, 5-91 hall, 5-92 moon, 5-94 candles): every cast bot (castBots.ts
// castRun), both settings, the seeds given; one JSON line a run, then a COUNTS line. bad = not a clean pass (the shrine, no rescue).
//   npx tsx tools/engine/lighttoybar.ts 5-80,5-90 1-12
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { CANDLES_TOY, candlesToyLayout, DUSK_TOY, duskToyLayout, HALL_TOY, hallToyLayout, LAMPS_TOY, lampsToyLayout, MOON_TOY, moonToyLayout } from '../../src/game/direct/lightHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');

const LAYOUTS: Record<string, (s: Setting) => DirectLayout> = { [DUSK_TOY]: duskToyLayout, [LAMPS_TOY]: lampsToyLayout, [HALL_TOY]: hallToyLayout, [MOON_TOY]: moonToyLayout, [CANDLES_TOY]: candlesToyLayout };
const [a, b] = (process.argv[3] ?? '1-12').split('-').map(Number);
let runs = 0, bad = 0;
for (const toy of (process.argv[2] ?? Object.keys(LAYOUTS).join(',')).split(',')) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: LAYOUTS[toy]('normal'), easy: LAYOUTS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (let seed = a; seed <= (b ?? a); seed++) {
      setDifficulty(s);
      const r = castRun(bot, s, toy, seed), ok = r.pass && r.rescues === 0;
      runs++;
      if (!ok) bad++;
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, time: +r.time.toFixed(1), ok }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad}`);
