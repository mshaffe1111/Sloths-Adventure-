/**
 * DIRECT-38: the planted run and the put-past count on 3-8 (from tools/inspect/beadBots.ts): castRun per bot, both settings.
 *   npx tsx reference/qa-reports/DIRECT-38/probes/planted38.ts [--seeds 1-2] [--off]   (--off: SKILLS.bead off: every line must FAIL)
 * Each run also counts the first-timer's put-pasts (puzzles passed over), as beadBots does: a put-past fails the run.
 */
import '../../../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from '../../../../tools/inspect/castBots.ts';
import { firstTimer, SKILLS } from '../../../../tools/inspect/firsttimer.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-2').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
if (process.argv.includes('--off')) (SKILLS as { bead: boolean }).bead = false;
let fails = 0, putPasts = 0;
for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
  const who = CAST_BOTS[bot]?.[setting];
  if (!who) continue;
  let ok = 0;
  for (const seed of seeds) {
    const r = castRun(bot, setting, '3-8', seed);
    const putPast = firstTimer('3-8', seed, who, { cap: 1200, dotSetting: true }).puzzles.length;
    putPasts += putPast;
    if (r.pass && putPast === 0) ok++;
    console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: +r.time.toFixed(1), rescues: r.rescues, putPast, beads: r.beads ?? null }));
  }
  if (ok !== seeds.length) fails++;
  console.log(`${bot} ${setting}: ${ok}/${seeds.length} ${ok === seeds.length ? 'PASS' : 'FAIL'}`);
}
console.log(`3-8, skill ${SKILLS.bead ? 'on' : 'OFF (planted)'}: ${fails} bot/setting lines FAIL; put-pasts ${putPasts}`);
