/** FIRE ALONG A LINE and the LAMP ROAD (fireLine.ts, lampRoad.ts, gaze.ts and their pieces; ENG-W9FIRE), in the real engine: a second of warning, each height has its answer and a flick is enough, a lamp for each let by, nobody stuck, nobody in the dark, and what is heard and seen really is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout } from './direct/lay.ts';
import { LEVEL_94, level94Layout, S94, STANDS_94 } from './direct/level94.ts';
import { FIRE, fireAsks, fireFaults, fireRoom, fireTouches, newFire, stepFire, type FireKind, type FireRow } from './fireLine.ts';
import { GAZE, gazeFaults } from './gaze.ts';
import { catches, ROAD, roadFaults } from './lampRoad.ts';
import type { FirePiece } from './pieces/firePiece.ts';
import type { GazePiece } from './pieces/gazePiece.ts';
import type { HeatPiece } from './pieces/heatPiece.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { PHYS } from './physics.ts';
import type { RealPlay } from './realPlay.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';

const SETS = ['normal', 'easy'] as const, F = S94.floor;
type Set = (typeof SETS)[number];
const pieces = (r: RealPlay) => r.e.pieces as Array<{ kind: string }>;
const road = (set: Set) => { const r = chairToy(LEVEL_94, level94Layout, set); r.safe = false; return { r, R: pieces(r).find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece, G: pieces(r).find((q) => q.kind === 'gaze') as unknown as GazePiece }; };
/** flat ground with one row of fire */
const ROW: FireRow = { kind: 'low', y: 1000, from: 1500, to: 100, speed: 280, ahead: 620 };
const flat = (set: Set, fires: FireRow[]) => { const L: DirectLayout = { width: 2400, height: 1400, spawn: { x: 200, floor: 1000 }, exit: { x: 2300, floor: 1000 }, gray: true, beats: [{ name: 'fire', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 2400, y: 1000, style: 'moss_stone' }], fires }] }; const r = chairToy(LEVEL_94, () => L, set); r.safe = false; return { r, P: pieces(r).find((q) => q.kind === 'fire') as unknown as FirePiece }; };
/** the stand k is his now, all before it lit */
const at = (o: ReturnType<typeof road>, k: number, x = STANDS_94[k].x0 + 100, y = STANDS_94[k].floor) => { for (let i = 0; i < k; i++) { o.R.runs[i].done = true; o.R.runs[i].lit.fill(0); } o.r.stand(x, y); };

test('a second of warning: from the first glow to his body, though he runs at it at full speed; both settings', () => {
  for (const set of SETS) for (const kind of ['low', 'high'] as const) {
    const { r, P } = flat(set, [{ ...ROW, kind }]); let glow = -1, hit = -1;
    for (let i = 0; i < 300 && hit < 0; i++) { r.frame({ right: true }); for (const q of P.fires.log) { if (q.what === 'glow') glow = q.t; if (q.what === 'touch') hit = q.t; } }
    assert.ok(hit - glow >= FIRE.seen, `${set} ${kind}: ${(hit - glow).toFixed(2)} s`);
  }
  assert.match(fireFaults({ ...ROW, ahead: 300 }).join(), /a second's warning/); assert.deepEqual(fireFaults(ROW), []); assert.ok(ROW.ahead >= fireRoom(ROW.speed, true));
});
test('each height has its answer, and the other one is wrong: a hop for the low, a duck for the high; a flick that lifts after 0.1 s is enough for either', () => {
  const play = (set: Set, kind: FireKind, act: 'hop' | 'duck' | 'none', held: number, lead: number) => {
    const { r, P } = flat(set, [{ ...ROW, kind }]); r.stand(900, 1000); let k = -1, hit = false;
    for (let i = 0; i < 200; i++) {
      const q = P.fires.list[0];
      if (k < 0 && q?.phase === 'fly' && (q.x - r.p.x - FIRE.r - 14) / Math.abs(q.vx) <= lead) k = 0;
      const on = k >= 0 && k <= Math.round(held * 30);
      r.frame(act === 'none' || k < 0 ? {} : act === 'hop' ? { press: k === 0, jump: on } : { down: on }); if (k >= 0) k++;
      hit ||= P.fires.log.some((e) => e.what === 'touch');
    }
    return hit;
  };
  for (const set of SETS) {
    for (const kind of ['low', 'high'] as const) assert.ok(play(set, kind, 'none', 0, 0.3), `${set}: standing there the ${kind} one has him`);
    assert.ok(play(set, 'low', 'duck', 0.5, 0.3), 'ducking under a low one'); assert.ok(play(set, 'high', 'hop', 0.1, 0.2), 'a small hop into a high one');
    // (how long before it is there his thumb may ask: at least a quarter of a second to choose from)
    let hop = 0, duck = 0; for (let n = 2; n <= 20; n++) { if (!play(set, 'low', 'hop', 0.1, n / 30)) hop++; if (!play(set, 'high', 'duck', 0.1, n / 30)) duck++; }
    assert.ok(hop >= 7 && duck >= 14, `${set}: a flick of 0.1 s: hop in ${hop} steps of 30, duck in ${duck}`);
  }
});
test('under a branch it runs along the underside: it has who hangs there, never who stands on top; and along the top the other way round', () => {
  const top = 800, thick = 24, him = { x: 500, vx: 0, grounded: false };
  const run = (side: 1 | -1, h: object) => { const q = newFire({ kind: 'low', y: side > 0 ? top : top + thick, side, from: 900, to: 100, speed: 250 }, false); let hit = false; for (let i = 0; i < 200; i++) if (stepFire(q, 1 / 30, { ...him, y: top, ...h }, false) === 'touch') hit = true; return hit; };
  const hangs = { hanging: true, y: top + thick + FIRE.stand }, stands = { grounded: true, y: top };
  assert.equal(run(-1, hangs), true); assert.equal(run(-1, stands), false); assert.equal(run(1, stands), true); assert.equal(run(1, hangs), false);
  const q = newFire({ kind: 'low', y: top + thick, side: -1, from: 640, to: 100, speed: 250 }, false); q.phase = 'fly'; assert.equal(fireAsks([q], { ...him, ...hangs })?.act, 'round');
  assert.match(fireFaults({ ...ROW, side: -1, kind: 'high' }).join(), /never under a branch/);
});
test('a touch costs a heart on Normal, a bump on Easy, and the coal is out; thrown back only where there is floor and room behind him: at a wall or a drop he goes straight up', () => {
  for (const set of SETS) for (const behind of ['floor', 'wall', 'drop'] as const) {
    const { r, P } = flat(set, [ROW]); r.stand(900, 1000);
    if (behind === 'wall') r.platforms.push({ ...r.platforms[0], id: 9999, x: 790, y: 700, width: 40, height: 300 });
    if (behind === 'drop') { r.platforms[0].x += 860; r.platforms[0].width -= 860; }
    const hp = r.p.hp; let least = 900; for (let i = 0; i < 220; i++) { r.frame({}); least = Math.min(least, r.p.x); }
    assert.equal(hp - r.p.hp, set === 'easy' ? 0 : 1); assert.equal(P.fires.log.filter((q) => q.what === 'touch').length, 1); assert.equal(P.fires.list.length, 0); assert.ok(r.p.grounded && !r.died, `${set} ${behind}`);
    if (behind === 'floor') assert.ok(least < 893, `${set}: thrown back to ${least}`); else assert.ok(least > 898, `${set} ${behind}: thrown back to ${least}`);
  }
});
test('it is heard and seen: each that comes out has its whoosh, each touch its thump and sparks, each lamp a note, counted at the speaker', () => {
  const said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playWhoosh', 'playHitImpact', 'playRoadStep', 'playPuzzle'], was = names.map((n) => s[n]), { r, R } = road('normal'), hand = handFor('child');
  names.forEach((n, i) => { s[n] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? 'no such sound' : n); return v; }; });
  try { for (let i = 0; i < 1500 && R.runs.filter((q) => q.done).length < 3; i++) r.frame(hand(r.e as never)); } finally { names.forEach((n, i) => { s[n] = was[i]; }); }
  const n = (w: string) => R.fires.log.filter((q) => q.what === w).length, lamps = R.log.filter((q) => q.what === 'lamp').length, heard = (k: string) => said.filter((q) => q === k).length;
  assert.equal(lamps, 3); assert.equal(heard('playRoadStep'), lamps); assert.ok(heard('playWhoosh') >= n('out')); assert.ok(heard('playHitImpact') >= n('touch')); assert.ok(heard('playPuzzle') >= 3); assert.ok(!said.includes('no such sound'));
  assert.ok(R.fires.sparks.made >= lamps + n('touch') + n('end'));
});
test('he is held where the light ends, however he goes at it, and is never seen past it; the lamp lit, the way is open; and every gap is lit to well past its far side before he comes to it', () => {
  const floors = level94Layout('normal').beats.flatMap((b) => b.floors ?? []).filter((q) => q.thin === undefined).sort((a, b) => a.x0 - b.x0);
  for (const [i, q] of floors.entries()) { const next = floors[i + 1]; if (!next || next.x0 <= q.x1 + 1) continue; const edge = STANDS_94.find((k) => k.edge > q.x1)?.edge ?? S94.width; assert.ok(edge > next.x0 + 100, `the gap at ${q.x1}: lit to ${edge}, its far side at ${next.x0}`); }
  for (const set of SETS) {
    const o = road(set); at(o, 0, 640); let far = 0;
    for (let i = 0; i < 260 && !o.R.runs[0].done; i++) { o.r.frame({ right: true, press: i % 9 === 0, jump: i % 9 < 6 }); far = Math.max(far, o.r.p.x); if (!o.R.runs[0].done) assert.ok(o.r.p.x <= STANDS_94[0].edge, `${set}: ${o.r.p.x}`); }
    assert.ok(o.R.runs[0].done && far > STANDS_94[0].edge - 40, set);
  }
});
test('a wick that ends high: from the floor nothing reaches it and it sways; from the stone a high one does. Where he stands is what he aims with', () => {
  const s = STANDS_94[2], l = s.lamps[0], from = (y: number, kind: FireKind) => catches(l, s.floor, { kind, y, side: 1 });
  assert.deepEqual([from(s.floor, 'low'), from(s.floor, 'high'), from(s.floor - S94.stone, 'low'), from(s.floor - S94.stone, 'high')], [false, false, false, true]);
  for (const [y, lit] of [[s.floor, false], [s.floor - S94.stone, true]] as const) { const o = road('normal'); at(o, 2, y === s.floor ? 2500 : 2695, y); for (let i = 0; i < 260; i++) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); } assert.equal(o.R.runs[2].done, lit, `from ${y}`); assert.equal(o.R.log.some((q) => q.what === 'under'), !lit); }
});
test('it is quiet: a light rests in the dark. He hops, it hops once; he hops again, it hops twice, and two come, as far apart as his hops; one hop alone, one; none, and after a while one comes by itself', () => {
  const quiet = (hops: number[]) => { const o = road('normal'); at(o, 3); const t0 = o.r.t, lights: number[] = []; let was = -9; for (let i = 0; i < 165; i++) { o.r.frame({ press: hops.includes(i), jump: hops.some((h) => i >= h && i < h + 5) }); const r = o.R.runs[3]; if (r.shown !== was && r.times) { was = r.shown; lights.push(r.times); } } return { glow: o.R.fires.log.filter((q) => q.what === 'glow').map((q) => q.t - t0), lights }; };
  const two = quiet([10, 36]); assert.deepEqual(two.lights, [1, 2]); assert.ok(two.glow.length >= 2 && Math.abs(two.glow[1] - two.glow[0] - 26 / 30) < 0.1, two.glow.map((t) => t.toFixed(2)).join()); assert.ok(two.glow[0] < 2.2);
  const one = quiet([10]); assert.deepEqual(one.lights, [1]); assert.ok(one.glow.length >= 1 && one.glow[0] < 2.6 && (one.glow[1] ?? 9) - one.glow[0] > 1.5, one.glow.map((t) => t.toFixed(2)).join());
  const none = quiet([]); assert.deepEqual(none.lights, []); assert.ok(none.glow[0] < 2 && none.glow[0] > 1.4, `${none.glow[0]}`);
});
test('the high wick: from the floor one goes under it and it stays cold, and only then the light shows the stone; the five: each lamp lit, the light ends one step further on', () => {
  const o = road('normal'); at(o, 2, 2520); const duck = () => { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); };
  const stone = level94Layout('normal').beats.flatMap((b) => b.floors ?? []).find((q) => q.thin === S94.stone)!;
  assert.ok(o.R.end < stone.x0, 'the stone lies in the dark'); let n = 0; while (!o.R.runs[2].under && n++ < 200) duck(); assert.ok(o.R.runs[2].under && o.R.runs[2].lit[0] < 0); assert.ok(o.R.end > stone.x1 + 30);
  const q = road('normal'); at(q, 5); const ends = [q.R.end]; n = 0; while (!q.R.runs[5].done && n++ < 1500) { const a = fireAsks(q.R.fires.list, { x: q.r.p.x, y: q.r.p.y, vx: 0, grounded: q.r.p.grounded, ducking: q.r.p.ducking }, 0.3); q.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !q.r.p.grounded, down: a?.act === 'duck' }); if (q.R.end !== ends.at(-1)) ends.push(q.R.end); }
  assert.ok(q.R.runs[5].done); assert.deepEqual(ends.slice(0, 5), STANDS_94[5].edges);
});
test('nobody is held for ever: he only stands there, and every coal has him; after three the next one leaps over him, and his lamp is lit', () => {
  for (const set of SETS) for (const k of [0, 1, 2, 4]) {
    const o = road(set); o.r.safe = true; at(o, k); let n = 0; while (!o.R.runs[k].done && n++ < 30 * 40) o.r.frame({ left: o.r.p.x > STANDS_94[k].x0 + 130, right: o.r.p.x < STANDS_94[k].x0 + 20 });
    assert.ok(o.R.runs[k].done, `${set}, stand ${k + 1}`); assert.equal(o.R.fires.log.filter((q) => q.what === 'touch').length, ROAD.lets);
  }
});
test('at the end of the light: a foot into the dark, back, and a look over his shoulder; the next time only the look; it is only how he is drawn, and a thumb that wants something else has him at once', () => {
  const o = road('normal'), edge = o.R as unknown as { edge: { t: number } }; at(o, 0, 700); o.R.runs[0].next = 1e9; o.R.runs[0].since = 0; const hold = () => { o.R.runs[0].next = 1e9; };
  let first = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) first++; } assert.ok(first > 40 && first < 52, `${first} steps`); assert.equal(o.r.p.x, STANDS_94[0].edge - ROAD.hold);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } let again = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) again++; } assert.ok(again > 12 && again < 22, `${again} steps`);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } for (let i = 0; i < 40 && edge.edge.t < 0; i++) { hold(); o.r.frame({ right: true }); } assert.ok(edge.edge.t >= 0); hold(); o.r.frame({ press: true, jump: true }); hold(); o.r.frame({ jump: true }); assert.ok(edge.edge.t < 0 && !o.r.p.grounded);
});
test('the warm look: who goes on under it gets hot, and slower, and on Normal sits down in the end, and no heart is gone; who stands, or ducks, is let go before he is hot; it never rests longer than two seconds', () => {
  for (const set of SETS) for (const how of ['runs', 'stands', 'ducks'] as const) {
    const o = road(set); at(o, 2, 1640, F); const hp = o.r.p.hp, H = pieces(o.r).find((q) => q.kind === 'heat') as unknown as HeatPiece; let on = 0, most = 0, back = 1, hot = 0, sat = 0;
    for (let i = 0; i < 240; i++) { const f = o.G.runs[0].phase === 'on'; on = f ? on + 1 / 30 : 0; most = Math.max(most, on); hot = Math.max(hot, H.heat); if (H.sits) sat++; if (o.r.p.x > 1900) back = -1; if (o.r.p.x < 1640) back = 1; o.r.frame(how === 'runs' ? { right: back > 0, left: back < 0 } : how === 'ducks' && f ? { down: true } : {}); }
    const got = o.G.log.map((q) => q.what); assert.ok(got.includes('finds'), `${set} ${how}: ${got.join()}`); assert.equal(o.r.p.hp, hp); assert.ok(most <= GAZE.most + 0.1, `${most}`);
    if (how === 'runs') { assert.ok(hot > 0.5, `${set}: ${hot}`); assert.equal(sat > 30, set === 'normal', `${set}: sat ${sat} steps`); } else { assert.ok(hot < 0.2 && most < 1 && !sat, `${set} ${how}: ${hot}, ${most}`); }
  }
  assert.match(gazeFaults({ x0: 0, x1: 100, floor: 1 }, []).join(), /before it finds him/);
});
test('the whole sketch: three thumbs, late, a child\'s, one that never stops, at the door on both settings; no life lost, and he looks back once', () => {
  for (const set of SETS) for (const who of WHO) {
    const o = road(set), hand = handFor(who); let n = 0; while (!won(o.r.e as never) && n++ < 30 * 120) o.r.frame(hand(o.r.e as never));
    assert.ok(won(o.r.e as never), `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(o.r.t < 100, `${o.r.t}`); assert.ok(o.r.p.hp > 0 && !o.r.died, `${set} ${who}`); assert.equal(o.R.log.filter((q) => q.what === 'back').length, 1);
  }
});
test('never one coal too many: the lamps lit, nothing is in the air behind him, and as many were let by as there are lamps', () => {
  for (const set of SETS) for (const k of [0, 1, 4]) {
    const o = road(set); at(o, k); let n = 0; while (!o.R.runs[k].done && n++ < 900) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !o.r.p.grounded, down: a?.act === 'duck' }); }
    assert.ok(o.R.runs[k].done, `${set} ${k}`); assert.equal(o.R.fires.log.filter((q) => q.what === 'glow').length, STANDS_94[k].lamps.length + o.R.fires.log.filter((q) => q.what === 'touch').length, `${set}, stand ${k + 1}`);
    o.r.frame({}); assert.equal(o.R.fires.list.length, 0);
  }
});
test('put back in the middle of it: what is lit stays lit, no coal of before is in the air, and more come', () => {
  const o = road('normal'); at(o, 5); let n = 0; while (o.R.runs[5].lit.filter((a) => a >= 0).length < 2 && n++ < 900) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: true, down: a?.act === 'duck' }); }
  o.R.respawn(); assert.equal(o.R.fires.list.length, 0); assert.equal(o.R.runs[5].lit.filter((a) => a >= 0).length, 2); for (let i = 0; i < 20; i++) o.r.frame({}); assert.equal(o.R.fires.list.length, 1);
});
test('a road that cannot run is refused, by name', () => {
  const floors = [{ x0: 0, x1: 2000, y: 1000 }], s = { x0: 500, edge: 800, floor: 1000, lamps: [{ x: 460, up: 190, wick: 0 }], throws: ['low' as const], every: 0.8 }, bad = (more: object) => roadFaults({ stands: [{ ...s, ...more }], end: 1500 }, floors).join();
  assert.equal(bad({}), ''); assert.match(bad({ floor: 900 }), /level floor/); assert.match(bad({ lamps: [{ x: 460, up: 260, wick: 140 }] }), /reaches the wick/); assert.match(bad({ edge: 600 }), /to stand on/); assert.match(bad({ lamps: [{ x: 700, up: 190, wick: 0 }] }), /in front of him/); assert.match(bad({ throws: [] }), /nothing is thrown/);
  assert.ok(ROAD.speed < PHYS.maxRun); assert.ok(!fireTouches(0, 1000 - FIRE.high, { x: 0, y: 1000, vx: 0, grounded: true, ducking: true }));
});
