/**
 * ONE DOOR FOR SEVERAL ROOMS (ENG-W5F; w5Rooms.ts SharedDoorRow, laid by lay.ts Beat.sharedDoor; the post is w5Dare.ts's), in the real
 * engine, both settings, on direct/dareHarness.ts sharedDoorLayout:
 *   - the orchid picked: a miss in any of its rooms sets him at the FIRST one's door, nothing lost, the view there with him, and every one of
 *     them started again; the room after them keeps its own door
 *   - the orchid kept: every room keeps its own door
 *   - Easy: the picked post's bud keeps his door for one miss more, and a miss in the first room never spends it
 *   - a pot in a room starts again with it
 *   - the maker refuses a bad shared door, each fault planted
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DT, RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CROWD_TOY } from './direct/roomsHarness.ts';
import { sharedDoorLayout } from './direct/dareHarness.ts';
import type { DarePiece } from './pieces/darePiece.ts';
import type { W5Rooms } from './w5Rooms.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

type Eng = { dare: DarePiece; w5: { rooms: W5Rooms }; lives: number; camera: { x: number; viewportWidth: number } };
function onToy(s: Setting, fn: (sim: RealPlay, e: Eng) => void, edit?: (L: DirectLayout) => void): void {
  const mk = (q: Setting) => { const L = structuredClone(sharedDoorLayout(q)); edit?.(L); return L; };
  DIRECT_LEVELS[CROWD_TOY] = { id: CROWD_TOY, layouts: [{ normal: mk('normal'), easy: mk('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(CROWD_TOY), () => {
      setDifficulty(s);
      const sim = new RealPlay(CROWD_TOY, 1);
      sim.safe = false;
      fn(sim, sim.e as unknown as Eng);
    });
  } finally {
    delete DIRECT_LEVELS[CROWD_TOY];
    setDifficulty('normal');
  }
}
const idle = (sim: RealPlay, secs: number) => { for (let t = 0; t < secs - 1e-9; t += DT) sim.frame({}); };
/** he picks the orchid himself: stands at the post, then holds the crouch till it is his */
function pick(sim: RealPlay, e: Eng): void {
  sim.stand(420, 900);
  idle(sim, 0.8);
  for (let t = 0; t < 3 && e.dare.count.picked === 0; t += DT) sim.frame({ down: true });
  assert.equal(e.dare.count.picked, 1, 'the orchid is his');
  idle(sim, 0.3);
}
/** put in room i at its door, he falls out of it: where he is the frame it is a miss */
const GAPS = [920, 1205, 1720, 2085];
function fall(sim: RealPlay, e: Eng, i: number): { x: number; y: number; at: number } {
  const r = e.w5.rooms.row.rooms[i], n = e.w5.rooms.misses;
  sim.stand(r.door.x, r.door.floor);
  idle(sim, 0.3);
  assert.equal(e.w5.rooms.at, i);
  sim.fly(GAPS[i], r.door.floor - 4, 0, 60, 0);
  for (let t = 0; t < 4 && e.w5.rooms.misses === n; t += DT) sim.frame({ right: true });
  assert.equal(e.w5.rooms.misses, n + 1, `room ${i + 1}: one miss`);
  return { x: Math.round(sim.p.x), y: Math.round(sim.p.y), at: e.w5.rooms.at };
}
const door = (e: Eng, i: number) => { const r = e.w5.rooms.row.rooms[i]; return { x: r.door.x, y: r.door.floor, at: i }; };

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the orchid kept, every room keeps its own door`, () => {
    onToy(s, (sim, e) => {
      for (const i of [2, 1, 0, 3]) assert.deepEqual(fall(sim, e, i), door(e, i));
      assert.equal(e.dare.posts[0].phase, 'whole');
    });
  });

  test(`${s}: the orchid picked, a miss in the last of its rooms sets him at the first one's door, all of them started again, nothing lost`, () => {
    onToy(s, (sim, e) => {
      pick(sim, e);
      if (s === 'easy') {
        // (the bud: a miss in the first room is at its own door anyway, and spends nothing; then one miss in the last is still at its own)
        assert.deepEqual(fall(sim, e, 0), door(e, 0));
        assert.equal(e.dare.posts[0].phase, 'bud');
        assert.deepEqual(fall(sim, e, 2), door(e, 2));
      }
      assert.equal(e.dare.posts[0].phase, 'bare');
      const hp = sim.p.hp, lives = e.lives;
      for (const i of [2, 1]) {
        // (room 2's crumbling step is gone as he misses: whole again when he is sent back)
        const step = sim.platforms.find((q) => q.x === 1225)!;
        const r = e.w5.rooms.row.rooms[i];
        sim.stand(r.door.x, r.door.floor);
        idle(sim, 0.3);
        if (i === 1) step.broken = true;
        assert.deepEqual(fall(sim, e, i), door(e, 0), `room ${i + 1}`);
        assert.equal(!!step.broken, false, 'the step is whole');
        assert.ok(sim.p.x > e.camera.x && sim.p.x < e.camera.x + e.camera.viewportWidth, 'the view is there with him');
        idle(sim, 0.5);
        assert.equal(e.w5.rooms.at, 0, 'and he goes on from there');
      }
      assert.deepEqual(fall(sim, e, 0), door(e, 0));
      assert.deepEqual(fall(sim, e, 3), door(e, 3), 'the room after them keeps its own');
      assert.deepEqual([sim.p.hp, e.lives], [hp, lives]);
    });
  });

  test(`${s}: a pot in a room holds still till he is in it, and starts again with it at a miss`, () => {
    onToy(s, (sim, e) => {
      const r = e.w5.rooms.row.rooms[0];
      sim.stand(300, 900);
      idle(sim, 1.5);
      assert.ok(e.dare.steams[0].t <= DT + 1e-6, `held at its start (${e.dare.steams[0].t})`);
      sim.stand(r.door.x, r.door.floor);
      idle(sim, 1);
      assert.ok(e.dare.steams[0].t > 0.8, 'it breathes with him there');
      fall(sim, e, 0);
      assert.ok(e.dare.steams[0].t <= 2 * DT + 1e-6, `and from its start at a miss (${e.dare.steams[0].t})`);
    }, (L) => { L.beats[1].floors![0].x1 = 885; L.beats[1].floors!.splice(1, 2); L.beats[1].steam = [{ x: 740, floor: 900, top: 640, breath: { rest: 1.4 } }]; });
  });
}

test('the maker refuses a bad shared door, in words', () => {
  const bad = (edit: (L: DirectLayout) => void, says: RegExp) => assert.throws(() => onToy('normal', () => {}, edit), says);
  bad((L) => { L.beats[0].sharedDoor!.rooms = ['soft', 'nowhere']; }, /no room 'nowhere'/);
  bad((L) => { L.beats[0].sharedDoor!.rooms = ['soft']; }, /two rooms or more/);
  bad((L) => { L.beats[0].sharedDoor!.rooms = ['soft', 'moon']; }, /do not follow each other/);
  bad((L) => { L.beats[0].sharedDoor!.post.x = 400; }, /no orchid post at \(400, 900\)/);
  bad((L) => { L.beats[0].sharedDoor = undefined; L.beats[5].posts = [{ x: 2500, floor: 335 }]; L.beats[5].flags = []; L.beats[5].sharedDoor = { post: { x: 2500, floor: 335 }, rooms: ['moon', 'climb'] }; }, /stands past room moon's door/);
  bad((L) => { L.beats[5].sharedDoor = { post: { x: 420, floor: 900 }, rooms: ['moon', 'climb'] }; }, /room moon shares a door already/);
});
