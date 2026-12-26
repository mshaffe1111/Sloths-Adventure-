// ENG-SPIRE2 job 4: w4RealReach.test's own body on one stage, BOTH settings (the test plays Easy only on a stage with nets; 4-9 has none).
// npx tsx reference/qa-reports/ENG-SPIRE2/tools/reach49.mts [stage ids, comma-separated, default 4-9]
import '../../../../src/game/headlessDom.ts';
import { RealReach } from '../../../../src/game/realReach.ts';
import { levelConfig } from '../../../../src/game/realPlay.ts';
import { validateStage } from '../../../../src/game/levelCheck.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
import { buildProtoStage, HAND_STAGES } from '../../../../src/game/protoStage.ts';
for (const id of (process.argv[2] ?? '4-9').split(','))
for (const setting of ['normal', 'easy'] as const) {
  setDifficulty(setting);
  // (as w4RealReach.test builds it: a direct level through the generator, else the proto builder on seed 1)
  const st = DIRECT_LEVELS[id] ? generateStage({ ...levelConfig(id), unlocked: true }, setting) : buildProtoStage(levelConfig(id), 1, HAND_STAGES[id]);
  const v = validateStage(st, { slots: false });
  const claimed = new Set(v.ok ? v.reachableIds : st.platforms.map((p) => p.id));
  const rr = new RealReach(id, 1, { claimed });
  const r = rr.search();
  const lost = v.ok ? [...claimed].filter((pid) => !r.platforms.has(pid) && !rr.buried(pid)) : [];
  console.log(`${id} ${setting}: trials ${r.trials} frames ${r.frames}; levelCheck ok ${v.ok}; shrine reached ${r.exitReached}; collected ${r.collected.size}; missed ${r.missed.length}; traps ${r.traps.length}; dieOnly ${r.dieOnly.length}; level-check platforms the engine never reaches ${lost.length}`);
  for (const n of r.notes.filter((q) => q.startsWith('door'))) console.log(`  ${n}`);
  if (lost.length) console.log(`  lost ${lost.join(',')}`);
  for (const c of r.missed.slice(0, 5)) console.log(`  missed ${c.type} #${c.id} at (${Math.round(c.x)}, ${Math.round(c.y)})`);
  for (const a of r.traps.slice(0, 5)) console.log(`  trap ${a.key}${a.kind === 'p' ? ` (x ${Math.round(a.a!)}..${Math.round(a.b!)}, y ${a.y})` : ''}`);
  if (!v.ok) console.log(`  levelCheck errors: ${v.errors.slice(0, 3).join(' | ')}`);
  setDifficulty('normal');
}
