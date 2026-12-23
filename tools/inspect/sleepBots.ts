/**
 * The bots on the night blooms' toy (ENG-W8SLEEP; src/game/direct/sleepHarness.ts, a room of three): castBots' five bots (castRun) on the real
 * engine, both settings, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). A run PASSES when it reaches the door with no
 * rescue, which on this row he only can by sleeping at all three. One JSON line a run, then a summary.
 *   npx tsx tools/inspect/sleepBots.ts [--seeds 1-12] [--bots kid,adult] [--input fake|touch|pad] [--portrait]
 *   npx tsx tools/inspect/sleepBots.ts --stuck    THE NEVER-STUCK COUNT: put down on every floor he can get to, every STEP px, with none, one, two or all
 *                                                three of the blooms slept by, does he get to the door
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { castRun, CAST_BOTS, type CastInput, type CastRun } from './castBots.ts';
import { firstTimer } from './firsttimer.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SLEEP_ROW as T, SLEEP_TOY, sleepToyLayout } from '../../src/game/direct/sleepHarness.ts';
import type { SleepPiece } from '../../src/game/pieces/sleepPiece.ts';

/** fn with the toy in the game */
export function onSleepToy<X>(fn: () => X): X {
  DIRECT_LEVELS[SLEEP_TOY] = { id: SLEEP_TOY, layouts: [{ normal: sleepToyLayout('normal'), easy: sleepToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(SLEEP_TOY), fn); } finally { delete DIRECT_LEVELS[SLEEP_TOY]; }
}
export const sleepRun = (bot: string, setting: 'normal' | 'easy', seed: number, input: CastInput = 'fake', portrait = false): CastRun => castRun(bot, setting, SLEEP_TOY, seed, input, portrait);

/** px between two places the never-stuck count puts him down at */
const STEP = 60;
export interface Put { slept: number; x: number; y: number; ok: boolean; end: string; time: number; at: string; why: string }
/** every place he can stand with `slept` blooms behind him: the floors up to the far wall of the next gap (all of them once every bloom is done), and the lights he has */
export function places(slept: number, step = STEP): Array<{ x: number; y: number }> {
  const L = sleepToyLayout('normal'), far = [T.edge1 + T.gap, T.edge2 + T.gap, T.wall, T.width][slept], out: Array<{ x: number; y: number }> = [];
  for (const f of L.beats.flatMap((b) => b.floors ?? [])) for (let x = f.x0 + 24; x <= Math.min(f.x1, far) - 24; x += step) if (x < T.exit - 60) out.push({ x, y: f.y });
  L.beats.flatMap((b) => b.nightBlooms ?? []).slice(0, slept).forEach((r) => r.wakes.forEach((w) => out.push({ x: w.x, y: w.y })));
  return out;
}
/** put down at (x, y) with `slept` blooms slept by, can this bot get to the door by himself */
export function fromHere(bot: string, setting: 'normal' | 'easy', slept: number, x: number, y: number, seed = 2): Put {
  let put = false, at = '';
  const r = firstTimer(SLEEP_TOY, seed, CAST_BOTS[bot][setting]!, {
    cap: 240, dotSetting: true,
    onFrame: (sim) => {
      at = `${Math.round(sim.p.x)},${Math.round(sim.p.y)}`;
      if (put) return;
      put = true;
      const piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sleep') as unknown as SleepPiece;
      piece.rows.slice(0, slept).forEach((l, k) => { Object.assign(piece.runs[k], { phase: 'done', t: 9, dark: 0, eyes: 0, lit: l.wakes.length }); for (const id of l.boughs) sim.platforms.find((q) => q.id === id)!.broken = false; });
      sim.stand(x, y);
    },
  });
  return { slept, x, y, ok: r.end === 'shrine' && r.rescues === 0, end: r.end, time: Math.round(r.time), at, why: r.rescueWhat?.join('; ') ?? '' };
}
export function neverStuck(bot: string, setting: 'normal' | 'easy', step = STEP): Put[] {
  return [0, 1, 2, 3].flatMap((n) => places(n, step).map((q) => fromHere(bot, setting, n, q.x, q.y)));
}

function main() {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number), bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(',');
  const input = (arg('--input') ?? 'fake') as CastInput, portrait = process.argv.includes('--portrait');
  let lines = 0, passes = 0;
  if (process.argv.includes('--stuck')) {
    onSleepToy(() => {
      for (const bot of (arg('--bots') ?? 'kid,expert').split(',')) for (const setting of ['normal', 'easy'] as const) {
        if (!CAST_BOTS[bot][setting]) continue;
        const all = neverStuck(bot, setting), bad = all.filter((q) => !q.ok);
        lines += all.length; passes += all.length - bad.length;
        console.log(`${bot} ${setting}: ${bad.length} stuck of ${all.length} places (${[0, 1, 2, 3].map((n) => `${n} slept ${all.filter((q) => q.slept === n).length}`).join(', ')}), the longest way home ${Math.max(...all.map((q) => q.time))} s`);
        for (const q of bad) console.log(`  STUCK: ${JSON.stringify(q)}`);
      }
    });
    console.log(`never stuck: ${lines - passes} of ${lines}`);
    process.exit(passes === lines ? 0 : 1);
  }
  onSleepToy(() => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      if (!CAST_BOTS[bot][setting]) continue;
      const runs: CastRun[] = [];
      for (let seed = a; seed <= (b ?? a); seed++) {
        const r = sleepRun(bot, setting, seed, input, portrait);
        runs.push(r); lines++; if (r.pass && !r.rescues) passes++;
        console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: Math.round(r.time), rescues: r.rescues, stuck: r.stuck, lives: r.lives }));
      }
      console.log(`${bot} ${setting}: ${runs.filter((r) => r.pass && !r.rescues).length}/${runs.length}, rescues ${runs.reduce((x, r) => x + r.rescues, 0)}, stuck notes ${runs.reduce((x, r) => x + r.stuck.length, 0)}, times ${runs.map((r) => Math.round(r.time)).join(',')} s`);
    }
  });
  console.log(`sleepBots: ${passes}/${lines} to the door with no rescue`);
  process.exit(passes === lines ? 0 : 1);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
