/**
 * THE COURT'S WALL (courtWall.ts, pieces/courtPiece.ts; ENG-W6MUD) on the real engine: his order is his stair.
 *   every order     all 120 of them, climbed by the shared hand
 *   the breath      they come a breath after the wall is told, one after another; a chair he treads on goes a breath later, once
 *   next but one    only the first two are out (three on Easy); each calls the one after next, which has come out as his own goes in, and never before
 *   whole again     from the doorstep, from the sill between two flights, and after a lost life
 *   the order       comes from the carving, by the hook every picture hands its squares through; another picture's squares are not an order
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COURT_TOY, COURT_TOY_ROW as T, courtToyLayout, squaresOf } from './direct/courtHarness.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { COURT, columnsOf, colX, courtOut, HOLDS, seatY, sillY, type CourtRow } from './courtWall.ts';
import type { CourtPiece } from './pieces/courtPiece.ts';
import { BREATH_START } from './faceStone.ts';
import { validateStage } from './levelCheck.ts';
import { withSetting } from './settingDials.ts';
import { cross } from '../../tools/difficulty/crossHand.ts';
import { CROSS_FIRST, CROSS_WATER } from './pictures/cross.ts';
import { before, climb, courtSim, NEAREST, WIDEST } from '../../tools/difficulty/courtHand.ts';

const orders = (list: readonly number[] = [0, 1, 2, 3, 4]): number[][] => (list.length ? list.flatMap((c) => orders(list.filter((q) => q !== c)).map((o) => [c, ...o])) : [[]]);
const run = (sim: RealPlay, s: number, each?: () => void) => { for (let k = 0; k < Math.round(s / DT); k++) { sim.frame({}); each?.(); } };
const upTo = (sim: RealPlay, done: () => boolean, cap = 12) => { const t = sim.t; while (!done() && sim.t - t < cap) sim.frame({}); assert.ok(done(), 'it never came'); return sim.t - t; };
const plat = (sim: RealPlay, id: number) => sim.platforms.find((q) => q.id === id)!;
/** set down on chair `k` of wall `w` */
const on = (sim: RealPlay, piece: CourtPiece, w: number, k: number) => { const s = plat(sim, piece.rows[w].seats[k]); sim.stand(s.x + s.width / 2, s.y); sim.frame({}); sim.frame({}); };

test('all 120 orders are a stair: a sure hand goes up each, on the engine, and the widest hop is a double jump', () => {
  assert.equal(orders().length, 120);
  const bad = orders().filter((o) => !climb('normal', [o, o], 0, 'sure', 1, { cap: 60 }).done);
  assert.deepEqual(bad.map((o) => o.join('')), []);
});

test('the last climb, ten chairs that call the next but one, both settings: an ordinary hand and a child come up it on the plain order and the widest', () => {
  for (const s of ['normal', 'easy'] as const) for (const o of [NEAREST, WIDEST]) for (const who of ['ordinary', 'child'] as const) for (const seed of [1, 2, 3]) {
    const c = climb(s, [o, o], 2, who, seed);
    assert.ok(c.done, `${s} ${o.join('')} ${who} ${seed}: off at ${c.falls.join(' ')}`);
  }
});

test('they slide out a breath after the wall is told, one after another in his order, each in its own column, each a row higher, and stay', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim, piece } = courtSim(s, [NEAREST]), r = piece.rows[0], breath = BREATH_START[s];
    before(sim, 0);
    const told = piece.log.find((q) => q.what === 'told')!.t, out = () => piece.log.filter((q) => q.wall === 0 && q.what === 'out');
    assert.ok(r.seats.every((id) => plat(sim, id).broken), 'all shut, and no floor');
    upTo(sim, () => piece.runs[0].shown);
    assert.deepEqual(out().map((q) => q.k), [0, 1, 2, 3, 4]);
    out().forEach((q, k) => assert.ok(Math.abs(q.t - told - breath - k * COURT.apart) < 0.08, `${s} chair ${k}: ${(q.t - told).toFixed(2)} s`));
    NEAREST.forEach((c, k) => { const p = plat(sim, r.seats[k]); assert.deepEqual([p.x + p.width / 2, p.y, !!p.broken], [colX(r, c), seatY(r, k), false]); });
    assert.ok((sim.e as unknown as { moments: string[] }).moments.includes(courtOut('first')));
    on(sim, piece, 0, 2);
    run(sim, breath + 1);
    assert.equal(piece.runs[0].chairs[2].out, 1, 'he stands on it as long as he likes');
  }
});

test('each goes: a breath after he treads on it, once, and he falls; it is whole again when he stands on the doorstep, and after a lost life', () => {
  const { sim, piece } = courtSim('normal', [NEAREST]), C = () => piece.runs[1].chairs;
  before(sim, 1);
  upTo(sim, () => piece.runs[1].shown);
  on(sim, piece, 1, 0);
  const t = sim.t;
  // (a hop on the spot: trodden on again it does not begin its breath over)
  run(sim, 0.8); sim.frame({ press: true, jump: true }); run(sim, 0.7);
  const gone = sim.t - t + upTo(sim, () => C()[0].out < HOLDS);
  assert.ok(Math.abs(gone - BREATH_START.normal - COURT.slide * HOLDS) < 0.1, `${gone.toFixed(2)} s`);
  assert.equal(piece.log.filter((q) => q.wall === 1 && q.what === 'heard').length, 1);
  sim.frame({}); assert.equal(sim.p.grounded, false, 'nothing under him');
  sim.stand(T.walls[1], T.floors[1]);
  upTo(sim, () => C().every((c) => c.out === 1), 2);
  on(sim, piece, 1, 3); run(sim, 2.4);
  assert.ok(C()[3].out < HOLDS);
  piece.respawn(sim.e.pieceHost);
  assert.ok(C().every((c) => c.out === 1) && piece.rows[1].seats.every((id) => !plat(sim, id).broken));
});

test('the next but one: only the first are out; it opens its eyes as he treads, has come out as his own goes in, and never before; the first flight calls the second', () => {
  for (const [s, ahead] of [['normal', 2], ['easy', 3]] as const) {
    const { sim, piece } = courtSim(s, [NEAREST, WIDEST]), C = () => piece.runs[2].chairs, r = piece.rows[2];
    before(sim, 2);
    upTo(sim, () => piece.runs[2].shown);
    assert.deepEqual(C().map((c) => c.out), Array.from({ length: 10 }, (_, k) => (k < ahead ? 1 : 0)));
    for (let k = 0; k < 10 - ahead; k++) {
      upTo(sim, () => C()[k].out === 1);
      on(sim, piece, 2, k);
      assert.ok(C()[k + ahead].come !== null && C()[k + ahead].out === 0, `${s}: ${k + ahead} is called as he treads on ${k}`);
      let early = false, both = 0;
      const t = sim.t;
      while (C()[k].out >= HOLDS && sim.t - t < 5) { if (C()[k + ahead].out >= HOLDS) { both += DT; if (sim.t - t < BREATH_START[s] - COURT.slide) early = true; } sim.frame({}); }
      assert.ok(!early, `${s}: ${k + ahead} came before the breath was over`);
      assert.ok(both > 0.1 && both < 0.4, `${s}: ${k + ahead} is there ${both.toFixed(2)} s before ${k} has gone`);
      assert.ok(C()[k + ahead].out === 1 || C()[k + ahead].to === 1);
    }
    // the two flights hold his two orders, a sill between
    [...NEAREST, ...WIDEST].forEach((c, k) => assert.equal(plat(sim, r.seats[k]).x + COURT.seat / 2, colX(r, c)));
    assert.deepEqual(r.sills.map((id) => plat(sim, id).y), [sillY(r, 0), sillY(r, 1)]);
  }
});

test('back on the sill between the flights the second flight is as he first met it; back on the doorstep all of it is', () => {
  const { sim, piece } = courtSim('normal', [NEAREST]), C = () => piece.runs[2].chairs, r = piece.rows[2];
  before(sim, 2);
  upTo(sim, () => piece.runs[2].shown);
  for (const k of [0, 1, 2, 3, 4]) { upTo(sim, () => C()[k].out === 1); on(sim, piece, 2, k); }
  upTo(sim, () => C()[5].out === 1 && C()[6].out === 1);
  on(sim, piece, 2, 5); run(sim, 2.5);
  assert.deepEqual(C().map((c) => c.to), [0, 0, 0, 0, 0, 0, 1, 1, 0, 0], 'he trod on the sixth: it has gone, and the eighth is there');
  sim.stand(r.x, sillY(r, 0)); run(sim, 1.2);
  assert.deepEqual(C().map((c) => c.out), [0, 0, 0, 0, 0, 1, 1, 0, 0, 0], 'on the sill');
  sim.stand(r.x, r.floor); run(sim, 1.2);
  assert.deepEqual(C().map((c) => c.out), [1, 1, 0, 0, 0, 0, 0, 0, 0, 0], 'on the doorstep');
});

test('his order comes from the carving: what a hand fills in the two crossings, handed over as every picture hands its squares; a dig is no order', () => {
  const sim = chairToy(COURT_TOY, (s) => courtToyLayout(s), 'normal'), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'court') as unknown as CourtPiece;
  const look = { rect: () => ({ x: 0, y: 0, w: 1, h: 1 }), draw() {}, round: '', dim: 0 }, give = (sq: Array<{ x: number; y: number }>) => sim.e.pieceHost.handOut!(sq, look);
  give([{ x: 3, y: 1 }, { x: 3, y: 2 }]);
  run(sim, 1);
  assert.ok(piece.runs.every((r) => !r.order), 'a dig opens nothing');
  const first = cross(CROSS_FIRST, 'child', 3, [6, 4, 8, 2, 0]).order, second = cross(CROSS_WATER, 'ordinary', 2).order;
  assert.deepEqual(first, [6, 4, 8, 2, 0]);
  give(first.map((x) => ({ x, y: 0 })));
  sim.frame({});
  assert.deepEqual(piece.runs.map((r) => r.order), [[[3, 2, 4, 1, 0]], [[3, 2, 4, 1, 0]], [[3, 2, 4, 1, 0], [3, 2, 4, 1, 0]]]);
  assert.equal(columnsOf(second.map((x) => ({ x, y: 0 })))?.[4], 4, 'over the water the corner is always last');
  // (told while he is far off, a wall does not wait for him: it is out when he comes)
  assert.ok(piece.runs[1].chairs.every((c) => c.out === 1));
  for (const bad of [[0, 2, 4, 6], [0, 2, 4, 6, 6], [0, 2, 4, 6, 7], [0, 2, 4, 6, 10]]) assert.equal(columnsOf(bad.map((x) => ({ x, y: 0 }))), null, bad.join(' '));
});

test('the level check walks up all three with every chair there, and without the walls the terrace is out of reach', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(COURT_TOY), courtToyLayout(s, [NEAREST, NEAREST]), s), e = (q: typeof st) => withSetting(s, () => validateStage(q)).errors;
    assert.deepEqual(e(st), []);
    assert.ok(e({ ...st, courts: undefined }).some((q) => q.includes('is not reachable')));
  }
});

test('planted: every bad row is refused, in words', () => {
  const lay = (change: (r: CourtRow, L: DirectLayout) => void) => () => { const L = courtToyLayout('normal', [NEAREST, NEAREST]); change(L.beats[0].courts![0], L); return layDirect(threadFixtureLevel(COURT_TOY), L, 'normal'); };
  assert.doesNotThrow(lay(() => {}));
  const cases: Array<[string, (r: CourtRow, L: DirectLayout) => void, RegExp]> = [
    ['no doorstep', (r) => { r.floor -= 40; }, /no doorstep under it/],
    ['a floor in its way', (_r, L) => { L.beats[0].floors!.push({ x0: 980, x1: 1060, y: 1900, thin: 40 }); }, /stands in its way/],
    ['three orders', (r) => { r.lists = [0, 0, 0]; }, /one order or two/],
    ['a stand-in that is no order', (r) => { r.stand = [squaresOf([0, 1, 2, 3, 3])]; }, /not an order of all five/],
    ['one name twice', (r) => { r.id = 'last'; }, /used twice/],
  ];
  for (const [name, change, says] of cases) assert.throws(lay(change), says, name);
});
