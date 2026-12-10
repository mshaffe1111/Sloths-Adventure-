// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_CHILD, FT_MIDDLE, FT_EXPERT, FT_KID, FT_ADULT } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
const who = { child: FT_CHILD, middle: FT_MIDDLE, expert: FT_EXPERT, kid: FT_KID, adult: FT_ADULT }[process.argv[2]]; const s = process.argv[3]; const seed = Number(process.argv[4]);
setDifficulty(s); let f = 0, lastx = 0, stuckAt = 0, stuckFrom = 0; const jumps: string[] = [];
const r = firstTimer('3-5', seed, { ...who, setting: s }, { cap: 900, onFrame: (sim) => { f++; const x = sim.p.x; if (Math.abs(x - lastx) > 150) jumps.push(`${(f/30).toFixed(0)}s ${Math.round(lastx)}->${Math.round(x)}`); lastx = x; } });
console.log(process.argv.slice(2).join(' '), r.end, r.time.toFixed(0), 'rescues', r.rescues, 'jumps', jumps.join(' | '));
