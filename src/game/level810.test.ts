/** 8-10, THREE WOODS IN ONE LEVEL (direct/level810.ts, pieces/monarchNights.ts; DIRECT-62): what happens inside a round is monarch.test.ts; here, that nothing in it is moved against anything else, and how one round leads to the next. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { roomXRange } from './cameraFollow.ts';
import { layout810 } from './direct/level810.ts';
import { ROUND_ROW, TWO_ROW, WOOD_ROW } from './direct/monarchHarness.ts';
import type { MonarchRow } from './monarch.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { MonarchNights } from './pieces/monarchNights.ts';

const open = (s: 'normal' | 'easy' = 'normal') => {
  const sim = chairToy('8-79', layout810, s), e = sim.e as unknown as { pieces: Array<{ kind: string }>; currentStage: { room: { x0: number; x1: number } }; checkpoint: { x: number; y: number }; fightWon: boolean; runScore: number; loseLife: (r: string) => void };
  return { sim, e, p: sim.p, q: e.pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights, D: e.pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece };
};
/** the round he is in is won, and its last pictures have run */
const wins = (o: ReturnType<typeof open>) => { const r = o.q.round; o.q.m.mode = 'won'; o.q.m.perch ??= o.q.m.row.perches[0]; for (let i = 0; i < 30 * 12 && o.q.round === r && !o.e.fightWon; i++) o.sim.frame({}); };

test('inside a round nothing stands anywhere else than it did: only the whole wood is moved', () => {
  const L = layout810('normal'), rows = L.beats.map((b) => b.monarch!);
  const home = (r: MonarchRow, x: number, y: number) => ({ ...r, painted: undefined, x0: r.x0 - x, x1: r.x1 - x, start: r.start - x, floor: r.floor - y, boughs: r.boughs.map((b) => ({ ...b, x0: b.x0 - x, x1: b.x1 - x, y: b.y - y })), perches: r.perches.map((q) => ({ ...q, x: q.x - x, y: q.y - y })) });
  [WOOD_ROW, TWO_ROW, ROUND_ROW].forEach((R, i) => assert.deepEqual(home(rows[i], rows[i].x0 - R.x0, rows[i].floor - R.floor), { ...R, painted: undefined }));
  // (and no wood is seen from another: a view is never as wide as what lies between them)
  for (let i = 1; i < 3; i++) assert.ok(rows[i].x0 - rows[i - 1].x1 > 700);
});

test('a round won leads to the next, with the hearts he has; the third won is the level, once', () => {
  const o = open(); for (let i = 0; i < 20; i++) o.sim.frame({});
  assert.equal(o.q.round, 0); assert.equal(o.q.far(), 0); assert.ok(o.D.hangs === null, 'the flowers of the second wood sleep');
  o.p.hp = 3; wins(o);
  assert.equal(o.q.round, 1); assert.equal(o.p.hp, 3); assert.equal(o.e.fightWon, false); assert.ok(Math.abs(o.q.far() - 1 / 3) < 1e-9);
  for (let i = 0; i < 20; i++) o.sim.frame({});
  assert.equal((o.D.hangs as { i: number } | null)?.i, 0, 'she brings him to the first flower'); assert.equal(Math.round(o.e.checkpoint.x), o.q.m.row.start);
  wins(o);
  assert.equal(o.q.round, 2); assert.equal(o.p.hp, 3); assert.equal(o.D.hangs, null); assert.ok(!o.p.noShadow && !o.p.grips, 'he is out of the flower');
  for (let i = 0; i < 40; i++) o.sim.frame({});
  assert.ok(o.p.grounded && Math.abs(o.p.y - o.q.m.row.floor) < 2, 'he stands on the third wood\'s floor'); assert.equal(o.q.holdsHim(), false);
  const was = o.e.runScore; wins(o); assert.equal(o.e.fightWon, true); for (let i = 0; i < 20; i++) o.sim.frame({}); assert.ok(o.e.runScore - was >= 20000 + 2000 * 3 && o.e.runScore - was < 30000);
});

test('a lost life puts him back at the start of the round he is in, never in the first', () => {
  const o = open(); wins(o); for (let i = 0; i < 90; i++) o.sim.frame({});
  o.e.loseLife('pit'); for (let i = 0; i < 30 * 6; i++) o.sim.frame({});
  assert.equal(o.q.round, 1); assert.ok(o.p.x > o.q.m.row.x0 && o.p.x < o.q.m.row.x1); assert.equal(o.p.hp, o.p.maxHp);
});

test('the view may go as far as the trunks of the wood he is in, and no further (the engine lays it by this, cameraFollow.ts roomXRange)', () => {
  const o = open(); for (const r of [0, 1, 2]) {
    assert.equal(o.q.round, r); const R = o.q.m.row, [lo, hi] = roomXRange(o.e.currentStage.room, 960); assert.deepEqual([lo, hi + 960], [R.x0 - 60, R.x1 + 60]);
    wins(o);
  }
});

test('the phone cut him off in the second round: there he goes on', () => {
  const o = open(), host = (o.sim.e as unknown as { pieceHost: Parameters<MonarchNights['resume']>[0] }).pieceHost;
  assert.equal(o.q.resume(host, [0]), false); assert.equal(o.q.resume(host, [9]), false); assert.equal(o.q.resume(host, [1]), true); o.sim.frame({}); assert.equal(o.q.round, 1);
});
