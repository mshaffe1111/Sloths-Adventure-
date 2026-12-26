/**
 * "IF I MISS, I START THAT ROOM AGAIN" (the lead, 12-23): in every room of 5-9, on both settings, he is thrown at its left side, at its right side and out of its
 * foot. He comes back at that room's own door, or, thrown out by the way on, he has made it: never on a floor below, never at another room's door.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import type { W5Play } from './w5Play.ts';
import type { Setting } from './direct/lay.ts';

for (const s of ['normal', 'easy'] as Setting[]) {
  test(`${s}: thrown left, right and under, he is back at the door of the room he was in`, (t) => {
    setDifficulty(s);
    try {
      const N = 14;
      let back = 0, on = 0;
      for (let i = 0; i < N; i++) for (const [how, vx] of [['left', -900], ['right', 900], ['under', 0]] as const) {
        const sim = new RealPlay('5-9', 1), rooms = (sim.e as unknown as { w5: W5Play }).w5.rooms!, r = rooms.row.rooms[i], where = `${s} ${r.id}, thrown ${how}`;
        assert.equal(rooms.row.rooms.length, N);
        sim.stand(r.door.x, r.door.floor);
        for (let k = 0; k < 20; k++) sim.frame();
        assert.equal(rooms.at, i, `${where}: he is in it`);
        const was = rooms.misses, dir = r.out.x >= r.door.x ? 1 : -1;
        // (from the middle of the room, under its floors: over the foot, so that nothing holds him up)
        Object.assign(sim.p, { x: (r.x0 + r.x1) / 2, y: r.bottom - 6, vx, vy: 120, grounded: false });
        for (let k = 0; k < 90 && rooms.misses === was && rooms.at === i; k++) { if (vx && k < 12) sim.p.vx = vx; sim.frame(); }
        if (rooms.misses > was) {
          back++;
          assert.ok(Math.abs(sim.p.x - r.door.x) < 40 && Math.abs(sim.p.y - r.door.floor) < 40, `${where}: at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, its door is ${r.door.x}, ${r.door.floor}`);
        } else if (rooms.at === i) { on++; assert.ok(sim.p.x >= r.x0 && sim.p.x <= r.x1 && sim.p.y > r.top - 90 && sim.p.y < r.bottom + 100, `${where}: still in his room (${Math.round(sim.p.x)}, ${Math.round(sim.p.y)})`); }
        else assert.ok(vx * dir > 0 && Math.abs(sim.p.y - r.out.floor) < 170, `${where}: out of his room at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, not by its way on`);
      }
      t.diagnostic(`${back} of ${3 * N} back at the door, ${on} still in the room (a floor, or 2's jelly, caught him)`);
    } finally { setDifficulty('normal'); }
  });
}

test('his orchid picked: the shared door wears it for as long as a miss leads there, and a miss goes to that door; the crux keeps its own', () => {
  const sim = new RealPlay('5-9', 1), e = sim.e as unknown as { w5: W5Play; dare: { posts: Array<{ phase: string }> } }, rooms = e.w5.rooms!, id = (q: string) => rooms.row.rooms.findIndex((r) => r.id === q);
  const into = (q: string) => { const r = rooms.row.rooms[id(q)]; sim.stand(r.door.x, r.door.floor); for (let k = 0; k < 10; k++) sim.frame(); assert.equal(rooms.at, id(q)); return r; };
  const missed = () => { rooms.miss('fall'); for (let k = 0; k < 3; k++) sim.frame(); return rooms.row.rooms[rooms.at].id; };
  for (const q of ['same', 'view2', 'last', 'answered']) { into(q); assert.equal(rooms.golden, -1, `${q}: the orchid still on its post`); assert.equal(missed(), q); }
  e.dare.posts[0] = { ...e.dare.posts[0], phase: 'bare' };
  for (const q of ['same', 'view2', 'last']) { into(q); assert.equal(rooms.golden, id('same'), `${q}: the gold over the first door`); assert.equal(missed(), 'same'); }
  into('answered');
  assert.equal(rooms.golden, -1, 'the crux: no gold');
  assert.equal(missed(), 'answered');
  into('round');
  assert.equal(rooms.golden, -1, 'nor in a room before the post');
});
