// ENG-MAIN31-a: which builds of a stage moved, and what in them: the lock's build (lockall.ts), its parts hashed the same way, plus the
// moved part's JSON dumped (gen2 with verdicts/drops stripped, as the lock does) so two trees can be diffed.
// Usage: npx tsx <this> <stage> <outdir>   (all 16 layouts x both settings; writes <outdir>/<stage>-<setting>-<v>.<part>.json)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../src/game/goals.ts';
const [id, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const c = generateAllLevels().find((l) => l.id === id)!;
const strip = (g: any) => { if (!g || typeof g !== 'object') return g; const { verdicts: _v, drops: _d, ...rest } = g; return rest; };
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x) ?? 'undefined').digest('hex').slice(0, 12);
for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
  setLayoutVariant(v);
  const st: any = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  const parts: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(st)) if (k !== 'meta' && k !== 'config' && k !== 'proto') parts[k] = k === 'gen2' ? strip(val) : val;
  for (const [k, val] of Object.entries(st.proto ?? {})) parts['proto.' + k] = val;
  const line: string[] = [];
  for (const [k, val] of Object.entries(parts)) { line.push(`${k}=${h(val)}`); fs.writeFileSync(`${out}/${id}-${setting}-${v}.${k}.json`, JSON.stringify(val, null, 1)); }
  fs.writeFileSync(`${out}/${id}-${setting}-${v}.hashes`, line.join('\n') + '\n');
}
console.log(`lockpart ${id}: wrote 32 builds`);
