/**
 * The real-reach search tries a way the level check says is there at other moments too (realReach.ts MOMENTS; ENG-CAM39 job 25). It waits
 * for a calm before each move (prepareTime: a quiet spell of the surging falls, the wind, the eaglets), and the calm is not always when a way
 * works: on 4-3's last stair, under two surging falls, every move to its first 130 px step missed in their quiet spell and several landed at
 * other moments, so 6 of 16 rolls "never reached the shrine" while the engine climbs it. Roll 38 is one of them: everything picked up, the
 * shrine reached, nowhere stranded, every ledge the level check counts on stood on.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealReach } from './realReach.ts';
import { levelConfig } from './realPlay.ts';
import { buildProtoStage, HAND_STAGES } from './protoStage.ts';
import { validateStage } from './levelCheck.ts';

test('4-3 roll 38 in the real engine (its last stair under two surging falls): the shrine reached, everything picked up, no trap', () => {
  const id = '4-3', seed = 38;
  const st = buildProtoStage(levelConfig(id), seed, HAND_STAGES[id]);
  const v = validateStage(st, { slots: false });
  assert.ok(v.ok, 'the level check passes the roll');
  const claimed = new Set(v.reachableIds);
  const rr = new RealReach(id, seed, { claimed });
  const r = rr.search();
  const problems: string[] = [];
  if (!r.exitReached) problems.push('the shrine is never reached');
  for (const c of r.missed) problems.push(`${c.type} #${c.id} at (${Math.round(c.x)}, ${Math.round(c.y)}) is never picked up`);
  for (const a of r.traps) problems.push(`stranded at ${a.key}`);
  for (const pid of [...claimed].filter((p) => !r.platforms.has(p) && !rr.buried(p))) problems.push(`the level check reaches platform ${pid}, the engine never does`);
  assert.deepEqual(problems.slice(0, 12), []);
});
