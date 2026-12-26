import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { FACE_ROW, FACE_TOY, THREE, faceToyLayout } from './direct/faceHarness.ts';
import { layDirect } from './direct/lay.ts';
import { play } from '../../tools/difficulty/faceHand.ts';
import { BREATH_TRY, FACE, breathNow, faceFaults, faceLook, setBreath, stoneLook, tryBreath } from './faceStone.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { FaceWatch } from './faceWatch.ts';
import type { FacePiece } from './pieces/facePiece.ts';
import type { Setting } from './direct/lay.ts';

const ALL = (['normal', 'easy'] as const).flatMap((s) => BREATH_TRY[s].map((b) => [s, b] as const));
const set = tryBreath;
function toy(s: Setting, b: number): { sim: RealPlay; piece: FacePiece } {
  set(s, b);
  const sim = chairToy(FACE_TOY, faceToyLayout, s);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'face') as unknown as FacePiece };
}
const run = (sim: RealPlay, pad: Pad, until: () => boolean, cap = 20) => { const t0 = sim.t; while (!until() && sim.t - t0 < cap) sim.frame(pad); assert.ok(until(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); return sim.t - t0; };

test('the breath is one number a setting, changed while it runs, and Easy is never shorter than Normal', () => {
  setBreath(null);
  assert.deepEqual([breathNow(false), breathNow(true)], [2, 2.5]);
  assert.throws(() => setBreath({ normal: 3 }), /never shorter/);
  for (const [s, b] of ALL) { set(s, b); assert.equal(breathNow(s === 'easy'), b); }
  setBreath(null);
});

for (const [s, b] of ALL) test(`stone 1, ${s}, a breath of ${b} s: heard on the next frame, one breath, up ${FACE_ROW.rise}, 2 s at the top, back, shut; asked again it answers again`, () => {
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
  assert.ok(Math.abs(up - FACE_ROW.rise / FACE.speed) < 0.1, `up in ${up.toFixed(2)} s`);
  assert.equal(sim.e.standingOnId, slab.id, 'he rode it');
  assert.ok(Math.abs(sim.p.y - (FACE_ROW.floor - FACE_ROW.rise)) < 1);
  run(sim, { right: true }, () => sim.p.x > FACE_ROW.one + 160);
  assert.ok(Math.abs(sim.p.y - (FACE_ROW.floor - FACE_ROW.rise)) < 1, 'on the ledge');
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
  sim.stand(FACE_ROW.one + 30, FACE_ROW.floor);
  let top = 0;
  sim.frame({ press: true, jump: true });
  for (let i = 0; i < 40; i++) { sim.frame({ right: true, jump: true, press: i === 9 }); top = Math.max(top, FACE_ROW.floor - sim.p.y); }
  assert.ok(top > 150 && top < FACE_ROW.rise, `he rose ${Math.round(top)}`);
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
  for (const s of ['normal', 'easy'] as const) assert.equal(buildThreadFixtureStage(threadFixtureLevel(FACE_TOY), s).faces?.length, 4);
});

const F = FACE_ROW.floor;
const by = (sim: RealPlay, id: number) => sim.platforms.find((q) => q.id === id)!;

test('stone 2: both stones open their eyes on the same frame; watched from the face, it goes without him, comes back and shuts', () => {
  for (const [s, b] of ALL) {
    const { sim, piece } = toy(s, b), r = piece.runs[1], l = piece.rows[1];
    sim.stand(FACE_ROW.two - 100, F);
    run(sim, { right: true }, () => sim.e.standingOnId === l.ask);
    assert.deepEqual([faceLook(r).open, stoneLook(r).open], [0, 0]);
    sim.frame({});
    assert.deepEqual([faceLook(r).open, stoneLook(r).open], [1, 1], `${s} ${b}`);
    run(sim, {}, () => r.phase === 'rest');
    assert.equal(by(sim, l.stone).y, F - FACE_ROW.tall);
    assert.equal(sim.p.y, F, 'without him');
    run(sim, {}, () => r.phase === 'shut');
    assert.equal(by(sim, l.stone).y, F);
  }
});

test('an answering stone trodden on without asking looks back at its asker for under a second, and does not move', () => {
  const { sim, piece } = toy('normal', 1), r = piece.runs[1], l = piece.rows[1];
  sim.stand(FACE_ROW.two + FACE_ROW.lift - 66, F);
  run(sim, { right: true }, () => r.peek > 0);
  assert.equal(stoneLook(r).open, 1);
  assert.equal(faceLook(r).open, 0, 'the asker sleeps on');
  const t0 = sim.t;
  run(sim, {}, () => r.peek === 0);
  assert.ok(sim.t - t0 < 1);
  sim.wait(4);
  assert.equal(by(sim, l.stone).y, F);
  assert.equal(r.phase, 'shut');
});

test('face B is a choice: he may run on past it, and hopped on to it hears him', () => {
  const { sim, piece } = toy('normal', 1.5), b = FACE_ROW.three + FACE_ROW.b;
  sim.stand(b - 90, F);
  run(sim, { right: true }, () => sim.p.x > b + 80);
  assert.equal(piece.runs[3].phase, 'shut');
  assert.equal(sim.p.y, F);
  // (and back on to it with one hop)
  sim.stand(b - 100, F);
  sim.frame({ right: true, press: true, jump: true });
  run(sim, { jump: true, right: true }, () => sim.p.x > b - 20);
  run(sim, {}, () => piece.runs[3].phase === 'breath', 2);
  assert.equal(sim.p.y, F - FACE_ROW.up);
});

test('face B sleeps till A hears him, wakes on that frame, and sleeps again once A\'s stone is up: come down on asleep it asks nothing', () => {
  const { sim, piece } = toy('normal', 2), A = piece.runs[2], B = piece.runs[3], b = FACE_ROW.three + FACE_ROW.b;
  sim.stand(b, F - FACE_ROW.up);
  sim.wait(1);
  assert.deepEqual([B.phase, B.asleep, faceLook(B).open], ['shut', true, 0]);
  assert.equal(piece.log.length, 0, 'it asks nothing');
  sim.stand(FACE_ROW.three - 100, F);
  run(sim, { right: true }, () => A.phase === 'breath');
  assert.deepEqual([B.asleep, faceLook(B).open > 0.5], [false, true], 'awake on the same frame');
  run(sim, {}, () => A.phase === 'rest');
  sim.frame({});
  assert.ok(B.asleep);
  const far = faceToyLayout('normal');
  far.beats[2].faces![1].after = 'C';
  assert.throws(() => layDirect(threadFixtureLevel(FACE_TOY), far, 'normal'), /no face laid before it/);
});

test('no stone is skipped: his highest double jump off a small stone, off B, and off the wall itself, does not get up without the stone', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim, piece } = toy(s, 2);
    for (const [x0, x1, up, goal] of [[FACE_ROW.two + FACE_ROW.hops[0], FACE_ROW.two + FACE_ROW.hops[1] + 16, FACE_ROW.hopH, FACE_ROW.two + FACE_ROW.lift + 60], [FACE_ROW.three + FACE_ROW.b - 40, FACE_ROW.three + FACE_ROW.b + 56, FACE_ROW.up, THREE.wall], [THREE.wall + 2, THREE.wall + 18, FACE_ROW.tall, THREE.far]] as const) {
      for (let x = x0; x <= x1; x += 8) for (let two = 5; two < 20; two += 3) {
        piece.respawn((sim.e as unknown as { pieceHost: Parameters<FacePiece['respawn']>[0] }).pieceHost);
        sim.stand(x, F - up);
        sim.frame({ right: true, press: true, jump: true });
        for (let i = 0; i < 50; i++) {
          sim.frame({ right: true, jump: true, press: i === two });
          assert.ok(!(sim.p.x > goal - 20 && sim.p.y <= F - (goal === THREE.far ? FACE_ROW.high : FACE_ROW.tall) + 1), `${s}: from x ${x}, up ${up}, the second jump at frame ${two}`);
          if (sim.p.grounded && i > 4) break;
        }
      }
    }
  }
});

test('a row may say how fast its stone goes: stone 3 goes at 120, the others at FACE.speed', () => {
  const { sim, piece } = toy('normal', 2);
  assert.deepEqual(piece.rows.map((l) => l.speed), [undefined, undefined, 120, 120]);
  sim.stand(FACE_ROW.three, F);
  run(sim, {}, () => piece.runs[2].phase === 'move');
  assert.ok(Math.abs(run(sim, {}, () => piece.runs[2].phase === 'rest') - FACE_ROW.tall / 120) < 0.1);
});

test('nobody is under a stone: put in its way as it comes down it waits, and goes on when he has gone', () => {
  const { sim, piece } = toy('normal', 1), r = piece.runs[1], l = piece.rows[1], x = FACE_ROW.two + FACE_ROW.lift;
  sim.stand(FACE_ROW.two, F);
  run(sim, {}, () => r.phase === 'back' && r.up < 200);
  sim.stand(x, F);
  sim.wait(3);
  assert.ok(r.up > 100, `it came down on him: ${Math.round(r.up)} px up`);
  sim.stand(FACE_ROW.two - 200, F);
  run(sim, {}, () => r.phase === 'shut');
  assert.equal(by(sim, l.stone).y, F);
});

test('a stone that is up is a pillar down to the ground: he does not walk under it', () => {
  const { sim, piece } = toy('normal', 1), x = FACE_ROW.two + FACE_ROW.lift;
  sim.stand(FACE_ROW.two, F);
  run(sim, {}, () => piece.runs[1].phase === 'rest');
  sim.stand(x - 82, F);
  for (let i = 0; i < 30; i++) sim.frame({ right: true });
  assert.ok(sim.p.x <= x - 60 - 18, `at ${Math.round(sim.p.x)}, the pillar from ${x - 60}`);
});

test('behind the wall he is not stuck: up the step and back over, at both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim } = toy(s, s === 'easy' ? 2 : 1.5);
    sim.stand(THREE.b, F);
    sim.wait(1);
    sim.frame({ right: true, press: true, jump: true });
    for (let i = 0; i < 60 && !(sim.p.grounded && sim.p.y < F - 100); i++) sim.frame({ right: true, jump: true, press: i === 9 });
    assert.equal(Math.round(F - sim.p.y), FACE_ROW.back.h, 'on the step');
    run(sim, { left: true }, () => sim.p.x < THREE.far + 14, 2);
    sim.frame({ left: true, press: true, jump: true });
    for (let i = 0; i < 70 && sim.p.x > THREE.wall - 25; i++) sim.frame({ left: true, jump: true, press: i === 9 });
    assert.ok(sim.p.x < THREE.wall, `${s}: over the wall (x ${Math.round(sim.p.x)})`);
  }
});

test('an answer out of an upright view from the ask is not laid, nor one with no ground under it', () => {
  const floors = [{ x0: 0, x1: 2000, y: F }], at = (x: number) => faceFaults({ x: 400, floor: F, rise: 200, answer: { x, floor: F } }, floors, 1400);
  assert.deepEqual(at(400 + FACE_ROW.lift), []);
  assert.deepEqual(at(400 + FACE.ahead - 60), []);
  assert.match(at(400 + FACE.ahead - 50).join(), /out of an upright view/);
  assert.match(at(1990).join(), /no floor laid/);
  const far = faceToyLayout('normal');
  far.beats[1].faces![0].answer!.x += 60;
  assert.throws(() => layDirect(threadFixtureLevel(FACE_TOY), far, 'normal'), /out of an upright view/);
  assert.ok(FACE.ahead < PORTRAIT_VIEW_W * 0.7);
});

for (const [s, b] of ALL) test(`the toy is played to its end, ${s}, a breath of ${b} s, by a sure, an ordinary and a child's hand; he is never in a stone`, () => {
  for (const who of ['sure', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 6; seed++) {
    const q = play(s, b, who, seed);
    assert.ok(q.done, `${who} ${seed}: ${q.watch.say().join(' / ')}`);
    assert.deepEqual(q.where, [], `${who} ${seed}`);
    const asks = q.watch.asks;
    // (both take one breath and rise as fast, so at every length B's comes level as long after A's top as he was in asking B after A)
    const A = asks.filter((k) => k.row === 2), B = asks.filter((k) => k.row === 3);
    if (q.gap !== null && A.length === 1 && B.length === 1) assert.ok(Math.abs(q.gap - (B[0].t - A[0].t)) < 0.15, `${who} ${seed}: asked B ${(B[0].t - A[0].t).toFixed(2)} s after A, level ${q.gap.toFixed(2)} s after he was up`);
    // (in one clean run that is time to look, and well inside the 2 s A's stone rests)
    if (who === 'sure') assert.ok(q.gap !== null && q.gap > 0.3 && q.gap < 1.2, `${who} ${seed}: ${q.gap}`);
    assert.ok(asks.length >= 4 && asks.every((a) => a.breath === b));
    assert.ok(asks.filter((a) => a.row > 0).every((a) => a.stayed === null || a.stayed < 3));
  }
});

test('the play log says when he asked again, turned back and stood where he asked', () => {
  const { sim, piece } = toy('normal', 2), w = new FaceWatch();
  const go = (pad: Pad, n: number) => { for (let i = 0; i < n; i++) { sim.frame(pad); w.step(piece, sim.p, sim.e.standingOnId as number, sim.platforms, sim.t); } };
  sim.stand(FACE_ROW.two - 90, F);
  go({ right: true }, 8);
  go({}, 36);
  go({ press: true, jump: true }, 1);
  go({}, 5);
  go({ left: true }, 30);
  go({}, 90);
  const a = w.asks[0];
  assert.equal(w.asks.length, 1);
  assert.deepEqual([a.row, a.half, a.back, a.rode, a.there], [1, true, true, false, null]);
  assert.match(w.say().join(), /STOOD THERE FOR HALF THE BREATH.*TURNED BACK; it went without him/);
});
