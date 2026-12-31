// ENG-FALL (the lead 12-11): the generator never lays a thin piece's side at a floor's end in the band where he can neither walk up onto it
// nor meet it as a wall (levelCheck walkUnder). The three places that did: World 4's closed hop gaps (protoStage closeGap), gen2's seam pit
// floor (pipeline pitUnder) and gen2's catch bough cut at a low log (pipeline catchUnder). RED on 0a859a10 (ENG-SLOT's walk-under slots,
// 1-1 x3, 4-1 x21, 4-6 x8); GREEN after.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './headlessDom.ts';
import { SLOT, STEP_WALK, walkUnder } from './levelCheck.ts';
import { WALL_H } from './physics.ts';
import { type StagePlan } from './protoStage.ts';
import { buildProtoStage } from './oldStages.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { easyStage } from './easyMode.ts';
import { withGoals } from './goals.ts';
import type { Platform } from './types.ts';

const LEVELS = generateAllLevels();

/** every joint where a floor ends at a thin piece's side in the walkUnder band, nothing holding him past it (levelCheck's held cases) */
function bandJoints(platforms: readonly Platform[]): string[] {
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
      out.push(`x${Math.round(joint)} ${dir > 0 ? 'right' : 'left'}: floor y${Math.round(b.y)} into ${Math.round(a.x)}-${Math.round(a.x + a.width)} y${Math.round(a.y)} h${a.height}`);
    }
  }
  return out;
}

test('STEP_WALK is the engine\'s own landing catch at no assist (engine.ts onFloor catchDrop)', () => {
  const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  const m = /const catchDrop = plat\.type === 'drift' \? DRIFT_CATCH\.drop : (\d+) \+ ASSIST\.catchDrop \* assist;/.exec(src);
  assert.ok(m, 'engine.ts no longer reads catchDrop as `N + ASSIST.catchDrop * assist`: look at walkUnder (levelCheck.ts) again');
  assert.equal(Number(m![1]), STEP_WALK);
});

test('walkUnder: the band on a 24 px plank is a rise of 15-26 px (RealPlay, ENG-FALL rise probe); a wall or a walk-up is not in it', () => {
  const plank = { y: 1000, height: 24, type: 'solid' as const };
  const at = (rise: number) => walkUnder(plank, 1000 + rise);
  assert.deepEqual([14, 15, 18, 24, 26, 27].map(at), [false, true, true, true, true, false]);
  assert.equal(walkUnder({ ...plank, height: WALL_H }, 1024), false);
  assert.equal(walkUnder({ ...plank, type: 'bouncy' as never }, 1024), false);
});

test('World 4\'s climbs (4-1, 4-6): no closed hop gap leaves a walk-under joint (closeGap), 24 rolls each', () => {
  const bad: string[] = [];
  let halfway = 0;
  for (const id of ['4-1', '4-6']) for (let s = 1; s <= 24; s++) {
    const st = buildProtoStage(LEVELS.find((c) => c.id === id)!, s, id as StagePlan);
    for (const j of bandJoints(st.platforms)) bad.push(`${id} seed ${s} ${j}`);
    halfway += st.platforms.filter((p) => p.height === 24 && st.platforms.some((a) => a.x + a.width === p.x && a.height === 24) && st.platforms.some((b) => b.x === p.x + p.width && b.height === 24)).length;
  }
  assert.deepEqual(bad, []);
  // (the fix is laid, not dodged: some rolls close a gap with its halfway step)
  assert.ok(halfway > 0, 'no halfway step on 48 rolls');
});

/** a stage as the game builds it */
function built(id: string, s: 'normal' | 'easy', v: number) {
  const c = LEVELS.find((q) => q.id === id)!;
  setLayoutVariant(v);
  try { return s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); }
  finally { setLayoutVariant(null); }
}

test('1-1\'s finale (gen2 seam pit floor and catch bough): no walk-under joint on the layouts that had one (Normal L3, Easy L4, Normal L126, Easy L133)', () => {
  for (const [s, v] of [['normal', 3], ['easy', 4], ['normal', 126], ['easy', 133]] as const) assert.deepEqual(bandJoints(built('1-1', s, v).platforms), [], `1-1 ${s} L${v}`);
});
