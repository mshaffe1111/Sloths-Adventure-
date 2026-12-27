/** THE WAY DOWN OVER WATER (chairWall.ts startOf, pieces/chairWallPiece.ts; ENG-W6LIGHTS, for DIRECT-61's 7-3): from a chair alone straight on to the top one of a wall that stands in the water, down it, to the bank; a miss is a heart */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { CHAIR_WALL_TOY, chairWallLayout } from './direct/chairWallHarness.ts';
import { CHAIR, chairWallFaults, loneChairFaults, START, startOf, type ChairOrder, type ChairWallRow } from './chairWall.ts';
import type { ChairWallPiece } from './pieces/chairWallPiece.ts';
import { breathNow } from './faceStone.ts';
import { Hop } from '../../tools/inspect/chairHand.ts';

const F = 1400, BANK = 2352, DT = 1 / 30;
const given = (o: ChairOrder, set: Setting = 'normal') => {
  const r = chairToy(CHAIR_WALL_TOY, (s) => { const L: DirectLayout = chairWallLayout(s, 'channel'); for (const b of L.beats) { delete b.pictures; b.chairWalls = b.chairWalls!.map((w) => ({ ...w, from: [o] })); } return L; }, set);
  const C = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece;
  return { r, C, w: C.walls[1] };
};
const wait = (r: RealPlay, n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
const orders: number[][] = []; { const go = (a: number[]) => { if (a.length === 5) orders.push(a); else for (let c = 0; c < 5; c++) if (!a.includes(c)) go([...a, c]); }; go([]); }
/** `looks` steps, then a hop; true once he stands where `there` says */
const hop = (r: RealPlay, to: { x: number; y: number }, looks: number, there: () => boolean): boolean => { const h = new Hop(to, looks); for (let f = 0; f < 90; f++) { r.frame(h.pad(r.p)); if (r.p.grounded && there()) return true; } return false; };
const on = (r: RealPlay, C: ChairWallPiece, i: number, looks: number) => { const w = C.walls[1], q = w.seats[i]; return hop(r, { x: q.x + CHAIR.w / 2, y: q.y }, looks, () => r.standingOn === w.laid.seats[i]); };

test('whatever his order, both settings, however long he looks: from the chair alone on to the top one, down all five, a hop to the bank, dry', () => {
  for (const [k, o] of orders.entries()) if (k % 4 === 0 || `${o}` === '0,3,2,1,4' || `${o}` === '1,4,2,3,0') for (const set of ['normal', 'easy'] as const) {
    const looks = [0, 5, 9, 13][(k >> 2) % 4], { r, C } = given(o, set), say = `${o}, ${set}, looks ${looks}`, E = C.lone[1];
    wait(r, 45); r.stand(E.laid.x, E.laid.y); wait(r, 4);
    const hp = r.p.hp, lives = r.e.lives;
    for (let i = 4; i >= 0; i--) assert.ok(on(r, C, i, looks), `${say}: not on chair ${i + 1} (${Math.round(r.p.x)}, ${Math.round(r.p.y)})`);
    assert.ok(hop(r, { x: BANK + 44, y: F }, looks, () => Math.abs(r.p.y - F) < 3 && r.p.x > BANK - 20), `${say}: not on the bank`);
    assert.deepEqual([r.p.hp, r.e.lives], [hp, lives], say);
  }
});
test('going down, the chair he has left goes as soon as he stands on a lower one; the one he stands on keeps its whole breath', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, C, w } = given([2, 1, 3, 0, 4], set), E = C.lone[1], breath = breathNow(set === 'easy');
    wait(r, 45); r.stand(E.laid.x, E.laid.y); wait(r, 4);
    assert.ok(on(r, C, 4, 0)); assert.ok(on(r, C, 3, 0));
    r.frame({}); assert.ok(w.run.seats[4].gone, 'the one he left');
    let f = 1; for (; f < 120 && !w.run.seats[3].gone; f++) { assert.equal(r.standingOn, w.laid.seats[3]); r.frame({}); }
    assert.ok(Math.abs(f * DT - breath) < 0.1, `it held him ${(f * DT).toFixed(2)} s, not ${breath}`);
  }
});
test('a miss costs a heart and puts him back on the terrace, every chair whole again; his order is kept', () => {
  const { r, C, w } = given([2, 1, 3, 0, 4]), E = C.lone[1];
  r.stand(1470, 920); wait(r, 45);
  r.stand(E.laid.x, E.laid.y); wait(r, 4);
  assert.ok(on(r, C, 4, 0)); assert.ok(on(r, C, 3, 0));
  const lives = r.e.lives, hp = r.p.hp;
  let f = 0; for (; f < 240 && !(r.p.grounded && Math.abs(r.p.y - 920) < 3 && r.p.x < 1600); f++) r.frame(f < 20 ? { left: true } : {});
  assert.ok(f < 240, 'not put back on the terrace');
  assert.ok(r.e.lives < lives || r.p.hp < hp, `it cost nothing: ${hp} to ${r.p.hp}, ${lives} to ${r.e.lives}`);
  wait(r, 45);
  assert.ok(w.seats.every((q) => !q.broken) && C.lone.every((l) => !l.seat.broken), 'whole again');
  assert.deepEqual(w.run.order, [2, 1, 3, 0, 4]);
});
test('from the chair he comes from he sees all of the way down, before he goes', () => {
  const { r, C, w } = given([2, 1, 3, 0, 4]), E = C.lone[1], x = w.laid.row.x;
  assert.equal(w.laid.begins, E.laid.y); assert.equal(w.laid.bed, 1700); assert.equal(E.laid.foot, 1700);
  wait(r, 45); r.stand(E.laid.x, E.laid.y); wait(r, 4);
  const b = (r.e as unknown as { camFrame: { x0: number; x1: number; y0: number; y1: number } }).camFrame;
  assert.ok(b.x0 <= E.laid.x - 40 && b.x1 >= x + 267 && b.y1 >= F, JSON.stringify(b));
});
test('one that cannot be is refused in words', () => {
  const wall: ChairWallRow = { x: 2085, floor: F, from: [[2, 1, 3, 0, 4]], mode: 'goes', way: 'down' }, water = [{ x0: 1600, x1: BANK, y: 1440 }], bank = [{ x0: BANK, x1: 3000, y: F }], chair = (x: number, y: number) => [{ x, y, animal: 6 }];
  const of = (alone = chair(2010, 940), floors = bank, waters = water, r = wall) => chairWallFaults(r, floors, new Set(), alone, waters).join('; ');
  assert.equal(of(), '');
  assert.equal(startOf(wall, chair(2010, 940))?.x, 2010); assert.equal(startOf({ ...wall, way: 'up' }, chair(2010, 940)), undefined);
  assert.match(of([]), /no ledge at its top.*nor a chair alone beside it/);
  assert.match(of(chair(2040, 940)), /stands 45 beside it: 60 or more/);
  assert.match(of(chair(1995, 940)), /the far column it is 315: 300 at the most/);
  assert.match(of(chair(2010, 1000)), /it is 300: 280 at the most with that chair 0 over/);
  assert.match(of(chair(2010, 900)), /is 100 over the top one: 0 to 80/);
  assert.match(of(undefined, []), /no bank at 1400 begins within 280/);
  assert.match(of(undefined, bank, []), /no floor at its foot \(1400\), nor open water right across/);
  assert.match(chairWallFaults({ ...wall, way: 'up', mode: 'stays' }, bank, new Set(), [], water).join('; '), /no floor at its foot/);
  assert.match(loneChairFaults({ x: 2010, y: 940, animal: 6 }, bank).join(), /nothing under it/);
  assert.equal(loneChairFaults({ x: 2010, y: 940, animal: 6 }, bank, water).join(), '');
  assert.ok(START.near < 75);
});
