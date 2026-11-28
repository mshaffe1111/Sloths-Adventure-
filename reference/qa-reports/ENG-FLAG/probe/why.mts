// ENG-FLAG: why a refused 3-1 roll's flag window has no spot. Per section in the over-long window: its pieces (main, type, width, y)
// and the zones over them. Usage: SEED=1 DIFF=normal npx tsx reference/qa-reports/ENG-FLAG/probe/why.mts
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { routeAt } from '../../../../src/game/gen2/tower.ts';
if (readied !== '3-1') readyDraft('3-1');
const seed = Number(process.env.SEED ?? 1), d = (process.env.DIFF ?? 'normal') as 'normal' | 'easy';
const st: any = buildStage('3-1', seed, d);
const T = st.gen2.tower, R = T.route;
console.log(`${d} ${seed}: flagMiss ${JSON.stringify(st.gen2.flagMiss ?? [])}`);
console.log(`flags: ${(st.checkpoints ?? []).map((c: any) => `${c.x},${c.y}@${Math.round(routeAt(R, c.x, c.y))}`).join(' ')}`);
console.log(`zones: ${(st.gen2.zones ?? st.zones ?? []).length}`);
for (const [k, q] of st.gen2.sections.entries()) {
  const g = R.legs[k];
  const own = st.platforms.filter((p: any) => p.x + p.width > q.x0 && p.x < q.x1 && p.y >= Math.min(g.entry.y, g.exit.y) - 400 && p.y <= Math.max(g.entry.y, g.exit.y) + 400);
  console.log(`${q.uid} ${q.template} s ${Math.round(g.s0)}-${Math.round(g.s0 + g.len)} x ${q.x0}-${q.x1} y ${g.entry.y}->${g.exit.y} room ${!!q.room} | ${own.filter((p: any) => p.type).map((p: any) => `${p.id}:${p.type}:${Math.round(p.width)}@${Math.round(p.y)}`).slice(0, 10).join(' ')}`);
}
