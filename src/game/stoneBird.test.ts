/** The small stone bird (stoneBird.ts; ENG-W6LEAF, for 7-2): in the real engine, by thumb.  npx tsx --test src/game/stoneBird.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { BIRD_ROW as T, BIRD_TOY, birdToyLayout } from './direct/stoneBirdHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { goalCounts } from './goals.ts';
import { setBreath } from './faceStone.ts';
import { BIRD } from './stoneBird.ts';
import type { StoneBirdPiece } from './pieces/stoneBirdPiece.ts';
import type { Collectible } from './types.ts';

const S = ['normal', 'easy'] as const, HOLD = { normal: 2, easy: 2.5 } as const;
const toy = (s: Setting) => { setBreath(null); const sim = chairToy(BIRD_TOY, birdToyLayout, s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'stoneBird') as unknown as StoneBirdPiece; return { sim, piece, run: (i: number) => piece.runs[i], petal: (i: number) => (sim.e.collectibles as Collectible[]).find((c) => c.id === piece.rows[i].petal)! }; };
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 8) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); };
/** he lands on sill k, at its near end */
const land = (sim: RealPlay, k: number) => { sim.fly(T.sills[k][0] + 24, T.sills[k][2] - 40); until(sim, {}, () => sim.p.grounded, 2); };

for (const s of S) test(`${s}: he lands, it wakes; ${HOLD[s]} s later it is off, up and away from him, its petal in its feet, and out of the level for good`, () => {
  const { sim, piece, run, petal } = toy(s);
  sim.wait(2);
  assert.equal(run(1).phase, 'asleep', 'it sleeps till he comes');
  land(sim, 0); sim.frame({}); sim.frame({});
  assert.equal(run(1).phase, 'wakes');
  const heard = sim.t, x0 = run(1).x, y0 = run(1).y;
  assert.equal(run(1).dir, -1, 'it looks at him');
  until(sim, {}, () => run(1).phase === 'flies');
  assert.ok(Math.abs(sim.t - heard - HOLD[s]) < DT * 3.5, `after ${(sim.t - heard).toFixed(2)} s`);
  sim.wait(0.8);
  assert.ok(run(1).x > x0 + 60 && run(1).y < y0 - 120, `up and away: ${Math.round(run(1).x - x0)}, ${Math.round(run(1).y - y0)}`);
  assert.ok(Math.hypot(petal(1).x - run(1).x, petal(1).y - run(1).y - BIRD.petalHangs) < 1 && !petal(1).held, 'its petal in its feet, still to be had');
  until(sim, {}, () => run(1).phase === 'gone');
  sim.frame({});
  assert.ok(petal(1).held && !petal(1).collected, 'gone, and nobody can walk into it up there');
  assert.deepEqual(piece.log.map((l) => [l.bird, l.what]), [[1, 'wakes'], [1, 'flies']], 'and the others slept on');
});

for (const s of S) test(`${s}: he walks on at once: the petal is his with time to spare, the bird stays and looks after him`, () => {
  const { sim, run, petal } = toy(s);
  land(sim, 0);
  const t0 = sim.t, hp = sim.p.hp;
  until(sim, { right: true }, () => petal(1).collected, 3);
  assert.ok(sim.t - t0 < HOLD[s] - 0.6, `after ${(sim.t - t0).toFixed(2)} s of ${HOLD[s]}`);
  sim.wait(4);
  assert.equal(run(1).phase, 'wakes', 'it does not fly');
  assert.equal(sim.p.hp, hp);
  sim.stand(T.sills[1][0] + 30, T.sills[1][2]); sim.wait(0.2);
  assert.equal(run(1).dir, 1, 'and turns to him');
});

test('it is no floor and no wall: he walks through it from end to end, and the petal can be had from the air as it flies', () => {
  const q = toy('normal'), { sim } = q;
  sim.stand(T.first - 200, T.ground); until(sim, { right: true }, () => sim.p.x > T.first + 60, 3);
  assert.equal(sim.p.y, T.ground);
  const w = toy('normal');
  land(w.sim, 1); until(w.sim, {}, () => w.run(2).phase === 'flies'); w.sim.wait(0.4);
  const c = w.petal(2); w.sim.fly(c.x, c.y + 20); w.sim.frame({}); w.sim.frame({});
  assert.ok(c.collected, 'caught in the air');
});

test('with a place on the wall it sits down there, without the petal, and looks at him wherever he goes', () => {
  const { sim, run, petal } = toy('normal');
  sim.stand(T.first - 200, T.ground); until(sim, {}, () => run(0).phase === 'sits', 6);
  assert.deepEqual([Math.round(run(0).x), Math.round(run(0).y)], [T.wall[0] + 60, T.wall[2]]);
  assert.ok(petal(0).held);
  sim.stand(300, T.ground); sim.wait(0.1); assert.equal(run(0).dir, -1);
  sim.stand(1100, T.ground); sim.wait(0.1); assert.equal(run(0).dir, 1);
});

test('after a lost life it sleeps on its petal again, if he had not got it; a petal he has stays his', () => {
  const { sim, piece, run, petal } = toy('normal');
  land(sim, 0); until(sim, { right: true }, () => petal(1).collected, 3);
  land(sim, 1); until(sim, {}, () => run(2).phase === 'gone');
  piece.respawn();
  assert.deepEqual([run(2).phase, petal(2).held, petal(2).x, petal(2).collected], ['asleep', undefined, run(2).x + run(2).dir * 7, false]);
  assert.deepEqual([run(1).phase, petal(1).collected], ['wakes', true]);
});

test('its petal is a bonus, not in the door\'s count; a bad row throws in plain words', () => {
  const lay = (f?: (b: DirectLayout) => void) => { const L = birdToyLayout('normal'); f?.(L); return layDirect(threadFixtureLevel(BIRD_TOY), L, 'normal'); };
  const st = lay();
  assert.equal(st.birds!.length, 4);
  assert.equal(st.collectibles.filter((c) => c.type === 'flower').length, 4);
  assert.equal(goalCounts(st as never).petals, 0);
  assert.throws(() => lay((L) => { L.beats[0].birds![1].y += 40; }), /sleeps on no floor/);
  assert.throws(() => lay((L) => { L.beats[0].birds![1].on.y += 40; }), /no floor lies where he is to wake it/);
  assert.throws(() => lay((L) => { L.beats[0].birds![0].x = 5; }), /outside the world/);
});
