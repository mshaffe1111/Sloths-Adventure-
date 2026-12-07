/**
 * The giants' counts over a stage's seeds, every cast bot on its settings (ENG-THUMB 12-07): for each run, what every walking giant
 * (a 'gait' piece's bodies) heard and did: misses (he moved while it listened), spared (a miss that took nothing), stamps, feet on
 * him, knocks; with the run's end, rescues and harms. One JSON line a run with any count, then one line a bot and setting, then the
 * total. No stage is named here: it is handed one.
 *   npx tsx tools/engine/runs/giantMisses.ts --stage 3-3 --seeds 1-40 [--bots kid,adult,child,middle,expert] [--setting both]
 */
import '../../../src/game/headlessDom.ts';
import { firstTimer } from '../../inspect/firsttimer.ts';
import { CAST_BOTS } from '../../inspect/castBots.ts';
import type { RealPlay } from '../../../src/game/realPlay.ts';

type Body = { s: { misses: number; sparedN: number; stamps: number }; trod: number };
type Gait = { kind: string; runs: Body[]; knocks: unknown[] };
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const stage = arg('--stage')!;
const [a, b] = (arg('--seeds') ?? '1-40').split('-').map(Number);
const bots = (arg('--bots') ?? 'kid,adult,child,middle,expert').split(',');
const want = arg('--setting') ?? 'both';
const total = { runs: 0, misses: 0, spared: 0, stamps: 0, trod: 0, knocks: 0, notShrine: 0, rescues: 0, harms: 0 };
for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
  const who = CAST_BOTS[bot][setting];
  if (!who || (want !== 'both' && want !== setting)) continue;
  const sum = { runs: 0, misses: 0, spared: 0, stamps: 0, trod: 0, knocks: 0, notShrine: 0, rescues: 0, harms: 0 };
  for (let seed = a; seed <= (b ?? a); seed++) {
    let pieces: Gait[] = [];
    const r = firstTimer(stage, seed, who, { cap: 1200, dotSetting: true, onFrame(sim: RealPlay) { pieces = ((sim.e as unknown as { pieces?: Gait[] }).pieces ?? []).filter((q) => q.kind === 'gait'); } });
    const bodies = pieces.flatMap((q) => q.runs);
    const row = {
      misses: bodies.reduce((n, x) => n + x.s.misses, 0), spared: bodies.reduce((n, x) => n + x.s.sparedN, 0), stamps: bodies.reduce((n, x) => n + x.s.stamps, 0),
      trod: bodies.reduce((n, x) => n + x.trod, 0), knocks: pieces.reduce((n, q) => n + q.knocks.length, 0), notShrine: +(r.end !== 'shrine'), rescues: r.rescues, harms: r.harms.length,
    };
    sum.runs++;
    for (const k of Object.keys(row) as Array<keyof typeof row>) sum[k] += row[k];
    if (Object.values(row).some(Boolean)) console.log(JSON.stringify({ bot, setting, seed, ...row, byBody: bodies.map((x) => x.s.misses), time: r.time }));
  }
  for (const k of Object.keys(sum) as Array<keyof typeof sum>) total[k] += sum[k];
  console.log(`${bot.padEnd(6)} ${setting.padEnd(6)} ${JSON.stringify(sum)}`);
}
console.log(`TOTAL ${stage} seeds ${a}-${b ?? a}: ${JSON.stringify(total)}`);
