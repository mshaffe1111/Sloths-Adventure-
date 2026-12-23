import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { FACE_ROW, FACE_TOY, faceToyLayout } from './direct/faceHarness.ts';
import { BREATH_TRY, FACE, breathNow, faceLook, setBreath } from './faceStone.ts';
import type { FacePiece } from './pieces/facePiece.ts';
import type { Setting } from './direct/lay.ts';

const ALL = (['normal', 'easy'] as const).flatMap((s) => BREATH_TRY[s].map((b) => [s, b] as const));
const set = (s: Setting, b: number) => { setBreath(null); setBreath(s === 'easy' ? { easy: b } : { normal: b, easy: Math.max(2, b) }); };
function toy(s: Setting, b: number): { sim: RealPlay; piece: FacePiece } {
  set(s, b);
  const sim = chairToy(FACE_TOY, faceToyLayout, s);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'face') as unknown as FacePiece };
}
const run = (sim: RealPlay, pad: Pad, until: () => boolean, cap = 20) => { const t0 = sim.t; while (!until() && sim.t - t0 < cap) sim.frame(pad); assert.ok(until(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); return sim.t - t0; };

test('the breath is one number a setting, changed while it runs, and Easy is never shorter than Normal', () => {
  setBreath(null);
  assert.deepEqual([breathNow(false), breathNow(true)], [1.5, 2]);
  assert.throws(() => setBreath({ normal: 2.5 }), /never shorter/);
  for (const [s, b] of ALL) { set(s, b); assert.equal(breathNow(s === 'easy'), b); }
  setBreath(null);
});

for (const [s, b] of ALL) test(`stone 1, ${s}, a breath of ${b} s: heard on the next frame, one breath, up ${FACE_ROW.one.rise}, 2 s at the top, back, shut; asked again it answers again`, () => {
  const { sim, piece } = toy(s, b), r = piece.runs[0], slab = sim.platforms.find((q) => q.id === piece.rows[0].ask)!;
  run(sim, { right: true }, () => sim.e.standingOnId === slab.id);
  assert.equal(r.phase, 'shut');
  assert.equal(faceLook(r).open, 0, 'shut, its eyes are lines');
  const trod = sim.t;
  sim.frame({ right: true });
  assert.equal(r.phase, 'breath');
  assert.equal(faceLook(r).open, 1, 'the next drawn frame, fully open');
  const heard = sim.t;
  assert.ok(heard - trod < DT * 1.5);
  // (he runs on into the ledge's face and stands there: it does not let him past, and his double jump does not reach)
  run(sim, { right: true }, () => r.phase === 'move');
  assert.ok(Math.abs(sim.t - heard - b) <= DT * 1.5, `it moved ${(sim.t - heard).toFixed(3)} s after it heard him`);
  assert.equal(faceLook(r).light, 1, 'the light has arrived');
  const up = run(sim, {}, () => r.phase === 'rest');
  assert.ok(Math.abs(up - FACE_ROW.one.rise / FACE.speed) < 0.1, `up in ${up.toFixed(2)} s`);
  assert.equal(sim.e.standingOnId, slab.id, 'he rode it');
  assert.ok(Math.abs(sim.p.y - (FACE_ROW.floor - FACE_ROW.one.rise)) < 1);
  run(sim, { right: true }, () => sim.p.x > FACE_ROW.one.x + 160);
  assert.ok(Math.abs(sim.p.y - (FACE_ROW.floor - FACE_ROW.one.rise)) < 1, 'on the ledge');
  run(sim, {}, () => r.phase === 'shut');
  assert.equal(slab.y, FACE_ROW.floor);
  assert.equal(faceLook(r).open, 0);
  // again: he gets down past it and treads on it again
  run(sim, { left: true }, () => sim.p.grounded && sim.p.x < slab.x - 60);
  run(sim, { right: true }, () => sim.e.standingOnId === slab.id);
  sim.frame({});
  assert.equal(r.phase, 'breath', 'it hears him again');
  assert.deepEqual(piece.log.map((l) => l.what).slice(0, 6), ['heard', 'move', 'top', 'back', 'shut', 'heard']);
});

test('trodden on again while it thinks it blinks once and the breath does not start over', () => {
  const { sim, piece } = toy('normal', 1.5), r = piece.runs[0];
  run(sim, { right: true }, () => r.phase === 'breath');
  const heard = sim.t;
  run(sim, {}, () => sim.p.grounded && sim.t - heard > 0.2);
  sim.frame({ press: true, jump: true });
  run(sim, {}, () => sim.p.grounded);
  sim.frame({});
  assert.equal(piece.log.at(-1)!.what, 'blink');
  assert.equal(faceLook(r).open, 0);
  run(sim, {}, () => r.phase === 'move');
  assert.ok(Math.abs(sim.t - heard - 1.5) <= DT * 1.5, `${(sim.t - heard).toFixed(2)} s after he first asked`);
});

test('the double jump does not reach the ledge without the stone', () => {
  const { sim } = toy('normal', 2);
  sim.stand(FACE_ROW.one.x + 30, FACE_ROW.floor);
  let top = 0;
  sim.frame({ press: true, jump: true });
  for (let i = 0; i < 40; i++) { sim.frame({ right: true, jump: true, press: i === 9 }); top = Math.max(top, FACE_ROW.floor - sim.p.y); }
  assert.ok(top > 150 && top < FACE_ROW.one.rise, `he rose ${Math.round(top)}`);
});

test('a stone coming up beside him moves him aside: he is never in it', () => {
  const { sim, piece } = toy('normal', 1), slab = sim.platforms.find((q) => q.id === piece.rows[0].ask)!;
  sim.stand(slab.x + 20, FACE_ROW.floor);
  sim.frame({});
  run(sim, { left: true }, () => sim.p.x < slab.x - 2);
  run(sim, {}, () => piece.runs[0].up > 40);
  assert.ok(sim.p.x + 19 <= slab.x + 0.5, `at ${sim.p.x}, the stone from ${slab.x}`);
  assert.equal(sim.p.y, FACE_ROW.floor);
  run(sim, { right: true }, () => piece.runs[0].phase === 'rest');
  assert.ok(sim.p.x + 19 <= slab.x + 0.5, 'nor walks into it');
});

test('the toy lays on both settings', () => {
  for (const s of ['normal', 'easy'] as const) assert.equal(buildThreadFixtureStage(threadFixtureLevel(FACE_TOY), s).faces?.length, 1);
});
