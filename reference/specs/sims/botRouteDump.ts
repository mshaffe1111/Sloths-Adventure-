// ENG-ROUTE job 2 probe: the bots' route (firsttimer.ts:2501's call) on a stage and layout, one move per line, and every block overBlock names on it
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { findRoute } from '../../../tools/inspect/route.ts';
const [id, seedS, set = 'normal'] = process.argv.slice(2);
setDifficulty(set as never);
const st = new RealPlay(id, Number(seedS)).stage as any;
for (const g of findRoute(st, [], { spurs: true }).segs as any[]) console.log(`${g.kind} ${Math.round(g.x0)},${g.y0}->${Math.round(g.x1)},${g.y1} ${g.dt.toFixed(2)}`);
