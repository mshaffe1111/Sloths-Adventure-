/**
 * The bots on 3-5's joined toy (ENG-35Z; src/game/direct/huntedHarness.ts, 3-90): castBots' tier bots and the first-timer
 * (castRun) and the plain bots' careful player with the never-stuck guard (plainPlay, gaitCareful.ts StillWatch), both settings, on
 * the real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). One JSON line a run, then a summary.
 *   npx tsx tools/inspect/huntedBots.ts [--seeds 1-3] [--pebbles]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { plainPlay } from './plainBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { HUNTED_TOY, huntedPebbleLayout, huntedToyLayout } from '../../src/game/direct/huntedHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-3').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const id = HUNTED_TOY;
// (--pebbles: the toy with its pebble pile, huntedPebbleLayout)
const lay = process.argv.includes('--pebbles') ? huntedPebbleLayout : huntedToyLayout;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
const sum: Record<string, { runs: number; door: number; strands: number; waits: number; tangles: number; lives: number; times: number[] }> = {};
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot][setting]) continue;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: r.time, hits: r.hits, lives: r.lives, catches: r.catches ?? 0, hitBy: r.hitBy, rescues: r.rescues, stuck: r.stuck }));
      const k = `${bot} ${setting}`;
      const s = (sum[k] ??= { runs: 0, door: 0, strands: 0, waits: 0, tangles: 0, lives: 0, times: [] });
      s.runs++; if (r.pass) s.door++; if (r.end === 'stranded' || r.rescues) s.strands++; s.waits += r.stuck.length;
      s.tangles += r.catches ?? 0; s.lives += r.lives; s.times.push(Math.round(r.time));
    }
  }
  for (const setting of ['normal', 'easy'] as const) for (const seed of seeds) {
    const r = plainPlay('hunted', id, 'careful', setting, seed);
    console.log(JSON.stringify({ bot: 'careful', setting, seed, end: r.end, t: Math.round(r.t), x: Math.round(r.x), hits: r.hits, lives: r.lives, puts: r.puts.length, still: r.still.length }));
    const k = `careful ${setting}`;
    const s = (sum[k] ??= { runs: 0, door: 0, strands: 0, waits: 0, tangles: 0, lives: 0, times: [] });
    s.runs++; if (r.end === 'exit') s.door++; if (r.still.length) s.strands++; s.lives += r.lives; s.tangles += r.puts.length; s.times.push(Math.round(r.t));
  }
});
for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.door}/${s.runs} passed to the door (no rescue), ${s.strands} strands (stranded or rescued), ${s.waits} stuck-clock notes (a wait he came out of), catches ${s.tangles}, lives lost ${s.lives}, times ${s.times.join(',')} s`);
