// ENG-MAIN31-a: one roll of 3-1's draft row: its gen2 plan and sections (what was chosen), to find where two trees' rolls part.
// Usage: GEN2_DRAFT=3-1 SEED=2 SETTING=easy npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
if (readied !== '3-1') readyDraft('3-1');
const st: any = buildStage('3-1', Number(process.env.SEED ?? 2), (process.env.SETTING ?? 'easy') as 'easy' | 'normal');
const g = st.gen2;
console.log('keys', Object.keys(g).join(','));
console.log('code', g.codeString, '| layoutSeed', g.layoutSeed ?? g.seed, '| tries', JSON.stringify(g.tries ?? g.attempts ?? null));
console.log('budget', JSON.stringify(g.budget), '| rerolls', JSON.stringify(g.rerolls), '| repairs', JSON.stringify(g.repairs).slice(0, 300), '| modelled', JSON.stringify(g.modelled).slice(0, 300));
for (const s of g.sections ?? []) console.log('S', JSON.stringify({ uid: s.uid, id: s.id ?? s.sectionId, kind: s.kind, phase: s.phase, x0: s.x0, y0: s.y0, y1: s.y1 }));
for (const [k, v] of Object.entries(g.plan ?? {})) console.log('plan', k, JSON.stringify(v).slice(0, 200));
