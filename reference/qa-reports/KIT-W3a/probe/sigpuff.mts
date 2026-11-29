// KIT-W3a box t: trace w3Sig31t.test.ts's puff check on one roll: the sig-puff brick's b, its spore zone, and EVERY dark light within
// 200 px over b (x, y, clock, sleep), so an unlit landing names the light it took. Usage: SEED=2 D=normal npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
const CODE = 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sg1_<:#dark E';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const k = LISTED[STAGE_31].kit(), G = k.manifest.graphs!;
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const kit = { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => t.id !== 'w3-31-thorn-gaps'), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs![STAGE_31], deal } } } } };
const config = generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
const seed = Number(process.env.SEED ?? 2), d = (process.env.D ?? 'normal') as 'normal' | 'easy';
const st: any = buildGen2Stage({ config, kit: kit as any, seed, difficulty: d });
const s = st.gen2.sections.find((q: any) => q.template === 'w3-31-sig-puff-drop');
console.log(`section x ${s?.x0}-${s?.x1}`);
const sp = (st.zones ?? []).filter((z: any) => z.kind === 'spore');
for (const z of sp) console.log(`spore ${Math.round(z.x0)}-${Math.round(z.x1)} @${Math.round(z.baseY)}`);
for (const z of (st.zones ?? []).filter((q: any) => q.kind === 'dark')) for (const l of z.lights ?? []) {
  const near = sp.some((q: any) => l.y > q.baseY - 200 && l.y < q.baseY + 10);
  if (near) console.log(`light ${Math.round(l.x)},${Math.round(l.y)} ${JSON.stringify(Object.fromEntries(Object.entries(l).filter(([key]) => !['x', 'y'].includes(key)))).slice(0, 200)}`);
}
