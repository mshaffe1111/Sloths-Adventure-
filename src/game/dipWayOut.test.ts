/**
 * LV-11 (polish report 1, 2026-10-29): a way out of the dips the scripted player got stuck in. (2-3's step at the foot of its mooring
 * posts' high banks went with its hand build, BUILD-23 11-20: the designed 2-3 has no high bank behind its post.) 5-8: no spot of the floor under its first stairs more than 300 px from a
 * way back up (a stair one jump up, or a climb trunk standing on the floor).
 */
import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import type { GeneratedStage } from './stageGenerator.ts';
import { dipWayOut, ONE_JUMP_UP, WAY_OUT_EVERY } from './dipWayOut.ts';

/** (5-8, the one stage this is called for, is the direct level "Where She Stopped" since DIRECT-58, 12-22, and no stage the old generator still
 *  builds has such a floor in this rule's reach: so the floor it was written for, laid here: long, under stairs a single jump does not reach) */
const dip = () => ({
  spawnX: 100, spawnY: 1000, trees: [], vines: [],
  platforms: [{ id: 1, x: 0, y: 1000, width: 1800, height: 200, type: 'solid' }, { id: 2, x: 260, y: 920, width: 120, height: 24, type: 'solid' }, { id: 3, x: 480, y: 780, width: 240, height: 24, type: 'solid' }, { id: 4, x: 1000, y: 720, width: 300, height: 24, type: 'solid' }],
}) as unknown as GeneratedStage;
/** the worst spot of the floor under a stair a single jump does not reach: how far it is from a way back up */
const worst = (st: GeneratedStage): number => {
  const [floor, ...stairs] = st.platforms;
  const outs = [...stairs.filter((p) => floor.y - p.y <= ONE_JUMP_UP).flatMap((p) => [p.x, p.x + p.width]), ...st.vines.filter((v) => v.vineType === 'tree_climb' && Math.abs(v.bottomY - floor.y) < 20).map((v) => v.x)];
  let far = 0;
  for (const p of stairs.filter((q) => floor.y - q.y > ONE_JUMP_UP)) for (let x = p.x; x <= p.x + p.width; x += 20) far = Math.max(far, Math.min(...outs.map((o) => Math.abs(o - x))));
  return far;
};

test('no spot of the floor under a climb\'s first stairs is more than 300 px from a way back up; without the rule it is (RED)', () => {
  const st = dip();
  assert.ok(worst(st) > WAY_OUT_EVERY + 60, `the floor laid here already has its ways out (${worst(st)} px)`);
  assert.ok(dipWayOut(st) > 0, 'no trunk added');
  assert.ok(worst(st) <= WAY_OUT_EVERY + 60, `${worst(st)} px from a way up`);
});
