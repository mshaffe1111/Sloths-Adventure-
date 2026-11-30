import '../../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../../src/game/gen2/listed.ts';
if (readied !== '3-2') readyDraft('3-2');
const cfg = { ...generateAllLevels().find((c) => c.id === '3-2' && !c.secret)!, unlocked: true };
for (const d of ['normal', 'easy'] as const) {
  const st = buildGen2Stage({ config: cfg, kit: LISTED['3-2'].kit(), seed: 1, difficulty: d });
  const sec = st.gen2.sections.find((s) => /^w3-shelves/.test(s.template))!;
  console.log(d, sec.template, Math.round(sec.x0), Math.round(sec.x1));
  for (const p of st.platforms.filter((p) => p.x + p.width > sec.x0 - 50 && p.x < sec.x1 + 50).sort((a, b) => a.x - b.x)) console.log(`  x ${Math.round(p.x)} w ${Math.round(p.width)} y ${Math.round(p.y)} h ${Math.round(p.height)} ${(p as any).kind ?? ''} ${(p as any).style ?? ''}`);
}
