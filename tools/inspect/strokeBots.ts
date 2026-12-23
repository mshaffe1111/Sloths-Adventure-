/**
 * THE BOTS ON HIS CLIMB PAINTS THE PICTURE (ENG-W6STROKE; toy 6-83, direct/strokeHarness.ts): castBots' tier bots and first-timers on the real engine,
 * both settings. The piece asks nothing of him, so there is no skill to turn off: what this proves is that the paper, his line and the look back at
 * the door stop nobody. A run PASSES when it reaches the door with no rescue. One JSON line a run, a summary a bot and setting, the counts.
 *   npx tsx tools/inspect/strokeBots.ts [--seeds 1-12] [--bots kid,adult,child,middle,expert] [--input touch]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { STROKE_TOY, strokeToyLayout } from '../../src/game/direct/strokeHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number), bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
const input = (arg('--input') ?? 'touch') as CastInput, id = STROKE_TOY;
let runs = 0, passes = 0;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: strokeToyLayout('normal'), easy: strokeToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot]?.[setting]) continue;
    const times: number[] = [];
    let ok = 0;
    for (let seed = a; seed <= (b ?? a); seed++) {
      const r = castRun(bot, setting, id, seed, input);
      runs++; times.push(Math.round(r.time));
      if (r.pass) { ok++; passes++; } else console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, lives: r.lives, hits: r.hits, putBacks: r.putBacks, rescueXs: r.rescueXs, rescueWhat: r.rescueWhat }));
    }
    console.log(`${id} ${bot} ${setting}: ${ok}/${times.length} PASS, times ${times.join(',')} s`);
  }
});
delete DIRECT_LEVELS[id];
console.log(`strokeBots ${input} input, seeds ${a}-${b ?? a}: ${passes}/${runs} PASS`);
console.log(`EXIT ${passes === runs ? 0 : 1}`);
