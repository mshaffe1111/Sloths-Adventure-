/** THREE HALLS ON ONE LEVEL (7-6; ENG-W7DIG): each falls by the picture that hangs over it, the engine is in the one he is in, and a bot that knows nothing of pictures gets through all three
 *  with the hand that plays them (tools/difficulty/pictureHand.ts). The three digs one after the other on one road: direct/digHarness.ts threeDigsLayout */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_TOY, digHallLayout, threeDigsLayout } from './direct/digHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import { BAY, dugGrab, dugOver, leftOf, rockAt, type DugHold } from './dugHall.ts';
import { HAND_REACH, HANG_DROP } from './rope.ts';
import type { DigGame } from './pictures/dig.ts';
import { pictureHand } from '../../tools/difficulty/pictureHand.ts';
import type { Who } from '../../tools/difficulty/hand.ts';

const open = (setting: Setting = 'normal', seed = 1, lay: (s: Setting) => DirectLayout = (s) => digHallLayout(s, 'dig-three', seed)) => {
  const r = chairToy(DIG_TOY, lay, setting), e = r.e as unknown as { pieces: Array<{ kind: string }>; dugP: DugHallPiece; dug: DugHallPiece['hall']; exitOn: boolean };
  return { r, e, W: e.pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece, halls: e.pieces.filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[] };
};
const modes = (h: readonly DugHallPiece[]) => h.map((q) => q.mode).join(' ');

test('first step to door by a bot that only runs right, the hand on the pictures: every picture breaks the hall under it, as he dug it, and no other', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as Who[]) for (const seed of [1, 2]) {
    const { r, e, W, halls } = open(set, seed), hand = pictureHand(r, who, seed, { through: true }), name = `${set} ${who} ${seed}`;
    assert.equal(halls.length, 3); assert.equal(modes(halls), 'whole whole whole');
    const seen = new Set<string>();
    for (let f = 0; f < 300 * 30 && !e.exitOn; f++) {
      r.frame(hand.pad() ?? { right: true });
      seen.add(modes(halls));
      const here = halls.findIndex((q) => q.away(r.p.x, r.p.y) === 0);
      if (here >= 0) { assert.equal(e.dugP, halls[here], `${name}: he is in hall ${here + 1}`); assert.equal(e.dug, halls[here].hall); }
    }
    assert.ok(e.exitOn, `${name}: out by the door (he is at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
    assert.deepEqual([...seen].filter((m) => !m.includes('breath') && !m.includes('fall')), ['whole whole whole', 'open whole whole', 'open open whole', 'open open open'], name);
    assert.deepEqual([hand.plays.map((q) => q.wall), hand.plays.every((q) => q.done), [...hand.halls]], [[0, 1, 2], true, [0, 1, 2]]);
    W.walls.forEach((w, k) => {
      const g = (w.game as unknown as { game: DigGame }).game, h = halls[k].hall;
      assert.ok(dugOver(h, w.row) && !halls[k].opened);
      for (const q of g.squares) if (q.y > 0) assert.ok(!rockAt(h, q.x, q.y) || h.rubble?.some((s) => s.x === q.x && s.y === q.y), `${name}: hall ${k + 1}, ${q.x} ${q.y} is what he dug`);
    });
  }
});

test('the hand says nothing where there is no picture to play, and never while the bot has the run', () => {
  const { r } = open(), hand = pictureHand(r, 'sure', 1);
  assert.equal(hand.pad(), null);
  let mine = 0;
  for (let f = 0; f < 900; f++) { const q = hand.pad(); if (!q) mine++; r.frame(q ?? {}); }
  assert.equal(hand.plays.length, 0, 'the bot stands, and he stands'); assert.equal(mine, 900);
});

test('put back in the second hall he stands on its own sill, and it is as he dug it, its crusts whole again', () => {
  const { r, halls } = open(), hand = pictureHand(r, 'ordinary', 1, { through: true });
  for (let f = 0; f < 200 * 30 && halls[1].mode !== 'open'; f++) r.frame(hand.pad() ?? { right: true });
  for (let f = 0; f < 60; f++) r.frame({});
  const H = halls[1], asDug = (q: DugHallPiece) => [...(q as unknown as { his: { rows: readonly string[] } }).his.rows], k = [...H.thin.keys()][0];
  if (k !== undefined) { H.thin.get(k)!.gone = true; }
  (r.e as unknown as { respawnAtCheckpoint(why: string, life?: boolean): void }).respawnAtCheckpoint('hurt', false);
  for (let f = 0; f < 90; f++) r.frame({});
  assert.ok(Math.abs(r.p.y - H.hall.y) < 4 && r.p.x > H.hall.x0 - 200 && r.p.x < leftOf(H.hall, 1), `he stands at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; the hall is at ${H.hall.x0}, ${H.hall.y}`);
  // (and the first hall too: a crust that went under him there is back)
  assert.deepEqual([H.mode, [...H.hall.rows], [...halls[0].hall.rows]], ['open', asDug(H), asDug(halls[0])]);
  assert.ok([...H.thin.values()].every((q) => !q.gone && q.t < 0));
});

test('a hall he is far from rests; one that falls does not', () => {
  const { r, halls } = open();
  for (let f = 0; f < 60; f++) r.frame({});
  assert.ok(halls[0].t > 1); assert.equal(halls[1].t, 0); assert.equal(halls[2].t, 0);
  // (and the first again, once he has gone on to the last)
  const hand = pictureHand(r, 'ordinary', 1, { through: true });
  for (let f = 0; f < 300 * 30 && hand.halls.length < 2; f++) r.frame(hand.pad() ?? { right: true });
  for (let f = 0; f < 200 && r.p.x < halls[2].hall.x0 - 60; f++) r.frame({ right: true });
  const was = halls[0].t; for (let f = 0; f < 30; f++) r.frame({});
  assert.equal(halls[0].t, was); assert.equal(halls[0].mode, 'open');
});

test('one hall of three plays as it does alone: the same thumb, the same place, frame by frame, till he is out of it', () => {
  const a = open('normal', 1, (s) => digHallLayout(s, 'dig-short', 1)), b = open(), A = pictureHand(a.r, 'ordinary', 1, { through: true }), B = pictureHand(b.r, 'ordinary', 1, { through: true });
  let n = 0;
  for (; n < 200 * 30 && !A.halls.length; n++) { a.r.frame(A.pad() ?? { right: true }); b.r.frame(B.pad() ?? { right: true }); assert.deepEqual([a.r.p.x, a.r.p.y], [b.r.p.x, b.r.p.y], `frame ${n}`); }
  assert.ok(A.halls.length === 1 && n > 600);
});

test('a level is refused whose hall no picture breaks, or two, or two halls in one place', () => {
  const bad = (change: (L: DirectLayout) => DirectLayout, why: RegExp) => assert.throws(() => open('normal', 1, (s) => change(threeDigsLayout(s))), why);
  bad((L) => ({ ...L, beats: L.beats.map((b, i) => (i === 1 ? { ...b, pictures: [] } : b)) }), /0 pictures hang over its floor/);
  bad((L) => ({ ...L, beats: L.beats.map((b, i) => (i === 1 ? { ...b, pictures: [...b.pictures!, { ...b.pictures![0], x: b.pictures![0].x + 600 }] } : b)) }), /2 pictures hang over its floor/);
  bad((L) => ({ ...L, beats: L.beats.map((b, i) => (i === 1 ? { ...b, dug: L.beats[0].dug } : b)) }), /two dug halls in one place/);
});

test('hand over hand under the roof of the way out he lets go where the hall ends: past it there is no roof of the hall\'s to hold, and he can\'t take one there (DIRECT-58)', () => {
  const { r, halls } = open(), hand = pictureHand(r, 'ordinary', 1, { through: true });
  for (let f = 0; f < 300 * 30 && !hand.halls.includes(2); f++) r.frame(hand.pad() ?? { right: true });
  let seen = 0;
  for (const H of halls) {
    const h = H.hall, end = leftOf(h, 9), row = h.falls!.door.r, roof = h.y + (row - 1) * BAY.h, floor = roof + BAY.h;
    if (!rockAt(h, 8, row - 1)) continue;
    const e = r.e as unknown as { dugHold: DugHold | null };
    // (he has come along it from inside: his hands are on it, 120 before the hall's end)
    const hold: DugHold = { on: 'roof', d: 1, hx: end - 120, hy: roof, fresh: true };
    e.dugHold = null; Object.assign(r.p, { x: end - 120, y: floor, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); r.frame({});
    Object.assign(r.p, { x: end - 120, y: roof + HANG_DROP, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true }); e.dugHold = hold; (r.e as unknown as { dugFrom: unknown }).dugFrom = null;
    r.frame({}); assert.equal(e.dugHold, hold, 'he has the roof');
    seen++;
    let far = 0; for (let f = 0; f < 120; f++) { r.frame(f < 4 ? {} : { right: true }); if (e.dugHold) far = Math.max(far, r.p.x); if (r.p.grounded && r.p.x > end + 60) break; }
    assert.ok(far > end - 40 && far <= end + 2, `he holds on to ${(far - end).toFixed(0)} past the hall's end`);
    assert.ok(r.p.grounded && Math.abs(r.p.y - floor) < 4, 'and stands on the way out');
    const at = (x: number) => dugGrab(h, x, roof + HAND_REACH, { x, y: roof + HAND_REACH + 6 }, { x: 0, up: true, down: 0, grounded: false });
    assert.equal(at(end - 60)?.on, 'roof'); assert.equal(at(end + 20), null, 'nothing to take there');
  }
  assert.ok(seen >= 2);
});
