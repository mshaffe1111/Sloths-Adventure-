/** SEVEN ANIMALS, SEVEN WAYS TO GET UP AND GO (chairLeaves.ts, pieces/chairWallPiece.ts; ENG-W6LIGHTS, by the lead's condition for 7-3): asleep till he lands, one eye, the seat gone at the breath as ever, and then the animal, past him; it stays gone */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { Setting } from './direct/lay.ts';
import { CHAIR_WALL_TOY, chairWallLayout } from './direct/chairWallHarness.ts';
import { ANIMALS } from './animalArt.ts';
import { CHAIR, leavesUp } from './chairWall.ts';
import { drawLeaving, hasWay, isGone, leaves, moodOf, stepLeaving, type Leaving } from './chairLeaves.ts';
import type { ChairWallPiece } from './pieces/chairWallPiece.ts';
import { breathNow } from './faceStone.ts';

const DT = 1 / 30, O = [2, 1, 3, 0, 4];
const given = (set: Setting = 'normal') => {
  const r = chairToy(CHAIR_WALL_TOY, (s) => { const L = chairWallLayout(s, 'channel'); for (const b of L.beats) { delete b.pictures; b.chairWalls = b.chairWalls!.map((w) => ({ ...w, from: [O] })); } return L; }, set);
  const C = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece;
  return { r, C, w: C.walls[1], going: (C as unknown as { leaving: Leaving[] }).leaving };
};
const wait = (r: RealPlay, n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
/** a canvas that counts what is painted on it */
const paper = () => { const n: Record<string, number> = {}; const c = new Proxy({} as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : (...a: unknown[]) => { n[k] = (n[k] ?? 0) + 1; for (const q of a) if (typeof q === 'number') assert.ok(Number.isFinite(q), `${k}(${a})`); }), set: (o, k: string, v) => { o[k] = v; return true; } }); return { c: c as unknown as CanvasRenderingContext2D, n }; };

test('asleep till he lands, all seven; then its eyes at once; its seat keeps its place till the breath is over, and goes; and then the animal, on the side he does not hop to', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, C, w, going } = given(set), breath = breathNow(set === 'easy');
    r.stand(1470, 920); wait(r, 60);
    assert.ok(w.run.seats.every((s) => s.k === 1 && s.eyes === 0) && C.lone.every((l) => l.run.seat.eyes === 0), 'somebody is awake');
    const all = [...C.lone.map((l, i) => ({ seat: l.seat, s: () => l.run.seat, animal: 5 + i, side: -1 })), ...[4, 3, 2, 1, 0].map((i) => ({ seat: w.seats[i], s: () => w.run.seats[i], animal: i, side: i ? Math.sign(O[i] - O[i - 1]) : -1 }))];
    for (const q of all) {
      const x = q.seat.x, y = q.seat.y; going.length = 0;
      r.p.vx = 0; r.stand(x + CHAIR.w / 2, y); wait(r, 5);
      assert.ok(q.s().eyes > 0.9, `${ANIMALS[q.animal]}: its eyes ${q.s().eyes}`);
      let f = 5; for (; f < 120 && !q.seat.broken; f++) { r.frame({}); if (!q.seat.broken) assert.deepEqual([q.seat.x, q.seat.y, q.seat.width], [x, y, CHAIR.w]); }
      assert.ok(f * DT >= breath && f * DT < breath + 0.3, `${ANIMALS[q.animal]}, ${set}: gone after ${(f * DT).toFixed(2)} s`);
      assert.deepEqual(going.map((l) => [l.animal, l.side]), [[q.animal, q.side]]);
    }
  }
});
test('nobody is back while he stands on the bank; up on the terrace, or put back there, everybody is, and asleep', () => {
  for (const how of ['walks', 'respawns'] as const) {
    const { r, C, w, going } = given();
    r.stand(1470, 920); wait(r, 60);
    for (const q of [C.lone[0].seat, C.lone[1].seat, ...[4, 3, 2, 1, 0].map((i) => w.seats[i])]) { r.stand(q.x + CHAIR.w / 2, q.y); wait(r, 4); }
    r.stand(2500, 1400); wait(r, 240);
    assert.ok(w.seats.every((q) => q.broken) && C.lone.every((l) => l.seat.broken), 'somebody is back in his chair');
    if (how === 'walks') r.stand(1470, 920); else C.respawn();
    wait(r, 40);
    if (how === 'walks') assert.ok(C.lone[0].seat.broken === false);
    assert.ok(w.seats.every((q) => !q.broken) && w.run.seats.every((s) => s.eyes === 0) && !going.length, how);
  }
});
test('each of the seven has a way of its own, the other three hop off; each is over, into water and on to ground, however deep; and is drawn', () => {
  assert.deepEqual(ANIMALS.map((_, i) => hasWay(i)), [true, true, true, true, true, true, true, false, false, false]);
  const paths = new Set<string>();
  for (let a = 0; a < ANIMALS.length; a++) for (const wet of [true, false]) for (const deep of [80, 400, 1100]) for (const side of [1, -1] as const) {
    const l = leaves(a, 1000, 500, side, 500 + deep, wet), { c, n } = paper(); let downs = 0, f = 0;
    for (; !isGone(l) && f < 400; f++) { if (stepLeaving(l, DT)) downs++; drawLeaving(c, l, { x: 1100, y: 500 }); }
    assert.ok(f * DT < 3.6, `${ANIMALS[a]}, ${deep} deep: ${(f * DT).toFixed(1)} s`);
    assert.ok(downs >= 1 && n.fill > 20 && n.save === n.restore, `${ANIMALS[a]}: ${downs} downs, ${JSON.stringify(n)}`);
    if (wet && deep === 400 && side === 1) paths.add(`${a < 7 ? a : 'hop'} ${l.hits.map((h) => h.toFixed(2))}`);
  }
  assert.equal(paths.size, 8);
  // (before it goes: nothing while he has time, something of its own at the end)
  for (let a = 0; a < 7; a++) { assert.deepEqual(moodOf(a, 0, 1), {}); assert.ok(Object.keys(moodOf(a, 0.5, 1)).length, ANIMALS[a]); }
});
test('only a way down that goes: every other wall keeps its animals', () => {
  assert.deepEqual([leavesUp({ way: 'down', mode: 'goes' }), leavesUp({ way: 'up', mode: 'goes' }), leavesUp({ mode: 'stays' }), leavesUp({ mode: 'asks' })], [true, false, false, false]);
});
test('the next but one puts its head over the edge of its seat and looks, from the terrace on and from every chair; as he sets out for the next it goes back, and is asleep when he lands; no seat moves for it', () => {
  const { r, C, w } = given(), P = (C as unknown as { peeks: Map<number, { k: number; side: number }> }).peeks, ids = [...C.lone.map((l) => l.laid.seat), ...[4, 3, 2, 1, 0].map((i) => w.laid.seats[i])], at = (id: number) => r.platforms.find((q) => q.id === id)!;
  r.stand(1560, 920); wait(r, 60);
  assert.deepEqual([...P.keys()], [ids[1]], 'from the terrace: the second');
  assert.deepEqual(P.get(ids[1]), { k: 1, side: -1 });
  for (let j = 0; j < ids.length; j++) {
    const q = at(ids[j]), was = ids.slice(j).map((id) => [at(id).x, at(id).y]);
    r.stand(q.x + CHAIR.w / 2, q.y); wait(r, 1);
    if (j) assert.ok(!P.has(ids[j]) || P.get(ids[j])!.k < 1);
    wait(r, 24);
    assert.deepEqual([...P.keys()], ids[j + 2] === undefined ? [] : [ids[j + 2]], `on chair ${j + 1}`);
    assert.deepEqual(ids.slice(j).map((id) => [at(id).x, at(id).y]), was);
  }
  // (in the air he is seen by nobody: from a hop's length on it is down)
  const { r: r2, C: C2 } = given(), P2 = (C2 as unknown as { peeks: Map<number, unknown> }).peeks;
  r2.stand(1560, 920); wait(r2, 60); assert.equal(P2.size, 1);
  for (let f = 0; f < 11; f++) r2.frame({ press: f === 0, jump: true });
  assert.equal(P2.size, 0);
});
