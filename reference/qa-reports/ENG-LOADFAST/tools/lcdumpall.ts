// lcdump's builds (N layouts x both settings), one line per build: how many level checks the build and its final check ran, and a hash
// of every one's errors and reached ids, in order (install.py's wrapper round validateStage, every depth)
import './src/game/headlessDom.ts';
import { createHash } from 'node:crypto';
import { generateAllLevels } from './src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from './src/game/stageGenerator.ts';
import { easyStage } from './src/game/easyMode.ts';
import { withGoals } from './src/game/goals.ts';
import { validateStage } from './src/game/levelCheck.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const only = arg('--stages')?.split(',');
const levels = generateAllLevels().filter((c) => !c.secret && (!only || only.includes(c.id)));
let builds = 0, calls = 0;
const t0 = Date.now();
for (const c of levels) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    const all = ((globalThis as any).__all = [] as string[]);
    let line: string;
    try {
      const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      validateStage(st);
      line = `checks=${all.length} hash=${createHash('sha1').update(all.join('\n')).digest('hex')}`;
    } catch (e) { line = 'THROW ' + String((e as Error).message).slice(0, 120); }
    calls += all.length;
    setLayoutVariant(null);
    builds++;
    console.log(`${c.id} ${setting} ${v} ${line}`);
  }
}
console.log(`COUNTS builds=${builds} stages=${levels.length} checks=${calls} seconds=${Math.round((Date.now() - t0) / 1000)}`);
