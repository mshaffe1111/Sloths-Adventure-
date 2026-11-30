// KIT-W3a box ab (R-165.623 step 2): on 3-1's REAL row, per roll: the brick laid at D (the section directly before W, the twist), its
// node code, its pieces (key, built x/y/width) and each piece's route px (routeAt) against W's first rim (teachat.mts's rimOf: the
// platform under W's leg entry, its far rim): which bricks need a 3-1 copy with the puff socket, and how far before W each piece sits.
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { routeAt } from '../../../../src/game/gen2/tower.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const bricks = new Map<string, number>();
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d);
  const secs = st.gen2.sections as any[], route = st.gen2.tower?.route, legs = route?.legs ?? [], nodes = st.gen2.graph.nodes as any[];
  const node = (s: any) => nodes.find((n) => n.id === s.node);
  const wi = secs.findIndex((s) => node(s)?.job === 'twist'), di = wi - 1, D = secs[di];
  const g = legs[wi];
  const a = g && st.platforms.find((p: any) => p.x - 2 <= g.entry.x && g.entry.x <= p.x + p.width + 2 && Math.abs(p.y - g.entry.y) < 60);
  const wRim = a ? g.s0 + Math.abs(g.entry.x - (g.exit.x < g.entry.x ? a.x : a.x + a.width)) : NaN;
  bricks.set(D?.template, (bricks.get(D?.template) ?? 0) + 1);
  const ps = (D?.pieces ?? []).map((p: any) => `${p.key}@x${Math.round(p.platform.x)},y${Math.round(p.platform.y)},w${Math.round(p.platform.width)}:r${Math.round(routeAt(route, p.platform.x + p.platform.width / 2, p.platform.y))}(W-${Math.round(wRim - routeAt(route, p.platform.x + p.platform.width / 2, p.platform.y))})`);
  console.log(`DSEC ${d} ${seed}: D=${D?.template} node ${node(D)?.job}/${node(D)?.code ?? ''} leg r${Math.round(legs[di]?.s0)} | W=${secs[wi]?.template} rim r${Math.round(wRim)} | ${ps.join(' ')}`);
}
console.log(`DSEC COUNTS: bricks at D: ${[...bricks].map(([k, v]) => `${k} ${v}`).join(', ')}`);
