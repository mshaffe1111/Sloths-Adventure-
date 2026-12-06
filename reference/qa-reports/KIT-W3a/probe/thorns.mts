// KIT-W3a box k: THE KEEPER'S CONDITION (t-story 71d7c56b: "T has no thorns"): every drop of T's node lands clear of everything that hurts.
// 3-1's draft config as probe/tips.mts (box j's 16 rolls). For T (w3-still-dark, or ST31=1: the 3-1 copy w3-still-dark-3-1) and every
// w3t-drops in T's node, each LANDING piece (PlacedPiece.landing) and the fall column to it from the shelf before, against EVERY hurt
// source the built stage carries: proto.thorns (World 3's thorn vines: x +- reach, top to bud + below), platforms with pit 'hurt' (a hurt
// floor, the thorn bed), heartFalls with a y (a hurt floor's zone), every enemy, and any platform/prop whose art or kind names
// thorn/spike/bramble. PLANT=1 adds one of each kind on the first landing of T's first drop: each must be CAUGHT (D15: a tool is proven).
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import * as W3 from '../../../../src/game/gen2/worlds/w3.ts';
const { W3_DOWN_TOWER, w3Arrive31, w3Drops, w3Ledge, w3Walk } = W3;
const DRAFT = '3-1', CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E', CAP = 20;
const ALL = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];
if (readied !== DRAFT) readyDraft(DRAFT);
const k = LISTED[DRAFT].kit();
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const st31 = (W3 as Record<string, unknown>).w3StillDark31;
if (process.env.ST31 && !st31) throw new Error('ST31=1 but w3.ts exports no w3StillDark31');
const tower = process.env.ST31 ? W3_DOWN_TOWER.map((t) => (t.id === 'w3-still-dark' ? st31 : t)) : W3_DOWN_TOWER;
const sections = [
  w3Arrive31,
  { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP },
  { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
  { ...w3Drops, id: 'w3t-drops', jobs: ALL, content: 'ground', maxPerStage: CAP },
  { ...w3Walk, id: 'w3t-walk', jobs: ALL, content: 'floating', maxPerStage: CAP },
  ...tower,
];
const config = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const archetype = ((config as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint');
const kit = { ...k, manifest: { ...k.manifest, sections, required: {}, graphs: { list: [{ id: 'w3t-3-1', archetype, code: CODE }], briefs: { [DRAFT]: { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['still'], deal, dealExact: true } }, maxPerStage: CAP } } };
type Box = { what: string; x0: number; x1: number; y0: number; y1: number };
const NAMED = /thorn|spike|bramble/i;
/** every hurt source on the built stage, as a box */
function hurts(st: any): Box[] {
  const out: Box[] = [];
  for (const v of st.proto?.thorns ?? []) out.push({ what: 'thornVine', x0: v.x - v.reach, x1: v.x + v.reach, y0: v.top, y1: v.bud + (v.below ?? 160) });
  for (const p of st.platforms ?? []) if (p.pit === 'hurt' || NAMED.test(`${p.floorArt ?? ''} ${p.style ?? ''} ${p.art ?? ''}`)) out.push({ what: `hurtFloor(${p.pit ?? p.floorArt ?? p.style})`, x0: p.x, x1: p.x + p.width, y0: p.y, y1: p.y + p.height });
  for (const z of st.heartFalls ?? []) if (typeof z.y === 'number' && !z.soft) out.push({ what: 'heartFall', x0: z.x0, x1: z.x1, y0: z.y - 10, y1: z.y + 40 });
  for (const e of st.enemies ?? []) out.push({ what: `enemy(${e.type ?? e.kind ?? '?'})`, x0: e.x - 10, x1: e.x + (e.width ?? 40) + 10, y0: e.y - 10, y1: e.y + (e.height ?? 40) + 10 });
  for (const q of st.proto?.props ?? []) if (NAMED.test(`${q.kind ?? ''} ${q.art ?? ''} ${q.id ?? ''}`)) out.push({ what: `prop(${q.kind ?? q.art})`, x0: q.x - 30, x1: q.x + 30, y0: q.y - 60, y1: q.y + 10 });
  return out;
}
const over = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
let total = 0, rolls = 0, plantsCaught = 0, plantsLaid = 0;
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  // (a roll the tower refuses is named and passed: Easy 3's blind drop at x 521-663 is R-165.594 part (b)'s, ENG-ROOF-c)
  let st: any;
  try { st = buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }) as any; } catch (e) { console.log(`REFUSED ${d} ${seed}: ${(e as Error).message.slice(0, 220)}`); continue; }
  const secs = st.gen2.sections as any[];
  const ti = secs.findIndex((s) => s.template.startsWith('w3-still-dark'));
  if (ti < 0) { console.log(`${d} ${seed}: NO T (w3-still-dark) on the roll: ${secs.map((s) => s.template).join(' ')}`); continue; }
  const tNode = secs[ti].node;
  const drops = [secs[ti], ...secs.slice(ti + 1).filter((s) => s.node === tNode && s.template === 'w3t-drops')];
  // each landing: the piece's top (he stands on it: 100 px over it to 40 px into it), and the fall column from the piece before it
  // (a built section carries no pieces: its shelves are the platforms in its leg's x span and y band, in the leg's order; every one
  //  after the first is a landing)
  const legs = st.gen2.tower?.route?.legs ?? [];
  const spans: Box[] = [];
  for (const s of drops) {
    const leg = legs[secs.indexOf(s)]; if (!leg) continue;
    const ylo = Math.min(leg.entry.y, leg.exit.y) - 60, yhi = Math.max(leg.entry.y, leg.exit.y) + 60, left = leg.exit.x < leg.entry.x;
    const shelves = (st.platforms as any[]).filter((p) => p.x < s.x1 + 2 && p.x + p.width > s.x0 - 2 && p.y >= ylo && p.y <= yhi && p.height <= 120 && p.width >= 60)
      .sort((p, q) => (left ? q.x - p.x : p.x - q.x) || p.y - q.y);
    for (let i = 1; i < shelves.length; i++) {
    const p = shelves[i], prev = shelves[i - 1], pc = { key: String(i) };
    spans.push({ what: `${s.template}#${pc.key} land x${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)}`, x0: p.x - 30, x1: p.x + p.width + 30, y0: p.y - 100, y1: p.y + 40 });
    { const e0 = left ? prev.x : prev.x + prev.width, e1 = left ? p.x + p.width : p.x, gx0 = Math.min(e0, e1), gx1 = Math.max(e0, e1); spans.push({ what: `${s.template}#${pc.key} fall x${Math.round(gx0)}-${Math.round(gx1)}`, x0: gx0 - 20, x1: gx1 + 20, y0: prev.y - 100, y1: p.y + 40 }); }
    }
  }
  const H = hurts(st);
  if (process.env.PLANT && spans[0]) {
    const L = spans[0], cx = (L.x0 + L.x1) / 2, y = L.y1 - 40;
    st.proto.thorns = [...(st.proto.thorns ?? []), { x: cx, top: y - 300, bud: y - 60, reach: 60, sleep: 2, stir: 1, look: 1, offset: 0 }];
    st.platforms = [...st.platforms, { x: cx - 40, y, width: 80, height: 40, pit: 'hurt' }];
    st.enemies = [...(st.enemies ?? []), { type: 'planted', x: cx, y: y - 30, width: 30, height: 30 }];
    const P = hurts(st).filter((h) => !H.includes(h) && h.x0 >= cx - 200 && h.x1 <= cx + 200);
    const caught = new Set(P.filter((h) => spans.some((s) => over(s, h))).map((h) => h.what.replace(/\(.*/, '')));
    plantsLaid += 3; plantsCaught += ['thornVine', 'hurtFloor', 'enemy'].filter((w) => caught.has(w)).length;
    console.log(`PLANT ${d} ${seed}: thornVine ${caught.has('thornVine') ? 'CAUGHT' : 'MISSED'} hurtFloor ${caught.has('hurtFloor') ? 'CAUGHT' : 'MISSED'} enemy ${caught.has('enemy') ? 'CAUGHT' : 'MISSED'}`);
    continue;
  }
  const hits = spans.flatMap((s) => H.filter((h) => over(s, h)).map((h) => `${s.what} <- ${h.what} x${Math.round(h.x0)}-${Math.round(h.x1)} y${Math.round(h.y0)}-${Math.round(h.y1)}`));
  rolls++; total += hits.length;
  const kinds: Record<string, number> = {}; for (const h of H) { const w = h.what.replace(/\(.*/, ''); kinds[w] = (kinds[w] ?? 0) + 1; }
  console.log(`THORN ${d} ${seed}: T ${secs[ti].template}[${tNode}] + ${drops.length - 1} w3t-drops; ${spans.length} landing/fall spans; hurt sources on the stage ${JSON.stringify(kinds)}; ON A LANDING: ${hits.length}${hits.length ? ' ' + hits.join(' | ') : ''}`);
}
if (process.env.PLANT) console.log(`PLANTS: ${plantsCaught}/${plantsLaid} CAUGHT`);
else console.log(`TOTAL: ${total} hurt sources on T's landings over ${rolls} rolls`);
