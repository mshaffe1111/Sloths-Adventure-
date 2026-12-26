// the air test's kept memory (levelCheck.ts airReachHeld: move sets, their reach arrays' bytes, kept floods), peak over lcdump's builds of
// one stage (--layouts 16, both settings) in a fresh process: npx tsx memstat.ts <stage>
import './src/game/headlessDom.ts';
import { generateAllLevels } from './src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from './src/game/stageGenerator.ts';
import { easyStage } from './src/game/easyMode.ts';
import { withGoals } from './src/game/goals.ts';
import { validateStage, airReachHeld } from './src/game/levelCheck.ts';
const id = process.argv[2];
const c = generateAllLevels().find((l) => l.id === id)!;
let peak = { keys: 0, bytes: 0, floods: 0, floodRows: 0 };
for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
  setLayoutVariant(v);
  const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  validateStage(st);
  setLayoutVariant(null);
  const h = airReachHeld();
  peak = { keys: Math.max(peak.keys, h.keys), bytes: Math.max(peak.bytes, h.bytes), floods: Math.max(peak.floods, h.floods), floodRows: Math.max(peak.floodRows, h.floodRows) };
}
(globalThis as { gc?: () => void }).gc?.(); (globalThis as { gc?: () => void }).gc?.();
const mem = process.memoryUsage();
console.log(`MEM ${id} 32 builds: peak move sets ${peak.keys}, reach arrays ${peak.bytes} bytes, kept floods ${peak.floods} (${peak.floodRows} rows); now ${JSON.stringify(airReachHeld())}; heapUsed ${Math.round(mem.heapUsed / 1e6)} MB`);
