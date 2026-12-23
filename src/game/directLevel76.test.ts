/** 7-6 in gray (DIRECT-58; direct/level76.ts), on the real engine. Its last floor alone: palmToy.test.ts; its halls alone: digThree.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_76, level76Layout, MARKS_76 } from './direct/level76.ts';
import { BAY } from './dugHall.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';

const BOTH = ['normal', 'easy'] as const;

test('it lays on both settings: three digs, each with its own hall, each hall under the last, a flag on every sill', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), halls = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[], M = MARKS_76[s];
    assert.deepEqual(halls.map((q) => [q.hall.x0, q.hall.y]), M.halls.map((q) => [q.x0, q.y]));
    M.halls.forEach((h, k) => { assert.ok(h.out > h.y); if (k) assert.equal(h.y, M.halls[k - 1].out); });
    const flags = (r.e as unknown as { currentStage: { checkpoints: Array<{ x: number }> } }).currentStage.checkpoints.map((q) => q.x);
    for (const h of M.halls) assert.ok(flags.some((x) => x > h.x0 - 140 && x < h.x0), `a flag before the hall at ${h.x0}`);
    assert.ok(flags.some((x) => x > M.halls[2].x0 + 9 * BAY.w && x < M.palm.a), 'and one before the last floor');
  }
});

test('a miss on the three tiles is a heart and the ledge he left (Easy: only the ledge)', () => {
  for (const s of BOTH) {
    const r = chairToy(LEVEL_76, level76Layout, s), b = MARKS_76[s].beats.find((q) => q.name.startsWith('4'))!, hp = r.p.hp;
    r.stand(b.x0 + 200, b.y);
    for (let k = 0; k < 30 && r.p.x < b.x0 + 320; k++) r.frame({ right: true });
    let fell = false;
    for (let k = 0; k < 150; k++) { r.frame({}); fell ||= r.p.y > b.y + 300; }
    assert.ok(fell, 'the tile went from under him');
    assert.deepEqual([r.p.y, r.p.x < b.x0 + 260, r.p.hp], [b.y, true, hp - (s === 'normal' ? 1 : 0)]);
  }
});
