/** PETALS THAT LAY IN THE ROCK (dugFinds.ts, pieces/dugHallPiece.ts; 7-6's hall 2; ENG-W7DIG): the second dig played by hands on the engine, and what he then finds */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { Collectible } from './types.ts';
import { BAY, leftOf, rockAt, thinAt, topOf } from './dugHall.ts';
import { dugFinds, FIND_UP, shortWay } from './dugFinds.ts';
import { hallHand, pictureHand } from '../../tools/difficulty/pictureHand.ts';
import type { Kind } from '../../tools/difficulty/digHand.ts';
import type { Who } from '../../tools/difficulty/hand.ts';

function dug(kind: string, who: Who, seed: number, way: Kind = 'short') {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), 'normal'), H = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'dugHall') as unknown as DugHallPiece, hand = pictureHand(r, who, seed, { dig: way });
  const petals = () => (H.hall.finds ?? []).map((id) => r.e.collectibles.find((q: Collectible) => q.id === id)!) as Collectible[];
  return { r, H, hand, petals, fall: () => { for (let f = 0; f < 240 * 30 && H.mode !== 'open'; f++) r.frame(hand.pad() ?? { right: true }); assert.equal(H.mode, 'open'); } };
}
const cell = (H: DugHallPiece, q: Collectible) => ({ c: Math.round((q.x - leftOf(H.hall, 0)) / BAY.w - 0.5), r: Math.round((q.y + FIND_UP - H.hall.y) / BAY.h) });

test('in the rock till it falls: not drawn, not picked, not counted; then each lies on a floor of his own digging he can get to, no two together', () => {
  let crusts = 0, beside = 0, all = 0;
  { const { r, petals } = dug('dig-second', 'sure', 1), q = petals()[0]; Object.assign(r.p, { x: q.x, y: q.y + 20, vx: 0, vy: 0 }); r.frame({}); assert.ok(!q.collected, 'the rock keeps it, were he in the rock himself'); }
  for (const who of ['sure', 'ordinary', 'child'] as Who[]) for (const way of ['short', 'neat', 'greedy'] as Kind[]) for (const seed of [1, 2, 3, 4]) {
    const { H, petals, fall } = dug('dig-second', who, seed, way), name = `${who} ${way} ${seed}`;
    assert.equal(petals().length, 3); assert.ok(petals().every((q) => q.hidden && !q.collected));
    fall();
    const h = H.hall, short = shortWay(h), at = petals().map((q) => cell(H, q));
    assert.ok(petals().every((q) => !q.hidden && !q.collected), name);
    assert.equal(new Set(at.map((q) => `${q.c},${q.r}`)).size, 3, `${name}: three places`);
    for (const q of at) {
      assert.ok(!rockAt(h, q.c, q.r) && rockAt(h, q.c, q.r + 1), `${name}: ${q.c},${q.r}`);
      all++;
      if ([...H.thin.keys()].some((k) => { const t = thinAt(h, k); return t.c === q.c && t.r === q.r + 1; })) crusts++;
      if (!short.has(`${q.c},${q.r}`)) beside++;
    }
  }
  assert.equal(crusts, all, 'on his crusts, all of them'); assert.ok(beside / all > 0.6, `most of them beside the short way (${beside} of ${all})`);
});

test('from the sill, by the phone\'s own touch, a hand gets to any one of them, whatever crusts go under it on the way, and out by the door after', () => {
  let got = 0, all = 0, row = 0;
  /** he goes for this one; a crust may go before he comes, so where it lies is looked at anew */
  const fetch = (r: ReturnType<typeof dug>['r'], H: DugHallPiece, q: Collectible) => {
    for (let go = 0; go < 3 && !q.collected; go++) {
      const walk = hallHand(r, H, (k) => { const at = cell(H, q); return k.c === at.c && k.r === at.r && k.s === 'F'; });
      try { for (let f = 0; f < 60 * 30 && !q.collected; f++) { const pad = walk(); if (!pad) { for (let k = 0; k < 60 && !q.collected; k++) r.frame(r.p.x < q.x - 6 ? { right: true } : r.p.x > q.x + 6 ? { left: true } : {}); break; } r.frame(pad); } } catch { return false; }
    }
    return q.collected;
  };
  for (const who of ['sure', 'ordinary', 'child'] as Who[]) for (const seed of [1, 2, 3, 4, 5, 6]) {
    const { r, H, petals, fall } = dug('dig-second', who, seed); fall();
    r.useRealInput(); r.safe = true;
    for (const q of petals()) {
      H.respawn();
      Object.assign(r.p, { x: H.hall.x0 + 200, y: H.hall.y - 1, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (r.e as unknown as { dugHold: unknown }).dugHold = null;
      for (let f = 0; f < 20; f++) r.frame({});
      all++; if (fetch(r, H, q)) got++; else console.log(`${who} ${seed}: not the petal at ${JSON.stringify(cell(H, q))}\n${H.hall.rows.join('\n')}`);
      const out = hallHand(r, H); let f = 0; for (; f < 90 * 30; f++) { const pad = out(); if (!pad) break; r.frame(pad); }
      assert.ok(f < 90 * 30, `${who} ${seed}: out by the door`);
    }
    // (and all three in one go, crusts going as they go: nearly always. One that a gone crust led to is had by a jump from above, which this hand has not learnt)
    const w = dug('dig-second', who, seed); w.fall(); w.r.useRealInput(); w.r.safe = true;
    if (w.petals().every((q) => fetch(w.r, w.H, q))) row++;
  }
  assert.equal(got, all); assert.ok(row >= 15, `${row} of 18 digs give up all three in one go`);
});

test('a petal he leaves goes down with its crust and lies on the next floor; put back, both are where they were; taken, it stays taken', () => {
  const { r, H, petals, fall } = dug('dig-second', 'ordinary', 1); fall();
  const h = H.hall, q = petals()[0], { c, r: row } = cell(H, q), y0 = q.y, x0 = q.x;
  const land = () => { Object.assign(r.p, { x: leftOf(h, c) + 24, y: topOf(h, row + 1) - 2, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (r.e as unknown as { dugHold: unknown }).dugHold = null; };
  land(); for (let f = 0; f < 130; f++) r.frame({});
  assert.ok(!q.collected, 'he stood at the crust\'s end, and left it');
  let to = row + 2; while (!rockAt(h, c, to)) to++;
  assert.ok(Math.abs(q.y - (topOf(h, to) - FIND_UP)) < 0.01 && q.x === x0, `it lies at ${q.y - y0} under where it was`);
  H.respawn(); assert.equal(q.y, y0); assert.ok(rockAt(h, c, row + 1));
  land(); for (let f = 0; f < 40 && !q.collected; f++) r.frame({ right: true });
  assert.ok(q.collected, 'he runs over it, and has it');
  H.respawn(); for (let f = 0; f < 5; f++) r.frame({}); assert.ok(q.collected);
});

test('two crusts, one under the other: the petal goes down with the first and then with the second, and never hangs in the air', () => {
  let twice = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const { r, H, petals, fall } = dug('dig-second', 'child', seed, 'greedy'); fall();
    // (every crust goes, the top ones first; he looks on from the sill)
    for (const k of [...H.thin.keys()].sort((a, b) => a - b)) { const q = H.thin.get(k)!; q.t = 0; for (let f = 0; f < 150; f++) r.frame({}); assert.ok(q.gone); }
    for (const q of petals()) { const at = cell(H, q); assert.ok(!rockAt(H.hall, at.c, at.r) && rockAt(H.hall, at.c, at.r + 1), `seed ${seed}: it lies on rock at ${at.c},${at.r}`); if ([...H.thin.keys()].filter((k) => thinAt(H.hall, k).c === at.c).length > 1) twice++; }
  }
  assert.ok(twice > 0, 'and it happened');
});

test('no crust left for one: it lies in a room of his, off the short way first; and a hall that lays none finds none', () => {
  const h = { x0: 0, y: 1000, rows: ['.........', '#.#######', '#.#######', '#........', '#.#####.#', '#########'], out: 3, falls: { door: { c: 7, r: 3 }, cracks: true } }, got = dugFinds(h, 3);
  assert.ok(got.every((q) => q.crust === undefined && !rockAt(h, q.c, q.r) && rockAt(h, q.c, q.r + 1)));
  assert.deepEqual([got[0].c, got[0].r], [7, 4], 'the dead end first'); assert.ok(!got.some((q) => q.r === 3 && q.c >= 7), 'never in the way out');
  assert.ok(!dugFinds(h, 6).some((q) => q.r === 3 && q.c >= 7));
  assert.deepEqual(dugFinds(h, 0), []);
  assert.equal(dug('dig', 'sure', 1).petals().length, 0);
});

test('the third: every seed he dug up in the picture is a petal in the hall, under the square it lay in; one he left is not there', () => {
  let some = 0, left = 0;
  for (const [who, way, seed] of [['ordinary', 'short', 1], ['child', 'greedy', 2], ['sure', 'greedy', 3], ['child', 'short', 4]] as const) {
    const { r, H, petals, fall } = dug('dig-deep', who, seed, way), pic = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'picture') as unknown as { walls: Array<{ game: { game: { seeds: Array<{ x: number; y: number; got: boolean }> } } }> };
    assert.equal(petals().length, 5); assert.ok(petals().every((q) => q.hidden));
    fall();
    const seeds = pic.walls[0].game.game.seeds, up = seeds.filter((q) => q.got), out = petals().filter((q) => !q.hidden), h = H.hall;
    assert.deepEqual(out.map((q) => cell(H, q).c).sort(), up.map((q) => q.x).sort(), `${who} ${way} ${seed}`);
    for (const q of out) { const at = cell(H, q); assert.ok(!rockAt(h, at.c, at.r) && rockAt(h, at.c, at.r + 1), `on a floor (${at.c},${at.r})`); }
    some += up.length; left += seeds.length - up.length;
  }
  assert.ok(some > 5 && left > 2, `${some} dug up, ${left} left`);
});
