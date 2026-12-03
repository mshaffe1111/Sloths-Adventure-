// KIT-W3a box z, step 4 (the lead's owed ruling on the drops left on `dy`; MEASURE, change nothing): on the real row (buildStage, the
// game's way), per roll, the BUILT drop in px (level.md rule 27: from the built platforms, never the data) of each piece-to-piece step of
// w3-drops (w3.ts w3Drops b/c: dy [110, 150]), w3-shelf-hops (w3ShelfHops b/c/d: dy [60, 80]) and w3-still-dark (w3StillDark b: dy
// [90, 110]; 3-1 lays its copy w3-still-dark-3-1, the same pieces), each against the down tower's sight (tower.ts TOWER.see, 300 px).
// Then every stage whose kit's pool holds each section (LISTED, kit().manifest.sections), so the lead sees which rows a dyPx move would move.
// A platform carries no section uid: the platforms inside the section's built x span, in lay order (id), and the run of the template's
// piece count with consecutive ids, each width inside its declared band (+ Easy's landing pad on Easy, 2 px), stepping down: exactly one
// such run (w3Sig31t.test.ts piecesOf's method); 0 or 2+ runs are printed as AMBIGUOUS, never guessed.
//   SEEDS=1,2,..,8 npx tsx reference/qa-reports/KIT-W3a/probe/dydrops.mts
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { TOWER } from '../../../../src/game/gen2/tower.ts';
import { EASY_LANDING, type SectionTemplate } from '../../../../src/game/gen2/types.ts';
import { STAGE_31, w3Drops, w3ShelfHops, w3StillDark } from '../../../../src/game/gen2/worlds/w3.ts';

if (readied !== STAGE_31) readyDraft(STAGE_31);
type Plat = { id: string | number; x: number; y: number; width: number; style?: string; pit?: string; floorArt?: string };
const T: Record<string, SectionTemplate> = { 'w3-drops': w3Drops, 'w3-shelf-hops': w3ShelfHops, 'w3-still-dark': w3StillDark, 'w3-still-dark-3-1': w3StillDark };
const SRC: Record<string, string> = { 'w3-drops': 'w3.ts:148-149 dy [110, 150]', 'w3-shelf-hops': 'w3.ts:324-326 dy [60, 80]', 'w3-still-dark': 'w3.ts:354 dy [90, 110]', 'w3-still-dark-3-1': 'w3.ts:354 via w3StillDark31 dy [90, 110]' };
const band = (t: SectionTemplate, k: number) => { const w = t.pieces[k].w; return Array.isArray(w) ? w : [w, w]; };
const runsOf = (P: Plat[], s: { x0: number; x1: number; template: string }, d: string) => {
  const t = T[s.template], n = t.pieces.length;
  const pad = (k: number) => (d === 'easy' && t.pieces[k].landing ? EASY_LANDING : 0);
  const fits = (p: Plat, k: number) => p.width >= band(t, k)[0] + pad(k) - 2 && p.width <= band(t, k)[1] + pad(k) + 2;
  const ps = P.filter((p) => p.x >= s.x0 - 1 && p.x + p.width <= s.x1 + 1).sort((a, b) => Number(a.id) - Number(b.id));
  const runs: Plat[][] = [];
  for (let i = 0; i + n <= ps.length; i++) {
    const w = ps.slice(i, i + n);
    if (w.every((p, k) => fits(p, k) && (k === 0 || (Number(p.id) === Number(w[k - 1].id) + 1 && p.y > w[k - 1].y)))) runs.push(w);
  }
  return runs;
};
const all = new Map<string, number[]>(), amb: string[] = [];
let rolls = 0, laidSecs = 0, hurtRolls = 0;
// (step 3's check: the thorn gaps against the real hurt row, every roll: the hurt hollows inside w3-31-thorn-gaps' built span)
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  const st = buildStage(STAGE_31, seed, d) as unknown as { platforms: Plat[]; gen2: { errors?: string[]; sections: Array<{ template: string; x0: number; x1: number; node: string }> } };
  const line: string[] = [];
  const tg = st.gen2.sections.find((q) => q.template === 'w3-31-thorn-gaps');
  const holes = tg ? st.platforms.filter((p) => p.pit === 'hurt' && p.x >= tg.x0 - 1 && p.x + p.width <= tg.x1 + 1) : [];
  if (holes.length === 2) hurtRolls++;
  line.push(`thorn-gaps ${tg ? `${holes.length} hurt hollows (${holes.map((h) => h.floorArt).join(',')})` : 'NOT LAID'}`);
  for (const s of st.gen2.sections.filter((q) => T[q.template])) {
    laidSecs++;
    const runs = runsOf(st.platforms, s, d);
    if (runs.length !== 1) { amb.push(`${d} ${seed} ${s.template} ${s.node}: ${runs.length} runs`); line.push(`${s.template}@${s.node} AMBIGUOUS (${runs.length} runs)`); continue; }
    const r = runs[0], drops = r.slice(1).map((p, k) => Math.round(p.y - r[k].y));
    for (const v of drops) all.set(s.template, [...(all.get(s.template) ?? []), v]);
    line.push(`${s.template}@${s.node} drops ${drops.join('/')} px${drops.some((v) => v > TOWER.see) ? ` PAST SIGHT ${TOWER.see}` : ''}`);
  }
  console.log(`DYDROPS ${d} ${seed}: errors ${(st.gen2.errors ?? []).length}; ${line.join('; ') || 'none of the three laid'}`);
}
console.log(`DYDROPS COUNTS: ${rolls} rolls on the real row ${STAGE_31}; ${laidSecs} laid sections of the three; ${amb.length} ambiguous; sight ${TOWER.see} px; thorn gaps with 2 hurt hollows: ${hurtRolls}/${rolls}`);
for (const id of Object.keys(T)) {
  const v = all.get(id) ?? [];
  console.log(`  ${id} (${SRC[id]}): ${v.length} built drops, min ${v.length ? Math.min(...v) : '-'} max ${v.length ? Math.max(...v) : '-'} px; past ${TOWER.see}: ${v.filter((x) => x > TOWER.see).length}`);
}
// every stage whose pool holds each section
const serves = new Map<string, string[]>();
for (const [stage, row] of Object.entries(LISTED) as Array<[string, { kit: () => { manifest: { sections: Array<{ id: string }> } } }]>) {
  let ids: string[] = [];
  try { ids = row.kit().manifest.sections.map((s) => s.id); } catch (e) { console.log(`  (LISTED ${stage}: kit() threw ${(e as Error).message.slice(0, 80)})`); continue; }
  for (const id of Object.keys(T)) if (ids.includes(id)) serves.set(id, [...(serves.get(id) ?? []), stage]);
}
console.log(`DYDROPS SERVES (LISTED kits' pools, ${Object.keys(LISTED).length} rows read):`);
for (const id of Object.keys(T)) console.log(`  ${id}: ${(serves.get(id) ?? []).join(', ') || 'no listed row'}`);
