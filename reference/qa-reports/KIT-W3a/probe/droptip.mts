// KIT-W3a box k: 3-1.teach.drop on 3-1's own T (w3StillDark31, the tip on T's second shelf): where the ENGINE says it (pipeline tipReach:
// the first route step past its x with his feet in its band), against T's rim (the stop) and T's first soft drop (the first w3t-drops'
// first rim, as probe/tips.mts DROP). 3-1's draft config as probe/tips.mts, T swapped for the copy. Rule 6: said 800+ px before the drop.
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage, tipReach, tipMisses, rollErrors } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { routeAt } from '../../../../src/game/gen2/tower.ts';
import { W3_DOWN_TOWER, w3Arrive31, w3Drops, w3Ledge, w3Walk, w3StillDark31 } from '../../../../src/game/gen2/worlds/w3.ts';
const DRAFT = '3-1', CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E', CAP = 20;
const ALL = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];
if (readied !== DRAFT) readyDraft(DRAFT);
const k = LISTED[DRAFT].kit();
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const sections = [
  w3Arrive31,
  { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP },
  { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
  { ...w3Drops, id: 'w3t-drops', jobs: ALL, content: 'ground', maxPerStage: CAP },
  { ...w3Walk, id: 'w3t-walk', jobs: ALL, content: 'floating', maxPerStage: CAP },
  ...W3_DOWN_TOWER.map((t) => (t.id === 'w3-still-dark' ? w3StillDark31 : t)),
];
const config = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const archetype = ((config as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint');
const M = { ...k.manifest, sections, required: {}, graphs: { list: [{ id: 'w3t-3-1', archetype, code: CODE }], briefs: { [DRAFT]: { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['still'], deal, dealExact: true } }, maxPerStage: CAP } };
const kit = { ...k, manifest: M };
let ok = 0, n = 0;
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  // (a roll the tower refuses is named and passed: Easy 3's blind drop at x 521-663 is R-165.594 part (b)'s, ENG-ROOF-c)
  let st: any;
  try { st = buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }) as any; } catch (e) { console.log(`REFUSED ${d} ${seed}: ${(e as Error).message.slice(0, 220)}`); continue; }
  const route = st.gen2.tower?.route, secs = st.gen2.sections as any[];
  const ti = secs.findIndex((s) => s.template === 'w3-still-dark-3-1'), leg = route?.legs?.[ti];
  if (ti < 0 || !leg) { console.log(`${d} ${seed}: NO 3-1 T: ${secs.map((s) => s.template).join(' ')}`); n++; continue; }
  // (a built section carries no pieces: T's shelves are the platforms under its leg's entry (a) and exit (b))
  const on = (pt: { x: number; y: number }) => st.platforms.find((p: any) => p.x - 2 <= pt.x && pt.x <= p.x + p.width + 2 && Math.abs(p.y - pt.y) < 60);
  const a = on(leg.entry), b = on(leg.exit);
  const left = leg.exit.x < leg.entry.x;
  const rim = leg.s0 + Math.abs(leg.entry.x - (left ? a.x : a.x + a.width));
  const di = secs.findIndex((x: any) => x.template === 'w3t-drops'), dl = route.legs[di];
  const ds = dl && st.platforms.find((p: any) => p.x - 2 <= dl.entry.x && dl.entry.x <= p.x + p.width + 2 && Math.abs(p.y - dl.entry.y) < 60);
  const drop = dl && ds ? dl.s0 + Math.abs(dl.entry.x - (dl.exit.x < dl.entry.x ? ds.x : ds.x + ds.width)) : NaN;
  const R = tipReach(st), q = R.find((r) => r.what === '3-1.teach.drop'), s = R.find((r) => r.what === '3-1.teach.still');
  const h = (st.proto.hints ?? []).find((x: any) => x.text === "Then drop! Little drops don't hurt.");
  const said = q?.at ?? NaN, good = drop - said >= 800 && said >= rim - 5 && !!h?.teach;
  n++; if (good) ok++;
  const miss = tipMisses(st, M as never), errs = rollErrors(st.gen2);
  console.log(`DROPTIP ${d} ${seed}: T ${left ? 'LEFT' : 'RIGHT'} a x${Math.round(a.x)}-${Math.round(a.x + a.width)} b x${Math.round(b.x)}-${Math.round(b.x + b.width)}; tip x${q?.x} socket r${q?.socket} SAID r${said} (early ${q?.early}) teach ${!!h?.teach}; T rim r${Math.round(rim)} (said-rim ${Math.round(said - rim)}); first soft drop r${Math.round(drop)} (drop-said ${Math.round(drop - said)}); still said r${s?.at} (drop tip - still ${Math.round(said - (s?.at ?? NaN))} px); ${good ? 'OK' : 'BAD'}; tipMisses ${miss.length}${miss.length ? ' ' + miss.join('; ') : ''}; rollErrors ${errs.length}${errs.length ? ' ' + errs.slice(0, 3).join('; ') : ''}`);
}
console.log(`DROPTIP: ${ok}/${n} OK (said at or past T's rim, 800+ px before the first soft drop, a TEACH hint)`);
