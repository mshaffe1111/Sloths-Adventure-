// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_CHILD, FT_MIDDLE, FT_EXPERT, FT_KID } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
const who = { child: FT_CHILD, middle: FT_MIDDLE, expert: FT_EXPERT, kid: FT_KID }[process.argv[2]];
const setting = process.argv[3] ?? 'normal';
const seeds = (process.argv[4] ?? '1-3').split('-').map(Number);
const per: Record<string, number> = {};
for (let seed = seeds[0]; seed <= (seeds[1] ?? seeds[0]); seed++) {
  setDifficulty(setting); let was = false; const mine: string[] = [];
  const r = firstTimer('3-5', seed, { ...who, setting }, { cap: 900, onFrame: (sim) => {
    const e = sim.e as any; const t = !!e.tangle;
    if (t && !was) { const rs = e.cast.railers; const i = rs.reduce((b, m, j) => Math.abs(m.s.x - e.player.x) < Math.abs(rs[b].s.x - e.player.x) ? j : b, 0); const k = `R${i + 1}`; per[k] = (per[k] ?? 0) + 1; mine.push(`${k}@${Math.round(e.player.x)}`); }
    was = t;
  } });
  console.log(seed, r.end, r.time.toFixed(1), mine.join(' '));
}
console.log('per head', JSON.stringify(per));
