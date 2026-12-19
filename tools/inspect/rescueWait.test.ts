/**
 * A rescue ends a puzzle room's pending wait (firsttimer.ts placeAt; ENG-TOOLS 12-12). The bot stands 3 s at a puzzle room it walks into,
 * then is put past it (puzzleWait). A rescue that came inside those 3 s put him further on, and the stale wait then put him BACK past the
 * room: 4-1 expert Normal seed 10 dropped into the knot-pulley room's box at 277.67 s, was rescued onto the shrine's ledge at 277.87 s,
 * and at 280.70 s was set back past the room, 3,700 px down; he then fell back there again and was stranded (logs/trace-4-1-s10-*.txt).
 * Planted on that same build: a wait pending, a rescue, then 5 s of play: never put past the room after the rescue.
 *
 * The room is found by what a stage lays, never by a stage id (ENG-CAM39 job 18: the hand-made 4-1 lays no puzzle room, and the test
 * read null rooms): the first stage, in the game's order, whose build lays a puzzle room with a put-past spot, a floor in its box well
 * away from that spot, and a place further on to be rescued to.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FirstTimerRun, FT_EXPERT, freshPhone } from './firsttimer.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';

type Floor = { x: number; y: number; width: number };
type Room = { ri: number; box: { x0: number; x1: number; y0: number; y1: number }; beyond: { x: number; y: number } | null };

/** a place to stand inside the room's box, on a floor, at least 200 px from its put-past spot (so a put there is told from the rescue) */
function standIn(room: Room, floors: Floor[]): { x: number; y: number } | null {
  const b = room.beyond!;
  for (const q of floors) {
    if (q.y <= room.box.y0 || q.y >= room.box.y1) continue;
    const a = Math.max(q.x + 20, room.box.x0 + 40), z = Math.min(q.x + q.width - 20, room.box.x1 - 40);
    for (const x of [(a + z) / 2, a, z]) if (x >= a && x <= z && Math.abs(x - b.x) >= 200) return { x, y: q.y };
  }
  return null;
}

/** the first stage (game order, seed 1) that lays such a room and can be rescued from it: the run, the room and where he stands */
function roomStage() {
  for (const c of generateAllLevels().filter((l) => !l.secret)) {
    freshPhone(FT_EXPERT.setting);
    const run = new FirstTimerRun(c.id, 1, FT_EXPERT, { cap: 5 });
    const r = run as unknown as Record<string, any>;
    for (const room of (r.e.kit?.rooms ?? []) as Room[]) {
      if (!room.beyond) continue;
      const at = standIn(room, run.sim.platforms as Floor[]);
      if (at) return { id: c.id, run, r, room, at };
    }
  }
  return null;
}

test('a rescue inside a puzzle room\'s 3 s wait is not undone by the wait (the first stage that lays a puzzle room with a put-past spot)', () => {
  const found = roomStage();
  assert.ok(found, 'some stage lays a puzzle room with a put-past spot and a floor in its box');
  const { id, run, r, room, at } = found;
  // he stands in the room's box, grounded, as 4-1 seed 10 did at 277.67 s; the room's wait is pending
  run.sim.stand(at.x, at.y);
  run.prog.relocate(run.sim.p);
  r.visited.add(room.ri);
  r.roomAt.set(room.ri, 0);
  r.puzzleWait = { until: 3, room: room.ri };
  const puts: Array<{ x: number; y: number; t: number }> = [];
  const place = r.placeAt.bind(run);
  r.placeAt = (x: number, y: number) => { puts.push({ x: Math.round(x), y: Math.round(y), t: +run.t.toFixed(2) }); place(x, y); };
  assert.equal(r.rescue(), true, `${id}: the rescue puts him further on`);
  const first = puts[0];
  run.play();
  const b = room.beyond!;
  const back = puts.slice(1).filter((q) => Math.abs(q.x - b.x) < 2 && Math.abs(q.y - b.y) < 2);
  assert.deepEqual(back, [], `${id} room ${room.ri}: rescued to ${first.x},${first.y}, then put back past the room at ${JSON.stringify(back)}`);
});
