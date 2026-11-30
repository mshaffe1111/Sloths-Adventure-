// KIT-W3a box aa (R-165.623): on 3-1's REAL row, per roll: the brick laid at A, at each R and at E, and at T and W; where each teach line is
// SAID (pipeline tipReach: route px) against its beat's first rim, read from the BUILT platforms (level.md rule 27; droptip.mts's method:
// a leg's entry shelf is the platform under leg.entry, its rim the route px where he leaves it). still: before T's first rim (the first
// stop). drop: at or past T's rim. puff: 800+ px before W's first puff drop (W's first shelf's rim). Usage: SEEDS=1,..,8 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { tipReach } from '../../../../src/game/gen2/pipeline.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
let rolls = 0, aOk = 0, reOk = 0, puff800 = 0, stillOk = 0, dropOk = 0;
const puffD: number[] = [];
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d); rolls++;
  const secs = st.gen2.sections as any[], legs = st.gen2.tower?.route?.legs ?? [], nodes = st.gen2.graph.nodes as any[];
  const jobOf = (s: any) => nodes.find((n) => n.id === s.node)?.job ?? '?';
  const by = (j: string) => secs.filter((s) => jobOf(s) === j).map((s) => s.template);
  const A = by('arrive'), R = by('rest'), E = by('exit');
  if (A.length === 1 && A[0] === 'w3-arrive-3-1') aOk++;
  if (![...R, ...E].includes('w3-arrive-3-1') && [...R, ...E].every((t) => t === 'w3-ledge')) reOk++;
  const rimOf = (i: number) => {
    const g = legs[i]; if (!g) return NaN;
    const a = st.platforms.find((p: any) => p.x - 2 <= g.entry.x && g.entry.x <= p.x + p.width + 2 && Math.abs(p.y - g.entry.y) < 60);
    if (!a) return NaN;
    return g.s0 + Math.abs(g.entry.x - (g.exit.x < g.entry.x ? a.x : a.x + a.width));
  };
  const ti = secs.findIndex((s) => jobOf(s) === 'teach'), wi = secs.findIndex((s) => jobOf(s) === 'twist');
  const tRim = rimOf(ti), wRim = rimOf(wi);
  const Rq = tipReach(st), at = (id: string) => Rq.find((r) => r.what === id)?.at ?? NaN;
  const sStill = at('3-1.teach.still'), sDrop = at('3-1.teach.drop'), sPuff = at('3-1.teach.puff');
  // (box aa, the lead's ruling (2): the drop line's thing is T's first SOFT drop after it: the next section's first rim; and (3): the
  // combine's shelves and thorned gaps on its own storey, built)
  const nRim = rimOf(ti + 1);
  const ci = secs.findIndex((s) => jobOf(s) === 'combine'), cg = legs[ci], cs = secs[ci];
  const cTop = cg ? Math.min(cg.entry.y, cg.exit.y) - 60 : NaN, cBot = cg ? Math.max(cg.entry.y, cg.exit.y) + 200 : NaN;
  const inC = (st.platforms as any[]).filter((p) => cs && p.x >= cs.x0 - 1 && p.x + p.width <= cs.x1 + 1 && p.y >= cTop && p.y <= cBot);
  console.log(`DROPC ${d} ${seed}: still said r${Math.round(sStill)}, drop said r${Math.round(sDrop)} (gap ${Math.round(sDrop - sStill)}); next section ${secs[ti + 1]?.template} first rim r${Math.round(nRim)} (drop to it ${Math.round(nRim - sDrop)}) | COMBINE ${cs?.template}: shelves ${inC.filter((p) => !p.pit).length}, thorned gaps ${inC.filter((p) => p.pit === 'hurt' && p.floorArt === 'w3-thorn').length}, moss gaps ${inC.filter((p) => p.pit === 'hurt' && p.floorArt === 'w3-moss').length}`);
  if (tRim - sStill > 0) stillOk++;
  if (sDrop >= tRim - 5) dropOk++;
  if (wRim - sPuff >= 800) puff800++;
  puffD.push(Math.round(wRim - sPuff));
  console.log(`TEACHAT ${d} ${seed}: A ${A.join(',')} | R ${R.join(',')} | E ${E.join(',')} | T ${secs[ti]?.template} rim r${Math.round(tRim)} | W ${secs[wi]?.template} rim r${Math.round(wRim)} | still said r${Math.round(sStill)} (rim-said ${Math.round(tRim - sStill)}) | drop said r${Math.round(sDrop)} (said-rim ${Math.round(sDrop - tRim)}) | puff said r${Math.round(sPuff)} (W rim - said ${Math.round(wRim - sPuff)})`);
}
console.log(`TEACHAT COUNTS: ${rolls} rolls; A = w3-arrive-3-1 alone ${aOk}/${rolls}; every R and E the shared w3-ledge ${reOk}/${rolls}; still said before T's rim ${stillOk}/${rolls}; drop said at or past T's rim ${dropOk}/${rolls}; puff said 800+ px before W's first rim ${puff800}/${rolls} (W rim - said: ${puffD.join(', ')})`);
