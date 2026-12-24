// 7-10, the Golem: the minute that hurts nobody, and ring one (golemFight.ts, pieces/golemPiece.ts; DIRECT-65; reference/design/v2/w7-10-minutes.md)
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY } from './copyHand.ts';
import { GolemFight, RUNE, type FightEvent, type Landed } from './golemFight.ts';
import { RING_ROW, GOLEM_RING_TOY, golemRingLayout } from './direct/golemRingHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { GolemPiece } from './pieces/golemPiece.ts';
import { GolemHoles, HOLES, type HoleLanded } from './golemHoles.ts';
import { HANDS, HANDS2, holesPlay, ringPlay } from '../../tools/inspect/golemRing.ts';

const R = RING_ROW, ROW = { side: -1 as const, high: 62, slab: { x0: 566, x1: 714 } }, AT = R.x0 + 34, DT = 1 / 30;
const punch = (at: number, o: Partial<Landed> = {}): Landed => ({ k: 'punch', x: AT, f: -1, hit: false, did: at - 2, at, ...o });
/** runs `s` seconds with him at x, his feet that high; what came of it */
const run = (f: GolemFight, s: number, x: number, feet = 0) => { const out: FightEvent[] = []; for (let t = 0; t < s; t += DT) out.push(...f.step(DT, [], { x, feet, safe: false })); return out; };
const land = (f: GolemFight, q: Landed, x = 760) => f.step(DT, [q], { x, feet: 0, safe: false }).map((e) => e.what);
const woken = (easy = false) => { const f = new GolemFight(ROW, R, easy); land(f, punch(2, { x: 600 })); land(f, punch(5, { x: 600 })); return f; };

test('the rune wakes when two things he did have come back, whatever they were; a knock before that is only a knock', () => {
  const f = new GolemFight(ROW, R, false);
  assert.deepEqual(land(f, punch(2)), []);
  assert.equal(f.awake, false);
  assert.deepEqual(land(f, { k: 'hop', x: 640, f: 1, hit: true, did: 1, at: 3 }), ['wakes'], 'one that landed on him counts too');
  assert.equal(f.part, 'game', 'and nothing has cracked');
  assert.deepEqual(land(f, punch(6)), ['crack']);
  assert.equal(f.part, 'one');
});
test('the first wave only rolls him over, and hearts can be lost when it has gone by, not before', () => {
  const f = woken();
  land(f, punch(8));
  assert.equal(f.hearts, false);
  const e = run(f, 3, 500).filter((q) => q.what === 'hurt');
  assert.deepEqual(e, [{ what: 'hurt', x: 500, free: true, by: 'wave' }]);
  assert.equal(f.hearts, true);
  assert.equal(f.slab, 'whole', 'and it leaves the slab');
});
test('the next wave goes by under the slab and takes it; the one after has to be hopped; the last knock sends none', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60);
  land(f, punch(12));
  assert.deepEqual(run(f, 3, 640, R.slab.h).map((q) => q.what), ['slab'], 'on the slab nothing touches him');
  land(f, punch(16));
  assert.deepEqual(run(f, 3, 640).map((q) => q.what), ['hurt'], 'where it stood he is hurt now');
  assert.equal(f.count.hearts, 1);
  assert.deepEqual(land(f, punch(20)), ['over']);
  assert.equal(f.waves.length, 0);
});
test('Easy: two knocks, a slower wave, and the slab stands to the end', () => {
  const f = woken(true);
  land(f, punch(8)); run(f, 4, 760, 60);
  land(f, punch(12));
  assert.equal(f.waves[0].v, RUNE.wave.v.easy);
  assert.deepEqual(run(f, 4, 640, R.slab.h), []);
  assert.deepEqual(land(f, punch(16)), ['over']);
});
test('one knock at a time: one made while another was on its way does not count; nor does one that lands on him, or away from the rune', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60);
  land(f, punch(12, { hit: true }));
  assert.deepEqual(land(f, punch(12.2, { did: 10.2 })), [], 'right behind the first');
  assert.equal(f.cracks, 0);
  assert.deepEqual(land(f, punch(16, { x: R.x0 + RUNE.reach + 4 })), []);
  assert.deepEqual(land(f, punch(17, { f: 1 })), []);
  assert.deepEqual(land(f, punch(20)), ['crack']);
});
test('hit twice running in one place, the third time costs nothing; and a knock that counts begins it anew', () => {
  const f = woken(), hit = (t: number) => f.step(DT, [punch(t, { hit: true })], { x: AT, feet: 0, safe: false }).filter((q) => q.what === 'hurt').map((q) => (q as { free: boolean }).free);
  land(f, punch(8)); run(f, 3, 760, 60);
  assert.deepEqual([hit(12), hit(15), hit(18), hit(21)], [[false], [false], [true], [false]]);
});
test('back at the flag the ring begins again with its slab, the game stays over, and nothing old lands on him', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60); land(f, punch(12)); run(f, 3, 760, 60); land(f, punch(16));
  f.again();
  assert.deepEqual([f.part, f.cracks, f.slab, f.waves.length, f.hearts], ['one', 0, 'whole', 0, true]);
});
test('in the engine: the slab is walked up on and off, and neither that nor losing it under him is a hop', () => {
  assert.ok(R.slab.h > RUNE.wave.h + 4 && R.slab.h < COPY.drop, 'over the wave, under a fall the hand takes for a hop');
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece;
  let top = 0;
  for (let i = 0; i < 40; i++) { r.frame(i < 28 ? { right: true } : {}); top = Math.max(top, R.floor - r.p.y); }
  assert.ok(Math.abs(top - R.slab.h) < 1, `he got ${top.toFixed(0)} px up`);
  for (let i = 0; i < 30; i++) r.frame({ left: true });
  assert.ok(R.floor - r.p.y < 1, 'and down again');
  r.p.x = R.slab.x; r.p.y = R.floor - R.slab.h; for (let i = 0; i < 5; i++) r.frame({});
  for (const q of r.platforms) if (q.type === 'solid' && q.y < R.floor && q.y > R.floor - 60) q.broken = true;
  for (let i = 0; i < 30; i++) r.frame({});
  assert.ok(R.floor - r.p.y < 1, 'it went, and he stands on the floor');
  assert.equal(g.it.count.hops, 0);
});
test('played: every hand that goes away gets there; no heart before three copies and a wave; who stands and knocks never does, who never knocks loses none', () => {
  for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS)) for (const seed of [1, 2, 3]) {
    const never = HANDS[name].never, q = ringPlay(name, s, seed, never ? 40 : 150), at = `${s}, ${name}, ${seed}: ${q.told}`;
    assert.equal(q.home, !never, at);
    if (q.before) assert.ok(q.before.copies >= 3 && q.before.waves >= 1, at);
    if (never === 'knocks' || name === 'knows it') assert.equal(q.hearts, 0, at);
  }
});

// ── ring two (golemHoles.ts) ──
const U = R.under, hole = (easy = false) => new GolemHoles(U, easy), AWAY = { x: 0, down: false, safe: false };
const comes = (H: GolemHoles, q: Partial<HoleLanded> & { k: 'hop' | 'punch'; i: number }, him = AWAY, at = 10) => { const out = H.step(DT, [{ hit: false, down: true, did: at - 2, at, x: H.mid(q.i), ...q }], him); for (let t = 0; t < HOLES.fall + 0.1; t += DT) out.push(...H.step(DT, [], him)); return out.map((e) => e.what); };
test('ring two: where he hopped the slab goes and lies below; through a hole he reaches that place and one to each side, else he only knocks from above', () => {
  const H = hole();
  assert.deepEqual(comes(H, { k: 'punch', i: 2 }), ['tock']);
  assert.deepEqual(comes(H, { k: 'hop', i: 3, down: false }), ['slab', 'lies']);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => H.lit(i)), [false, false, true, true, true]);
  assert.deepEqual(comes(H, { k: 'punch', i: 2 }, AWAY, 20), ['place']);
  assert.deepEqual(comes(H, { k: 'punch', i: 4 }, AWAY, 21), ['place']);
  assert.deepEqual(comes(H, { k: 'hop', i: 0 }, AWAY, 22), ['slab', 'lies'], 'a hop below opens the slab over it');
  assert.deepEqual(comes(H, { k: 'punch', i: 0 }, AWAY, 25), ['bits'], 'a slab over a place costs one knock');
  assert.deepEqual(comes(H, { k: 'punch', i: 0 }, AWAY, 28), ['place', 'done']);
});
test('ring two: nothing costs a heart the first time it comes: the first hole, the first slab on him; and the third hit running in one place', () => {
  const H = hole(), hurts = (q: Parameters<typeof comes>[1], him = AWAY, at = 10) => { const was = { ...H.count }; comes(H, q, him, at); return [H.count.hearts - was.hearts, H.count.free - was.free]; };
  assert.deepEqual(hurts({ k: 'hop', i: 3, down: false, hit: true }), [0, 1], 'the first hop');
  assert.deepEqual(hurts({ k: 'hop', i: 1 }, { x: H.mid(1), down: true, safe: false }), [0, 1], 'the first slab that comes down on him');
  assert.deepEqual(hurts({ k: 'hop', i: 0 }, { x: H.mid(0), down: true, safe: false }), [1, 0], 'the next');
  assert.deepEqual([20, 30, 40, 50].map((at) => hurts({ k: 'punch', i: 2, hit: true }, AWAY, at)), [[1, 0], [1, 0], [0, 1], [1, 0]]);
});
test('ring two: from every floor he can have made there is a way out, by hops and knocks alone', () => {
  for (const easy of [false, true]) for (let holes = 0; holes < 32; holes++) for (let lies = 0; lies < 32; lies++) {
    if (lies & ~holes) continue;
    const H = hole(easy);
    for (let i = 0; i < 5; i++) { H.whole[i] = !(holes >> i & 1); H.lying[i] = !!(lies >> i & 1); }
    H.open = holes > 0;
    let at = 10;
    for (let k = 0; k < 12 && !H.done; k++) { const i = H.places.find((q) => !H.broken[q])!; comes(H, H.lit(i) ? { k: 'punch', i } : { k: 'hop', i: i ? i - 1 : 1 }, AWAY, at += 5); }
    assert.ok(H.done, `${easy ? 'Easy' : 'Normal'}, holes ${holes.toString(2)}, lying ${lies.toString(2)}`);
  }
});
test('a place that is lit stays lit, whatever comes down on it (READ-1, 12-23)', () => {
  const H = new GolemHoles(R.under, false);
  comes(H, { k: 'hop', i: 1 }, AWAY, 10); comes(H, { k: 'punch', i: 2 }, AWAY, 20); comes(H, { k: 'hop', i: 2 }, AWAY, 30); comes(H, { k: 'punch', i: 2 }, AWAY, 40);
  assert.deepEqual([H.broken[2], H.placeAt(H.mid(2))], [true, -1]);
});
test('ring two, played: the big wave sets him down by its flag; every hand that goes away gets there; who does nothing is never touched', () => {
  for (const s of ['normal', 'easy'] as const) for (const name of ['knows it', 'ordinary', 'child', 'does nothing']) for (const seed of [1, 2]) {
    const never = HANDS2[name].never, q = holesPlay(name, s, seed, never ? 15 : 120), at = `${s}, ${name}, ${seed}: ${q.told}`;
    assert.equal(q.home, !never, at);
    if (never || name === 'knows it') assert.equal(q.hearts, 0, at);
    if (q.before) assert.ok(q.before.copies >= 2, at);
  }
});
test('in the engine: a hole is a hole: he goes down it, walking or falling, and lands below', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, H = g.holes!;
  g.fight.awake = true; g.fight.part = 'broken';
  for (let i = 0; i < 130; i++) r.frame({});
  assert.equal(g.fight.part, 'two');
  assert.ok(Math.abs(r.p.x - (U.heap.x1 + 22)) < 3, `set down at ${r.p.x}`);
  H.whole[2] = false; H.open = true; for (const q of r.platforms) if (q.type === 'solid' && q.y === R.floor && Math.abs(q.x - (U.x + 2 * U.w)) < 1) q.broken = true;
  r.p.x = H.mid(3); r.p.y = R.floor;
  for (let i = 0; i < 40 && r.p.y < R.floor + 60; i++) r.frame({ left: true });
  for (let i = 0; i < 40; i++) r.frame({});
  assert.ok(Math.abs(r.p.y - (R.floor + U.deep)) < 1, `he stands ${(r.p.y - R.floor).toFixed(0)} px down`);
});
