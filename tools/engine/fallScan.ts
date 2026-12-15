/**
 * ENG-FALL's wide scan (the lead 12-11): the stages named, layouts a-b, both settings, built as the game builds them; counts the walk-under
 * slots the level check's rule finds (levelCheck walkUnderSlotsAll: bottom within SLOT.level of the floor) and the joints in the wider
 * physical band (levelCheck walkUnder: he neither walks up onto the piece nor meets a wall; RealPlay, tools/engine/riseProbe.ts), each
 * listed with its layout. Exit 1 on any.
 *   npx tsx tools/engine/fallScan.ts --stages 1-1,4-1,4-6 --layouts 1-200
 */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { SLOT, walkUnder, walkUnderSlotsAll } from '../../src/game/levelCheck.ts';
import { WALL_H } from '../../src/game/physics.ts';
import type { Platform } from '../../src/game/types.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg('--stages')?.split(',');
const [lo, hi] = (arg('--layouts') ?? '1-200').split('-').map(Number);
const stages = generateAllLevels().filter((c) => !c.secret && (!only || only.includes(c.id)));

/** the joints in the physical band (the rule's held cases kept: another floor at his height within SLOT.walk, a wall at the joint) */
export function bandJoints(platforms: readonly Platform[]): string[] {
  const P = platforms.filter((p) => !p.broken && (p.type === 'solid' || p.type === 'fragile'));
  const out: string[] = [];
  for (const a of P) for (const b of P) {
    if (a === b || !walkUnder(a, b.y)) continue;
    for (const dir of [1, -1] as const) {
      const joint = dir > 0 ? a.x : a.x + a.width;
      if (Math.abs((dir > 0 ? b.x + b.width : b.x) - joint) > SLOT.joint) continue;
      const x0 = dir > 0 ? joint : joint - SLOT.walk, x1 = dir > 0 ? joint + SLOT.walk : joint;
      if (P.some((q) => q !== a && q !== b && Math.abs(q.y - b.y) <= SLOT.level && q.x <= x1 && q.x + q.width >= x0)) continue;
      if (P.some((q) => q !== b && q.type === 'solid' && q.height >= WALL_H && q.y < b.y && q.y + q.height > b.y - 48
        && (dir > 0 ? q.x <= joint + SLOT.joint && q.x + q.width > joint : q.x + q.width >= joint - SLOT.joint && q.x < joint))) continue;
      out.push(`x${Math.round(joint)} ${dir > 0 ? 'right' : 'left'} floor y${Math.round(b.y)} shelf ${Math.round(a.x)}-${Math.round(a.x + a.width)} y${Math.round(a.y)}`);
    }
  }
  return out;
}

const t0 = Date.now();
let builds = 0, rule = 0, band = 0, errors = 0;
for (const c of stages) {
  let sr = 0, sb = 0;
  for (const s of ['normal', 'easy'] as const) for (let v = lo; v <= hi; v++) {
    setLayoutVariant(v);
    try {
      const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      builds++;
      for (const q of walkUnderSlotsAll(st)) { sr++; console.log(`RULE ${s} L${v} ${q.id}`); }
      for (const j of bandJoints(st.platforms)) { sb++; console.log(`BAND ${c.id} ${s} L${v} ${j}`); }
    } catch (e) { errors++; console.log(`ERROR ${c.id} ${s} L${v}: ${String((e as Error).message).slice(0, 160)}`); }
    finally { setLayoutVariant(null); }
  }
  rule += sr; band += sb;
  console.log(`stage ${c.id}: ${sr} rule slots, ${sb} band joints`);
}
console.log(`fallScan: ${builds} builds (${stages.length} stages, layouts ${lo}-${hi}, both settings) in ${Math.round((Date.now() - t0) / 1000)} s; ${rule} rule slots, ${band} band joints, ${errors} errors`);
process.exit(rule || band || errors || !builds ? 1 : 0);
