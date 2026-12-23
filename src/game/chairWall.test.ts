/** THE WALL OF CHAIRS (chairWall.ts, pieces/chairWallPiece.ts; ENG-W6LIGHTS): it comes out in the order he filled the carving in, any of the 120; it stays, goes or calls, up or down; his order is kept */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CHAIR_WALL_TOY, chairWallLayout, COURT, type ChairToy } from './direct/chairWallHarness.ts';
import { CHAIR, chairWallFaults, ChairWall, ledgeUp, loneChairFaults, newLone, orderOf, rowsUp, seatAt, stepLone, type ChairMode, type ChairOrder, type ChairWallRow } from './chairWall.ts';
import type { ChairWallPiece } from './pieces/chairWallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { CrossGame } from './pictures/cross.ts';
import { breathNow } from './faceStone.ts';
import { ANIMALS } from './animalArt.ts';
import { crossWay, Hop } from '../../tools/inspect/chairHand.ts';

const DT = 1 / 30, HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const;
const piece = <T>(r: RealPlay, kind: string): T => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === kind) as unknown as T;
/** the toy with his order given, no carving to play first */
const given = (what: ChairToy, mode: ChairMode, orders: ChairOrder[], set: Setting = 'normal') => {
  const lay = (s: Setting): DirectLayout => { const L = chairWallLayout(s, what, mode); for (const b of L.beats) { delete b.pictures; b.chairWalls = b.chairWalls!.map((w) => ({ ...w, from: w.from.map((_, i) => orders[i]), shows: undefined })); } return L; };
  const r = chairToy(CHAIR_WALL_TOY, lay, set);
  return { r, C: piece<ChairWallPiece>(r, 'chairWall') };
};
const orders = (): number[][] => { const out: number[][] = [], go = (a: number[]) => { if (a.length === 5) out.push(a); else for (let c = 0; c < 5; c++) if (!a.includes(c)) go([...a, c]); }; go([]); return out; };
const wait = (r: RealPlay, n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
/** on to the i-th chair of wall `k` from where he is: true if he stands on it, or, his second jump having taken him past it, on the one after it */
const hop = (r: RealPlay, C: ChairWallPiece, k: number, i: number): boolean => { const q = C.walls[k].seats[i], h = new Hop({ x: q.x + CHAIR.w / 2, y: q.y }); for (let f = 0; f < 150; f++) { if (r.p.grounded && (r.standingOn === q.id || (C.walls[k].laid.row.way !== 'down' && r.standingOn === C.walls[k].seats[i + 1]?.id))) return true; r.frame(h.pad(r.p)); } return false; };
const foot = (r: RealPlay, C: ChairWallPiece, k = 0) => { const q = C.walls[k].seats[0], x = q.x + CHAIR.w / 2 - 46; r.stand(x, C.walls[k].laid.row.floor); wait(r, 4); };

test('whatever order he sat them down in, all 120, the wall is that order: the first the lowest, each in the column of its chair; and a hand climbs it to the terrace, both settings', () => {
  const all = orders(); let wide = 0, n = 0;
  assert.equal(all.length, 120);
  for (const [k, o] of all.entries()) for (const set of k % 6 ? (['normal'] as const) : (['normal', 'easy'] as const)) {
    const { r, C } = given('climb', 'stays', [o], set), w = C.walls[0];
    wait(r, 40);
    w.seats.forEach((q, i) => assert.deepEqual([q.x + CHAIR.w / 2, q.y, q.broken], [COURT.wall + (o[i] + 0.5) * CHAIR.col, COURT.floor - (i + 1) * CHAIR.row, false], `${o}: chair ${i}`));
    if (set === 'normal' && o.some((c, i) => i && Math.abs(c - o[i - 1]) === 4)) wide++;
    foot(r, C);
    for (let i = 0; i < 5; i++) {
      // (over the last one he may go straight on to the terrace)
      const ok = hop(r, C, 0, i) || r.p.y <= w.seats[i].y;
      assert.ok(ok, `${o}, ${set}: not on chair ${i + 1} (${Math.round(r.p.x)}, ${Math.round(r.p.y)})`);
    }
    const h = new Hop({ x: COURT.wall + 270, y: COURT.terrace }); for (let f = 0; f < 90 && !(r.p.grounded && r.p.y < COURT.terrace + 2); f++) r.frame(h.pad(r.p));
    assert.ok(r.p.grounded && Math.abs(r.p.y - COURT.terrace) < 3, `${o}: up on the terrace`);
    n++;
  }
  assert.deepEqual([wide, n], [48, 140], 'and 48 of them have a hop right across');
});

/** he plays the first carving by looking, `order` the board's columns */
function carve(r: RealPlay, order: readonly number[]) {
  const W = piece<PicturePiece>(r, 'picture');
  for (let i = 0; i < 300 && r.p.x < COURT.carving - 30; i++) r.frame({ right: true });
  for (let i = 0; i < 90 && !W.run?.full; i++) r.frame({});
  const g = (W.run as unknown as { game: { game: CrossGame } }).game.game;
  for (let i = 0; i < 9000 && !g.done; i++) { const w = i % 3 ? null : crossWay(g, order); r.frame(w ? HAND[w] : {}); }
  assert.ok(g.done, 'the carving is filled');
  return { W, g };
}
test('from the carving to the wall, on the engine: his own order; their eyes open one by one in it, a petal falls under each and he can have it; the first chair one breath later; and his hands are his all the while', () => {
  for (const [order, set] of [[[4, 2, 6, 0, 8], 'normal'], [[8, 0, 4, 6, 2], 'easy']] as const) {
    const r = chairToy(CHAIR_WALL_TOY, (s) => chairWallLayout(s), set), C = piece<ChairWallPiece>(r, 'chairWall'), w = C.walls[0];
    assert.equal(w.run.phase, 'shut');
    assert.ok(w.seats.every((q) => q.broken));
    const { W, g } = carve(r, order);
    assert.deepEqual(g.squares.map((q) => q.x), [...order]);
    let f = 0; for (; f < 400 && w.seats.some((q) => q.broken); f++) r.frame(W.run ? {} : f % 40 < 20 ? { right: true } : { left: true });
    assert.deepEqual(w.run.order, orderOf(g.squares));
    const at = (what: string) => C.log.find((q) => q.what === what)!.t;
    assert.ok(Math.abs(at('out') - at('eyes') - breathNow(set === 'easy')) < 0.1, 'the first chair a breath after the first eyes');
    assert.ok(f / 30 - CHAIR.step * 4 < 4.5, `${(f / 30).toFixed(1)} s from the last one sat down to a whole stair, and the first chair a second before that`);
    assert.deepEqual(w.run.order, order.map((x) => x / 2));
    const eyes = C.log.filter((e) => e.what === 'eyes');
    assert.deepEqual(eyes.map((e) => e.seat), [0, 1, 2, 3, 4]);
    for (let i = 1; i < 5; i++) assert.ok(eyes[i].t - eyes[i - 1].t > 0.35, 'one by one, each to be seen');
    assert.deepEqual(C.log.filter((e) => e.what === 'out').map((e) => e.seat), [0, 1, 2, 3, 4]);
    // (what he has not caught lies at the wall's foot, and he walks through it)
    wait(r, 90);
    for (const q of w.falls) assert.ok(q.it.collected || Math.abs(q.it.y - (COURT.floor - 30)) < 1, 'down on the ground');
    r.stand(COURT.wall - 60, COURT.floor); for (let i = 0; i < 120 && r.p.x < COURT.wall + 320; i++) r.frame({ right: true });
    assert.equal(w.falls.filter((q) => q.it.collected).length, 5);
  }
});
test('his order is kept: over a flag, a lost heart that puts him back, a lost life and a pause; and a carving that is done stays done', () => {
  const r = chairToy(CHAIR_WALL_TOY, (s) => chairWallLayout(s), 'normal'), C = piece<ChairWallPiece>(r, 'chairWall'), { W } = carve(r, [6, 0, 8, 2, 4]), mine = [3, 0, 4, 1, 2], e = r.e as unknown as { lives: number; isPaused: boolean; pieces: unknown[]; loseLife?: (why: string) => void };
  for (let i = 0; i < 150; i++) r.frame({});
  const same = (say: string) => { assert.deepEqual(piece<ChairWallPiece>(r, 'chairWall').walls[0].run.order, mine, say); assert.ok(piece<PicturePiece>(r, 'picture').walls[0].done, `${say}: the carving`); assert.ok(piece<ChairWallPiece>(r, 'chairWall').walls[0].seats.every((q) => !q.broken), `${say}: all five out`); };
  same('at once');
  // (back over the flag, and on)
  for (let i = 0; i < 200 && r.p.x > 330; i++) r.frame({ left: true });
  wait(r, 10); same('the flag');
  // (the engine's own loseLife: RealPlay swaps it for a note)
  delete (e as { loseLife?: unknown }).loseLife;
  const lives = e.lives; 
  r.safe = false; e.loseLife!('hurt'); for (let i = 0; i < 240 && (i < 60 || r.p.hp <= 0 || !r.p.grounded); i++) r.frame({});
  assert.ok(r.p.hp > 0 && e.lives === lives - 1, `a life is lost and he is back (${e.lives} of ${lives}, ${r.p.hp} hp)`);
  wait(r, 40); same('a lost life');
  e.isPaused = true; wait(r, 5); e.isPaused = false; wait(r, 40); same('a pause');
  assert.ok(C && W);
});
test('he walks past the carving: the wall stays shut however long he stands there, nothing holds him, and near the wall the carving glows', () => {
  const r = chairToy(CHAIR_WALL_TOY, (s) => chairWallLayout(s), 'normal'), w = piece<ChairWallPiece>(r, 'chairWall').walls[0];
  for (let i = 0; i < 400 && r.p.x < COURT.wall + 100; i++) r.frame({ right: true });
  assert.ok(w.near);
  wait(r, 200);
  assert.equal(w.run.phase, 'shut');
  assert.ok(w.seats.every((q) => q.broken));
  for (let i = 0; i < 300 && r.p.x < COURT.wall + 700; i++) r.frame({ right: true });
  assert.ok(!w.near && r.p.x > COURT.wall + 600);
});

test('a wall that goes: each goes a breath after he treads, never before; fallen, on plain ground, it is whole again at once; both settings', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, C } = given('climb', 'goes', [[2, 1, 3, 0, 4]], set), w = C.walls[0], breath = breathNow(set === 'easy');
    wait(r, 40); foot(r, C);
    assert.ok(hop(r, C, 0, 0)); 
    let f = 0; for (; f < 200 && !w.seats[0].broken; f++) r.frame({});
    assert.ok(Math.abs(f / 30 - breath) < 0.3, `${set}: it held him ${(f / 30).toFixed(1)} s`);
    for (f = 0; f < 90 && !(r.p.grounded && r.p.y > COURT.floor - 5); f++) r.frame({});
    for (f = 0; f < 90 && w.seats.some((q) => q.broken); f++) r.frame({});
    assert.ok(f / 30 < 1, `whole again after ${(f / 30).toFixed(1)} s`);
    // (and a hand that keeps going is never dropped)
    foot(r, C); for (let i = 0; i < 5; i++) assert.ok(hop(r, C, 0, i) || r.p.y <= w.seats[i].y, `${set}: chair ${i + 1}`);
  }
});
test('a wall that calls: from the ground two are out (Easy: three); the one he treads on calls the next but one, a breath later, and never sooner; what he left goes; ten of them, two flights and the sill, any order of either, by a hand that waits', () => {
  const some = orders().filter((_, i) => i % 17 === 0);
  for (const [k, o] of some.entries()) for (const set of ['normal', 'easy'] as const) {
    const { r, C } = given('last', 'calls', [o, some[(k * 3 + 1) % some.length]], set), w = C.walls[0], out = () => w.seats.flatMap((q, i) => (q.broken ? [] : [i])), more = set === 'easy' ? 3 : 2;
    wait(r, 40); foot(r, C);
    assert.deepEqual(out(), Array.from({ length: more }, (_, i) => i), 'the first ones, from the ground');
    for (let i = 0; i < 10; i++) {
      if (i === 5) { const h = new Hop({ x: w.laid.row.x + 125, y: COURT.floor - ledgeUp(1) }); for (let f = 0; f < 90 && !(r.p.grounded && Math.abs(r.p.y - h.to.y) < 3); f++) r.frame(h.pad(r.p)); wait(r, 25); assert.ok(out().includes(5) && out().includes(6), `on the sill he sees the next two (${out()})`); assert.ok(!out().some((q) => q < 5), 'and the first flight has gone in'); }
      const next = () => { if (i < 9) for (let f = 0; f < 75 && !out().includes(i + 1); f++) r.frame({}); };
      if (w.seats.findIndex((q) => q.id === r.standingOn) >= i) { next(); continue; } // (past it already)
      const ok = hop(r, C, 0, i);
      assert.ok(ok || r.p.y <= w.seats[i].y, `${o} ${set}: not on chair ${i + 1} (${Math.round(r.p.x)}, ${Math.round(r.p.y)}); out ${out()}`);
      assert.ok(Math.max(...out()) <= i + more, `at most ${more} ahead of chair ${i + 1}: ${out()}`);
      next();
      if (i < 9) assert.ok(out().includes(i + 1), `the next one after ${i + 1} is there`);
    }
  }
});
test('the last climb asks him to wait: each chair a breath after he trod the one two before it (Easy: three); a hand that never looks is nowhere in half a minute, whatever the order; and passing one by leaves him somewhere to go', () => {
  const { r, C } = given('last', 'calls', [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]]), w = C.walls[0], when = (what: string, seat: number) => C.log.filter((e) => e.what === what && e.seat === seat).at(-1)!.t;
  wait(r, 40); foot(r, C);
  for (let i = 0; i < 4; i++) { assert.ok(hop(r, C, 0, i)); for (let f = 0; f < 75 && w.seats[i + 1].broken; f++) r.frame({}); if (i > 1) assert.ok(Math.abs(when('out', i) - when('trod', i - 2) - breathNow(false)) < 0.1, `chair ${i + 1}: ${(when('out', i) - when('trod', i - 2)).toFixed(2)} s`); }
  for (const [k, o] of orders().entries()) if (k % 11 === 0) {
    const { r, C } = given('last', 'calls', [o, o]), w = C.walls[0];
    wait(r, 40); foot(r, C);
    let best = 0, at = 0, h: Hop | null = null, f = 0;
    for (; f < 900; f++) {
      const on = r.p.grounded ? w.seats.findIndex((q) => q.id === r.standingOn) : -2;
      if (r.p.grounded) { best = Math.max(best, on + 1); if (h === null || on !== at || h.t > 60) { at = on; const q = w.seats[Math.max(0, on) + (on < 0 ? 0 : 1)]; h = q ? new Hop({ x: q.x + CHAIR.w / 2, y: q.y }, 6, 1, true) : null; if (on < 0 && r.p.y > COURT.floor - 4) foot(r, C); } }
      r.frame(h ? h.pad(r.p) : {});
    }
    assert.ok(best < 10, `${o}: he hurried up all ten`);
  }
  // (from the first straight on to the third: the one after it is there before the third has gone)
  const p = given('last', 'calls', [[2, 1, 2 + 1, 0, 4], [2, 1, 3, 0, 4]]), W = p.C.walls[0];
  wait(p.r, 40); foot(p.r, p.C); assert.ok(hop(p.r, p.C, 0, 0)); wait(p.r, 63);
  p.r.stand(W.seats[2].x + CHAIR.w / 2, W.seats[2].y);
  let f = 0; for (; f < 90 && W.seats[3].broken; f++) p.r.frame({});
  assert.ok(f / 30 < 1.4 && !W.seats[2].broken, `the next one after ${(f / 30).toFixed(1)} s`);
});
test('the view: the whole flight once, for a second, before his first hop; then one size all the way, the next two chairs in it; and from the ledge the way down is held before he steps off', () => {
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const box = (r: RealPlay) => (r.e as unknown as { camFrame: Box | null }).camFrame, tall = (b: Box) => Math.round(b.y1 - b.y0);
  for (const [what, set, up] of [['climb', 'normal', 234], ['last', 'normal', 234], ['last', 'easy', 234]] as const) {
    const { r, C } = given(what, what === 'last' ? 'calls' : 'stays', [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]], set), w = C.walls[0], sizes = new Set<number>();
    wait(r, 45); r.stand(w.laid.row.x - 60, COURT.floor); wait(r, 5);
    assert.equal(box(r)!.y0, COURT.floor - ledgeUp(1), `${what}: all five`);
    let f = 5; for (; f < 90 && box(r)!.y0 === COURT.floor - ledgeUp(1); f++) r.frame({});
    assert.ok(Math.abs(f / 30 - CHAIR.look) < 0.15, `for ${(f / 30).toFixed(1)} s`);
    foot(r, C);
    for (let i = 0; i < 4; i++) { assert.ok(hop(r, C, 0, i)); r.frame({}); const b = box(r)!; sizes.add(tall(b)); assert.ok(Math.abs(r.p.y - b.y0 - up) < 2 && b.x0 <= w.laid.row.x - 17 && b.x1 >= w.laid.row.x + 267, `chair ${i + 1}`); for (let k = 0; k < 75 && w.seats[i + 1].broken; k++) r.frame({}); }
    assert.equal(sizes.size, 1);
  }
  const { r, C } = given('down', 'goes', [[2, 1, 3, 0, 4]]), row = C.walls[1].laid.row;
  r.stand(row.x - 60, COURT.terrace); wait(r, 50);
  const b = box(r)!; assert.ok(b.x0 <= r.p.x - 40 && b.x1 >= row.x + 267 && b.y1 >= COURT.terrace + 170, JSON.stringify(b));
});
test('down: last one in, first one down; each goes a breath after, he is let down to the bank by it; and from any order the first is within a hop of the ledge', () => {
  for (const [k, o] of orders().entries()) if (k % 5 === 0) {
    const { r, C } = given('down', 'goes', [o]), w = C.walls[1], x = w.laid.row.x;
    r.stand(x - 40, COURT.terrace); wait(r, 45);
    for (let i = 4; i >= 0; i--) assert.ok(hop(r, C, 1, i), `${o}: not down on chair ${i + 1} (${Math.round(r.p.x)}, ${Math.round(r.p.y)})`);
    for (let f = 0; f < 120 && !(r.p.grounded && r.p.y > COURT.floor - 5); f++) r.frame({});
    assert.ok(Math.abs(r.p.y - COURT.floor) < 3, `${o}: on the bank`);
  }
  // (one that calls, from the top: the last two he sat down are the first out)
  const { r, C } = given('down', 'calls', [[2, 1, 3, 0, 4]]), w = C.walls[1], out = () => w.seats.flatMap((q, i) => (q.broken ? [] : [i]));
  r.stand(w.laid.row.x - 60, COURT.terrace); wait(r, 60);
  assert.deepEqual(out(), [3, 4]);
  assert.ok(hop(r, C, 1, 4)); for (let f = 0; f < 90 && !out().includes(2); f++) r.frame({});
  assert.ok(out().includes(2) && !out().includes(1), `${out()}`);
});
test('he stands on one: its head comes out beside him, on the side he leaves free, and goes back when he has gone; a chair alone stands on a column down to the ground', () => {
  const { r, C } = given('climb', 'stays', [[2, 1, 3, 0, 4]]), w = C.walls[0], s = w.run.seats;
  wait(r, 45);
  for (const [i, off, side] of [[0, 20, -1], [2, -20, 1]] as const) {
    r.stand(w.seats[i].x + CHAIR.w / 2 + off, w.seats[i].y); wait(r, 12);
    assert.deepEqual([s[i].lean, s[i].side], [1, side]);
    assert.ok(s.every((q, k) => k === i || q.lean === 0), 'nobody else');
  }
  r.stand(COURT.wall - 100, COURT.floor); wait(r, 12);
  assert.ok(s.every((q) => q.lean === 0));
  assert.equal(C.lone[0].laid.foot, COURT.floor);
});
test('a chair alone: it goes in a breath after he treads, or down with him, and is whole again; it never comes up under him nor shuts on him', () => {
  const { r, C } = given('climb', 'stays', [[0, 1, 2, 3, 4]]), l = C.lone[0];
  r.stand(l.laid.x, l.laid.y); let f = 0; for (; f < 200 && !l.seat.broken; f++) r.frame({});
  assert.ok(Math.abs(f / 30 - breathNow(false)) < 0.4, `${(f / 30).toFixed(1)} s`);
  for (f = 0; f < 200 && l.seat.broken; f++) r.frame({});
  assert.ok(f / 30 < 3, `back after ${(f / 30).toFixed(1)} s`);
  const d = newLone(); let on = true, low = 0;
  for (let i = 0; i < 300; i++) { stepLone(d, { down: 80 }, DT, on, 2); low = Math.max(low, d.low); if (i > 200) on = false; }
  assert.equal(low, 80);
  for (let i = 0; i < 90; i++) stepLone(d, { down: 80 }, DT, false, 2);
  assert.deepEqual([d.low, d.seat.gone], [0, false]);
});
test('ten animals; a wall that cannot be is refused in words', () => {
  assert.equal(new Set(ANIMALS).size, 10);
  assert.ok(ANIMALS.indexOf('crocodile') < 5);
  const floors = [{ x0: 0, x1: 2000, y: 1400 }, { x0: 900, x1: 1500, y: 920 }], row: ChairWallRow = { x: 700, floor: 1400, from: ['first'], mode: 'stays' }, ids = new Set(['first']);
  assert.deepEqual(chairWallFaults(row, floors, ids), []);
  assert.match(chairWallFaults(row, floors, new Set()).join(), /no carving 'first' is laid before it/);
  assert.match(chairWallFaults({ ...row, from: [[0, 1, 2, 3, 3]] }, floors, ids).join(), /not five columns, each once/);
  assert.match(chairWallFaults({ ...row, floor: 1300 }, floors, ids).join(), /no floor at its foot/);
  assert.match(chairWallFaults({ ...row, from: ['first', 'first'] }, floors, ids).join(), /no sill between flight 1 and the next, at y 920|no ledge at its top/);
  assert.match(chairWallFaults(row, [floors[0]], ids).join(), /no ledge at its top, one row over the last chair \(y 920\)/);
  assert.match(chairWallFaults({ ...row, way: 'down', shows: true }, floors, ids).join(), /he comes from its top/);
  assert.match(chairWallFaults({ ...row, way: 'down' }, floors, ids).join(), /hangs over a chair: it ends beside the wall, at 683 or before/);
  assert.deepEqual(chairWallFaults({ ...row, way: 'down' }, [floors[0], { x0: 300, x1: 680, y: 920 }], ids), []);
  assert.match(loneChairFaults({ x: 3000, y: 900, animal: 10 }, floors).join(), /animal 10.*nothing under it/);
  assert.throws(() => { const L = chairWallLayout('normal'); L.beats[0].chairWalls![0].from = ['nobody']; layDirect(threadFixtureLevel(CHAIR_WALL_TOY), L, 'normal'); }, /no carving 'nobody'/);
  assert.deepEqual([rowsUp(4), rowsUp(5), ledgeUp(1), ledgeUp(2)], [5, 7, 480, 960]);
  assert.deepEqual(seatAt(row, 0, 2), { x: 825, y: 1320 });
  // (a wall keeps the order it has: a second list changes nothing)
  const w = new ChairWall(row, false); w.fill(0, [4, 3, 2, 1, 0]); w.fill(0, [0, 1, 2, 3, 4]); assert.deepEqual(w.order, [4, 3, 2, 1, 0]);
});
