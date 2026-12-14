/**
 * A rescue ends a puzzle room's pending wait (firsttimer.ts placeAt; ENG-TOOLS 12-12). The bot stands 3 s at a puzzle room it walks into,
 * then is put past it (puzzleWait). A rescue that came inside those 3 s put him further on, and the stale wait then put him BACK past the
 * room: 4-1 expert Normal seed 10 dropped into the knot-pulley room's box at 277.67 s, was rescued onto the shrine's ledge at 277.87 s,
 * and at 280.70 s was set back past the room, 3,700 px down; he then fell back there again and was stranded (logs/trace-4-1-s10-*.txt).
 * Planted on that same build: a wait pending, a rescue, then 5 s of play: never put past the room after the rescue.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FirstTimerRun, FT_EXPERT, freshPhone } from './firsttimer.ts';

test('a rescue inside a puzzle room\'s 3 s wait is not undone by the wait (4-1 expert Normal seed 10)', () => {
  freshPhone(FT_EXPERT.setting);
  const run = new FirstTimerRun('4-1', 10, FT_EXPERT, { cap: 5 });
  const r = run as unknown as Record<string, any>;
  const room = r.e.kit.rooms[0];
  assert.ok(room?.beyond, '4-1 seed 10 lays a puzzle room with a put-past spot');
  // he stands in the room's box, grounded, as at 277.67 s; the room's wait is pending
  const floor = (run.sim.platforms as Array<{ x: number; y: number; width: number }>).find((q) => q.y > room.box.y0 && q.y < room.box.y1 && q.x < room.beyond.x - 200 && q.x + q.width > room.box.x0 + 100);
  assert.ok(floor, 'a floor inside the room\'s box away from its put-past spot');
  run.sim.stand(floor.x + floor.width / 2, floor.y);
  run.prog.relocate(run.sim.p);
  r.visited.add(room.ri);
  r.roomAt.set(room.ri, 0);
  r.puzzleWait = { until: 3, room: room.ri };
  const puts: Array<{ x: number; y: number; t: number }> = [];
  const place = r.placeAt.bind(run);
  r.placeAt = (x: number, y: number) => { puts.push({ x: Math.round(x), y: Math.round(y), t: +run.t.toFixed(2) }); place(x, y); };
  assert.equal(r.rescue(), true, 'the rescue puts him further on');
  const at = puts[0];
  run.play();
  const back = puts.slice(1).filter((q) => Math.abs(q.x - room.beyond.x) < 2 && Math.abs(q.y - room.beyond.y) < 2);
  assert.deepEqual(back, [], `rescued to ${at.x},${at.y}, then put back past the room at ${JSON.stringify(back)}`);
});
