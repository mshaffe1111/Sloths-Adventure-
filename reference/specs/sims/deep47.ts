// ENG-ROUTE job 2 probe (a designer sim): on stages with a deepFall (w4Play.ts deepFall), any route move down deeper than it
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { withGoals } from '../../../src/game/goals.ts';
import { pickRoute } from '../../../tools/inspect/eraRoll.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
for (const c of generateAllLevels()) for (const set of ['normal', 'easy'] as const) {
  setDifficulty(set);
  let st: any;
  try { st = new RealPlay(c.id, 1).stage; } catch { continue; }
  if (st.deepFall === undefined) continue;
  const R = pickRoute(st.config.objectiveType, withGoals({ ...st }) as never).used.route;
  const deep = R.segs.filter((g: any) => g.y1 - g.y0 >= st.deepFall);
  console.log(`${c.id} ${set}: deepFall ${st.deepFall}, route ${R.traced}, ${R.segs.length} moves; deeper than it: ${deep.length}${deep.length ? ' ' + deep.slice(0, 6).map((g: any) => `${g.kind} ${Math.round(g.x0)},${g.y0}->${Math.round(g.x1)},${g.y1}${g.note ? ' (' + g.note + ')' : ''}`).join(' | ') : ''}`);
}
