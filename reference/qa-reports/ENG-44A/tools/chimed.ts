import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { easyStage } from '/home/user/Sloths-Adventure-/src/game/easyMode.ts';
import { withGoals } from '/home/user/Sloths-Adventure-/src/game/goals.ts';
import { zoneLine, zoneLineWaits } from '/home/user/Sloths-Adventure-/src/game/dotTips.ts';
const res: Record<string, string[]> = {};
for (const c of generateAllLevels().filter((c) => !c.secret && c.worldIndex === 4)) for (const s of ['normal', 'easy'] as const) for (let v = 1; v <= 2; v++) {
  setLayoutVariant(v); let st: any;
  try { st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); } catch { continue; } finally { setLayoutVariant(null); }
  const zones = st.zones ?? []; const ch = st.proto?.w4?.chimes ?? [];
  for (const [i, z] of zones.entries()) if (z.kind === 'wind') {
    const chimed = ch.some((q: any) => q.zone === i);
    // the line when no teach has played (the most it can say), and whether a teach of gusts is on the stage
    const teach = (st.proto?.hints ?? []).filter((h: any) => h.teach).map((h: any) => h.text);
    const line = zoneLine(z, st.proto?.hints ?? [], () => true, chimed)?.text ?? '(silent: the stage teaches it)';
    (res[`${c.id} ${s}`] ??= []).includes(`${chimed ? 'CHIMED' : 'no chimes'}: ${line}`) || res[`${c.id} ${s}`].push(`${chimed ? 'CHIMED' : 'no chimes'}: ${line}`);
  }
}
for (const [k, v] of Object.entries(res)) console.log(k, '|', v.join(' || '));
