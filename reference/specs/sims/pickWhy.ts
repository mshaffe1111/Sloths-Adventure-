// ENG-ROUTE job 2 probe: eraRoll.pickRoute's two variants on a dumped stage (quick, and with the pickups), and which it uses
import '../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { pickRoute } from '../../../tools/inspect/eraRoll.ts';
import { withGoals } from '../../../src/game/goals.ts';
const st = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const P = pickRoute(st.config.objectiveType, withGoals({ ...st }) as never) as any;
const all = (st.collectibles ?? []).filter((c: any) => c.type === 'flower' || c.type === 'leaf').length;
const v = (r: any) => `time ${r.time.toFixed(1)} s, beats/min ${r.perMin.toFixed(2)}, traced ${r.route.traced}, presumed ${r.route.presumedHops}, glides ${r.route.segs.filter((g: any) => g.kind === 'glide').length}`;
console.log(`quick: ${v(P.quick)}`);
console.log(`used: ${P.used === P.quick ? 'QUICK' : 'PICKUPS ' + v(P.used)} (pickups ${all})`);
import { findRoute } from '../../../tools/inspect/route.ts';
import { sampleRoute } from '../../../tools/inspect/beats.ts';
import { findBeats } from '../../../tools/inspect/beats.ts';
{
  const pick = st.collectibles.filter((c: any) => c.type === 'flower' || c.type === 'leaf').map((c: any) => ({ x: c.x, y: c.y })).sort((a: any, b: any) => a.x - b.x);
  const R = findRoute(st, pick);
  const br = findBeats(st, R, sampleRoute(R));
  const beats = br.beats.reduce((s: number, b: any) => s + b.count, 0);
  console.log(`pickups variant (route + beats only): moves ${R.segs.length}, traced ${R.traced}, skipped stops ${R.skippedStops}, beat time ${br.total.toFixed(1)} s, beats ${beats}, beats/min ${(beats / br.total * 60).toFixed(2)}, glides ${R.segs.filter((g: any) => g.kind === 'glide').length}`);
  fs.writeFileSync(process.argv[3], R.segs.map((g: any) => `${g.kind} ${Math.round(g.x0)},${g.y0}->${Math.round(g.x1)},${g.y1} ${g.dt.toFixed(2)}`).join('\n'));
}
