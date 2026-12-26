/**
 * The bots on one level, every seed asked for, one line a run (ENG-W5JOIN, 12-23: J9's seeds 1 to 12 over several machines).
 *   npx tsx tools/engine/seedbots.ts <level> <seeds, 1-12 or 1,4,7> [bot,bot]
 * Every bot of the cast on every setting it plays. The last line is the count: runs done of runs asked, how many passed; ends 1 on one that did not,
 * or that could not be run. Read a run that did not pass on the tier bar of its level's own test, never by this count alone.
 */
import { execFileSync } from 'node:child_process';
import '../../src/game/headlessDom.ts';
import { CAST_BOTS, castRun } from '../inspect/castBots.ts';

const [id, seedArg, botArg] = process.argv.slice(2);
if (!id || !seedArg) { console.error('npx tsx tools/engine/seedbots.ts <level> <1-12 or 1,4,7> [bot,bot]'); process.exit(2); }
const seeds = seedArg.split(',').flatMap((s) => { const [a, b] = s.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const cast = CAST_BOTS as Record<string, Record<string, unknown>>, bots = botArg ? botArg.split(',') : Object.keys(cast);
for (const b of bots) if (!cast[b]) { console.error(`no bot '${b}': ${Object.keys(cast).join(', ')}`); process.exit(2); }
const asked = bots.flatMap((bot) => Object.keys(cast[bot]).flatMap((setting) => seeds.map((seed) => ({ bot, setting, seed }))));
console.log(`${id} on ${execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}: ${asked.length} runs (${bots.join(', ')}; seeds ${seedArg})`);
let done = 0, passed = 0;
for (const q of asked) {
  const at = `${q.bot} ${q.setting} ${q.seed}`;
  try {
    const r = castRun(q.bot, q.setting as 'normal' | 'easy', id, q.seed);
    done++;
    if (r.pass) passed++;
    console.log(`${r.pass ? 'pass' : 'NOT '} ${at}: ${r.end}, ${Math.round(r.time)} s, ${r.hits} hearts, ${r.lives} lives, ${r.rescues} rescues`);
  } catch (e) { console.log(`ERROR ${at}: ${String((e as Error).message).slice(0, 200)}`); }
}
console.log(`== ${id}: ${done} of ${asked.length} runs done, ${passed} passed, ${asked.length - passed} not`);
process.exit(passed === asked.length ? 0 : 1);
