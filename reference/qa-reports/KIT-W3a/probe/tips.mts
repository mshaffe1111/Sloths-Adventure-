// KIT-W3a box 8: the stillness brick as LAID (3-1's trimmed code, the brief teaching `still`): its pieces, the dark verdicts
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { darkGaps, darkFlags } from '../../../../src/game/gen2/dark.ts';
import { W3_DOWN_TOWER, w3Arrive31, w3Drops, w3Ledge, w3Walk } from '../../../../src/game/gen2/worlds/w3.ts';
const W0 = Number(process.env.W0 ?? 380), T0 = Number(process.env.T0 ?? 0.2);
const DRAFT = '3-1', CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E', CAP = 20;
const ALL = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];
if (readied !== DRAFT) readyDraft(DRAFT);
const k = LISTED[DRAFT].kit();
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const TIP = (id: string, on: string, t: number) => ({ id: 'tip-' + id, role: 'tip', on, t, allow: [id] });
const sections = [
  w3Arrive31,
  { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP, ...(process.env.PUFF ? { sockets: [...w3Ledge.sockets, TIP('3-1.teach.puff', 'ledge', Number(process.env.PUFF))] } : {}) },
  { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
  { ...w3Drops, id: 'w3t-drops', jobs: ALL, content: 'ground', maxPerStage: CAP },
  { ...w3Walk, id: 'w3t-walk', jobs: ALL, content: 'floating', maxPerStage: CAP },
  ...W3_DOWN_TOWER,
];
const config = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const archetype = ((config as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint');
const kit = { ...k, manifest: { ...k.manifest, sections, required: {}, graphs: { list: [{ id: 'w3t-3-1', archetype, code: CODE }], briefs: { [DRAFT]: { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['still'], deal, dealExact: true } }, maxPerStage: CAP } } };
for (const seed of (process.env.SEEDS ?? "1").split(",").map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st = buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }) as any;
  const { routeAt } = await import('../../../../src/game/gen2/tower.ts');
  const route = st.gen2.tower?.route;
  const at = (x: number, y: number) => (route ? Math.round(routeAt(route, x, y)) : Math.round(x));
  const row = (s: any) => `${s.template}[${s.node}] x${s.x0}-${s.x1}`;
  console.log(`${d} ${seed}: flow ${route?.flow} code ${st.gen2.codeString}`);
  const ti = st.gen2.sections.findIndex((x: any) => x.template === 'w3-still-dark'), leg = route?.legs?.[ti];
  const shelf = leg && st.platforms.find((p: any) => p.x - 2 <= leg.entry.x && leg.entry.x <= p.x + p.width + 2 && Math.abs(p.y - leg.entry.y) < 60);
  const rim = leg && shelf ? leg.s0 + Math.abs(leg.entry.x - (leg.exit.x < leg.entry.x ? shelf.x : shelf.x + shelf.width)) : NaN;
  const h = (st.proto.hints ?? []).find((q: any) => q.text === 'Stand still. Glowworms wake for still sloths!');
  const arr = route?.legs?.[0]; const hr = h && arr ? at(h.x, arr.entry.y) : NaN;
  const di = st.gen2.sections.findIndex((x: any) => x.template === 'w3t-drops'), dl = route?.legs?.[di];
  const ds = dl && st.platforms.find((p: any) => p.x - 2 <= dl.entry.x && dl.entry.x <= p.x + p.width + 2 && Math.abs(p.y - dl.entry.y) < 60);
  const drop = dl && ds ? dl.s0 + Math.abs(dl.entry.x - (dl.exit.x < dl.entry.x ? ds.x : ds.x + ds.width)) : NaN;
  console.log(`DROP ${d} ${seed}: first w3t-drops sec ${di} node ${st.gen2.sections[di]?.node} leg s0 ${dl && Math.round(dl.s0)} shelf ${ds && Math.round(ds.width)} first drop r${Math.round(drop)}; minus T rim ${Math.round(drop - rim)}; T leg end r${leg && Math.round(leg.s0 + leg.len)}`);
  if (process.env.PUFF) {
    const secs = st.gen2.sections, legOf = (i: number) => route?.legs?.[i];
    const ph = (st.proto.hints ?? []).find((q: any) => q.text === "Puffs light up too! Don't land in the cloud!");
    const ri = secs.findIndex((x: any) => x.template === 'w3t-rest'), wi = secs.findIndex((x: any) => x.node === 'n8');
    const pr = ph && legOf(ri) ? at(ph.x, legOf(ri).entry.y) : NaN, wr = legOf(wi)?.s0 ?? NaN;
    console.log(`PUFF ${d} ${seed}: tip on ${secs[ri]?.template}[${secs[ri]?.node}] r${pr} teach ${!!ph?.teach}; W (n8) ${secs[wi]?.template} starts r${Math.round(wr)}; W-tip ${Math.round(wr - pr)} ${wr - pr >= 800 ? 'OK' : 'SHORT'}`);
  }
  if (process.env.THORN) {
    const hz = Object.entries(st).filter(([k, v]) => Array.isArray(v) && /thorn|spike|hazard|bramble/i.test(k)).map(([k, v]) => [k, (v as any[]).length]);
    const ti2 = st.gen2.sections.findIndex((x: any) => x.template === 'w3-still-dark');
    const dsecs = st.gen2.sections.slice(ti2 + 1).filter((x: any) => x.node === 'n2');
    const yr = [route?.legs?.[ti2]?.entry.y ?? 0, route?.legs?.[ti2 + dsecs.length]?.exit.y ?? 0];
    const near = Object.entries(st).filter(([k, v]) => Array.isArray(v) && /thorn|spike|hazard|bramble/i.test(k)).flatMap(([k, v]) => (v as any[]).filter((h: any) => typeof h.y === 'number' && h.y >= yr[0] - 40 && h.y <= yr[1] + 200).map((h: any) => `${k}@${Math.round(h.x)},${Math.round(h.y)}`));
    console.log(`THORN ${d} ${seed}: arrays ${JSON.stringify(hz)}; T+drops y ${Math.round(yr[0])}-${Math.round(yr[1])}; in that band: ${near.length} ${near.slice(0, 6).join(' ')}`);
  }
  console.log(`STILL ${d} ${seed}: T leg ${ti} s0 ${leg && Math.round(leg.s0)} shelf a ${shelf && Math.round(shelf.width)} rim r${Math.round(rim)}; tip x${h && Math.round(h.x)} r${hr} teach ${!!h?.teach}; rim-tip ${Math.round(rim - hr)} ${rim - hr >= 800 ? 'OK' : 'SHORT'}; errors ${st.gen2.errors.length} ${JSON.stringify(st.gen2.errors).slice(0, 300)}`);
  if (process.env.ROWS) for (const s of st.gen2.sections) console.log('  ' + row(s));
  if (process.env.ROWS) for (const h of st.proto.hints ?? []) console.log(`  HINT x${Math.round(h.x)} r${at(h.x, h.y ?? 0)} ${h.teach ? 'TEACH ' : ''}"${h.text}"`);
}
