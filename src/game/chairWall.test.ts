/** THE WALL OF CHAIRS (chairWall.ts, pieces/chairWallPiece.ts; ENG-W6LIGHTS): it comes out in the order he filled the carving in, any of the 120; it stays, goes or asks, up or down; his order is kept */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CHAIR_WALL_TOY, chairWallLayout, COURT, OWN, type ChairToy } from './direct/chairWallHarness.ts';
import { CHAIR, CHAIR_MOMENTS, chairWallFaults, ChairWall, ledgeUp, loneChairFaults, newLone, orderOf, rowsUp, seatAt, stepLone, type ChairMode, type ChairOrder, type ChairWallRow, otherOf } from './chairWall.ts';
import type { ChairWallPiece } from './pieces/chairWallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { CrossGame } from './pictures/cross.ts';
import { breathNow } from './faceStone.ts';
import { sound } from './audio.ts';
import { ANIMALS } from './animalArt.ts';
import { AskHand, crossWay, Hop } from '../../tools/inspect/chairHand.ts';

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
/** the last climb with these two orders, he at its foot, by the phone's own touch */
const asked = (o: ChairOrder, o2: ChairOrder, set: Setting = 'normal') => { const { r, C } = given('last', 'asks', [o, o2], set), w = C.walls[0]; r.useRealInput(); r.stand(w.laid.row.x - 60, COURT.floor); return { r, C, w }; };
/** a hand climbs it: how long (s), or it never did */
const climbs = (r: RealPlay, h: AskHand, most = 120): number => { let f = 0; for (; f < most * 30 && !h.done(r.p); f++) r.frame(h.pad(r.p, r.standingOn)); return h.done(r.p) ? f / 30 : Infinity; };
const seconds = () => orders().filter((o) => o[4] === 4);
test('who stands beside the right one: in every order an animal of the flight, in its own column, two or more from the right one, never the one he stands on, and off his way there wherever the order lets it', () => {
  let n = 0, on = 0;
  for (const o of orders()) for (const k of [1, 2, 3]) { const j = otherOf(o, k); assert.ok(j !== k && j !== k - 1 && Math.abs(o[j] - o[k]) >= 2, `${o}, ${k}: ${j}`); n++; if ((o[j] - o[k - 1]) * (o[j] - o[k]) < 0) on++; }
  assert.deepEqual([n, on], [360, 72]);
});
test('a wall that asks: the first alone; he treads on one, and at once two in the row over him open their eyes, a breath later both are out, one of them right; the one he stands on stays, and the fifth comes alone; both settings', () => {
  for (const set of ['normal', 'easy'] as const) {
    const o = [2, 1, 3, 0, 4], { r, C, w } = asked(o, o, set), out = () => w.seats.flatMap((q, i) => (q.broken ? [] : [i])), R = w.run, breath = breathNow(set === 'easy');
    wait(r, 40); assert.deepEqual(out(), [0]); foot(r, C);
    for (let i = 0; i < 4; i++) {
      assert.ok(hop(r, C, 0, i)); wait(r, 14);
      // (awake, it carries him, whatever the drawing still does: the lead, 12-23)
      assert.ok(R.seats[i + 1].eyes === 1 && R.seats[i + 1].k === 0 && !w.seats[i + 1].broken, 'its eyes are open, it is not out, and it carries him');
      if (i < 3) { const c = o[R.ask!.other % 5]; assert.ok(R.guest.eyes === 1 && R.guest.k === 0 && !w.guest!.broken); assert.equal(R.ask!.other, otherOf(o, i + 1)); assert.deepEqual([w.guest!.x, w.guest!.y], [seatAt(w.laid.row, i + 1, c).x - CHAIR.w / 2, w.seats[i + 1].y]); }
      let f = 14; for (; f < 120 && R.seats[i + 1].k < CHAIR.solid; f++) r.frame({});
      assert.ok(Math.abs(f / 30 - breath) < 0.35, `${set}: ${(f / 30).toFixed(1)} s`);
      assert.equal(R.guest.k === 0, i === 3, i === 3 ? 'the fifth comes alone' : 'both are out');
      wait(r, 200); assert.ok(!w.seats[i].broken && r.standingOn === w.seats[i].id, 'the one he stands on stays, however long');
      // (an animal is only ever in one place)
      if (i < 3 && R.ask!.other < i) assert.ok(w.seats[R.ask!.other].broken);
    }
    assert.ok(hop(r, C, 0, 4) || r.p.y <= w.seats[4].y); wait(r, 10); assert.deepEqual(out(), [0, 1, 2, 3, 4, 5], 'all five hold, and the next flight has its first one out');
  }
});
test('an animal is only ever in one place: one he has climbed comes out over him, and its own chair is in as long, and back when it has gone; up on the sill by any way, the next flight has begun, and stays so', () => {
  const o = orders().find((q) => otherOf(q, 3) < 2)!, { r, C, w } = asked(o, seconds()[3], 'normal'), j = otherOf(o, 3), R = w.run;
  wait(r, 40); for (let i = 0; i < 3; i++) { for (let f = 0; f < 80 && w.seats[i].broken; f++) r.frame({}); r.stand(w.seats[i].x + 42, w.seats[i].y); wait(r, 5); }
  assert.equal(R.ask!.other, j); assert.ok(j < 2); wait(r, 20); assert.ok(w.seats[j].broken && R.guest.eyes === 1, `chair ${j + 1} is empty as its animal looks out up there`);
  wait(r, 60); assert.ok(w.seats[j].broken && !w.guest!.broken && !w.seats[3].broken);
  r.stand(w.seats[3].x + 42, w.seats[3].y); wait(r, 25); assert.ok(!w.seats[j].broken && w.guest!.broken, 'and is back');
  const p = asked(o, seconds()[3]), W = p.w; wait(p.r, 40); assert.ok(W.seats[5].broken); p.r.stand(W.laid.row.x + 20, COURT.floor - ledgeUp(1)); wait(p.r, 20); assert.ok(!W.seats[5].broken);
  p.r.stand(W.laid.row.x - 60, COURT.floor); wait(p.r, 60); assert.ok(!W.seats[5].broken && !W.seats[4].broken, 'fallen down to the ground, all he passed is there'); void C;
});
test('the way down calls him: a petal over every chair as soon as his order is known, clear of the animal; by the chairs he has most of them, falling past few; and what he had he does not get again', () => {
  const both = { chairs: 0, falls: 0 };
  for (const [k, o] of orders().entries()) if (k % 12 === 0) for (const how of ['chairs', 'falls'] as const) {
    const { r, C } = given('down', 'goes', [o]), w = C.walls[1], x = w.laid.row.x; r.safe = true;
    assert.equal(w.petals.length, 5); r.stand(x - 60, COURT.terrace); wait(r, 45);
    for (const [i, p] of w.petals.entries()) assert.ok(!p!.collected && p!.x === w.seats[i].x + CHAIR.w / 2 && w.seats[i].y - p!.y > CHAIR.back.h, `over chair ${i + 1}`);
    if (how === 'falls') for (let f = 0; f < 90; f++) r.frame(r.p.x < x + 200 ? { right: true } : {}); else for (let i = 4; i >= 0; i--) { hop(r, C, 1, i); wait(r, 4); }
    const had = w.petals.filter((p) => p!.collected).length; both[how] += had; wait(r, 60); assert.ok(w.petals.filter((p) => p!.collected).length >= had);
  }
  assert.ok(both.chairs >= 40 && both.falls <= 20, `of 50: by the chairs ${both.chairs}, falling past ${both.falls}`);
  const { C } = given('climb', 'goes', [[2, 1, 3, 0, 4]]); assert.equal(C.walls[0].petals.length, 0, 'a wall that does not ask for them has none');
});
test('the wrong one sighs, and nothing thuds over it', () => {
  const said: string[] = [], S = sound as unknown as Record<string, () => void>, was = { rock: S.playRock, knock: S.playKnock, sigh: S.playStoneSigh };
  try {
    const { r, w } = asked([2, 1, 3, 0, 4], [2, 1, 3, 0, 4], 'normal'); wait(r, 40);
    r.stand(w.seats[0].x + 42, w.seats[0].y); for (let f = 0; f < 110 && w.run.guest.k < 1; f++) r.frame({});
    S.playRock = S.playKnock = () => { said.push('thud'); }; S.playStoneSigh = () => { said.push('sigh'); };
    r.stand(w.guest!.x + 42, w.guest!.y); for (let f = 0; f < 14; f++) r.frame({});
    assert.deepEqual(said, ['sigh']);
  } finally { S.playRock = was.rock; S.playKnock = was.knock; S.playStoneSigh = was.sigh; }
});
test('the wrong one lets him land, sighs, and goes in under him; what he had right stays out, the same two ask again, and he is back at once; to run on over it is no wrong answer; wrong twice (Easy: once), the right one waves', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, C, w } = asked([2, 1, 3, 0, 4], [2, 1, 3, 0, 4], set), R = w.run;
    wait(r, 40);
    for (let n = 1; n <= 2; n++) {
      r.stand(w.seats[0].x + 42, w.seats[0].y); for (let f = 0; f < 110 && w.guest!.broken; f++) r.frame({});
      assert.equal(R.waves(1), n > (set === 'easy' ? 1 : 2)); const two = [R.ask!.at, R.ask!.other];
      // (come by, and off again)
      r.stand(w.guest!.x + 42, w.guest!.y); wait(r, 4); r.stand(w.seats[0].x + 42, w.seats[0].y); wait(r, 14); assert.ok(!w.guest!.broken && R.wrong[1] === n - 1, 'no wrong answer');
      r.stand(w.guest!.x + 42, w.guest!.y); let f = 0; for (; f < 30 && !w.guest!.broken; f++) r.frame({});
      assert.ok(f / 30 >= CHAIR.notMe && f / 30 < 0.6, `${(f / 30).toFixed(2)} s`); assert.equal(R.wrong[1], n); assert.ok(C.log.some((e) => e.what === 'notme'));
      for (f = 0; f < 60 && !r.p.grounded; f++) r.frame({}); wait(r, 8);
      assert.ok(!w.seats[0].broken && w.seats[1].broken && w.guest!.broken, 'what he had right is out, and only that');
      r.stand(w.seats[0].x + 42, w.seats[0].y); wait(r, 3); assert.deepEqual([R.ask!.at, R.ask!.other], two, 'the same two');
    }
    for (let f = 0; f < 110 && w.guest!.broken; f++) r.frame({}); assert.ok(R.waves(1), 'and now it waves');
    // (a lost life takes nothing he had right)
    const e = r.e as unknown as { loseLife?: (why: string) => void }; r.safe = false; delete e.loseLife; e.loseLife!('hurt'); wait(r, 90); assert.deepEqual([R.got[0], w.seats[0].broken], [1, false]);
  }
});
test('from the ground to the eleventh and the ledge behind it: a hand that knows is never wrong; one that knows nothing is wrong three times a flight at the most, and soon back; the sill lets him up and holds him; the eleventh is plain, and never goes', () => {
  const two = seconds();
  for (const [k, o] of orders().entries()) if (k % 9 === 0) for (const set of ['normal', 'easy'] as const) for (const knows of [1, 0]) {
    const { r, w, C } = asked(o, two[k % 24], set), h = new AskHand(w, 6, knows), t = climbs(r, h);
    assert.ok(t < (knows ? 40 : 90), `${o} ${two[k % 24]} ${set} ${knows}: ${t} s, at ${Math.round(r.p.x - w.laid.row.x)}, ${COURT.floor - r.p.y}`);
    assert.ok(knows ? h.wrong === 0 : h.wrong <= 6, `${h.wrong} wrong`); assert.ok(h.back / 30 < 12, `back after ${(h.back / 30).toFixed(1)} s`);
    if (k) continue;
    const l = C.lone[0]; r.stand(l.laid.x, l.laid.y); wait(r, 300); assert.ok(!l.seat.broken && r.p.y === l.laid.y && l.laid.animal === null && l.run.seat.eyes === 0, 'it stays');
  }
});
test('who knows the answer and hops at once is carried: from the step the two open their eyes, both; the wrong one still sighs and goes', () => {
  const o = [2, 1, 3, 0, 4];
  for (const set of ['normal', 'easy'] as const) for (const wrong of [false, true]) {
    const { r, C, w } = asked(o, o, set), R = w.run; wait(r, 40); foot(r, C); assert.ok(hop(r, C, 0, 0));
    r.frame({}); assert.ok(R.ask && R.ask.t < 0.1, 'asked'); const q = wrong ? w.guest! : w.seats[1];
    assert.ok(!q.broken, 'from that step on');
    r.stand(q.x + CHAIR.w / 2, q.y); for (let f = 0; f < 5; f++) { r.frame({}); assert.equal(r.standingOn, q.id, `step ${f}`); }
    assert.ok((wrong ? R.guest : R.seats[1]).k > 0, 'it comes out under him');
    wait(r, 60);
    if (wrong) { assert.ok(q.broken && r.p.y > q.y + 40 && R.wrong[1] === 1); } else assert.ok(r.standingOn === q.id && R.got[0] === 2);
  }
});
const throne = (set: Setting) => { const { r, C } = given('own', 'asks', [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]], set), w = C.walls[0], l = C.lone[0]; w.run.got[0] = 5; w.run.got[1] = 5; wait(r, 40); r.stand(w.seats[9].x + CHAIR.w / 2, w.seats[9].y); wait(r, 10); return { r, w, l, R: w.run }; };
test('his own chair: as he leaves the tenth they fall asleep; he sits, and all ten look at him in one step; a breath, and down it goes with him, slowly, never from under him; there it stays', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, w, l, R } = throne(set), breath = breathNow(set === 'easy'), end = l.laid.y + OWN.down, open = () => R.seats.filter((s) => s.eyes === 1).length;
    assert.ok(open() === 10);
    r.stand(l.laid.x - 30, l.laid.y); r.p.vx = 276; let f = 0; for (; f < 30 && !R.looks; f++) { r.frame({}); if (!R.looks) assert.ok(open() < 10); }
    assert.equal(open(), 10, 'all in one step'); assert.ok(Math.abs(r.p.vx) < 60);
    for (f = 0; f < 200 && l.his!.went === 0; f++) { assert.equal(l.seat.y, l.laid.y); r.frame({}); }
    assert.ok(Math.abs(f / 30 - breath) < 0.15, `${(f / 30).toFixed(2)} s`);
    let y = r.p.y, most = 0; for (f = 0; f < 300 && !l.his!.there; f++) { r.frame({}); assert.equal(r.standingOn, l.laid.seat); assert.ok(!l.seat.broken && Math.abs(r.p.y - l.seat.y) < 1); most = Math.max(most, r.p.y - y); y = r.p.y; }
    assert.ok(most < 7 && f / 30 > 2 && f / 30 < 4, `${most.toFixed(1)} px in a step, ${(f / 30).toFixed(1)} s`); assert.equal(l.seat.y, end);
    wait(r, 200); assert.ok(l.seat.y === end && r.standingOn === l.laid.seat);
    // (and off it on to the ledge, at a walk)
    for (f = 0; f < 60; f++) r.frame({ right: true }); assert.ok(Math.abs(r.p.y - (COURT.floor - OWN.ledge)) < 3 && r.p.x > l.laid.x + 80); wait(r, 10); assert.ok(!R.looks); assert.equal(l.seat.y, end);
  }
});
test('off it before the breath is over, it waits for him, and begins again; put back at a flag, it is up again', () => {
  const { r, w, l } = throne('normal');
  r.stand(l.laid.x, l.laid.y); wait(r, 40); assert.ok(w.run.looks && l.his!.sat > 1);
  r.stand(w.seats[9].x + CHAIR.w / 2, w.seats[9].y); wait(r, 90); assert.ok(!w.run.looks && l.his!.sat === 0 && l.seat.y === l.laid.y);
  r.stand(l.laid.x, l.laid.y); wait(r, 50); assert.equal(l.seat.y, l.laid.y); wait(r, 40); assert.ok(l.seat.y > l.laid.y);
  // (half way down he hops off it: it stops, and goes on with him)
  const at = l.seat.y; r.stand(COURT.wall, COURT.floor); wait(r, 60); assert.ok(l.seat.y - at < 8);
});
test('the door is his chair\'s: the shaft is its own; from no other chair, nor from the sill, does he get in to it, whatever he does with his second hop, on either setting; and wherever on it he sits, down he goes with it to the room', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, w, l } = throne(set), L = COURT.floor - OWN.ledge, x0 = l.laid.x + 46; let n = 0; const got: string[] = [];
    // (on the eleventh the rock beside it stops him 23 px from its middle)
    const from = [...[5, 6, 7, 8, 9].map((i) => ({ say: `chair ${i + 1}`, x: w.seats[i].x + 42, y: w.seats[i].y })), ...[-200, -150].map((d) => ({ say: `the sill ${d}`, x: l.laid.x + d, y: COURT.floor - ledgeUp(1) })), { say: 'the eleventh, up', x: l.laid.x, y: l.laid.y }];
    for (const q of from) for (const off of [-36, 0, 36]) for (let k = 4; k <= 28; k += 4) for (const hold of [true, false]) {
      n++; r.stand(q.x + (q.x === l.laid.x ? Math.min(20, off) : off), q.y); l.his!.sat = 0; r.p.vx = 276; r.frame({});
      for (let f = 0; f < 110; f++) { r.frame({ press: f === 0 || f === k, jump: hold || f < k + 8, right: true }); if (r.p.grounded && f > 4) break; }
      if (r.p.x > x0) got.push(`${q.say} ${off} ${k} ${hold}: ${Math.round(r.p.x - l.laid.x)}, ${Math.round(COURT.floor - r.p.y)}`);
    }
    assert.equal(got.length, 0, `${set}: ${got.length} of ${n}: ${got.slice(0, 5).join('; ')}`);
    // (from a little beside it on its wall to its far side; his thumb still, to the left and to the right once it goes)
    for (let d = -50; d <= 40; d += 10) for (const pad of [{}, { left: true }, { right: true }]) {
      const q = throne(set), R = q.r; R.stand(q.l.laid.x + d, q.l.laid.y); R.p.vx = 0; R.safe = true;
      for (let f = 0; f < 260 && !q.l.his!.there; f++) { R.frame(q.l.his!.went > 0 ? pad : {}); if (q.l.his!.went > 0) assert.ok(Math.abs(R.p.y - q.l.seat.y) < 1.5, `${set}, ${d}, ${JSON.stringify(pad)}: he is ${Math.round(q.l.seat.y - R.p.y)} over it`); }
      assert.ok(q.l.his!.there && Math.abs(R.p.y - L) < 1.5, `${set}, ${d}: not down`);
      for (let f = 0; f < 40; f++) R.frame({ right: true }); assert.ok(R.p.x > x0 && Math.abs(R.p.y - L) < 3, `${set}, ${d}: in the room`);
    }
  }
});
test('nobody goes by the tenth, nor by the eleventh: from the ninth, wherever it is, he does not get to the eleventh, nor from the tenth to the ledge, whatever he does with his second hop, on either setting; from chair to chair he does; and a miss is caught by the sill', () => {
  for (const set of ['normal', 'easy'] as const) for (const nine of [3, 2]) {
    const { r, C, w } = asked([2, 1, 3, 0, 4], nine === 3 ? [0, 1, 2, 3, 4] : [0, 1, 3, 2, 4], set), l = C.lone[0], b = l.laid, L = b.y - 40, count = [0, 0, 0, 0]; let n = 0;
    for (let i = 5; i < 10; i++) { w.run.got[1] = i - 4; } w.run.got[0] = 5; wait(r, 30); assert.ok(!w.seats[8].broken && !w.seats[9].broken);
    const go = (i: number, off: number, k: number, hold: boolean, tx: number): number => { const q = i < 10 ? { x: w.seats[i].x + 42, y: w.seats[i].y } : b; r.stand(q.x + off, q.y); r.frame({}); for (let f = 0; f < 100; f++) { const x = r.p.x; r.frame({ press: f === 0 || f === k, jump: hold || f < k + 8, right: x < tx - 10, left: x > tx + 10 }); if (r.p.grounded && f > 4) break; } return r.p.y; };
    for (const off of [-40, 0, 40]) for (let k = 4; k <= 24; k += 4) for (const hold of [true, false]) {
      n++;
      if (go(8, off, k, hold, b.x) === b.y) count[0]++; if (go(9, off, k, hold, b.x + 220) === L) count[1]++;
      const y = go(9, off, k, hold, b.x); if (y === b.y) count[2]++; else assert.ok(y <= COURT.floor - ledgeUp(1), `a miss at the eleventh, and he is at ${COURT.floor - y}`);
      if (go(10, off, k, hold, b.x + 220) === L) count[3]++;
    }
    assert.deepEqual(count.slice(0, 2), [0, 0], `${set}: short cuts`); // (measured: 30 of 36 on Normal, all on Easy; a second hop as late as he can make it falls short, and the sill has him)
    assert.ok(count[2] >= (set === 'easy' ? n : 30) && count[3] === n, `${set}: ${count} of ${n}`);
  }
});
test('the first look at the ten: all their eyes at once, so it gives nothing away; on Easy one by one, in his order', () => {
  for (const [easy, spread] of [[false, 0], [true, 1.5]] as const) {
    const w = new ChairWall({ x: 0, floor: 1400, from: [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]], mode: 'asks', shows: true }, easy), at: number[] = [];
    for (let i = 0; i < 90; i++) for (const e of w.step(DT, { seat: -1, ground: 1400 }, breathNow(easy))) if (e.what === 'eyes') at[e.seat] = i * DT;
    assert.equal(at.length, 10); assert.ok(spread ? at[9] - at[0] > spread && at.every((t, i) => !i || t >= at[i - 1]) : at[9] === at[0], at.join());
  }
});
test('the chair on its back: he pushes, and nothing; a breath, and it gets up with a grunt exactly where he stood, moves him gently aside, and stays; he can hop over it too; both sides, both settings', () => {
  for (const set of ['normal', 'easy'] as const) for (const side of [-1, 1] as const) for (const stays of [true, false]) {
    const r = chairToy(CHAIR_WALL_TOY, (s) => { const L = chairWallLayout(s, 'road'); for (const b of L.beats) { delete b.pictures; delete b.chairWalls; b.loneChairs = []; } return L; }, set), C = piece<ChairWallPiece>(r, 'chairWall'), f = C.fallen[0], push = side < 0 ? { right: true } : { left: true };
    r.stand(f.laid.x + side * 130, COURT.floor); r.p.vx = 0; const hp = r.p.hp; r.safe = false;
    let n = 0; for (; n < 90 && f.run.mode === 'lies'; n++) r.frame(push);
    assert.ok(f.run.mode === 'waits' && Math.abs(Math.abs(r.p.x - f.laid.x) - 61) < 1.5, `he stands at it: ${r.p.x - f.laid.x}`); const at = r.p.x;
    let x = r.p.x; for (n = 0; n < 150 && (f.run.mode as string) !== 'up'; n++) { r.frame(stays ? {} : side < 0 ? { left: true } : { right: true }); if (stays) assert.ok(Math.abs(r.p.x - x) < 10, `${Math.abs(r.p.x - x)} px in a step`); x = r.p.x; }
    assert.ok(Math.abs(n / 30 - breathNow(set === 'easy') - CHAIR.fallen.up) < 0.15, `${(n / 30).toFixed(1)} s`);
    assert.equal(f.run.x, at, 'exactly where he stood'); if (stays) assert.ok((r.p.x - at) * side > 50, `moved aside: ${r.p.x - at}`);
    wait(r, 200); assert.equal(f.run.mode, 'up'); assert.equal(r.p.hp, hp); assert.equal(f.seat.x + CHAIR.w / 2, at);
  }
  // (over it, not at it)
  const r = chairToy(CHAIR_WALL_TOY, (s) => { const L = chairWallLayout(s, 'road'); for (const b of L.beats) { delete b.pictures; delete b.chairWalls; b.loneChairs = []; } return L; }, 'normal'), C = piece<ChairWallPiece>(r, 'chairWall');
  r.stand(C.fallen[0].laid.x - 160, COURT.floor); for (let f = 0; f < 45; f++) r.frame({ right: true, press: f === 4, jump: f > 3 && f < 14 }); assert.ok(r.p.x > C.fallen[0].laid.x + 61 && C.fallen[0].run.mode === 'lies');
});
test('the view: the whole flight once, for a second, before his first hop; then one size all the way, the next two chairs in it; and from the ledge the way down is held before he steps off', () => {
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const box = (r: RealPlay) => (r.e as unknown as { camFrame: Box | null }).camFrame, tall = (b: Box) => Math.round(b.y1 - b.y0);
  for (const [what, set, up] of [['climb', 'normal', 234], ['last', 'normal', 234], ['last', 'easy', 234]] as const) {
    const { r, C } = given(what, what === 'last' ? 'asks' : 'stays', [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]], set), w = C.walls[0], sizes = new Set<number>();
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
test('a chair alone: its animal goes a breath after he treads, and is back the moment he stands where he may want it, not before; or it goes down with him, and is whole again; it never comes up under him nor shuts on him', () => {
  const { r, C } = given('climb', 'stays', [[0, 1, 2, 3, 4]]), l = C.lone[0];
  r.stand(l.laid.x, l.laid.y); let f = 0; for (; f < 200 && !l.seat.broken; f++) r.frame({});
  assert.ok(Math.abs(f / 30 - breathNow(false)) < 0.4, `${(f / 30).toFixed(1)} s`);
  // (he falls to the court, 480 under it: nobody is back up there; up on the terrace again, it is)
  for (f = 0; f < 150; f++) { r.frame({}); assert.ok(l.seat.broken); }
  assert.equal(r.p.y, COURT.floor);
  r.stand(l.laid.x - 160, COURT.terrace); for (f = 0; f < 30 && l.seat.broken; f++) r.frame({});
  assert.ok(f / 30 < 0.4, `back after ${(f / 30).toFixed(1)} s`);
  const d = newLone(); let on = true, low = 0;
  for (let i = 0; i < 300; i++) { stepLone(d, { down: 80 }, DT, on, 2); low = Math.max(low, d.low); if (i > 200) on = false; }
  assert.equal(low, 80);
  for (let i = 0; i < 90; i++) stepLone(d, { down: 80 }, DT, false, 2);
  assert.deepEqual([d.low, d.seat.gone], [0, false]);
});
test('wrong three times on a wall that asks: a line may wait on it, and hears it once', () => {
  const { r, C } = given('last', 'asks', [[2, 1, 3, 0, 4], [2, 1, 3, 0, 4]]), w = C.walls[0], heard: string[] = [], host = (r.e as unknown as { pieceHost: { moment?: (n: string) => void } }).pieceHost, was = host.moment?.bind(host);
  host.moment = (n) => { heard.push(n); was?.(n); };
  wait(r, 45); foot(r, C); assert.ok(hop(r, C, 0, 0));
  const wrong = () => w.run.wrong.reduce((a, b) => a + b, 0), said = () => heard.filter((q) => q === CHAIR_MOMENTS.wrong3).length;
  for (let f = 0; f < 3000 && wrong() < 4; f++) {
    // (back on the first; and as soon as the two are out, on to the wrong one, till it has sighed)
    if (w.run.ask && w.run.ask.t > 2.4 && !w.guest!.broken) { const n = wrong(); r.stand(w.guest!.x + CHAIR.w / 2, w.guest!.y); for (let k = 0; k < 20 && wrong() === n; k++) r.frame({}); }
    else if (r.standingOn !== w.laid.seats[0]) r.stand(w.seats[0].x + CHAIR.w / 2, w.seats[0].y);
    r.frame({});
    assert.equal(said(), wrong() >= 3 ? 1 : 0, `${wrong()} wrong: ${heard}`);
  }
  assert.equal(wrong(), 4);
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
  assert.match(chairWallFaults({ ...row, mode: 'asks', way: 'down' }, floors, ids).join(), /on the way down that is the one before/);
  const b = { x: 1090, y: 869 }, alone = [{ ...b, animal: null }];
  assert.deepEqual(chairWallFaults({ ...row, beyond: b }, [floors[0]], ids, alone), [], 'with a chair to go on to it needs no ledge');
  assert.match(chairWallFaults({ ...row, beyond: b }, [floors[0]], ids).join(), /no chair alone at 1090, 869/);
  assert.match(chairWallFaults({ ...row, beyond: { x: 1175, y: 869 } }, [floors[0]], ids, [{ x: 1175, y: 869, animal: null }]).join(), /is 250 from the last column/);
  assert.match(chairWallFaults({ ...row, beyond: { x: 1090, y: 920 } }, [floors[0]], ids, [{ x: 1090, y: 920, animal: null }]).join(), /80 over it.*lower, he gets there from the chair before the last/);
  assert.equal(loneChairFaults({ x: 900, y: 900, animal: null, down: 80 }, floors).join(), '', 'his own may go down');
  assert.match(loneChairFaults({ x: 900, y: 900, animal: null, down: 900 }, floors).join(), /his own goes down 900 px, into the floor/);
  assert.throws(() => { const L = chairWallLayout('normal'); L.beats[0].chairWalls![0].from = ['nobody']; layDirect(threadFixtureLevel(CHAIR_WALL_TOY), L, 'normal'); }, /no carving 'nobody'/);
  assert.deepEqual([rowsUp(4), rowsUp(5), ledgeUp(1), ledgeUp(2)], [5, 7, 480, 960]);
  assert.deepEqual(seatAt(row, 0, 2), { x: 825, y: 1320 });
  // (a wall keeps the order it has: a second list changes nothing)
  const w = new ChairWall(row, false); w.fill(0, [4, 3, 2, 1, 0]); w.fill(0, [0, 1, 2, 3, 4]); assert.deepEqual(w.order, [4, 3, 2, 1, 0]);
});
