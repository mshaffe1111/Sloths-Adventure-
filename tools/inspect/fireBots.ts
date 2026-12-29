/**
 * THE BOTS ON THE GRAY 9-4, or 9-3's first half (ENG-W9FIRE; direct/level94.ts, level93.ts): castBots' five on the real engine, both settings, from the start to the door; each run one line's worth: did he get there with no rescue, how long, hearts, coals that had him.
 *   npx tsx tools/inspect/fireBots.ts [--seeds 1-8] [--bots kid,adult,child,middle,expert] [--level 93]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { onChairToy } from '../../src/game/direct/chairsToy.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { LEVEL_93, level93Layout } from '../../src/game/direct/level93.ts';
import { LEVEL_94, level94Layout } from '../../src/game/direct/level94.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
export const fireRun = (bot: string, set: Setting, seed: number, id = LEVEL_94, lay: (s: Setting) => DirectLayout = level94Layout) => onChairToy(id, lay, set, () => castRun(bot, set, id, seed));
if (process.argv[1]?.endsWith('fireBots.ts')) {
  const [a, b] = arg('--seeds', '1-8').split('-').map(Number); let runs = 0, passes = 0;
  for (const bot of arg('--bots', Object.keys(CAST_BOTS).join(',')).split(',')) for (const set of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot]?.[set]) continue;
    const times: number[] = [], bad: string[] = []; let lost = 0;
    for (let s = a; s <= (b ?? a); s++) { const r = arg('--level', '94') === '93' ? fireRun(bot, set, s, LEVEL_93, level93Layout) : fireRun(bot, set, s); runs++; lost += r.hits; if (r.pass) { passes++; times.push(Math.round(r.time)); } else bad.push(`${s}: ${r.end} ${r.time.toFixed(0)} s${r.rescueXs?.length ? ` rescued at ${r.rescueXs.join(',')}: ${r.rescueWhat?.join(' ; ').slice(0, 200)}` : ''}`); }
    console.log(`${bot} ${set}: ${times.length}/${(b ?? a) - a + 1} at the door, ${Math.min(...times)} to ${Math.max(...times)} s, hits ${lost}${bad.map((q) => `\n   ${q}`).join('')}`);
  }
  console.log(`fireBots: ${passes}/${runs} PASS`); process.exit(passes === runs ? 0 : 1);
}
