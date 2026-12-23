/** 7-7 WHOLE, IN GRAY (DIRECT-62; heavyHarness.ts, toy 7-57): the rooms are the ones ENG-W6HERD's hand and DIRECT-54's solver proved, one behind the other in the ruled order, and the whole is walked in one go */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layRoom } from './direct/brinkLay.ts';
import { HEAVY_ROOMS, heavyLayout } from './direct/heavyHarness.ts';
import { playHeavy } from '../../tools/difficulty/heavyHand.ts';

const rows = heavyLayout('normal').beats.flatMap((b) => b.rollers ?? []);
/** a room's stones, hollow, wall and vines, from its own left end */
const own = (r: (typeof rows)[number]) => { const x = r.edges!.bounds[0], v = (r.edges!.vines ?? []).map((q) => ({ ...q, x: Math.round(q.x - x) })), s = r.edges!.slope; return JSON.stringify([r.stones.map((q) => ({ ...q, x: q.x - x })), r.hollow!.x - x, r.gate!.x - x, r.edges!.bounds[1] - x, r.edges!.keeps, r.edges!.next, v, s && [s.x0 - x, s.x1 - x]]); };

test('seven rooms in the ruled order, each the proved one, moved along and nothing else; the rest and its flag between the two hard ones', () => {
  assert.deepEqual(HEAVY_ROOMS.map((q) => q.n), ['1', '2', '3', '4', '5', '6', 'slope']);
  HEAVY_ROOMS.forEach((q, i) => assert.equal(own(rows[i]), own(layRoom(q, 500, 1000).rollers[0]), `room ${q.n}`));
  const flags = heavyLayout('normal').beats.flatMap((b) => b.flags ?? []);
  assert.ok(flags.length === 1 && flags[0].x > rows[4].edges!.bounds[1] + 60 && flags[0].x < rows[5].edges!.bounds[0] - 60);
});

test('room 1: he comes up behind the little one the way he walks, so the push that offers itself is the wrong edge', () => {
  const [q] = HEAVY_ROOMS, vine = q.vines![0][0], little = q.stones[0].mid;
  assert.ok(vine < little && q.hollow[0] < little, 'up on the left of it, and the hollow lies left too');
  assert.ok(!q.keeps!.includes('L600,0'), 'off the right edge it can never be done any more: it laughs');
});

test('the ground runs on from door to door: no step in it higher than one hop', () => {
  const L = heavyLayout('normal'), top = (x: number) => Math.min(...L.beats.flatMap((b) => b.floors ?? []).filter((f) => !f.thin && x >= f.x0 && x < f.x1).map((f) => f.y));
  for (let i = 0; i + 1 < rows.length; i++) for (let x = rows[i].edges!.bounds[1]; x < rows[i + 1].edges!.bounds[0]; x += 10) {
    assert.ok(Number.isFinite(top(x)), `no ground at x ${x}`);
    assert.ok(Math.abs(top(x + 10) - top(x)) <= 80, `a step of ${Math.abs(top(x + 10) - top(x))} px at x ${x}`);
  }
});

test('a hand that knows the way walks the whole of it, from any room too, and nothing hurts him', () => {
  for (const s of ['normal', 'easy'] as const) { const q = playHeavy(s, 'child', 1); assert.ok(q.done, `${s}: ${q.log.join(' | ')}`); assert.equal(q.laughs, 0); assert.ok(q.seconds > 120, `${q.seconds} s`); }
  HEAVY_ROOMS.forEach((_, i) => { const L = heavyLayout('normal', i); assert.ok(L.spawn.x < rows[i].edges!.bounds[0] && L.spawn.x > (rows[i - 1]?.edges!.bounds[1] ?? 0), `from room ${i}`); });
});
