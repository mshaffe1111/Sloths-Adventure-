import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FIST_ROW, FIST_TOY, fistPlaces, fistToyLayout } from './direct/fistHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { FIST, fistFaults, fistLook, hangs, newFistRun, stepFist } from './fistVine.ts';
import { BREATH_START, setBreath } from './faceStone.ts';
import { play } from '../../tools/difficulty/fistHand.ts';
import type { FistVinePiece } from './pieces/fistVinePiece.ts';
import type { Setting } from './direct/lay.ts';

const S = ['normal', 'easy'] as const;
const toy = (s: Setting, lay = fistToyLayout as (q: Setting) => ReturnType<typeof fistToyLayout>) => {
  setBreath(null);
  const sim = chairToy(FIST_TOY, lay, s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'fistVine') as unknown as FistVinePiece;
  return { sim, piece, P: fistPlaces(s), vine: (i: number) => sim.vines.find((v) => v.id === piece.rows[i].vineId)! };
};
const run = (sim: RealPlay, pad: Pad, until: () => boolean, cap = 12) => { const t0 = sim.t; while (!until() && sim.t - t0 < cap) sim.frame(pad); assert.ok(until(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); return sim.t - t0; };
/** he is set down before toe `i` and runs on to it */
const tread = (q: ReturnType<typeof toy>, i: number) => { const { toe } = q.piece.rows[i]; q.sim.stand(toe.x - (i ? 50 : 90), toe.floor); run(q.sim, { right: true }, () => q.piece.runs[i].phase === 'breath'); };
const under = (q: ReturnType<typeof toy>, i: number) => { const c = q.P.rows[i].crack; q.sim.stand(c[1] - 24, q.P.rows[i].toe.floor); };
const climbs = (q: ReturnType<typeof toy>) => { for (let k = 0; k < 24 && !q.sim.p.climbing; k++) q.sim.frame({ right: true, up: true, press: k === 0, jump: true }); return !!q.sim.p.climbing; };

for (const s of S) test(`${s}: trodden on it hears him the same step; one breath later it lets go, and the vine is there to take ${FIST.fall} s after that, for ever`, () => {
  const q = toy(s), { sim, piece } = q, r = () => piece.runs[0], b = BREATH_START[s];
  assert.equal(q.vine(0).off, true);
  assert.equal(fistLook(piece.rows[0], r()).open, 0, 'shut, its eyes are lines');
  tread(q, 0);
  assert.equal(fistLook(piece.rows[0], r()).open, 1, 'open at once');
  const heard = sim.t;
  run(sim, {}, () => r().phase === 'fall');
  assert.ok(Math.abs(sim.t - heard - b) <= DT * 1.5, `it let go ${(sim.t - heard).toFixed(3)} s after`);
  assert.equal(q.vine(0).off, true, 'its end is not down yet');
  run(sim, {}, () => r().phase === 'down');
  assert.ok(Math.abs(sim.t - heard - b - FIST.fall) <= DT * 2.5);
  assert.ok(!q.vine(0).off);
  sim.wait(30);
  assert.ok(!q.vine(0).off, 'it stays');
  assert.equal(fistLook(piece.rows[0], r()).green, 1, 'and is green');
  assert.deepEqual(piece.runs.slice(1).map((k) => k.phase), ['rolled', 'rolled'], 'no other fist heard him');
});

test('rolled up it cannot be taken, and down he climbs it on to the next sill', () => {
  for (const i of [0, 1, 2]) {
    const q = toy('normal');
    under(q, i);
    assert.equal(climbs(q), false, `vine ${i + 1} is not there`);
    tread(q, i);
    run(q.sim, {}, () => q.piece.runs[i].phase === 'down');
    under(q, i);
    assert.equal(climbs(q), true, `vine ${i + 1}`);
    const next = q.P.sills[i + 1];
    run(q.sim, { up: true, right: true }, () => q.sim.p.grounded && Math.abs(q.sim.p.y - (q.P.rows[i].toe.floor - FIST_ROW.up)) < 2, 4);
    assert.ok(q.sim.p.x > next[0] - 24 && q.sim.p.x < next[1]);
    if (i < 2) { q.sim.wait(1); assert.equal(q.piece.runs[i + 1].phase, 'rolled', 'he lands beside the next toe, not on it'); }
  }
});

test('trodden on again it blinks, and the breath does not start over', () => {
  const q = toy('normal'), r = () => q.piece.runs[0];
  tread(q, 0);
  const heard = q.sim.t;
  q.sim.stand(q.piece.rows[0].toe.x, FIST_ROW.floor);
  q.sim.frame({ press: true, jump: true });
  run(q.sim, {}, () => q.sim.p.grounded);
  q.sim.frame({});
  assert.equal(q.piece.log.at(-1)!.what, 'blink');
  assert.equal(fistLook(q.piece.rows[0], r()).open, 0);
  run(q.sim, {}, () => r().phase === 'fall');
  assert.ok(Math.abs(q.sim.t - heard - 2) <= DT * 1.5);
});

test('he may hop over the toe, and stands beside it unheard: only treading on it asks', () => {
  const q = toy('normal'), { toe } = q.piece.rows[0];
  q.sim.stand(toe.x - FIST.toe / 2 - 12, toe.floor);
  q.sim.wait(3);
  assert.equal(q.piece.runs[0].phase, 'rolled');
  q.sim.fly(toe.x, toe.floor - 60, 0, -100);
  q.sim.frame({});
  assert.equal(q.piece.runs[0].phase, 'rolled', 'over it is not on it');
});

test('a fall costs a heart and he is back on the last plain sill: every fist shut again, every vine rolled, every crack whole; and it answers again', () => {
  const q = toy('normal'), { sim, piece } = q;
  sim.safe = false;
  tread(q, 1);
  run(sim, {}, () => piece.runs[1].phase === 'down');
  const hp = sim.p.hp;
  sim.p.invincibleTimer = 0;
  under(q, 1);
  sim.safe = false; sim.p.invincibleTimer = 0;
  // (he stands on the crack till it goes)
  run(sim, {}, () => sim.p.y > q.P.rows[1].toe.floor + 120, 6);
  run(sim, {}, () => sim.p.grounded && sim.p.y <= FIST_ROW.floor, 6);
  assert.equal(sim.p.hp, hp - 1);
  assert.deepEqual(piece.runs.map((r) => r.phase === 'rolled' || r.phase === 'breath'), [true, true, true]);
  assert.deepEqual([0, 1, 2].map((i) => q.vine(i).off), [true, true, true]);
  assert.ok(sim.platforms.filter((p) => p.type === 'fragile').every((p) => !p.broken));
  const n = piece.log.length, i = sim.p.y > 1100 ? 0 : 1;
  tread(q, i);
  run(sim, {}, () => piece.runs[i].phase === 'down');
  assert.ok(piece.log.length > n && !q.vine(i).off);
});

test('the third is slow to wake, yet no later: the same breath, its vine runs out past him, and he may take it on the same step', () => {
  const at = [1, 2].map((i) => { const q = toy('normal'); tread(q, i); const t = q.sim.t; run(q.sim, {}, () => !q.vine(i).off); return q.sim.t - t; });
  assert.ok(Math.abs(at[0] - at[1]) < DT / 2, at.join(' '));
  const { rows } = fistPlaces('normal'), len = rows[2].vine.bottom - rows[2].vine.top;
  let most = 0;
  for (let t = 0; t < 4; t += DT) most = Math.max(most, hangs(rows[2], t));
  assert.ok(Math.abs(most - len - FIST_ROW.drop) < 2, `it ran out ${Math.round(most - len)} past its length`);
  for (const r of rows) assert.ok(Math.abs(hangs(r, 4) - len) < 1, 'and hangs at its length');
  assert.ok(fistLook(rows[2], { ...newFistRun(), phase: 'breath', t: 0.4, breath: 2 }).open < 1, 'sleepy');
  // (hung on while it springs back: he is not moved, nor hurt)
  const q = toy('normal');
  tread(q, 2); q.sim.wait(1); under(q, 2);
  run(q.sim, {}, () => q.piece.runs[2].phase === 'down');
  const hp = q.sim.p.hp;
  assert.ok(climbs(q));
  q.sim.wait(1.5);
  assert.ok(q.sim.p.climbing && q.sim.p.hp === hp && Math.abs(q.sim.p.x - rows[2].vine.x) < 1);
});

test('its knuckles light one after another and the last as it lets go; a blink is one', () => {
  const r = newFistRun(), l = {};
  stepFist(r, DT, true, 2);
  const seen: number[] = [];
  while (r.phase === 'breath') { seen.push(fistLook(l, r).lit); stepFist(r, DT, true, 2); }
  assert.deepEqual([...new Set(seen)], [0, 1, 2, 3]);
  assert.equal(fistLook(l, r).lit, 4);
  assert.ok(fistLook(l, r).hand);
});

test('late thumbs have the time: a child\'s hand gets up all three on both settings, and the sill goes under him less than once in ten plays', () => {
  for (const s of S) {
    const all = Array.from({ length: 12 }, (_, k) => play(s, 'child', k + 1));
    assert.equal(all.filter((p) => p.done).length, 12, s);
    assert.ok(all.reduce((a, p) => a + p.back[0] + p.back[1] + p.back[2], 0) <= 2, `${s}: ${JSON.stringify(all.map((p) => p.back))}`);
  }
  setBreath(null);
});

test('the lay says what is wrong with a row, in words, and lays its vine as a climb that wakes', () => {
  const L = fistToyLayout('normal'), row = L.beats[0].fists![0], floors = L.beats[0].floors!, bad = (c: Partial<typeof row>) => fistFaults({ ...row, ...c }, floors, L.height).join('; ');
  assert.equal(bad({}), '');
  assert.match(bad({ toe: { ...row.toe, x: 520 } }), /no floor laid .* its toe/);
  assert.match(bad({ arm: 90 }), /comes out of nothing/);
  assert.match(bad({ arm: 400 }), /arm 400/);
  assert.match(bad({ vine: { ...row.vine, bottom: 1060 } }), /too short|no floor under its end/);
  assert.match(bad({ vine: { ...row.vine, x: 470 } }), /its own toe/);
  assert.match(bad({ drop: 2000 }), /world's foot/);
  const st = buildThreadFixtureStage(threadFixtureLevel(FIST_TOY), 'normal');
  for (const f of st.fists!) { const v = st.vines.find((q) => q.id === f.vineId)!; assert.deepEqual([v.off, v.wakes, v.vineType], [true, true, 'tree_climb']); }
  assert.throws(() => layDirect(threadFixtureLevel(FIST_TOY), { ...L, beats: [{ ...L.beats[0], fists: [{ ...row, arm: 90 }] }] }, 'normal'), /three fists/);
});
