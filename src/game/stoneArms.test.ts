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
import { rollerFaults, WANTS, wantsHop } from './roller.ts';
import { ARMS, armsFloor, armsView, type ArmsRow, clearOf, newArmsRun, palmAt, stepArms } from './stoneArms.ts';
import { gaze, leftHand } from './stoneArmsArt.ts';
import type { RollerPiece } from './pieces/rollerPiece.ts';

/** the way's height over the hollow's floor, `d` px from its middle, the open hand on it */
const ground = (a: ArmsRow, d: number) => a.floor - armsFloor(a, a.x + d, true);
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
  for (let k = 0; k < 300; k++) { sim.frame({}); assert.equal(o.still, 0); } put(a.x - 500, ground(a, -500)); for (let k = 0; k < 90; k++) sim.frame({}); assert.equal(o.lift, 0, 'near, not there');
  // (he comes and goes: it begins again)
  put(a.x - 185); for (let k = 0; k < 45; k++) sim.frame({}); assert.ok(o.still > 1.3); put(a.x - 500, ground(a, -500)); sim.frame({}); assert.equal(o.still, 0); put(a.x - 185); const t = run({}, () => o.lift > 0); assert.ok(Math.abs(t - ARMS.waits) < 0.1); run({}, () => o.k >= 1, 5);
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

for (const s of BOTH) test(`${s}: it takes him wherever Pokey stands on his own side, and up to the wall: every 10 px from 480 before the hollow, on the slope, the floor, the open hand and the stone; Pokey on it or in its way is set down before it as it comes up, never through him, never moved before (READ-1: all but 37 px of that side did nothing)`, () => {
  for (let d = -480; d <= 300; d += 10) for (const thumb of [{}, ...(d % 60 ? [] : [R, L])] as Pad[]) {
    if (d > ARMS.right.x0 - 19 && d < ARMS.right.x1 + 19 && Math.abs(d - 45) > 18) continue; // (half on the other hand's edge: no place to stand)
    const g = away(s), { a, o, r, p, sim, run, put } = g, on = Math.abs(d - 45) <= 18 ? ARMS.right.h : Math.abs(d) < 45 ? 53 : ground(a, d), say = `${d}, ${JSON.stringify(thumb)}`; put(a.x + 120); run({}, () => r.phase === 'in', 12); assert.equal(o.lift, 0);
    put(a.x + d, on); for (let k = 0; k < 4; k++) sim.frame({}); const x = p.x; run({}, () => o.still > 1.8, 3); assert.ok(Math.abs(p.x - x) < 1, `${say}: not moved while nothing happens`);
    const clear = clearOf(a, p.x, p.y, 19); let far = 0, was = p.x; run(() => { far = Math.max(far, Math.abs(p.x - was)); was = p.x; return o.lift > 0 && o.lift < 1 ? thumb : {}; }, () => o.lift >= 1, 3); assert.ok(far < 22, `${say}: ${far.toFixed(0)} px in a frame`);
    if (clear && !thumb.right && !thumb.left) assert.ok(Math.abs(p.x - x) < 1, `${say}: he was not in its way, and is moved`); if (!clear) assert.ok(p.x < a.x + ARMS.left.x0, `${say}: set down before it, not ${Math.round(p.x - a.x)}`);
    run({}, () => o.k >= 1, 4);
  }
});

for (const s of BOTH) test(`${s}: the hand closes while he has not come through the curtain yet: it draws aside with the hand, so the word is never lit behind leaves (READ-1)`, () => {
  const { a, o, r, run, put } = away(s); run({}, () => r.phase === 'in', 12); put(a.x - 400, ground(a, -400)); assert.equal(o.veil, 1); run({}, () => o.lift > 0, 3); assert.ok(o.veil > 0.9); run({}, () => o.shut > 0, 2); assert.ok(o.veil < 0.02, `${o.veil}`);
});

/** he is home in the hollow under the slope, the wall is down, and Pokey leaves him there */
function left(s: 'normal' | 'easy') {
  const sim: RealPlay = chairToy(BRINK_TOY, () => brinkRooms([ARMS_77]), s), p = sim.p, piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, q = piece.stones[0], r = q.r, l = piece.rows[0], a = l.edges!.arms!, X = l.edges!.bounds[0];
  const put = (x: number, up = 0) => { Object.assign(p, { x, y: a.floor - up, vx: 0, vy: 0, grounded: true }); }, run = (pad: Pad, done: () => boolean, cap = 20) => { const t = sim.t; while (!done() && sim.t - t < cap) sim.frame(pad); assert.ok(done(), `not within ${cap} s`); return sim.t - t; };
  for (let k = 0; k < 4; k++) sim.frame({}); p.x = X + 73; run(R, () => r.loose); sim.frame({ right: true, press: true, jump: true }); run({ right: true, jump: true }, () => p.grounded, 2); run(R, () => p.x > X + 806); run({}, () => r.phase === 'in'); const h = r.x + 26, floor = r.y + 52, stand = (d: number) => { Object.assign(p, { x: h + d, y: floor, vx: 0, vy: 0, grounded: true }); };
  return { sim, p, piece, q, r, a, o: piece.arms[0]!, put, run, h, stand };
}
for (const s of BOTH) test(`${s}: left in his hollow he sits up and looks after Pokey, as long as he is left there: once the wall is down, not before; Pokey comes back, and he looks at him; leaned on, he goes as ever (READ-1: 98 s of nothing)`, () => {
  const g = left(s), { sim, piece, q, r, run, stand } = g; stand(100); let calls = 0; const count = () => { calls = piece.log.filter((k) => k.what === 'sits').length; return calls; };
  while (piece.ways[0].k < 1) { assert.equal(q.up ?? 0, 0, 'before the wall is down'); sim.frame({}); }
  stand(40); for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(q.up ?? 0, 0, 'Pokey is still with him'); stand(62); const t = run({}, () => q.up === 1, 2); assert.ok(t < 0.6); assert.equal(count(), 1);
  // (he looks after him from the hollow, however far; he is called to once)
  for (const d of [300, 900, 1500]) { g.put(g.h + d, 0); for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(q.up, 1, `${d}`); const look = piece.lookOf(q); assert.ok(look.near > 0.05 && look.at === 1, `${d}`); } assert.equal(count(), 1);
  let shut = 0; for (let k = 0; k < 300; k++) { sim.frame({}); shut += piece.lookOf(q).near < 0.5 ? 1 : 0; } assert.ok(shut > 0 && shut < 30, `he blinks, ${shut} frames of 300`);
  stand(-60); for (let k = 0; k < 30; k++) sim.frame({}); assert.equal(q.up, 1); Object.assign(sim.p, { x: r.x - 21 }); run(R, () => r.phase === 'think', 3); run(R, () => r.gone && r.phase === 'roll', 5); assert.equal(q.up, 0); run({}, () => r.phase === 'in' || r.phase === 'sleep', 14); assert.equal(q.up, 0, 'down there he is home');
});
for (const s of BOTH) test(`${s}: Pokey comes back for him and leans from the wrong side: he shakes his no, looks past Pokey down to the giant and leans that way, again and again as long as Pokey pushes; from the other side he goes`, () => {
  const g = left(s), { sim, piece, q, r, run, stand, a } = g; run({}, () => piece.ways[0].k >= 1, 6); g.put(g.h + 1500); run({}, () => q.up === 1, 2); stand(70); for (let k = 0; k < 10; k++) sim.frame({}); assert.equal(piece.seesOf(q).x, sim.p.x, 'at Pokey');
  const n0 = piece.log.length; run(L, () => piece.log.length > n0, 0.5 + 0.2); assert.equal(piece.log[n0].what, 'no'); let l = 0, rr = 0; for (let k = 0; k < 13; k++) { const u = piece.lookOf(q).rock; l = Math.min(l, u); rr = Math.max(rr, u); sim.frame(L); } assert.ok(l < -0.05 && rr > 0.05, `to and fro: ${l}, ${rr}`);
  for (let k = 0; k < 8; k++) sim.frame(L); assert.equal(piece.seesOf(q).x, a.x, 'past Pokey, to the giant'); const look = piece.lookOf(q); assert.ok(look.near === 1 && look.rock > 0.04, `${look.rock}: he leans that way`);
  let hops = 0, up = 0; for (let t = 0; t < WANTS.again; t += 1 / 30) { const h = wantsHop(t); if (h > 0.5 && up <= 0.5) hops++; up = h; assert.ok(t > WANTS.shakes || h === 0, 'first the no'); } assert.equal(hops, 2);
  for (let k = 0; k < 150; k++) sim.frame(L); const said = piece.log.slice(n0).filter((k) => k.what === 'no').length; assert.ok(said >= 3 && said <= 5, `${said} times in 6 s`); assert.equal(r.phase, 'in'); assert.equal(q.up, 1); assert.ok(Math.abs(r.x + 26 - g.h) < 1);
  for (let k = 0; k < 70; k++) sim.frame({}); assert.equal(piece.seesOf(q).x, sim.p.x, 'then at Pokey again'); Object.assign(sim.p, { x: r.x - 21 }); run(R, () => r.gone && r.phase === 'roll', 5);
});
for (const s of BOTH) test(`${s}: Pokey stands before the giant and the little one is not there: 1.5 s, and the open hand lifts and points back up the way, his eyes go there and to Pokey, back and forth, till Pokey goes or the little one comes; also with Pokey on that hand (READ-1 sat there 9 s)`, () => {
  const { sim, a, o, r, p, put, run } = left(s); run({}, () => o.k === 0 && r.phase === 'in' && sim.t > 0, 1); for (let k = 0; k < 200; k++) sim.frame({}); assert.equal(o.point, 0, 'nobody there');
  put(a.x - 300, ground(a, -300)); for (let k = 0; k < 90; k++) sim.frame({}); assert.equal(o.point, 0, 'not through the curtain: he sees no giant yet');
  for (const d of [120, -80, 0, -200]) { put(a.x + d, d === 0 ? 0 : ground(a, d)); const t = run({}, () => o.point > 0, 3); assert.ok(Math.abs(t - ARMS.asks) < (d === 120 ? 1 : 0.1), `${d}: ${t}`); run({}, () => o.point === 1, 1); const seen = new Set<number>(); for (let k = 0; k < 150; k++) { sim.frame({}); assert.equal(o.point, 1); seen.add(Math.sign(Math.round(gaze(o)))); } assert.deepEqual([...seen].filter((k) => k).sort(), [-1, 1], 'there, and to Pokey'); assert.ok(p.grounded && Math.abs(p.x - a.x - d) < 2 && p.y <= a.floor + 1, `${d}: he stands`); assert.equal(o.lift, 0);
    put(a.x - 520, ground(a, -520)); run({}, () => o.point === 0, 1); }
  // (he lies asleep on the way, not on his way: back there too. He comes: the hand is down for him long before)
  put(a.x + 120); run({}, () => o.point === 1, 3); r.gone = true; Object.assign(r, { x: a.x - 700, y: armsFloor(a, a.x - 674, true) - 52, phase: 'sleep', t: 0, v: 0, loose: false }); put(a.x + 120); run({}, () => r.phase === 'roll', 1); run({}, () => o.point === 0, 0.6); assert.equal(r.phase, 'roll', 'down while he is still coming'); run({}, () => r.phase === 'in', 12); run({}, () => o.k >= 1, 6);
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
  assert.equal(up(see(true, true, a.x - 500)), ARMS.view.up, 'he walked off'); assert.equal(see(true, true, a.x - 500).rate, ARMS.close.out);
  for (const lift of [0, 0.5, 1]) { o.lift = lift; assert.deepEqual(see(true, false), see(false, false), 'upright'); }
  // (upright, he stands far up his own side: both hands and he are in the picture while they wait, no smaller than from near; the word's slab too as they close)
  for (const d of [-470, -400, -340]) { o.lift = 0; const v = see(true, false, a.x + d); assert.ok(v.x1 >= a.x + ARMS.right.x1 + 20 && v.x0 <= a.x + d - 24 && v.x1 - v.x0 < 640, `${d}: ${v.x1 - v.x0}`); o.lift = 0.1; assert.ok(see(true, false, a.x + d).x1 >= a.x + ARMS.slab.x + 80); assert.equal(see(true, false, a.x + d).wide, 1.88, 'the slab whole: the usual cap cuts its last letter off'); }
  Object.assign(o, { lift: 1, shut: 0.03 }); assert.equal(up(see()), ARMS.view.up); assert.equal(see().rate, ARMS.close.out);
  // (as the word lights the slab is as good as whole in the picture: what is left of the way after ARMS.word s at that speed)
  assert.ok(Math.exp(-ARMS.close.out * ARMS.word) < 0.08); assert.ok(1 - Math.exp(-ARMS.close.in * 1) > 0.94, 'in, within a second');
});
