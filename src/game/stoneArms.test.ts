/**
 * THE ARMS (stoneArms.ts, ENG-W6HERD; SCOUT-W7's w7-7-arms/README.md): it can't be missed, it closes for somebody, never for nobody, and never on him. Played on the real engine
 * (toy 7-72's last room, from the shove on).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Pad, RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BRINK_TOY, brinkRooms } from './direct/brinkHarness.ts';
import { ARMS_77 } from './direct/rooms77.ts';
import { rollerFaults } from './roller.ts';
import { ARMS, armsView, clearOf, newArmsRun, palmAt, stepArms } from './stoneArms.ts';
import { leftHand } from './stoneArmsArt.ts';
import type { RollerPiece } from './pieces/rollerPiece.ts';

const BOTH = ['normal', 'easy'] as const, R: Pad = { right: true }, L: Pad = { left: true };
/** he has caught it on the slope, the wall is down, and he has leaned it out again and on till it rolls away from his hands */
function away(s: 'normal' | 'easy') {
  const sim: RealPlay = chairToy(BRINK_TOY, () => brinkRooms([ARMS_77]), s), p = sim.p, piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece;
  const q = piece.stones[0], r = q.r, l = piece.rows[0], a = l.edges!.arms!, o = piece.arms[0]!, X = l.edges!.bounds[0];
  const put = (x: number, up = 0) => { Object.assign(p, { x, y: a.floor - up, vx: 0, vy: 0, grounded: true }); };
  /** no frame with him inside a hand or the stone */
  const box = (id: number) => sim.platforms.find((z) => z.id === id)!;
  const inside = () => [box(l.armIds!.right), box(l.armIds!.fist), q.plat!].filter((b) => !b.broken && p.y > b.y + 8 && p.y - 60 < b.y + b.height && p.x + 19 > b.x + 6 && p.x - 19 < b.x + b.width - 6);
  const run = (pad: Pad | (() => Pad), done: () => boolean, cap = 20) => { const t = sim.t; while (!done() && sim.t - t < cap) { sim.frame(typeof pad === 'function' ? pad() : pad); trail.push(`${sim.t.toFixed(2)} he ${Math.round(p.x - a.x)},${Math.round(a.floor - p.y)} vy ${Math.round(p.vy)} ${p.grounded ? 'g' : ''} lift ${o.lift.toFixed(2)} still ${o.still.toFixed(2)}`); assert.deepEqual(inside().map((b) => b.id), [], `he is inside a hand: ${trail.slice(-5).join(' | ')}`); } assert.ok(done(), `not within ${cap} s: he ${Math.round(p.x - a.x)}, the stone ${Math.round(r.x + 26 - a.x)} ${r.phase}, lift ${o.lift}`); return sim.t - t; };
  const trail: string[] = [];
  for (let k = 0; k < 4; k++) sim.frame({});
  p.x = X + 73; run(R, () => r.loose); sim.frame({ right: true, press: true, jump: true }); run({ right: true, jump: true }, () => p.grounded, 2); run(R, () => p.x > X + 806); run({}, () => r.phase === 'in'); run({}, () => piece.ways[0].k >= 1);
  assert.equal(r.gone, false); assert.ok(!(piece.nose.t >= 0)); Object.assign(p, { x: r.x - 21, vx: 0 }); run(R, () => r.loose, 9); assert.ok(!(piece.nose.t >= 0), 'here he lets it go, he does not fall'); run({}, () => Math.abs(p.vx) < 1);
  return { sim, p, piece, q, r, a, o, l, put, run, t0: sim.t };
}

for (const s of BOTH) test(`${s}: he is there, behind the hand: the bump, two seconds of nothing, one second of a hand, the word 3.6 s after the bump, the wall; and it lies there for good`, () => {
  const g = away(s), { a, o, r, sim, run, p, put, piece } = g; put(a.x + 120); const roll = run({}, () => r.phase === 'in', 12);
  assert.ok(Math.abs(roll - (s === 'easy' ? 8.4 : 7)) < 0.6, `it rolled ${roll.toFixed(1)} s`); assert.ok(Math.abs(r.x + 26 - a.x) < 1);
  const still = run({}, () => o.lift > 0); assert.ok(Math.abs(still - ARMS.waits) < 0.1); const close = run({}, () => o.lift >= 1); assert.ok(Math.abs(close - ARMS.closes) < 0.1);
  const word = run({}, () => o.shut >= ARMS.word); assert.ok(still + close + word < 4 && Math.abs(still + close + word - 3.6) < 0.15, `${still + close + word}`);
  assert.equal(o.k, 0); run({}, () => o.k >= 1, 3); assert.ok(sim.platforms.find((z) => z.id === g.l.armIds!.gate)!.broken); run(R, () => p.x > a.gate.x + 60, 4);
  assert.equal(r.phase, 'in'); assert.ok(!piece.log.some((e) => e.what === 'laugh'));
});

for (const s of BOTH) test(`${s}: he does nothing after the shove: it gets there by itself, and nothing closes for nobody; he comes, and then it does`, () => {
  const { a, o, r, sim, run, put } = away(s); run({}, () => r.phase === 'in', 12);
  for (let k = 0; k < 300; k++) { sim.frame({}); assert.equal(o.still, 0); } put(a.x - 230); for (let k = 0; k < 90; k++) sim.frame({}); assert.equal(o.lift, 0, 'near, not there');
  // (he comes and goes: it begins again)
  put(a.x - 185); for (let k = 0; k < 45; k++) sim.frame({}); assert.ok(o.still > 1.3); put(a.x - 260); sim.frame({}); assert.equal(o.still, 0); put(a.x - 185); const t = run({}, () => o.lift > 0); assert.ok(Math.abs(t - ARMS.waits) < 0.1); run({}, () => o.k >= 1, 5);
});

for (const s of BOTH) test(`${s}: he runs on past the hands and stands anywhere up to the wall, against it too: it closes for him there as well (DIRECT-62's find)`, () => {
  for (const at of [90, 201, 260, 'the wall'] as const) {
    const { a, o, r, p, run, put } = away(s); if (at === 'the wall') { put(a.x + 200); run(R, () => p.x > a.gate.x - 20.5, 3); run(R, () => r.phase === 'in', 12); } else { put(a.x + at); run({}, () => r.phase === 'in', 12); }
    const t = run(at === 'the wall' ? R : {}, () => o.shut >= ARMS.word, 5); assert.ok(Math.abs(t - 3.6) < 0.15, `${at}: ${t}`); run(R, () => p.x > a.gate.x + 60, 5);
  }
});

for (const s of BOTH) test(`${s}: he stands in its way, on the slope or before the hollow: it sleeps at his feet, and never moves him; he steps round, leans, and it is in`, () => {
  for (const at of [-600, -170, -40, 0]) {
    const { a, o, r, p, run, put } = away(s), up = at < -260 ? a.floor - (a.way.y0 + ((a.way.y1 - a.way.y0) * (a.x + at - a.way.x0)) / (a.way.x1 - a.way.x0)) : palmAt(at); put(a.x + at, up); const x = p.x;
    run({}, () => r.phase === 'sleep', 12); assert.ok(Math.abs(p.x - x) < 3, `${at}: it moved him ${p.x - x}`); assert.equal(o.lift, 0); run({}, () => true);
    // (round to its other side: on the slope it is off again as he goes)
    put(r.x - 24, a.floor - r.y - 52); run(() => (r.phase === 'in' || r.loose ? {} : R), () => r.phase === 'in', 14); put(a.x + 120); run({}, () => o.k >= 1, 8);
  }
});

for (const s of BOTH) test(`${s}: he stands on the stone, in the way of the hand, or on the open hand, ten seconds long: it waits; it closes when he goes. Half way over, he is in its way: it holds still. On the other hand he may stand`, () => {
  for (const [at, up] of [[0, 54], [-80, 16]] as const) {
    const { a, o, r, p, sim, run, put } = away(s); put(a.x + 120); run({}, () => r.phase === 'in', 12); put(a.x + at, up);
    for (let k = 0; k < 300; k++) { sim.frame({}); assert.equal(o.lift, 0, `${at}`); } assert.ok(Math.abs(p.x - a.x - at) < 4 && p.grounded);
    put(a.x + 120); run({}, () => o.lift > 0.4, 4); put(a.x - 80, 40); const was = o.lift; for (let k = 0; k < 20; k++) sim.frame({}); assert.ok(o.lift - was < 0.05, 'it holds'); put(a.x + 120); run({}, () => o.lift >= 1, 2);
  }
  const { a, o, r, run, put } = away(s); put(a.x + 46, 70); run({}, () => r.phase === 'in', 12); run({}, () => o.k >= 1, 6);
});

test('a restless one, sixty times over: he runs, hops, stands about and turns back all the while; never inside a hand, and in the end it closes and he is out', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const { a, o, p, r, run, sim } = away(seed % 2 ? 'normal' : 'easy'); let n = seed * 7919 + 13, pad: Pad = {}, left = 0; const rnd = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296, end = sim.t + 45;
    run(() => { left -= 1 / 30; if (left <= 0) { left = 0.15 + rnd() * 1.1; const k = rnd(), to: Pad = p.x < a.x - 260 ? R : p.x > a.x + 260 ? L : k < 0.35 ? R : k < 0.7 ? L : {}; pad = rnd() < 0.4 ? { ...to, press: true, jump: true } : to; } else if (pad.press) pad = { ...pad, press: false }; return pad; }, () => sim.t > end, 50);
    // (then he waits to see)
    if (r.phase !== 'in') { Object.assign(p, { x: r.x - 24, y: r.y + 52, vx: 0, vy: 0 }); run(() => (r.phase === 'in' || r.loose ? {} : R), () => r.phase === 'in', 16); }
    if (o.k < 1) { Object.assign(p, { x: a.x + 120, y: a.floor, vx: 0, vy: 0 }); run({}, () => o.k >= 1, 8); }
    // (from their near side: a hop over them)
    let held = 0; run(() => { held -= 1 / 30; if (p.grounded && p.x > a.x - 120 && p.x < a.x + 20 && held <= 0) { held = 0.4; return { right: true, press: true, jump: true }; } return { right: true, jump: held > 0.1 }; }, () => p.x > a.gate.x + 40, 8);
  }
});

test('the clock and the hand: evenly, a quarter turn at the wrist and a half at the knuckles, over the top and down on to the stone; a third of it still shows', () => {
  const o = newArmsRun(), seen: string[] = []; for (let k = 0; k < 300; k++) { const e = stepArms(o, 1 / 30, true, true, true); if (e) seen.push(e); } assert.deepEqual(seen, ['stirs', 'shut', 'word', 'wall']);
  let far = 0; for (let u = 0; u < 1; u += 0.02) { const p = leftHand(u), q = leftHand(u + 0.02); far = Math.max(far, Math.hypot(p.tip[0] - q.tip[0], p.tip[1] - q.tip[1])); assert.ok(p.tip[1] < 0 && p.knuckle[1] < 0, 'over the floor'); }
  assert.ok(far < 6, `${far.toFixed(1)} px in a fiftieth: no jerk`); const end = leftHand(1); assert.ok(end.tip[0] > 0 && end.tip[0] < 14 && end.tip[1] < -46 && end.tip[1] > -62, `${end.tip}`);
  const a = { way: { x0: 0, x1: 1, y0: 0, y1: 1 }, x: 0, floor: 0, gate: { x: 0, w: 0, floor: 0, h: 0 }, word: 'NOT' }; assert.ok(clearOf(a, 120, 0, 19) && clearOf(a, -170, 0, 19) && clearOf(a, 46, -70, 19) && !clearOf(a, 0, -52, 19) && !clearOf(a, -80, -14, 19));
});

for (const s of BOTH) test(`${s}: the curtain: whole till he has come past it, then gone in 0.8 s and for good, also if he goes back; it hides no hand, no stone, no floor`, () => {
  const { a, o, sim, put, run, p } = away(s); assert.equal(o.veil, 1); put(a.x - 160); for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(o.veil, 1, 'under it, and not past it');
  put(a.x - 145); const t = run({}, () => o.veil <= 0, 3); assert.ok(Math.abs(t - ARMS.veil.fades) < 0.08); put(a.x - 500, 30); for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(o.veil, 0); assert.ok(p.x < a.x - 300);
  const again = away(s); again.put(a.x - 145); again.run({}, () => again.o.veil < 0.6, 2); again.put(a.x - 400, 20); again.run({}, () => again.o.veil <= 0, 2);
  assert.ok(ARMS.veil.up > ARMS.right.h + 20 && ARMS.veil.up > ARMS.fist.h + 20 && ARMS.veil.up > 52 + ARMS.left.h + 20); assert.ok(ARMS.veil.x0 <= -200 && ARMS.veil.x1 >= 210, 'as wide as the body it hides');
});

test('a hand laid wrong is refused', () => {
  const b = brinkRooms([ARMS_77]).beats[0], row = b.rollers![0]; assert.deepEqual(rollerFaults(row, b.floors!), []);
  assert.match(rollerFaults({ ...row, edges: { ...row.edges!, arms: { ...row.edges!.arms!, way: { ...row.edges!.arms!.way, y1: row.edges!.arms!.way.y0 } } } }, b.floors!).join(' '), /it goes down/);
});

test('held sideways, the picture comes in on the hands from the bump till one has closed, then goes back in time for the word; he walks off, and it goes back at once; upright it never moves', () => {
  const { a, o, l } = away('normal'), up = (q: { y0: number }) => a.floor - q.y0, him = a.x + 100; assert.ok(l); Object.assign(o, newArmsRun());
  const see = (home = true, wide = true, x = him) => armsView(a, o, x, home, wide);
  assert.equal(up(see(false)), ARMS.view.up, 'before the bump'); assert.equal(see(false).rate, undefined);
  assert.equal(up(see()), ARMS.close.up); Object.assign(o, { still: 2, lift: 0.5 }); assert.equal(up(see()), ARMS.close.up, 'while the hand comes over'); assert.equal((see().x0 + see().x1) / 2, a.x, 'the hollow in the middle');
  assert.equal(up(see(true, true, a.x - 260)), ARMS.view.up, 'he walked off'); assert.equal(see(true, true, a.x - 260).rate, ARMS.close.out);
  for (const lift of [0, 0.5, 1]) { o.lift = lift; assert.deepEqual(see(true, false), see(false, false), 'upright'); }
  Object.assign(o, { lift: 1, shut: 0.03 }); assert.equal(up(see()), ARMS.view.up); assert.equal(see().rate, ARMS.close.out);
  // (as the word lights the slab is as good as whole in the picture: what is left of the way after ARMS.word s at that speed)
  assert.ok(Math.exp(-ARMS.close.out * ARMS.word) < 0.08); assert.ok(1 - Math.exp(-ARMS.close.in * 1) > 0.94, 'in, within a second');
});
