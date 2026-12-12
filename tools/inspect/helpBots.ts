/**
 * The bots on 3-9's want toys (ENG-39B; src/game/direct/pangolinHarness.ts 3-79, salamanderHarness.ts 3-78): castBots' tier bots and the
 * first-timer (castRun), both settings, on the real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). One
 * JSON line a run: its end, time, lives, hits by cause, how often he was PUT PAST a puzzle room (0 here, or the run fails), the led little
 * ones met and home. A run passes when castRun passes, nothing put him past a room, no animal of the toy hit him, and every led one is home. Then a summary, each bot and setting PASS or FAIL,
 * and EXIT 1 on any FAIL.
 *   npx tsx tools/inspect/helpBots.ts --toy 3-79 [--seeds 1-12] [--bots kid,adult] [--off jumpRoll]   (--off: that skill off, the planted run)
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { SKILLS, firstTimer } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
import { SALAMANDER_TOY, salamanderToyLayout } from '../../src/game/direct/salamanderHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
const off = arg('--off');
if (off) {
  if (!(off in SKILLS)) throw new Error(`no skill ${off}`);
  (SKILLS as unknown as Record<string, boolean>)[off] = false;
}
const TOYS: Record<string, { layout: (s: Setting) => DirectLayout; hurts: string[]; leads?: number; gives?: number }> = {
  [PANGOLIN_TOY]: { layout: pangolinToyLayout, hurts: ['foe:pangolinMum'], gives: 1 },
  [SALAMANDER_TOY]: { layout: salamanderToyLayout, hurts: [], leads: 1 },
};
const id = arg('--toy') ?? PANGOLIN_TOY;
// (--nomum: 3-79 without her body, the carry alone, before the want kit's runner holds her)
if (process.argv.includes('--nomum')) TOYS[PANGOLIN_TOY] = { layout: (s) => pangolinToyLayout(s, { mum: false }), hurts: [], gives: 1 };
const toy = TOYS[id];
if (!toy) throw new Error(`no want toy ${id} (${Object.keys(TOYS).join(', ')})`);
DIRECT_LEVELS[id] = { id, layouts: [{ normal: toy.layout('normal'), easy: toy.layout('easy') }] };
let fails = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    const who = CAST_BOTS[bot]?.[setting];
    if (!who) continue;
    let ok = 0;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      const putPast = firstTimer(id, seed, who, { cap: 1200, dotSetting: true }).puzzles.length;
      const hit = toy.hurts.reduce((n, k) => n + (r.hitBy[k] ?? 0), 0);
      const ledHome = r.leads?.home ?? 0;
      const pass = r.pass && putPast === 0 && hit === 0 && ledHome >= (toy.leads ?? 0) && (r.gives?.done ?? 0) >= (toy.gives ?? 0);
      if (pass) ok++;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass, time: +r.time.toFixed(1), lives: r.lives, hits: r.hits, hitBy: r.hitBy, rescues: r.rescues, putPast, ...(toy.leads ? { leads: r.leads ?? null } : {}), ...(toy.gives ? { gives: r.gives ?? null } : {}), stuck: r.stuck }));
    }
    const line = `${bot} ${setting}: ${ok}/${seeds.length} ${ok === seeds.length ? 'PASS' : 'FAIL'}`;
    if (ok !== seeds.length) fails++;
    console.log(line);
  }
});
console.log(`want toy ${id}, ${off ? `skill ${off} OFF (planted)` : 'every skill on'}: ${fails} bot/setting lines FAIL`);
process.exitCode = fails ? 1 : 0;
