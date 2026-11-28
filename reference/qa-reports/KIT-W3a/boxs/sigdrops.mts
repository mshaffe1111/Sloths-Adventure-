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
const kit = { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => t.id !== 'w3-31-thorn-gaps'), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs[STAGE_31], deal } } } } };
const config = generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
const seeds = process.argv.slice(2).map(Number);
for (const d of ['normal', 'easy'] as const) for (const seed of seeds) {
  const st: any = buildGen2Stage({ config, kit: kit as any, seed, difficulty: d });
  if (d === 'normal' && seed === seeds[0]) console.log('platform keys', Object.keys(st.platforms[0]).join('|'));
  for (const s of st.gen2.sections.filter((s: any) => /sig-(curtain|pool)/.test(s.template))) {
    const ps = st.platforms.filter((p: any) => p.style === 'moss_stone' && p.x >= s.x0 - 1 && p.x + p.width <= s.x1 + 1).sort((a: any, b: any) => a.y - b.y);
    console.log(d, seed, s.template, s.uid, 'x', s.x0, s.x1, 'pieces:', ps.map((p: any) => `${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)}`).join(' | '),
      'drops:', ps.slice(1).map((p: any, i: number) => Math.round(p.y - ps[i].y)).join(','));
  }
}
