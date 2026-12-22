// The toy bar for ENG-W5H's toys (5-55 the breath, 5-56 the wave, 5-57 the dark flower and the walk on, 5-58 the rooms, 5-59 every try at
// once): every cast bot, both settings, the seeds given; one JSON line a run, then a COUNTS line. bad = not a clean pass (the shrine, its
// goal, no rescue), or a life lost in a room, or a moment on a moon step with nothing under him (moonDrop: he stood on one, its place went,
// and he fell though he never jumped).
//   npx tsx tools/engine/w5htoybar.ts 5-55,5-56 1-12 [bots]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { MOON_TOY, moonToyLayout, WALKON_TOY, walkOnToyLayout, WAVE_TOY, waveToyLayout } from '../../src/game/direct/moonHarness.ts';
import { CROWD_TOY, crowdToyLayout, ROOMS_TOY, roomsToyLayout } from '../../src/game/direct/roomsHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import type { W5Play } from '../../src/game/w5Play.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const LAYOUTS: Record<string, (s: Setting) => DirectLayout> = { [MOON_TOY]: moonToyLayout, [WAVE_TOY]: waveToyLayout, [WALKON_TOY]: walkOnToyLayout, [ROOMS_TOY]: (s) => roomsToyLayout(s), [CROWD_TOY]: crowdToyLayout };
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(LAYOUTS).join(',')).split(',');
const seeds = range(process.argv[3] ?? '1-12');
const bots = process.argv[4]?.split(',') ?? Object.keys(CAST_BOTS);
let runs = 0, bad = 0;
const badBy: Record<string, number> = {};
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: LAYOUTS[toy]('normal'), easy: LAYOUTS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of bots) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
      let sits = 0, was = false, misses = 0, crowd = 0;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        const w5 = (sim.e as unknown as { w5: W5Play | null }).w5;
        if (!w5) return;
        const sat = w5.softNow.phase === 'held';
        if (sat && !was) sits++;
        was = sat;
        misses = w5.rooms?.misses ?? 0;
        if (w5.rooms?.crowd) crowd += 1 / 30;
      } });
      const r = castRun(bot, s, toy, seed);
      const ok = r.pass && r.rescues === 0 && !((toy === ROOMS_TOY || toy === CROWD_TOY) && r.lives > 0);
      runs++;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, time: +r.time.toFixed(1), sits, misses, crowd: +crowd.toFixed(1), ok, ...(ok ? {} : { stuck: r.stuck.slice(0, 4) }) }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
