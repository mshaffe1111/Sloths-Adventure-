/**
 * THE TIME MODEL TIMES A LAID STAGE BY THE ROUTE IT IS PLAYED ON (ENG-43A job 3; stageTime.ts modelStage, playedRoute, playedOnly):
 *   - a laid direct level whose way runs back and forth (a loop: east, up, back west, up, east again, as 4-2 and 3-7 are laid) is timed
 *     by the px walked along its route, not by its spawn-to-exit x (planted: the x span again, RED);
 *   - a laid climb with no chain (a direct climb, as 4-1) is timed along its route, as played (climbTime.ts modelPlayed), never as a second;
 *   - a stage the generators build is never timed so (playedOnly false: they record a chain or a tower route, or are not laid).
 * The toys here are laid in the test from rows (direct/lay.ts): no stage of the game is named.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage, playedOnly, playedRoute, walkSpeed } from './stageTime.ts';
import { validateStage } from './levelCheck.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import type { LevelConfig } from './types.ts';

const cfg = (objectiveType: string): LevelConfig => ({ ...generateAllLevels().find((l) => l.objectiveType === objectiveType && !l.secret)!, id: 'toy-time', objectiveType } as LevelConfig);

/** east along the ground, up a vine at its far end, back west along a shelf, up a vine at its near end, east along the top to the exit */
const LOOP: DirectLayout = {
  width: 3400, height: 1300, spawn: { x: 160, floor: 900 }, exit: { x: 2800, floor: 300 },
  beats: [
    {
      name: 'the loop', x0: 0, x1: 3400,
      floors: [{ x0: 0, x1: 3000, y: 900 }, { x0: 200, x1: 3000, y: 600, thin: 24 }, { x0: 200, x1: 3200, y: 300, thin: 24 }],
      climbs: [{ x: 2900, top: 600, bottom: 900 }, { x: 260, top: 300, bottom: 600 }],
    },
  ],
};

test('a laid loop is timed by the px walked along its route, not its spawn-to-exit x (the x span would read it a third as long)', () => {
  const st = layDirect(cfg('sprint'), LOOP, 'normal');
  assert.ok(validateStage(st).ok, validateStage(st).errors.join('; '));
  assert.ok(playedOnly(st), 'a laid direct level');
  const r = playedRoute(st, MODEL_TYPICAL)!;
  const span = st.exitTotemX - st.spawnX;
  assert.ok(r.px > 2.5 * span, `the route ${Math.round(r.px)} px, the x span ${span} px`);
  const m = modelStage(st, MODEL_TYPICAL);
  assert.ok(Math.abs(m.walk - r.px / walkSpeed(MODEL_TYPICAL)) < 1e-6, `the walk is the route's px at the model's pace (${m.walk.toFixed(1)} s)`);
  assert.ok(m.total > modelStage(st, MODEL_FAST).total, 'the quick player is quicker');
});

test('a laid climb with no chain is timed along its route, as played, never as a second', () => {
  const climb: DirectLayout = {
    width: 1200, height: 1600, spawn: { x: 160, floor: 1400 }, exit: { x: 900, floor: 500 },
    beats: [{
      name: 'up', x0: 0, x1: 1200,
      floors: [{ x0: 0, x1: 500, y: 1400 }, { x0: 300, x1: 1000, y: 1100, thin: 24 }, { x0: 0, x1: 700, y: 800, thin: 24 }, { x0: 400, x1: 1100, y: 500, thin: 24 }],
      climbs: [{ x: 450, top: 1100, bottom: 1400 }, { x: 650, top: 800, bottom: 1100 }, { x: 600, top: 500, bottom: 800 }],
    }],
  };
  const st = layDirect(cfg('ascent'), climb, 'normal');
  assert.ok(validateStage(st).ok, validateStage(st).errors.join('; '));
  assert.ok(playedOnly(st) && !st.meta?.ascentChain?.length, 'a laid climb, no chain');
  const t = modelStage(st, MODEL_TYPICAL).total;
  assert.ok(Math.abs(t - playedRoute(st, MODEL_TYPICAL)!.seconds) < 1e-6 && t > 10, `timed along its route: ${t.toFixed(1)} s`);
});

test('the generators\' stages are never timed by a played route (they record a chain, a tower route, or are not laid)', () => {
  const out: string[] = [];
  for (const c of generateAllLevels().filter((l) => !l.secret)) {
    setLayoutVariant(1);
    let st;
    try { st = generateStage({ ...c, unlocked: true }, 'normal'); } finally { setLayoutVariant(null); }
    if (playedOnly(st) && !st.direct && !(st.config.objectiveType === 'ascent' && !st.meta?.ascentChain?.length)) out.push(c.id);
  }
  assert.deepEqual(out, []);
});
