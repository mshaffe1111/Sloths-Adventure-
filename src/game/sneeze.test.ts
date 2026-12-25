import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { SNEEZE_ROW as T, SNEEZE_TOY, sneezePlaces, sneezeToyLayout } from './direct/sneezeHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { NOSE, coldNow, newNoseRun, noseFaults, noseLook, stepNose, type NoseRow } from './sneeze.ts';
import { setBreath } from './faceStone.ts';
import { SneezePiece } from './pieces/sneezePiece.ts';
import type { Setting } from './direct/lay.ts';

const S = ['normal', 'easy'] as const, HOLD = { normal: 2, easy: 2.5 } as const, P = sneezePlaces();
const toy = (s: Setting) => { setBreath(null); const sim = chairToy(SNEEZE_TOY, sneezeToyLayout, s); return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sneeze') as unknown as SneezePiece }; };
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 8) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); };
const on = (q: ReturnType<typeof toy>, i: number, dx = 0) => { q.sim.stand(P.noses[i].x + dx, P.noses[i].y); q.sim.frame({}); q.sim.frame({}); };

for (const s of S) test(`${s}: trodden on, a breath of ${HOLD[s]} s, and each of the three takes him as far up as it says; he comes down on the ground over it`, () => {
  T.storeys.forEach((st, i) => {
    const q = toy(s), { sim } = q, floor = P.floors[i], hp = sim.p.hp;
    // (off its middle: straight up from there he comes down on the next one's nose)
    on(q, i, [-34, 66, 0][i]);
    assert.equal(q.piece.runs[i].phase, 'breath');
    assert.equal(noseLook(q.piece.runs[i]).open, 1, 'its eyes open at once');
    const heard = sim.t;
    until(sim, {}, () => !sim.p.grounded);
    assert.ok(Math.abs(sim.t - heard - HOLD[s]) < DT * 2.5, `after ${(sim.t - heard).toFixed(2)} s`);
    let top = 1e9;
    // (into the third he leans, on to the plain ledge over it)
    const lean: Pad = i === 2 ? { right: true } : {};
    while (!sim.p.grounded) { top = Math.min(top, sim.p.y); sim.frame(i === 2 && sim.p.x < P.ledges[0].x - 12 ? lean : {}); assert.ok(sim.t - heard < 8); }
    assert.ok(Math.abs(floor - top - st.up) < 8, `storey ${i + 1}: ${Math.round(floor - top)} over its floor, not ${st.up}`);
    assert.equal(sim.p.y, i === 2 ? P.ledges[0].y : P.floors[i + 1]);
    assert.equal(sim.p.hp, hp, 'unhurt');
  });
});

test('hopped off, it sneezes without him; and it can be asked again', () => {
  const q = toy('normal'), { sim, piece } = q;
  on(q, 0);
  sim.wait(0.5);
  sim.stand(T.left + 30, P.floors[0]);
  until(sim, {}, () => piece.runs[0].phase === 'puff', 3);
  assert.equal(piece.log.at(-1)!.what, 'sneeze');
  assert.ok(sim.p.grounded && sim.p.y === P.floors[0]);
  sim.wait(1);
  on(q, 0);
  assert.equal(piece.runs[0].phase, 'breath');
  until(sim, {}, () => piece.log.at(-1)!.what === 'throws', 3);
});

test('a hop on the spot does not start its breath over; and one who comes down on it while it still sneezes is heard after', () => {
  const q = toy('normal'), { sim, piece } = q;
  on(q, 0);
  const heard = sim.t;
  sim.frame({ press: true, jump: true });
  until(sim, {}, () => sim.p.grounded);
  until(sim, {}, () => piece.runs[0].phase === 'puff', 3);
  assert.ok(Math.abs(sim.t - heard - 2) < 0.12);
  const r = newNoseRun();
  r.phase = 'puff'; r.t = NOSE.puff - 0.2;
  let ev = null as ReturnType<typeof stepNose>;
  for (let k = 0; k < 12 && !ev; k++) ev = stepNose(r, DT, true, 2);
  assert.equal(ev, 'heard');
});

test('thrown up he has no second jump, so a sneeze is worth just what its row says', () => {
  const q = toy('normal'), { sim } = q;
  on(q, 0, -34);
  until(sim, {}, () => !sim.p.grounded);
  // (pressed near the top of the flight, where a second jump is worth the most: it was worth 68 px)
  let top = 1e9, k = 0;
  while (!sim.p.grounded && k++ < 90) { sim.frame({ press: k === 20, jump: k >= 20 && k < 30 }); top = Math.min(top, sim.p.y); }
  assert.ok(P.floors[0] - top < T.storeys[0].up + 14, `${Math.round(P.floors[0] - top)}`);
});

test('a short lean takes him over the ledge beside him, and let go of he stops there: not on to the wall', () => {
  for (const s of S) {
    const q = toy(s), { sim } = q, to = P.ledges[0];
    on(q, 2);
    until(sim, {}, () => !sim.p.grounded);
    for (let k = 0; k < 5; k++) sim.frame({ right: true });
    until(sim, {}, () => sim.p.grounded);
    assert.equal(sim.p.y, to.y, `down at x ${Math.round(sim.p.x)}`);
  }
});

test('it is seen coming: swelling all the breath long, its eyes screwed up at the last', () => {
  const r = newNoseRun(); stepNose(r, DT, true, 2);
  let was = -1;
  while (r.phase === 'breath') { const l = noseLook(r); assert.ok(l.swell >= was); was = l.swell; if (r.t > 1.9) assert.ok(l.open === 0 && l.tickle > 0.7); stepNose(r, DT, true, 2); }
  assert.ok(was > 0.99);
});

test('what is wrong with a row is said in words, and the lay refuses it', () => {
  const L = sneezeToyLayout('normal'), floors = L.beats[0].floors!, bad = (c: Partial<NoseRow>) => noseFaults({ ...P.noses[0], ...c }, floors, L).join('; ');
  assert.equal(bad({}), '');
  assert.match(bad({ rise: 100 }), /throws him 100 px/);
  assert.match(bad({ rise: 300 }), /no floor on his way up/);
  assert.match(bad({ y: P.floors[0] - 20 }), /lies within 40 px/);
  assert.match(bad({ x: T.left + 60 }), /rock at y/);
  assert.throws(() => layDirect(threadFixtureLevel(SNEEZE_TOY), { ...L, beats: [{ ...L.beats[0], noses: [{ ...P.noses[0], rise: 100 }] }] }, 'normal'), /three noses/);
});

test('the petals on a face are drawn over it again, each on its own face: the engine paints them before it, and it hid the one that says a nose is ground (the lead, 12-23)', () => {
  const at = (x: number, y: number, more = {}) => ({ id: x * 7 + y, type: 'flower', x, y, collected: false, bobPhase: 0, ...more }) as never;
  const rows = [{ x: 1000, y: 800, rise: 420, id: 1 }, { x: 1500, y: 800, rise: 420, id: 2, small: 0.72 }] as never;
  const on = at(960, 780), high = at(1000, 640), piece = new SneezePiece(rows, [on, high, at(1000, 560), at(1200, 780), at(1500, 780), at(1640, 780), at(1000, 700, { arc: true }), at(1000, 710, { type: 'heart' })]);
  assert.deepEqual(piece.petals.map((q) => q.map((c) => [c.x, c.y])), [[[960, 780], [1000, 640]], [[1500, 780]]]);
});

test('it feels better: its relieved face stands as the last of the water falls and a second longer, whether he was on it or not; then its cold runs down again, slowly; trodden on, it is over at once', () => {
  for (const on of [true, false]) {
    const r = newNoseRun(), dt = 1 / 30; assert.deepEqual([noseLook(r).relief, coldNow(r) > 0.6], [0, true]);
    stepNose(r, dt, true, 2);
    while (r.phase === 'breath') { assert.equal(noseLook(r).relief, 0); stepNose(r, dt, on, 2); }
    assert.deepEqual([coldNow(r), noseLook(r).relief], [0, 0]);
    let glad = 0, was = 0;
    for (let k = 0; k < 120; k++) { stepNose(r, dt, false, 2); if (noseLook(r).relief) { glad += dt; assert.equal(coldNow(r), 0); } const c = coldNow(r); assert.ok(c - was < 0.06, 'it does not jump out'); was = c; }
    assert.ok(glad > NOSE.glad + 0.15 && glad < NOSE.glad + 0.4, `relieved ${glad.toFixed(2)} s`); assert.ok(was > 0.6);
  }
  const r = newNoseRun(); stepNose(r, 1 / 30, true, 2); while (r.phase !== 'puff') stepNose(r, 1 / 30, true, 2); while (r.phase === 'puff') stepNose(r, 1 / 30, false, 2);
  assert.equal(noseLook(r).relief, 1); stepNose(r, 1 / 30, true, 2); assert.deepEqual([r.phase, noseLook(r).relief, noseLook(r).open], ['breath', 0, 1]);
});
