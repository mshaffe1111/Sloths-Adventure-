// box v: who fills the signature when box v's three and the other four are all out of the toy's pool (the plant's +2, not +3)
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
const CODE = 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sg1_<:#dark E';
test('who', () => {
  if (readied !== STAGE_31) readyDraft(STAGE_31);
  const k = LISTED[STAGE_31].kit(), G = k.manifest.graphs!;
  const sig = k.manifest.sections.filter((t) => (t.jobs ?? []).includes('signature')).map((t) => `${t.id}/${t.content}/${(t.feel ?? []).join('+')}`);
  console.log('POOL signature-job sections:', sig.join(' | '));
  for (const drop of [[], ['w3-31-sig-thorn-drop', 'w3-31-sig-puff-drop', 'w3-31-sig-curtain-drop', 'w3-31-sig-pool-drop', 'w3-31-sig-fungus-steps', 'w3-31-sig-root-gap', 'w3-31-sig-spray-drop']]) {
    const D = new Set(['w3-31-thorn-gaps', 'w3-31-sig-thorn-drop', 'w3-31-sig-puff-drop', 'w3-31-sig-curtain-drop', 'w3-31-sig-pool-drop', ...drop]);
    const kit = { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => !D.has(t.id)), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs[STAGE_31], deal: { ground: 3, floating: 2 } } } } } };
    const st: any = buildGen2Stage({ config: generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!, kit: kit as any, seed: 1, difficulty: 'normal' });
    const S = st.gen2.graph.nodes.find((n: any) => n.job === 'signature');
    console.log(`DROP ${drop.length}: S ${S.id} laid ${st.gen2.sections.filter((s: any) => s.node === S.id).map((s: any) => s.template).join(', ')}; short ${(st.gen2.errors ?? []).filter((e: string) => /signature/.test(e) && /pool short/.test(e)).length}; first short: ${(st.gen2.errors ?? []).find((e: string) => /signature/.test(e) && /pool short/.test(e))?.slice(0, 220)}`);
  }
});
