/**
 * THE BOTS ON 7-3's ONE ROAD (ENG-W6LIGHTS, by the lead's order 12-23; direct/chairWallHarness.ts 'road'): castBots' five on the real engine, both settings, from the bird to the door: two carvings they go
 * into (pictureSkill.ts, played by ENG-W7DIG's pictureHand.ts) and the walls their own order makes (chairSkill.ts). One line a run: how long, where the time went, what a wrong chair cost. A run PASSES
 * when it is at the door with no rescue. The stage's clock stands while he is in a carving (castBots' time leaves it out): the time here is the whole one, both. The toy is found by id while the run lasts (realPlay.ts withFixtureConfig).
 *   --road 7-2 | 7-6: a whole level of World 7 (DIRECT-52's, DIRECT-58's). --input fake | touch | pad: how his presses reach the engine (castBots.ts)
 *   --road own: the last climb, both carvings first, and his own chair down to the door.
 *   --road channel: the first climb and the way down over water. A miss is a heart there.
 *   --road dig | dig-short | dig-second | dig-deep | dig-three: ENG-W7DIG's digs (7-6) and the halls that fall, in place of it.
 *   npx tsx tools/inspect/roadBots.ts [--road chairs] [--seeds 1-12] [--bots kid,adult,child,middle,expert] [--part 1/4] [--json]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS, type CastInput } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import type { DirectLayout } from '../../src/game/direct/lay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { CHAIR_WALL_TOY, chairWallLayout } from '../../src/game/direct/chairWallHarness.ts';
import { DIG_TOY, digHallLayout, isDig } from '../../src/game/direct/digHarness.ts';
import { layout72, WALL_TOY_72 } from '../../src/game/direct/level72.ts';
import { LEVEL_76, level76Layout } from '../../src/game/direct/level76.ts';
import { picturesOf } from './pictureSkill.ts';
import { climbsOf } from './climbSkill.ts';
import { chairsOf } from './chairSkill.ts';

/** whole levels in gray, by their number */
const WHOLE: Record<string, { id: string; lay: (s: 'normal' | 'easy') => DirectLayout }> = { '7-2': { id: WALL_TOY_72, lay: layout72 }, '7-6': { id: LEVEL_76, lay: level76Layout } };
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const [a, b] = arg('--seeds', '1-12').split('-').map(Number), seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i), bots = arg('--bots', Object.keys(CAST_BOTS).join(',')).split(','), [part, parts] = arg('--part', '1/1').split('/').map(Number), json = process.argv.includes('--json'), road = arg('--road', 'chairs'), chairs = road === 'chairs' || road === 'channel' || road === 'own', id = chairs ? CHAIR_WALL_TOY : WHOLE[road]?.id ?? DIG_TOY, input = arg('--input', 'fake') as CastInput;
if (!chairs && !WHOLE[road] && !isDig(road)) throw new Error(`no road '${road}'`);
const lay = (s: 'normal' | 'easy', seed: number) => (chairs ? chairWallLayout(s, road === 'channel' || road === 'own' ? road : 'road', undefined, seed) : WHOLE[road] ? WHOLE[road].lay(s) : digHallLayout(s, road, seed));
let runs = 0, passes = 0, j = 0;
for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
  if (!CAST_BOTS[bot]?.[setting] || j++ % parts !== part - 1) continue;
  const times: number[] = [], outs: number[] = [], fell: string[] = [], wrongs: number[] = [], bad: string[] = [];
  for (const seed of seeds) {
    // (each seed its own giants: the carvings' seed is the run's)
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal', seed), easy: lay('easy', seed) }] };
    const r = withFixtureConfig(threadFixtureLevel(id), () => castRun(bot, setting, id, seed, input)), P = picturesOf(), C = chairsOf(), K = climbsOf();
    const inside = P.reduce((t, q) => t + q.seconds, 0), whole = r.time + inside;
    runs++; if (r.pass) { passes++; times.push(Math.round(whole)); outs.push(P.filter((q) => !q.done).length); wrongs.push(C.wrong); fell.push(...C.fell); }
    const line = `${bot} ${setting} ${seed}: ${r.pass ? 'PASS' : `FAIL ${r.end}`} ${whole.toFixed(0)} s, ${r.time.toFixed(0)} of them outside; carvings ${P.map((q) => `${q.seconds.toFixed(0)}${q.done ? '' : '-'}`).join(' ') || 'none'}; climbs ${C.climbs}, falls ${C.falls}${C.falls ? ` (${C.fell.join('; ')})` : ''}, wrong ones ${C.wrong}${K.hops ? `; stones: hops ${K.hops}, missed ${K.missed}, the wrong one ${K.lured}` : ''}; rescues ${r.rescues}, put back ${r.putBacks?.length ?? 0}, hits ${r.hits}, lives ${r.lives}`;
    if (!r.pass) bad.push(`${line}${r.rescueWhat?.length ? ` | ${r.rescueWhat.map((w, i) => `x ${r.rescueXs?.[i]} ${w}`).join(' ; ').slice(0, 300)}` : ''}`);
    if (json) console.log(line);
  }
  times.sort((p, q) => p - q);
  console.log(`${bot.padEnd(6)} ${setting.padEnd(6)}: ${times.length}/${seeds.length} at the door${times.length ? `, ${times[0]} to ${times[times.length - 1]} s, middle ${times[times.length >> 1]} s; put out of a carving ${outs.reduce((p, q) => p + q, 0)} times in ${outs.filter((q) => q).length} runs, wrong chairs ${(wrongs.reduce((p, q) => p + q, 0) / wrongs.length).toFixed(1)} a run; falls ${fell.length}${fell.length ? `: ${[...new Set(fell)].map((q) => `${q} ${fell.filter((o) => o === q).length}`).sort().join(', ')}` : ''}` : ''}`);
  for (const l of bad.slice(0, 6)) console.log(`   ${l}`);
}
console.log(`roadBots seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${runs} PASS`);
process.exit(passes === runs ? 0 : 1);
