/**
 * 6-3's bots over part of the level (DIRECT-63): he starts at the flag nearest before `--from` and plays on to the exit, the level as laid.
 *   npx tsx tools/engine/d63bots.ts --from 15900 [--bots kid,adult,child,middle,expert] [--setting normal|easy] [--seeds 1-6] [--cap 240]
 * One line a run: seconds, tries lost (hearts, falls, put-backs) and where. Then the medians.
 */
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { CAST_BOTS } from '../inspect/castBots.ts';
import { firstTimer } from '../inspect/firsttimer.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const from = Number(arg('--from') ?? 0), setting = (arg('--setting') ?? 'normal') as 'normal' | 'easy', cap = Number(arg('--cap') ?? 240);
const [a, b] = (arg('--seeds') ?? '1-6').split('-').map(Number);
const L = DIRECT_LEVELS['6-3'], whole = L.layouts[0];
if (from > 0) {
  const moved = (s: 'normal' | 'easy') => { const w = whole[s], x = s === 'easy' ? from * (w.width / whole.normal.width) : from, f = w.beats.flatMap((q) => q.flags ?? []).filter((q) => q.x <= x).pop() ?? w.spawn; return { ...w, spawn: { x: f.x + 60, floor: f.floor } }; };
  DIRECT_LEVELS['6-3'] = { ...L, layouts: [{ normal: moved('normal'), easy: moved('easy') }] };
}
const med = (q: number[]) => [...q].sort((p, r) => p - r)[Math.floor(q.length / 2)];
for (const bot of (arg('--bots') ?? 'kid,adult,child,middle,expert').split(',')) {
  const who = CAST_BOTS[bot]?.[setting];
  if (!who) continue;
  const times: number[] = [], tries: number[] = [];
  for (let seed = a; seed <= (b ?? a); seed++) {
    const r = firstTimer('6-3', seed, who, { cap, dotSetting: true, realInput: true, taps: true });
    const at = [...r.harms.map((h) => `${h.kind}:${h.cause}@${Math.round((h as { x?: number }).x ?? 0)}`)], back = r.softFallXs.map(Math.round), lost = Math.max(r.harms.length, back.length);
    times.push(Math.round(r.time)); tries.push(lost);
    console.log(bot, setting, seed, r.end, `${Math.round(r.time)} s`, `tries ${lost}`, `back ${back.join(' ') || '-'}`, at.length ? at.join(' ') : '', r.rescues ? `LIFTED ON ${r.rescues} at ${JSON.stringify(r.rescueXs)}` : '');
  }
  console.log(`== ${bot} ${setting}: median ${med(times)} s, tries ${med(tries)} (${tries.join(' ')})`);
}
