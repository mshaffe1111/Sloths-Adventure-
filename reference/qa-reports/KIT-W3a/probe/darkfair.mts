// KIT-W3a box k: the (iii-b) traces (the lead's ruling): the dark verdicts on 3-1's REAL draft row (dark.test.ts built(): generateStage
// on the readied draft, setLayoutVariant(seed)), one line per breach (seed, setting, the verdict's own words). SEEDS env, default the
// R1 eight plus Easy 30 (dark 11's roll).
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
// (dark.test.ts:16 and :21 load these before built(); the probe without them read Easy 30 clean where the test is red, box k)
import '../../../../src/game/realPlay.ts';
import '../../../../src/game/gen2/worlds/w6Swing.ts';
import { darkFlags, darkGaps, darkLandings } from '../../../../src/game/gen2/dark.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const DRAFT = '3-1';
if (readied !== DRAFT) readyDraft(DRAFT);
const rolls: Array<[number, 'normal' | 'easy']> = process.env.SEEDS ? process.env.SEEDS.split(',').flatMap((s) => [[Number(s), 'normal'], [Number(s), 'easy']] as Array<[number, 'normal' | 'easy']>) : [...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((s) => [[s, 'normal'], [s, 'easy']] as Array<[number, 'normal' | 'easy']>), [30, 'easy']];
let n = 0;
for (const [seed, d] of rolls) {
  setLayoutVariant(seed);
  let st: any;
  try { st = generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true } as never, d); } catch (e) { console.log(`${d} ${seed}: THROW ${(e as Error).message.slice(0, 200)}`); continue; } finally { setLayoutVariant(null); }
  const out = [...darkLandings(st, d).map((m: string) => 'darkLandings: ' + m), ...darkGaps(st, d).map((m: string) => 'darkGaps: ' + m), ...darkFlags(st).map((m: string) => 'darkFlags: ' + m)];
  n += out.length;
  const secs = (st.proto?.gen2?.sections ?? st.gen2?.sections ?? []).map((s: any) => s.template).join(' ');
  console.log(`${d} ${seed}: ${out.length} breach${out.length === 1 ? '' : 'es'}${out.length ? '\n  ' + out.join('\n  ') : ''}\n  sections: ${secs.slice(0, 300)}`);
}
console.log(`DARKFAIR: ${n} breaches over ${rolls.length} rolls`);
