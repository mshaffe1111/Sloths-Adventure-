/**
 * The bots on 3-6's fern toy (ENG-36F; src/game/direct/fernHarness.ts, 3-88): castBots' tier bots and the first-timer (castRun) and the
 * plain bots' careful player with the never-stuck guard (plainPlay, gaitCareful.ts StillWatch), both settings, on the real engine, the toy
 * found by id while the run lasts (realPlay.ts withFixtureConfig). Each run says whether he went through the path's FERN DOOR (his x past
 * the door's hollow with its thing found). One JSON line a run, then a summary.
 *   npx tsx tools/inspect/fernBots.ts [--seeds 1-3]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { plainPlay } from './plainBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { FERN_TOY, fernToyLayout } from '../../src/game/direct/fernHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-3').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const id = FERN_TOY;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: fernToyLayout('normal'), easy: fernToyLayout('easy') }] };
const sum: Record<string, { runs: number; door: number; fern: number; strands: number; waits: number; lives: number; times: number[] }> = {};
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot][setting]) continue;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      // (the path's fern door: he can only reach the shrine through it, so a run at the shrine went through it; its thing is the goal's 1)
      const through = r.end === 'shrine' && (r.goal?.got ?? 0) >= 1;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, through, goal: r.goal, time: r.time, hits: r.hits, lives: r.lives, rescues: r.rescues, stuck: r.stuck }));
      const k = `${bot} ${setting}`;
      const s = (sum[k] ??= { runs: 0, door: 0, fern: 0, strands: 0, waits: 0, lives: 0, times: [] });
      s.runs++; if (r.pass) s.door++; if (through) s.fern++; if (r.end === 'stranded' || r.rescues) s.strands++; s.waits += r.stuck.length;
      s.lives += r.lives; s.times.push(Math.round(r.time));
    }
  }
  for (const setting of ['normal', 'easy'] as const) for (const seed of seeds) {
    const r = plainPlay('ferns', id, 'careful', setting, seed);
    const through = r.end === 'exit';
    console.log(JSON.stringify({ bot: 'careful', setting, seed, end: r.end, t: Math.round(r.t), x: Math.round(r.x), hits: r.hits, lives: r.lives, still: r.still, last: r.log.slice(-3) }));
    const k = `careful ${setting}`;
    const s = (sum[k] ??= { runs: 0, door: 0, fern: 0, strands: 0, waits: 0, lives: 0, times: [] });
    s.runs++; if (through) { s.door++; s.fern++; } if (r.still.length) s.strands++; s.lives += r.lives; s.times.push(Math.round(r.t));
  }
});
for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.door}/${s.runs} passed to the door (no rescue), ${s.fern}/${s.runs} through the path fern door, ${s.strands} strands (stranded or rescued), ${s.waits} stuck-clock notes, lives lost ${s.lives}, times ${s.times.join(',')} s`);
