// ENG-THORN box 2: World 1's drop records and verdicts, base vs head (the lock does not hash them). Usage: tsx drops1.ts <root> <out>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const root = process.argv[2], outF = process.argv[3];
await import(`${root}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${root}/src/game/stageGenerator.ts`);
const { easyStage } = await import(`${root}/src/game/easyMode.ts`);
const { withGoals } = await import(`${root}/src/game/goals.ts`);
const out: Record<string, unknown> = {};
for (const c of generateAllLevels().filter((q: any) => !q.secret && /^1-/.test(q.id))) for (const s of ['normal', 'easy'] as const) for (let v = 1; v <= 6; v++) {
  setLayoutVariant(v);
  let st: any;
  try { st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); } catch (e) { out[`${c.id} ${s} ${v}`] = 'error'; setLayoutVariant(null); continue; }
  setLayoutVariant(null);
  const ver = JSON.parse(JSON.stringify(st.gen2?.verdicts ?? null), (k, val) => (k === 'notJudged' && Array.isArray(val) ? val.filter((n: string) => n !== 'drop.hurt-must-take') : val));
  out[`${c.id} ${s} ${v}`] = { drops: createHash('sha1').update(JSON.stringify(st.gen2?.drops ?? null)).digest('hex').slice(0, 12), verdicts: createHash('sha1').update(JSON.stringify(ver)).digest('hex').slice(0, 12), n: (st.gen2?.drops ?? []).length, hurt: (st.gen2?.drops ?? []).filter((d: any) => d.ends?.kind === 'heart').length };
}
fs.writeFileSync(outF, JSON.stringify(out, null, 1));
console.log('wrote', Object.keys(out).length);
