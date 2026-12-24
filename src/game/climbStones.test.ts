import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { CLIMB_FORK, FORK_HOME, forkLayout, CLIMB_ROW as T, CLIMB_TOY, FOURTEEN, climbPlaces, climbToyLayout, fourteenLayout as fourteen, type ClimbToy } from './direct/climbStonesHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { STONE, climbFaults, nextShown, outNow, own, stoneFace, wallBreath, type ClimbRow, newStoneRun, slyStone } from './climbStones.ts';
import { setBreath } from './faceStone.ts';
import { climbSim, play } from '../../tools/difficulty/climbHand.ts';
import { chairToy } from './direct/chairsToy.ts';
import { validateStage } from './levelCheck.ts';
import type { Setting } from './direct/lay.ts';
import type { ClimbStonesPiece } from './pieces/climbStonesPiece.ts';

const S = ['normal', 'easy'] as const, HOLD = { normal: 2, easy: 2.5 } as const, STAY = { normal: HOLD.normal, easy: STONE.stayEasy } as const;
const toy = (s: Setting, what: ClimbToy = 'one') => { setBreath(null); const q = climbSim(s, what), P = climbPlaces(what); return { ...q, P, base: P.floors[0], run: (i: number) => q.piece.runs[0][i], stone: (i: number) => q.piece.rows[0].stones[i], plat: (i: number) => q.sim.platforms.find((p) => p.id === q.piece.rows[0].ids[i])! }; };
type Toy = ReturnType<typeof toy>;
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 12) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); return sim.t - t0; };
const at = (q: Toy, x: number, y: number) => { q.sim.stand(x, y); q.sim.frame({}); q.sim.frame({}); };
/** set down on stone `i` where it is now; on the plain ledge nearest under `up` px over the first floor */
const on = (q: Toy, i: number) => { const p = q.plat(i); at(q, p.x + p.width / 2, p.y); };
const plain = (q: Toy, up: number) => { const l = q.P.plain.filter((p) => q.base - p.y <= up).at(-1)!; at(q, l.x, l.y); return l; };

for (const s of S) test(`${s}: he lands, its eyes and the eyes where it goes open; ${STAY[s]} s later it has slid out from under him, and ${STONE.gone} s after that it comes out three places up`, () => {
  const q = toy(s), { sim } = q, r = () => q.run(0);
  sim.wait(1.5);
  assert.equal(nextShown(q.stone(0), r()), null, 'nothing is shown before he asks');
  on(q, 0);
  assert.deepEqual([r().phase, stoneFace(q.stone(0), r()).open], ['breath', 1]);
  assert.deepEqual(nextShown(q.stone(0), r()), q.P.places[3], 'and there it says where');
  const heard = sim.t, { x, y } = sim.p;
  until(sim, {}, () => r().phase === 'in');
  assert.ok(Math.abs(sim.t - heard - STAY[s]) < DT * 2.5, `it held ${(sim.t - heard).toFixed(2)} s`);
  assert.equal(sim.p.y, y, 'he stood still on it till then');
  until(sim, {}, () => !sim.p.grounded && sim.p.y > y + 4, 1);
  assert.equal(sim.p.x, x, 'it never pushed him');
  assert.equal(q.plat(0).broken, true, 'in the wall it is no floor');
  const gone = sim.t;
  until(sim, {}, () => r().phase === 'out');
  assert.ok(sim.t - gone < STONE.gone + 0.05 && r().at === 1);
  assert.deepEqual([q.plat(0).x, q.plat(0).y], [q.P.places[3].x - STONE.w / 2, q.P.places[3].y]);
});

test('the moment he hops off it goes, it does not sit its time out; it is out at its next place a breath after his tread', () => {
  const q = toy('normal');
  on(q, 0);
  q.sim.wait(0.5);
  q.sim.frame({ press: true, jump: true });
  until(q.sim, { jump: true }, () => q.run(0).phase === 'in', 0.2);
  on(q, 1);
  until(q.sim, {}, () => q.run(0).phase === 'rest', 3);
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
  assert.ok(Math.abs(q.sim.t - t - (q.run(2).hold - 0.07) - T.sleepy) < 0.12 && yawn > 0.9, `${(q.sim.t - t).toFixed(2)}`);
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

test('THE NOSE: landing on it leaves every stone of its storey where it is, so the one he sent up is there to catch him; and the level check finds the way too', () => {
  for (const wide of [false, true]) for (const s of S) {
    setBreath(null);
    const sim = chairToy(CLIMB_TOY, fourteen, s), e = sim.e as unknown as Record<string, unknown>;
    // (his own screen, upright and sideways: its next place is 348 px up, and he sees it from the first frame)
    delete e.updateCamera; e.viewCssW = wide ? 844 : 390; e.viewCssH = wide ? 390 : 844;
    sim.stand(300, FOURTEEN); sim.wait(1.5);
    const piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece, r = () => piece.runs[0][2];
    sim.stand(618, FOURTEEN - 82); sim.frame({}); sim.frame({});
    assert.equal(r().phase, 'breath');
    // (a hop off it to the left, on to the nose)
    sim.frame({ left: true, press: true, jump: true });
    until(sim, { left: true }, () => sim.p.x < 552); until(sim, { right: true }, () => sim.p.vx > -20, 1); until(sim, {}, () => sim.p.grounded);
    assert.equal(sim.p.y, FOURTEEN - 70, 'on the nose');
    sim.wait(s === 'easy' ? 2.35 : 1.85);
    assert.ok(r().at === 1 && r().phase !== 'in', `it is up there, or just coming out, and is not called back (${r().phase} ${r().at})`);
    until(sim, {}, () => !sim.p.grounded, 3);
    until(sim, { right: true }, () => sim.p.x > 520, 2);
    until(sim, {}, () => sim.p.grounded, 3);
    assert.equal(sim.p.y, FOURTEEN - 430, `${s}: caught by it`);
    assert.ok(piece.waited < 0.1, `${wide ? 'sideways' : 'upright'}: it waited ${piece.waited.toFixed(2)} s for its next place to be seen`);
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

test('hopped off, it goes at once and comes out late: when its breath is over, counted from his tread, and he sees it breathe in the wall till then', () => {
  for (const s of S) for (const wait of [0.3, 1.2]) {
    const q = toy(s); on(q, 0);
    const t = q.sim.t; q.sim.wait(wait); q.sim.frame({ press: true, jump: true });
    until(q.sim, {}, () => q.run(0).phase === 'in', 0.3);
    assert.ok(q.sim.t - t < wait + 0.25, 'it goes at once');
    on(q, 1);
    let was = 0, low = 1, high = 0;
    while (q.run(0).phase === 'in') { const b = wallBreath(q.run(0)); assert.ok(b.near >= was, 'its light only ever grows'); was = b.near; low = Math.min(low, b.chest); high = Math.max(high, b.chest); q.sim.frame({}); }
    assert.ok(was > 0.9 && high > 0.8 && low < 0.3, `${was} ${low} ${high}`);
    assert.ok(Math.abs(q.sim.t - t - HOLD[s] - STONE.gone) < 0.12, `${s}: out ${(q.sim.t - t).toFixed(2)} s after his tread`);
  }
});

test('easy: after a long think it is still under him, and hopped off then it waits no second breath: out again as soon as it has gone through the wall', () => {
  const q = toy('easy'); on(q, 0);
  const { x, y } = q.sim.p; q.sim.wait(4.5);
  assert.deepEqual([q.run(0).phase, q.sim.p.x, q.sim.p.y], ['breath', x, y]);
  q.sim.frame({ press: true, jump: true }); until(q.sim, {}, () => q.run(0).phase === 'in', 0.3);
  on(q, 1); const t = q.sim.t; until(q.sim, {}, () => q.run(0).phase !== 'in', 1);
  assert.ok(q.sim.t - t < STONE.gone + 0.1, `out ${(q.sim.t - t).toFixed(2)} s after he left it`);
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
  assert.equal(outNow({ phase: 'in', t: 1, at: 0, to: 0, hold: 0, wait: 0, trod: false, on: false, stir: 0 }), 0);
});

// ONE THAT STAYS HOME (Stone.home; a fork)
const fork = (s: Setting) => { setBreath(null); const sim = chairToy(CLIMB_FORK, forkLayout, s), e = sim.e as unknown as Record<string, unknown>; delete e.updateCamera; e.viewCssW = 390; e.viewCssH = 844; /* (the real camera, as climbSim) */
  const piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece, base = climbPlaces('one').floors[0], run = (i: number) => piece.runs[0][i], plat = (i: number) => (sim.e.platforms as Array<{ id: number; x: number; y: number; width: number; broken?: boolean }>).find((p) => p.id === piece.rows[0].ids[i])!;
  return { sim, piece, base, run, plat, /** he comes down on it out of the air, as a thumb brings him (set down, the engine would not know for a step what he stands on) */ stand: (i: number) => { sim.fly(plat(i).x + plat(i).width / 2, plat(i).y - 30); until(sim, {}, () => sim.p.grounded, 1); assert.equal(sim.standingOn, piece.rows[0].ids[i]); sim.frame({}); } }; };

for (const s of S) test(`${s}: one that stays home wakes under him, cross; goes in when he hops off; and is out again where it was, a breath after his tread`, () => {
  const q = fork(s), { sim } = q, here = { x: q.plat(3).x, y: q.plat(3).y };
  q.stand(3); assert.deepEqual([q.run(3).phase, stoneFace(q.piece.rows[0].stones[3], q.run(3)).open], ['breath', 0.5], 'its eyes half open');
  const heard = sim.t; sim.wait(0.4); sim.frame({ press: true, jump: true });
  until(sim, { jump: true }, () => q.run(3).phase === 'in', 0.2); assert.ok(q.plat(3).broken || q.run(3).t < STONE.slide);
  sim.stand(T.left + 380, q.base); until(sim, {}, () => q.run(3).phase === 'rest', 4);
  assert.ok(Math.abs(sim.t - heard - HOLD[s] - STONE.gone - STONE.slide) < 0.2, `back out ${(sim.t - heard).toFixed(2)} s after his tread`);
  assert.deepEqual([q.plat(3).x, q.plat(3).y, q.plat(3).broken], [here.x, here.y, false]);
  // (stood on for the whole breath it goes from under him, like the others)
  q.stand(3); until(sim, {}, () => !sim.p.grounded, HOLD[s] + 0.3);
});

test('and stirs nobody: from it, on it, over it, the other three stay where they are; from the first stone over it to the third he finds the third in its place', () => {
  const q = fork('normal'), { sim } = q, but = () => q.piece.log.filter((l) => l.stone !== 3).length;
  // (its place is over the first two stones' and under the third's: any other ground there would call both)
  assert.ok(q.plat(3).y < q.plat(1).y && q.plat(3).y > q.plat(2).y, 'the toy is laid as this test needs it');
  const feet = () => (q.piece as unknown as { feet: number }).feet;
  sim.stand(T.left + 380, q.base); sim.wait(0.2);
  q.stand(3); sim.wait(1.5); assert.equal(but(), 0, 'he stands on it');
  assert.equal(feet(), q.base, 'the others go on reckoning from the floor he came from');
  sim.frame({ press: true, jump: true }); for (let i = 0; i < 12; i++) sim.frame({ jump: true }); assert.equal(but(), 0, 'he hops off');
  const f = fork('normal');
  f.stand(0); f.sim.wait(0.3); f.stand(3); f.sim.wait(0.6); f.stand(2);
  assert.deepEqual([f.run(1).phase === 'rest' || f.run(1).trod === false, f.run(2).at], [true, 0]);
});

test('fallen from it he finds his way as ever: each of the three at its lowest place over the floor', () => {
  const q = fork('normal'), { sim } = q;
  q.stand(0); until(sim, {}, () => q.run(0).phase === 'in'); q.stand(3); sim.wait(0.5);
  sim.stand(T.left + 380, q.base); until(sim, {}, () => [0, 1, 2].every((i) => q.run(i).phase === 'rest' && q.run(i).at === 0), 5);
});

test('one that stays home has one place, or the row throws', () => {
  const L = forkLayout('normal'), c = L.beats[0].climbStones![0];
  assert.deepEqual(climbFaults(c, [], L), []);
  assert.match(climbFaults({ ...c, stones: [{ places: [{ x: 400, y: 300 }, { x: 400, y: 200 }], home: true }] }, [], L).join(), /stays home, yet it has 2 places/);
});

for (const s of S) test(`${s}: after ${s === 'easy' ? 'one wrong try' : 'two wrong tries'} at a fork the right one stirs while he stands below: eyes open for a moment, a shiver, no sound; it stays where it is, and is quiet once he has trodden on it`, () => {
  const q = fork(s), { sim } = q, right = 1, tries = () => q.piece.forks[0][0].tries, need = s === 'easy' ? 1 : 2;
  const looks = (secs: number) => { const f: string[] = []; for (let t = 0; t < secs; t += 1 / 30) { sim.frame({}); const l = stoneFace(q.piece.rows[0].stones[right], q.run(right)), n = l.open > 0 ? (l.shiver > 0.5 ? 'shivers' : 'open') : 'shut'; if (f[f.length - 1] !== n) f.push(n); } return f; };
  const down = () => { sim.stand(T.left + 380, q.base); };
  down(); assert.deepEqual(looks(4), ['shut'], 'nobody has tried yet');
  for (let k = 1; k <= need; k++) { q.stand(3); sim.wait(0.3); assert.equal(tries(), k); down(); if (k < need) assert.deepEqual(looks(4), ['shut'], 'one wrong try says nothing yet'); }
  const n = q.piece.log.filter((l) => l.stone === right).length;
  assert.deepEqual(looks(1.6), ['shut', 'open', 'shivers', 'open', 'shut']);
  assert.ok(looks(3).includes('shivers'), 'and again while he stands there');
  assert.deepEqual([q.piece.log.filter((l) => l.stone === right).length, q.run(right).phase, q.run(right).at], [n, 'rest', 0], 'a look, and no more');
  q.piece.respawn(sim.e as never); assert.equal(tries(), need, 'a lost heart does not wipe it');
  q.stand(right); assert.equal(tries(), 0); down(); sim.wait(3); assert.deepEqual(looks(3.5), ['shut'], 'he knows it now');
});

test('a rival is a place of a stone that climbs, as high as the one that stays home, or the row throws', () => {
  const L = forkLayout('normal'), c = L.beats[0].climbStones![0], h = c.stones[3], as = (x: object) => climbFaults({ ...c, stones: [...c.stones.slice(0, 3), { ...h, ...x }] }, [], L).join();
  assert.match(as({ rival: { stone: 0, place: 0 } }), /rival lies 108 px higher or lower/);
  assert.match(as({ rival: { stone: 1, place: 5 } }), /rival is no place of a stone that climbs/);
  assert.match(as({ rival: { stone: 3, place: 0 } }), /rival is no place of a stone that climbs/);
  assert.match(as({ home: undefined }), /has a rival, yet does not stay home/);
});

test('a sly one sleeps like any other; he comes near under it and it opens one eye; he steps back and it frowns, and goes on; trodden on it is cross at once; a new try begins from nothing', () => {
  const p = { x: 400, y: 300 }, r = newStoneRun(), look = (x: number, y: number) => { slyStone(r, p, x, y); return [r.mood ?? 'asleep', stoneFace({ home: true }, r).open]; }, floor = p.y + 82;
  assert.deepEqual(look(700, floor), ['asleep', 0]);
  assert.deepEqual(look(p.x + STONE.away - 10, floor), ['asleep', 0], 'not yet near');
  assert.deepEqual(look(p.x + STONE.near - 1, floor), ['polite', 0.5]);
  assert.deepEqual(look(p.x + STONE.near + 10, floor), ['polite', 0.5], 'a toe back is no step back');
  assert.deepEqual(look(p.x + STONE.away + 1, floor), ['cross', 0]); assert.deepEqual(look(700, floor), ['cross', 0], 'it goes on frowning');
  assert.deepEqual(look(p.x, floor), ['cross', 0], 'and does not fool him a second time as he comes back');
  assert.deepEqual(look(p.x, floor + 400), ['cross', 0], 'a storey further down he is not near');
  const on = newStoneRun(); on.phase = 'breath'; on.on = true; slyStone(on, p, p.x, p.y); assert.equal(on.mood, 'cross');
  const L = forkLayout('normal'), c = L.beats[0].climbStones![0];
  assert.match(climbFaults({ ...c, stones: [{ ...c.stones[0], sly: true }, ...c.stones.slice(1)] }, [], L).join(), /is sly, yet does not stay home/);
  assert.deepEqual(climbFaults({ ...c, stones: [...c.stones.slice(0, 3), { ...c.stones[3], sly: true }] }, [], L), []);
});
