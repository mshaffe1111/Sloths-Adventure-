// ENG-ROUTE job 2 probe: every move of the used route (and its beats' times) on a dumped stage, one per line
import '../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { pickRoute } from '../../../tools/inspect/eraRoll.ts';
import { withGoals } from '../../../src/game/goals.ts';
const st = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const R = pickRoute(st.config.objectiveType, withGoals({ ...st }) as never).used;
let t = 0;
for (const g of R.route.segs as any[]) { console.log(`${t.toFixed(2)} ${g.kind} ${Math.round(g.x0)},${g.y0}->${Math.round(g.x1)},${g.y1} ${g.dt.toFixed(2)}s`); t += g.dt; }
