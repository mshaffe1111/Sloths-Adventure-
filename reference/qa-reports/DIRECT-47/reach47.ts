// DIRECT-47: realReach (the real engine's search, traps on) and pickupCheck (petalPass.ts) on 4-7, both settings.
//   npx tsx reference/qa-reports/DIRECT-47/reach47.ts
import '../../../src/game/headlessDom.ts';
import { RealReach } from '../../../src/game/realReach.ts';
import { generateStage } from '../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { validateStage } from '../../../src/game/levelCheck.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { pickupCheck } from '../../../src/game/petalPass.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true };
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const st = generateStage(cfg as never, s);
  console.log(s, 'pickupCheck', JSON.stringify(pickupCheck(st)));
  const v = validateStage(st as never, { slots: false } as never) as { ok: boolean; reachableIds: number[]; errors: string[] };
  const claimed = new Set(v.ok ? v.reachableIds : st.platforms.map((p) => p.id));
  const rr = new RealReach('4-7', 1, { claimed, traps: true });
  const t0 = Date.now();
  const r = rr.search();
  const lost = v.ok ? [...claimed].filter((pid) => !r.platforms.has(pid) && !rr.buried(pid)) : [];
  console.log(s, 'realReach exit', r.exitReached, 'missed', r.missed.length, JSON.stringify(r.missed.map((c) => [c.type, Math.round(c.x), Math.round(c.y)])), 'traps', r.traps.length ? JSON.stringify(r.traps.map((a) => a.key)) : 'none', 'dieOnly', r.dieOnly.length, JSON.stringify(r.dieOnly.map((a) => a.key)), 'level-check platforms the engine never reaches', JSON.stringify(lost), 'trials', r.trials, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const n of r.notes) console.log('  note', n);
}
setDifficulty('normal');
