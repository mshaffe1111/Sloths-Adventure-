// ENG-FLAG-b: the lock's `zones` part of the named stages, built exactly as tools/engine/lockall.ts builds them, hashed with every
// zone's `glow` key stripped (and the count of zones that carry it). Run in two trees and diff: equal stripped hashes prove the marker
// is the only change. Usage: npx tsx reference/qa-reports/ENG-FLAG/probe/zonesNoGlow.mts 3-1,3-2 > out.json
import { createHash } from 'node:crypto';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../src/game/goals.ts';
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x) ?? 'undefined').digest('hex').slice(0, 12);
const only = process.argv[2].split(',');
const out: Record<string, { stripped: string; glow: number }> = {};
for (const c of generateAllLevels().filter((q) => !q.secret && only.includes(q.id))) for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
  setLayoutVariant(v);
  const st: any = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  const zones = (st.zones ?? []) as Array<Record<string, unknown>>;
  out[`${c.id} ${setting} ${v}`] = { stripped: h(st.zones === undefined ? undefined : zones.map(({ glow: _g, ...z }) => z)), glow: zones.filter((z) => z.glow).length };
}
console.log(JSON.stringify(out));
