// KIT-W3a box x: TRACE Easy's second flag (the lead's step 3). Per roll, every error that r1n.mts counts as a flag, with its SOURCE:
// the pipeline's own gen2.errors, or levelCheck's validateStage (r1n.mts:31 prefixes those 'levelCheck: ' unless the same text is
// already in gen2.errors). Usage: SEEDS=1,2 DIFF=easy npx tsx <this>
import { validateStage } from '../../../../src/game/levelCheck.ts';
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) {
  const d = (process.env.DIFF ?? 'easy') as 'easy' | 'normal';
  const st: any = buildStage(STAGE_31, seed, d);
  const g = (st.gen2.errors ?? []).filter((e: string) => /flag/i.test(e));
  const v = validateStage(st).errors.filter((e: string) => /flag/i.test(e));
  console.log(`FLAG2 ${d} ${seed}: gen2.errors flags ${g.length}, validateStage flags ${v.length}; flagMiss ${JSON.stringify(st.gen2.flagMiss ?? [])}`);
  for (const e of g) console.log(`   gen2.errors: ${e.slice(0, 300)}`);
  for (const e of v) console.log(`   validateStage${g.includes(e) ? ' (same text, not re-counted)' : ''}: ${e.slice(0, 300)}`);
}
