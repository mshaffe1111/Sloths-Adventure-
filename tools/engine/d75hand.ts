/**
 * The shared hand (tools/difficulty/hand.ts) over 7-5's three dark holes as laid (DIRECT-63): misses in 100 crossings and at which leap. A fall sets him back on the ledge he left, so the tries one
 * run costs are the sum over the leaps of miss / (1 - miss).
 *   npx tsx tools/engine/d75hand.ts [--setting normal|easy] [--n 200] [--who sure,ordinary,child] [--hole 0,1,2]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import * as hand from '../difficulty/hand.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const s = arg('--setting', 'normal') as 'normal' | 'easy', n = Number(arg('--n', '200'));
/* eslint-disable @typescript-eslint/no-explicit-any */
const H = hand as any;
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
setDifficulty(s);
for (const h of arg('--hole', '0,1,2').split(',').map(Number)) for (const who of arg('--who', 'sure,ordinary,child').split(',')) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
  const spots = MARKS_75[s].leaps[h], rest = MARKS_75[s].beats.find((b) => b.x0 <= spots[0].x && b.x1 > spots[0].x)?.fall === 'rest', sim: any = new RealPlay(HALL75_TOY, 1); sim.e.pricedFall = () => { sim.died = true; return true; };
  // (the whole hole in one go, as he meets it. `at`: the falls at each leap. Back at the flag, the whole counts again; back on his ledge, only that leap)
  const r = H.cross(sim, spots, who, s, n), falls = Object.values(r.at as Record<string, number>), miss = r.fell / n; let left = n, own = 0;
  for (const [k, f] of Object.entries(r.at as Record<string, number>).sort((a, b) => parseInt(a[0].replace(/\D/g, '')) - parseInt(b[0].replace(/\D/g, '')))) { void k; const q = f / left; own += q / (1 - Math.min(q, 0.95)); left -= f; }
  console.log(`${s} hole ${h + 1} ${who}: ${r.fell} of ${n} fall (${falls.join(' ')}) | tries lost a run ${(rest ? miss / (1 - Math.min(miss, 0.95)) : own).toFixed(2)}${rest ? ', a fall is back at the flag' : ', a fall is back on his ledge'} | ${H.say(r).split('; ').pop()}`);
});
