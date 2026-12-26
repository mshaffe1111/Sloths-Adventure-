/**
 * A RESCUE NEVER SETS HIM DOWN INSIDE A BLOCK (ENG-BOTS2, 12-22; found by DIRECT-53: child Normal seed 7 was put half inside one, walked on
 * inside it and fell out of the world, counted a life lost to a pit). A spot is one where the engine itself would hold him out of the
 * block (its own body, engine.ts the solid ground blocks); the rescue takes the next place on the way that is free.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FirstTimerRun, FT_EXPERT, freshPhone } from '../../tools/inspect/firsttimer.ts';

function rescued(block?: (at: { x: number; y: number }) => object) {
  freshPhone(FT_EXPERT.setting);
  const run = new FirstTimerRun('1-1', 1, FT_EXPERT, { cap: 5 });
  const r = run as unknown as Record<string, any>;
  const puts: Array<{ x: number; y: number }> = [];
  r.placeAt = (x: number, y: number) => { puts.push({ x, y }); };
  if (block) {
    const first = rescued();
    run.sim.platforms.push(block(first) as never);
  }
  assert.equal(r.rescue(), true, 'there is a place further on');
  return puts[0];
}

test('a block over half of the next spot: he is set down further on, out of it; one clear of him, or one he can step over, moves nothing', () => {
  const free = rescued();
  const wall = (dx: number, top: number, height: number) => (at: { x: number; y: number }) => ({ id: 99001, type: 'solid', x: at.x + dx, y: at.y - top, width: 60, height });
  for (const [what, dx] of [['its right half', 5], ['its left half', -65], ['all of it', -30]] as const) {
    const at = rescued(wall(dx, 100, 160)), b = { x0: free.x + dx, x1: free.x + dx + 60 };
    assert.ok(at.x - 19 >= b.x1 || at.x + 19 <= b.x0 || at.y <= free.y - 100, `${what} in the block x ${b.x0}..${b.x1}: set down at ${at.x},${at.y}`);
  }
  assert.deepEqual(rescued(wall(20, 100, 160)), free, 'a block beside him');
  assert.deepEqual(rescued(wall(5, 300, 160)), free, 'a block over his head');
});
