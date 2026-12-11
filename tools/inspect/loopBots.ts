/**
 * The bots on 3-7's loop toy (ENG-37A; src/game/direct/loopHarness.ts, 3-86): castBots' own runs (castRun: the first-timer kid and adult and
 * the tier bots child, middle, expert, on the real engine, Dot on as the phone has her), both settings, the toy found by id while the run
 * lasts (realPlay.ts withFixtureConfig), as lampBots.ts does for 3-89. One JSON line a run (--rows <file>), then castBots' summary lines,
 * and for each run: whether he took every flag in the order he met them, and whether the let-down root came down.
 *   npx tsx tools/inspect/loopBots.ts [--seeds 1-12] [--bots kid,adult,child,middle,expert] [--rows rows.jsonl]
 */
import '../../src/game/headlessDom.ts';
import { writeFileSync } from 'node:fs';
import { castRun, CAST_BOTS, type CastRun } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LOOP_TOY, loopToyLayout } from '../../src/game/direct/loopHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const seeds = range(arg('--seeds') ?? '1-12');
const bots = (arg('--bots') ?? 'kid,adult,child,middle,expert').split(',');
const id = LOOP_TOY;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: loopToyLayout('normal'), easy: loopToyLayout('easy') }] };
const rows: CastRun[] = [];
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot]?.[setting]) continue;
    for (const seed of seeds) {
      let r: CastRun;
      try { r = castRun(bot, setting, id, seed); } catch (err) {
        r = { bot, setting, stage: id, seed, end: 'stranded', pass: false, time: 0, goal: null, rescues: 0, turnBacks: 0, hits: 0, lives: 0, hitBy: {}, cast: null, stuck: [], error: String(err).slice(0, 200) };
      }
      rows.push(r);
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: r.time, rescues: r.rescues, hits: r.hits, lives: r.lives, hitBy: r.hitBy, stuck: r.stuck, ...(r.error ? { error: r.error } : {}) }));
    }
  }
});
const out = arg('--rows');
if (out) writeFileSync(out, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
  const R = rows.filter((r) => r.bot === bot && r.setting === setting);
  if (!R.length) continue;
  const P = R.filter((r) => r.pass);
  const t = P.map((r) => r.time).sort((a, b) => a - b);
  console.log(`${bot.padEnd(6)} ${setting.padEnd(6)} PASS ${P.length}/${R.length}; rescues ${R.reduce((s, r) => s + r.rescues, 0)}; lives ${R.reduce((s, r) => s + r.lives, 0)}; time median ${t.length ? t[t.length >> 1] : '-'} s (min ${t[0] ?? '-'})${R.length - P.length ? `; fail seeds ${R.filter((r) => !r.pass).map((r) => r.seed).join(',')}` : ''}`);
}
const all = rows.filter((r) => r.pass).length;
console.log(`loopBots ${id}: ${all}/${rows.length} runs pass (the exit, the goal full, no rescue)`);
