import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { CLIMB_ROW as T, CLIMB_TOY, climbPlaces, climbToyLayout, type ClimbToy } from './direct/climbStonesHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { STONE, climbFaults, nextShown, outNow, own, stoneFace, type ClimbRow } from './climbStones.ts';
import { setBreath } from './faceStone.ts';
import { climbSim, play } from '../../tools/difficulty/climbHand.ts';
import { chairToy } from './direct/chairsToy.ts';
import { validateStage } from './levelCheck.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { ClimbStonesPiece } from './pieces/climbStonesPiece.ts';

const S = ['normal', 'easy'] as const, HOLD = { normal: 2, easy: 2.5 } as const;
const toy = (s: Setting, what: ClimbToy = 'one') => { setBreath(null); const q = climbSim(s, what), P = climbPlaces(what); return { ...q, P, base: P.floors[0], run: (i: number) => q.piece.runs[0][i], stone: (i: number) => q.piece.rows[0].stones[i], plat: (i: number) => q.sim.platforms.find((p) => p.id === q.piece.rows[0].ids[i])! }; };
type Toy = ReturnType<typeof toy>;
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 12) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); return sim.t - t0; };
const at = (q: Toy, x: number, y: number) => { q.sim.stand(x, y); q.sim.frame({}); q.sim.frame({}); };
/** set down on stone `i` where it is now; on the plain ledge nearest under `up` px over the first floor */
const on = (q: Toy, i: number) => { const p = q.plat(i); at(q, p.x + p.width / 2, p.y); };
const plain = (q: Toy, up: number) => { const l = q.P.plain.filter((p) => q.base - p.y <= up).at(-1)!; at(q, l.x, l.y); return l; };

for (const s of S) test(`${s}: he lands, its eyes and the eyes where it goes open; ${HOLD[s]} s later it has slid out from under him, and ${STONE.gone} s after that it comes out three places up`, () => {
  const q = toy(s), { sim } = q, r = () => q.run(0);
  sim.wait(1.5);
  assert.equal(nextShown(q.stone(0), r()), null, 'nothing is shown before he asks');
  on(q, 0);
  assert.deepEqual([r().phase, stoneFace(q.stone(0), r()).open], ['breath', 1]);
  assert.deepEqual(nextShown(q.stone(0), r()), q.P.places[3], 'and there it says where');
  const heard = sim.t, { x, y } = sim.p;
  until(sim, {}, () => r().phase === 'in');
  assert.ok(Math.abs(sim.t - heard - HOLD[s]) < DT * 2.5, `it held ${(sim.t - heard).toFixed(2)} s`);
  assert.equal(sim.p.y, y, 'he stood still on it till then');
  until(sim, {}, () => !sim.p.grounded && sim.p.y > y + 4, 1);
  assert.equal(sim.p.x, x, 'it never pushed him');
  assert.equal(q.plat(0).broken, true, 'in the wall it is no floor');
  const gone = sim.t;
  until(sim, {}, () => r().phase === 'out');
  assert.ok(sim.t - gone < STONE.gone + 0.05 && r().at === 1);
  assert.deepEqual([q.plat(0).x, q.plat(0).y], [q.P.places[3].x - STONE.w / 2, q.P.places[3].y]);
});

test('the moment he hops off it goes, it does not sit its time out; and he comes up through it as through any thin ledge', () => {
  const q = toy('normal');
  on(q, 0);
  q.sim.wait(0.5);
  q.sim.frame({ press: true, jump: true });
  until(q.sim, { jump: true }, () => q.run(0).phase === 'in', 0.2);
  until(q.sim, {}, () => q.run(0).phase === 'rest', 1);
  assert.equal(q.run(0).at, 1);
});

test('ONE RULE: fallen, the ones too far up come back at once, each to the lowest of its places over his head; one already there is left alone', () => {
  const q = toy('normal');
  on(q, 0); until(q.sim, {}, () => q.run(0).phase === 'in'); on(q, 1);
  until(q.sim, {}, () => q.run(0).phase === 'rest' && q.run(0).at === 1);
  const n = q.piece.log.length;
  at(q, T.left + 210, q.base);
  assert.equal(q.run(0).phase, 'in', 'at once');
  const t = q.sim.t;
  until(q.sim, {}, () => q.run(0).phase === 'rest' && q.run(1).phase === 'rest', 4);
  assert.deepEqual([q.run(0).at, q.run(1).at], [0, 0]);
  assert.ok(q.sim.t - t < STONE.back + STONE.gone + STONE.slide + 0.6);
  assert.ok(!q.piece.log.slice(n).some((l) => l.stone === 2), 'the third had not moved, and does not');
  const m = q.piece.log.length;
  q.sim.wait(5);
  assert.equal(q.piece.log.length, m, 'and nobody stirs while he stands there');
});

test('past them by the plain ledges on the other side, each untrodden one takes its breath and comes; back under it before that, it stays', () => {
  const q = toy('normal');
  const l = plain(q, 180); // over the first two stones' places, under the third's
  assert.deepEqual([0, 1, 2].map((i) => q.run(i).phase), ['breath', 'breath', 'rest']);
  const t = q.sim.t;
  until(q.sim, {}, () => q.run(0).phase === 'in');
  assert.ok(Math.abs(q.sim.t - t - 2) < 0.12, 'a breath later');
  until(q.sim, {}, () => q.run(0).phase === 'rest' && q.run(1).phase === 'rest');
  assert.deepEqual([0, 1, 2].map((i) => q.run(i).at), [1, 1, 0]);
  for (const i of [0, 1, 2]) assert.ok(q.plat(i).y < l.y, 'all three over his head');
  const p = toy('normal');
  plain(p, 180); p.sim.wait(1); at(p, T.left + 210, p.base);
  assert.equal(p.run(0).phase, 'rest');
  p.sim.wait(4);
  assert.deepEqual([0, 1, 2].map((i) => p.run(i).at), [0, 0, 0]);
});

test('it goes by height, not by the list: a place lower than the ones before it is found all the same', () => {
  const P = [{ x: 0, y: 500 }, { x: 0, y: 100 }, { x: 0, y: 300 }];
  assert.deepEqual([600, 509, 500, 301, 300, 100, 40].map((y) => own(P, y, 1)), [0, 0, 2, 1, 1, 1, 1]);
});

test('wherever he stands, on any ground of the shaft, within three seconds every stone that has a place over his head is there', () => {
  const q = toy('normal', 'three'), grounds = [...q.P.floors.slice(0, -1).map((y) => ({ x: T.left + 210, y })), ...q.P.plain];
  // (from high to low and back, so that each comes from somewhere else)
  for (const g of [...grounds, ...grounds.slice().reverse(), ...grounds.filter((_, i) => i % 3 === 0)]) {
    at(q, g.x, g.y); q.sim.wait(3.6);
    assert.ok(Math.abs(q.sim.p.y - g.y) < 1, 'he stands there still');
    for (const i of [0, 1, 2]) { const P = q.stone(i).places, r = q.run(i), want = own(P, g.y, r.at); assert.ok(r.phase === 'rest' && r.at === want, `stone ${i + 1} at ${r.at} (${r.phase}), not ${want}, for him at ${Math.round(q.base - g.y)}`); }
  }
});

test('the sleepy one takes its own time in the wall, and yawns there', () => {
  const q = toy('normal');
  at(q, T.left + 300, q.P.places[2].y - 200); on(q, 2);
  q.sim.frame({ press: true, jump: true });
  until(q.sim, {}, () => q.run(2).phase === 'in', 0.3);
  const t = q.sim.t; let yawn = 0;
  while (q.run(2).phase === 'in') { yawn = Math.max(yawn, stoneFace(q.stone(2), q.run(2)).yawn); q.sim.frame({}); }
  assert.ok(Math.abs(q.sim.t - t - T.sleepy) < 0.08 && yawn > 0.9);
});

test('THE GUARD: under his feet a stone whose next place he cannot see holds its breath, eyes open, for as long as that takes; behind the bar is not seen', () => {
  const q = toy('normal'), e = q.sim.e as unknown as { camera: { x: number; y: number }; updateCamera?: () => void }, next = q.P.places[3], pin = (dy: number) => { e.updateCamera = () => { e.camera.x = T.left; e.camera.y = next.y + dy; }; };
  q.sim.wait(1);
  pin(40); on(q, 0); q.sim.wait(6);
  assert.deepEqual([q.run(0).phase, q.run(0).t], ['breath', 0]);
  assert.ok(q.sim.p.grounded && q.piece.waited > 5);
  pin(-60); q.sim.wait(2);
  assert.equal(q.run(0).t, 0, 'behind the bar');
  pin(-300);
  const t = q.sim.t;
  until(q.sim, {}, () => q.run(0).phase === 'in');
  assert.ok(Math.abs(q.sim.t - t - 2) < 0.12);
});

test('on both phones, both settings, the eyes are on his screen from the first frame he lands: nobody waits for them', () => {
  for (const wide of [false, true]) for (const s of S) for (const what of ['one', 'three'] as const) { const p = play(s, 'child', 3, what, wide); assert.ok(p.done && p.waited < 0.1, `${s} ${what} ${wide ? 'sideways' : 'upright'}: waited ${p.waited.toFixed(2)}`); }
});

test('late thumbs have the time: a child\'s hand that knows the rule is at the top in every play, with a fall at most', () => {
  for (const what of ['one', 'three'] as const) for (const s of S) for (let k = 1; k <= 6; k++) { const p = play(s, 'child', k, what); assert.ok(p.done && p.fell + p.dropped <= 1, `${what} ${s} ${k}: ${JSON.stringify({ ...p, spare: 0 })}`); }
  setBreath(null);
});

/** DIRECT-52's fourteenth storey: a round stone at 82, a nose at 70 worth 530, that stone's next place at 430, two more over it, the floor at 677 */
const FOURTEEN = 1200;
const fourteen = (): DirectLayout => ({
  width: 1120, height: FOURTEEN + 200, spawn: { x: 300, floor: FOURTEEN }, exit: { x: 960, floor: FOURTEEN - 677 }, gray: true,
  beats: [{
    name: 'the fourteenth', x0: 0, x1: 1120,
    floors: [{ x0: 0, x1: 240, y: 0, style: 'moss_stone' }, { x0: 240, x1: 660, y: FOURTEEN, style: 'moss_stone' }, { x0: 660, x1: 1120, y: FOURTEEN - 677, style: 'moss_stone' }, { x0: 240, x1: 660, y: FOURTEEN - 677, style: 'moss_stone', thin: 30 }],
    noses: [{ x: 500, y: FOURTEEN - 70, rise: 460, small: 0.7 }],
    climbStones: [{ x0: 240, x1: 660, stones: [{ places: [{ x: 618, y: FOURTEEN - 82 }, { x: 540, y: FOURTEEN - 430 }, { x: 400, y: FOURTEEN - 800 }] }, { places: [{ x: 618, y: FOURTEEN - 512 }] }, { places: [{ x: 540, y: FOURTEEN - 595 }], sleepy: 0.8 }] }],
  }],
});

test('THE NOSE: landing on it leaves every stone of its storey where it is, so the one he sent up is there to catch him; and the level check finds the way too', () => {
  for (const s of S) {
    setBreath(null);
    const sim = chairToy(CLIMB_TOY, fourteen, s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece, r = () => piece.runs[0][0];
    sim.stand(618, FOURTEEN - 82); sim.frame({}); sim.frame({});
    assert.equal(r().phase, 'breath');
    // (a hop off it to the left, on to the nose)
    sim.frame({ left: true, press: true, jump: true });
    until(sim, { left: true }, () => sim.p.x < 552); until(sim, { right: true }, () => sim.p.vx > -20, 1); until(sim, {}, () => sim.p.grounded);
    assert.equal(sim.p.y, FOURTEEN - 70, 'on the nose');
    sim.wait(1.2);
    assert.deepEqual([r().phase, r().at], ['rest', 1], 'it stays up there');
    until(sim, {}, () => !sim.p.grounded, 3);
    until(sim, { right: true }, () => sim.p.x > 520, 2);
    until(sim, {}, () => sim.p.grounded, 3);
    assert.equal(sim.p.y, FOURTEEN - 430, `${s}: caught by it`);
    // (one that has left the storey altogether is called back by the nose as by any floor)
    sim.stand(500, FOURTEEN - 70); sim.wait(0.1);
    Object.assign(r(), { phase: 'rest', at: 2, t: 0, on: false });
    sim.wait(1.2);
    assert.equal(r().at, 0, 'back from the storey above');
    Object.assign(r(), { phase: 'rest', at: 1, t: 0, on: false });
    // (down on the plain floor again it comes back at once, as ever)
    sim.stand(300, FOURTEEN); sim.wait(1.2);
    assert.equal(r().at, 0);
  }
  assert.deepEqual(validateStage(layDirect(threadFixtureLevel(CLIMB_TOY), fourteen(), 'normal')).errors.filter((e) => /reach/.test(e)), []);
});

test('when one he hopped off comes out is one word: quick, or late, its breath counted out from his tread', () => {
  const K = STONE as { comes: 'quick' | 'late' }, was = K.comes, took = (): number => {
    const q = toy('normal'); on(q, 0); const t = q.sim.t; q.sim.wait(0.5); q.sim.frame({ press: true, jump: true });
    until(q.sim, {}, () => q.run(0).phase === 'in', 0.3); assert.ok(q.sim.t - t < 0.8, 'it goes at once either way'); on(q, 1);
    until(q.sim, {}, () => q.run(0).phase === 'out', 4); return q.sim.t - t;
  };
  try { K.comes = 'quick'; const a = took(); K.comes = 'late'; const b = took(); assert.ok(a < 1, `quick: ${a.toFixed(2)}`); assert.ok(Math.abs(b - 2 - STONE.gone) < 0.12, `late: ${b.toFixed(2)}`); } finally { K.comes = was; }
});

test('a stone marked `unseen` takes its breath even where its next place is out of his view', () => {
  const q = toy('normal'), e = q.sim.e as unknown as { camera: { x: number; y: number }; updateCamera?: () => void }, L = q.piece.rows[0].stones[0] as { unseen?: true };
  q.sim.wait(1);
  e.updateCamera = () => { e.camera.x = T.left; e.camera.y = q.P.places[3].y + 40; };
  L.unseen = true;
  try { on(q, 0); q.sim.wait(2.2); assert.notEqual(q.run(0).phase, 'breath'); } finally { delete L.unseen; }
});

test('what is wrong with a shaft is said in words, and the lay refuses it', () => {
  const L = climbToyLayout('normal'), row = L.beats[0].climbStones![0], floors = L.beats[0].floors!, P = climbPlaces('one').places, bad = (c: Partial<ClimbRow>) => climbFaults({ ...row, ...c }, floors, L).join('; '), one = (x: number, y: number) => bad({ stones: [{ places: [{ x, y }] }] });
  assert.equal(bad({}), '');
  assert.match(one(T.left + 385, P[1].y), /not in the shaft/);
  assert.match(one(P[0].x, P[0].y + 60), /ground at y \d+ lies within 40 px/);
  assert.match(bad({ stones: [{ places: [] }] }), /has no place/);
  assert.match(bad({ stones: [row.stones[0], row.stones[0]] }), /stone 1 comes out there too/);
  assert.match(bad({ stones: [{ ...row.stones[0], sleepy: 0.1 }] }), /sleepy, yet no longer/);
  assert.throws(() => layDirect(threadFixtureLevel(CLIMB_TOY), { ...L, beats: [{ ...L.beats[0], climbStones: [{ ...row, stones: [] }] }] }, 'normal'), /the shaft/);
  assert.equal(outNow({ phase: 'in', t: 1, at: 0, to: 0, hold: 0, wait: 0, trod: false, on: false }), 0);
});
