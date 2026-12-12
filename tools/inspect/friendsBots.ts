/**
 * The bots on the friends' toy (ENG-39C; src/game/direct/friendsHarness.ts: 3-77, the outflow parade and the friends' chimney): castBots'
 * tier bots and the first-timer (castRun), both settings, on the real engine, the toy found by id while the run lasts (realPlay.ts
 * withFixtureConfig). One JSON line a run: its end, time, hits, lives, the want moves, the chimney (FTRun.friends: pieces landed, pieces
 * he USED, his longest stand at a piece not come). Then each bot and setting PASS or FAIL, and EXIT 1 on any FAIL. A run passes when
 * castBots' row does (the door, no rescue: never put past the chimney), every want on the toy was calmed, every piece of the chimney
 * landed AND was used (stood on, hung on), and he never stood more than FRIENDS_WAIT s at a piece not come.
 *   npx tsx tools/inspect/friendsBots.ts [--seeds 1-12] [--bots kid,adult] [--off] [--plant never[:steps|:root|:light]]
 *   --off: SKILLS.friends off (he never waits). --plant never:<kind>: that piece of the chimney on a want nobody calms, laid past the
 *   guard (a piece that never comes): every run must FAIL, no bot getting up without it (a rescue is a FAIL)
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { SKILLS } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { FRIENDS_TOY, friendsChimney, friendsToyLayout } from '../../src/game/direct/friendsHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';

/** the 2 s rule (the lead's brief): never more than this standing at a step whose friend has not come */
const FRIENDS_WAIT = 2;
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
if (process.argv.includes('--off')) (SKILLS as { friends: boolean }).friends = false;
const plant = arg('--plant');
const id = FRIENDS_TOY;
const layout = (s: Setting) => {
  if (!plant?.startsWith('never')) return friendsToyLayout(s);
  // (the plant: that piece (steps, root or light; `never` alone: the root) on a Wire that names the bat's want for the guard and is never
  //  on as laid: it never comes, and he must not get up without it)
  const kind = plant.split(':')[1] ?? 'root';
  const L = friendsToyLayout(s);
  for (const beat of L.beats) if (beat.friends) beat.friends = { ...friendsChimney(s), pieces: friendsChimney(s).pieces.map((p) => (p.kind === kind ? { ...p, on: { all: ['want:bat', { not: 'want:bat' }] } } : p)) };
  return L;
};
DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
const pieces = friendsChimney('normal').pieces.length;
const wantsOnToy = friendsToyLayout('normal').beats.flatMap((q) => q.wants ?? []).length;
let fails = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot]?.[setting]) continue;
    let ok = 0;
    for (const seed of seeds) {
      const r = castRun(bot, setting, id, seed);
      const w = r.wants ?? { hangs: 0, sits: 0, dodges: 0, calmed: 0 };
      const f = r.friends ?? { landed: 0, used: 0, longest: 0 };
      const pass = r.pass && w.calmed === wantsOnToy && f.landed === pieces && f.used === pieces && f.longest <= FRIENDS_WAIT;
      if (pass) ok++;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass, time: +r.time.toFixed(1), hits: r.hits, lives: r.lives, hitBy: r.hitBy, rescues: r.rescues, wants: w, friends: f, stuck: r.stuck, ...(r.error ? { error: r.error } : {}) }));
    }
    const line = `${bot} ${setting}: ${ok}/${seeds.length} ${ok === seeds.length ? 'PASS' : 'FAIL'}`;
    if (ok !== seeds.length) fails++;
    console.log(line);
  }
});
console.log(`friends toy ${id}, skill ${SKILLS.friends ? 'on' : 'OFF'}${plant ? `, plant '${plant}'` : ''}: ${fails} bot/setting lines FAIL`);
process.exitCode = fails ? 1 : 0;
