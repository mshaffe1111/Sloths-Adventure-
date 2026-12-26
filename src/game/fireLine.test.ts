/** FIRE ALONG A LINE and the LAMP ROAD (fireLine.ts, lampRoad.ts, and their pieces; ENG-W9FIRE), in the real engine: a second of warning, each height has its answer and a flick is enough, a lamp for each let by, nobody stuck, nobody in the dark, and what is heard and seen really is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout } from './direct/lay.ts';
import { LEVEL_94, level94Layout, MEETS_94, RUN_94, S94, STANDS_94 } from './direct/level94.ts';
import { FIRE, fireAsks, fireFaults, fireGlow, fireRoom, fireTouches, newFire, stepFire, type FireKind, type FireRow } from './fireLine.ts';
import { catches, copyOf, litAt, needs, ROAD, roadFaults } from './lampRoad.ts';
import type { FirePiece } from './pieces/firePiece.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { PHYS } from './physics.ts';
import type { RealPlay } from './realPlay.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';

const SETS = ['normal', 'easy'] as const, F = S94.floor, SAYS = 5, STAIR = 6, SHOWS = 7, FIVE = 8;
type Set = (typeof SETS)[number];
const pieces = (r: RealPlay) => r.e.pieces as Array<{ kind: string }>;
const road = (set: Set) => { const r = chairToy(LEVEL_94, level94Layout, set); r.safe = false; return { r, R: pieces(r).find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece }; };
/** flat ground with one row of fire */
const ROW: FireRow = { kind: 'low', y: 1000, from: 1500, to: 100, speed: 280, ahead: 620 };
const flat = (set: Set, fires: FireRow[], more: Partial<DirectLayout['beats'][number]> = {}) => { const L: DirectLayout = { width: 2400, height: 1400, spawn: { x: 200, floor: 1000 }, exit: { x: 2300, floor: 1000 }, gray: true, beats: [{ name: 'fire', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 2400, y: 1000, style: 'moss_stone' }], ...(fires.length ? { fires } : {}), ...more }] }; const r = chairToy(LEVEL_94, () => L, set); r.safe = false; return { r, P: pieces(r).find((q) => q.kind === 'fire') as unknown as FirePiece }; };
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
  assert.equal(lamps, 4); assert.equal(heard('playRoadStep'), lamps + R.heard.filter((q) => q === 'copies').length); assert.ok(R.heard.includes('copies')); assert.ok(heard('playWhoosh') >= n('out')); assert.ok(heard('playHitImpact') >= n('touch')); assert.ok(heard('playPuzzle') >= 3); assert.ok(!said.includes('no such sound'));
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
  const s = STANDS_94[3], l = s.lamps[0], from = (y: number, kind: FireKind) => catches(l, s.floor, { kind, y, side: 1 });
  assert.deepEqual([from(s.floor, 'low'), from(s.floor, 'high'), from(s.floor - S94.stone, 'low'), from(s.floor - S94.stone, 'high')], [false, false, false, true]);
  for (const [y, lit] of [[s.floor, false], [s.floor - S94.stone, true]] as const) { const o = road('normal'); at(o, 3, y === s.floor ? 2500 : 2695, y); if (lit) o.R.runs[3].under = true; for (let i = 0; i < 260; i++) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); } assert.equal(o.R.runs[3].done, lit, `from ${y}`); assert.equal(o.R.log.some((q) => q.what === 'under'), !lit, `${y}`); }
});
/** a hand that hops and ducks at random where they do what he did, and answers what comes: what it did there, and what came */
const mimic = (set: Set, k: number, seed: number, most = 5) => {
  const o = road(set); o.r.safe = true; at(o, k); let x = seed * 7919, next = 12; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647, mine: Array<{ kind: FireKind; t: number }> = [], own = o.R.runs[k]; let act: FireKind | null = null, since = 99, hopped = -9;
  for (let i = 0; i < 700 && !own.queue.length && !o.R.fires.log.length; i++) {
    since++; if (mine.length < most && i >= next && o.r.p.grounded && since > 14) { act = rnd() < 0.5 ? 'low' : 'high'; since = 0; next = i + 26 + Math.floor(rnd() * 10); mine.push({ kind: act, t: o.r.t }); }
    o.r.frame({ press: act === 'low' && since === 0, jump: act === 'low' && since < 5, down: act === 'high' && since < 8 });
  }
  const n0 = mine.length; for (let i = 0; i < 700 && o.R.fires.log.filter((q) => q.what === 'glow').length < n0; i++) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3); if (a?.act === 'hop' && o.r.p.grounded) hopped = i; o.r.frame({ press: hopped === i, jump: i - hopped < 5, down: a?.act === 'duck' }); }
  return { mine, came: o.R.fires.log.filter((q) => q.what === 'glow').slice(0, n0) };
};
test('THEY DO WHAT HE DID: a hand that hops and ducks at random gets its own hops and ducks back, in its order, as far apart as it did them; never the same tune twice', () => {
  for (const set of SETS) for (const [k, most] of [[1, 2], [FIVE, 5]] as const) {
    const tunes = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) {
      const { mine, came } = mimic(set, k, seed, most), word = (q: Array<{ kind: FireKind }>) => q.map((e) => e.kind).join(' '); assert.equal(mine.length, most); assert.equal(word(came), word(mine), `${set}, stand ${k + 1}, hand ${seed}`); tunes.add(word(mine));
      came.forEach((q, i) => { if (i) assert.ok(Math.abs(q.t - came[i - 1].t - Math.max(ROAD.apart, Math.min(ROAD.most, mine[i].t - mine[i - 1].t))) < 0.12, `${set}, stand ${k + 1}, hand ${seed}: ${(q.t - came[i - 1].t).toFixed(2)} for ${(mine[i].t - mine[i - 1].t).toFixed(2)}`); });
    }
    assert.ok(tunes.size >= (most === 2 ? 3 : 5), [...tunes].join('; '));
  }
});
test('nothing flies while he tries it out, and the light answers at once; one thing alone brings one; who does nothing gets what he did last on the way, and a still thumb never waits 4 s', () => {
  const o = road('normal'); at(o, 1); for (let i = 0; i < 20; i++) o.r.frame({ press: i === 10, jump: i > 9 && i < 14 }); assert.equal(o.R.runs[1].acts.length, 1); assert.equal(o.R.fires.log.length, 0); assert.deepEqual(o.R.heard, ['copies']);
  for (let i = 0; i < 60; i++) o.r.frame({}); assert.equal(o.R.fires.log.filter((q) => q.what === 'glow').length, 1);
  const q = road('normal'); at(q, FIVE); q.R.did.push(...(['high', 'low', 'high', 'high', 'low', 'low'] as const).map((kind, i) => ({ kind, t: -20 + i * 5 }))); let first = -1, n = 0; q.r.safe = true; const t0 = q.r.t; while (q.R.fires.log.filter((e) => e.what === 'glow').length < 5 && n++ < 500) { q.r.frame({}); if (first < 0 && q.R.fires.log.length) first = q.r.t - t0; }
  assert.deepEqual(q.R.fires.log.filter((e) => e.what === 'glow').map((e) => e.kind), ['low', 'high', 'high', 'low', 'low']); assert.ok(first < 2, `${first}`);
  // (what he does to get out of the way of one is no tune of his)
  { const d = road('normal'); d.r.safe = true; at(d, 0); let n = 0; while (!d.R.runs[0].done && n++ < 400) answers(d); assert.ok(d.R.runs[0].done && !d.R.did.length, `${d.R.did.length}`); }
  assert.deepEqual(copyOf([], [], 2, 5).map((e) => e.kind), ['low', 'low']); assert.deepEqual(copyOf([{ kind: 'high', t: 1 }, { kind: 'low', t: 1.1 }, { kind: 'high', t: 9 }], [], 5, 5).map((e) => +e.t.toFixed(2)), [5, 5.66, 6.96]);
});
/** he answers what comes and stands still else */
const answers = (o: ReturnType<typeof road>) => { const p = o.r.p, a = fireAsks(o.R.fires.list, { x: p.x, y: p.y, vx: 0, grounded: p.grounded, ducking: p.ducking }, 0.3); o.r.frame({ press: a?.act === 'hop' && p.grounded, jump: a?.act === 'hop' || !p.grounded, down: a?.act === 'duck' }); };
test('two lamps side by side: from the ground he lights the long cord, its petal comes to him, and the way stays shut; from the stone the short one, and the way is open: he chooses', () => {
  for (const set of SETS) {
    const s = STANDS_94[4], way = s.lamps.findIndex((l) => !l.petal), gift = s.lamps.findIndex((l) => l.petal), stone = 3425;
    const o = road(set); at(o, 4, 3300); let got = 0; const h = (o.R as unknown as { petals: unknown[] }).petals; let n = 0, seen = false; while (n++ < 260) { answers(o); if (h.length) seen = true; if (seen && !h.length) { got = 1; break; } }
    assert.ok(o.R.runs[4].lit[gift] >= 0 && o.R.runs[4].lit[way] < 0 && !o.R.runs[4].done, set); assert.equal(got, 1, 'the petal is his'); assert.ok(o.R.end === s.edge);
    const q = road(set); at(q, 4, stone, s.floor - S94.stone); n = 0; while (!q.R.runs[4].done && n++ < 260) answers(q); assert.ok(q.R.runs[4].done && q.R.runs[4].lit[gift] < 0, `${set}: from the stone`);
  }
  assert.match(roadFaults({ stands: [{ ...STANDS_94[4], lamps: [STANDS_94[4].lamps[1]] }], end: 9000 }, [{ x0: 0, x1: 9000, y: 1000 }]).join(), /opens the way/); assert.match(roadFaults({ stands: [{ ...STANDS_94[1], lamps: [{ x: 1222, up: 190, wick: 120 }] }], end: 9000 }, [{ x0: 0, x1: 9000, y: 1000 }]).join(), /a hop or a duck, lights/);
});
/** a thing he does now, once: a hop or a duck */
const does = (o: ReturnType<typeof road>, kind: FireKind) => { for (let i = 0; i < 9; i++) o.r.frame(kind === 'low' ? { press: i === 0, jump: i < 5 } : { down: true }); };
test('HE SAYS WHAT COMES: a hop brings a low one, and it gets into the small lantern; a duck brings a high one, and it reaches the tall lamp; the wrong one goes by; who does nothing, or the same thing over and over, is helped', () => {
  const [near, tall, far] = STANDS_94[SAYS].lamps; assert.deepEqual([near, tall, far].map((l) => needs(l, S94.low)), ['low', 'high', 'low']);
  const lights = (set: Set, acts: FireKind[]) => { const o = road(set); o.r.safe = true; at(o, SAYS); for (let i = 0; i < 6; i++) o.r.frame({}); for (const a of acts) { does(o, a); for (let i = 0; i < 22; i++) o.r.frame({}); } let n = 0; const want = acts.length; while (n++ < 260 && o.R.log.filter((q) => q.what === 'lamp').length < want && o.R.fires.log.filter((q) => q.what === 'end').length < want) answers(o); return o.R.runs[SAYS].lit.map((a) => a >= 0); };
  for (const set of SETS) { assert.deepEqual(lights(set, ['low']), [true, false, false], `${set}: one hop`); assert.deepEqual(lights(set, ['high']), [false, true, false], `${set}: one duck`); }
  // (nothing at all; and only ever hops)
  for (const set of SETS) for (const how of ['nothing', 'hops'] as const) {
    const o = road(set); o.r.safe = true; at(o, SAYS); let n = 0, hop = -99; while (!o.R.runs[SAYS].done && n++ < 30 * 45) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3), free = !o.R.fires.list.length && !o.R.runs[SAYS].queue.length; if (o.r.p.grounded && n - hop > 26 && (a?.act === 'hop' || (how === 'hops' && free))) hop = n; o.r.frame({ press: hop === n, jump: n - hop < 5, down: a?.act === 'duck' }); }
    assert.ok(o.R.runs[SAYS].done, `${set}, ${how}`);
  }
});
test('ON THE RUN: each he lets by lights its lantern, and its petal comes to him; one that has him costs him that lantern and no heart, and is no mark against him at the next stand; a second or more of warning', () => {
  for (const set of SETS) for (const how of ['answers', 'runs'] as const) {
    const o = road(set); for (let i = 0; i <= SAYS; i++) { o.R.runs[i].done = true; o.R.runs[i].lit.fill(0); } o.r.stand(4460, S94.low); const hp = o.r.p.hp; let n = 0, hop = -99; const glow: number[] = [];
    while (o.r.p.x < 6680 && n++ < 900) { const p = o.r.p, a = fireAsks(o.R.fires.list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, 0.24), step = p.x > RUN_94.x0 - 70 && p.x < RUN_94.x0; if (p.grounded && n - hop > 12 && (step || (how === 'answers' && a?.act === 'hop'))) hop = n; o.r.frame({ right: !(how === 'answers' && a?.act === 'duck'), press: hop === n, jump: n - hop < 5, down: how === 'answers' && a?.act === 'duck' }); }
    for (const q of o.R.fires.log) if (q.what === 'glow') glow.push(q.t); else if (q.what === 'touch' || q.what === 'past') { const g = glow.shift()!; assert.ok(q.t - g >= FIRE.seen, `${(q.t - g).toFixed(2)} s`); }
    for (let i = 0; i < 60; i++) if (how === 'answers') answers(o); else o.r.frame({});
    const lit = o.R.meetLit.filter((a) => a >= 0).length, hits = o.R.fires.log.filter((q) => q.what === 'touch').length; assert.equal(o.r.p.hp, hp); assert.equal(o.R.runs[STAIR].hits, 0); assert.equal(lit + hits, MEETS_94.length, `${set} ${how}: ${lit} lit, ${hits} hits`); if (how === 'answers') assert.equal(hits, 0, set); else assert.ok(hits >= 3, `${hits}`);
    for (let i = 0; i < 60; i++) o.r.frame({});
    assert.equal((o.R as unknown as { petals: unknown[] }).petals.length, 0, 'every petal has come to him');
  }
});
test('THE STAIR: each step lights its own lamp and no other, in whichever order he likes', () => {
  const s = STANDS_94[STAIR], ups = [0, 60, 120]; assert.deepEqual(ups.map((up) => s.lamps.map((l) => catches(l, s.floor, { kind: 'high', y: s.floor - up, side: 1 }))), [[true, false, false], [false, true, false], [false, false, true]]);
  for (const set of SETS) for (const order of [[2, 0, 1], [0, 1, 2]]) { const o = road(set); at(o, STAIR); for (const k of order) { o.r.stand(k === 0 ? s.x0 + 20 : k === 1 ? 6950 : 7060, s.floor - ups[k]); let n = 0; while (o.R.runs[STAIR].lit[k] < 0 && n++ < 330) answers(o); assert.ok(o.R.runs[STAIR].lit[k] >= 0, `${set}, step ${k + 1}`); } assert.equal(o.R.fires.log.filter((q) => q.what === 'touch').length, 0); }
});
test('THE LIGHT GOES FIRST: he does it after it, along with it or later, and it is glad and lights his lamp; the wrong thing, and it shows him again; nothing, and it lights it all the same; nothing ever has him, and nobody waits 4 s', () => {
  const s = STANDS_94[SHOWS];
  for (const set of SETS) for (const how of ['after', 'late', 'nothing', 'wrong first'] as const) {
    const o = road(set); at(o, SHOWS); const hp = o.r.p.hp, q = o.R.runs[SHOWS].play; let n = 0, wait = 0, wrong = how === 'wrong first', most = 0, still = 0;
    while (!o.R.runs[SHOWS].done && n++ < 30 * 60) {
      const want = s.shows![Math.min(q.round, 2)][q.i]; wait = q.phase === 'waits' && o.r.p.grounded && !o.r.p.ducking ? wait + 1 : 0; still++;
      if (how !== 'nothing' && wait > (how === 'late' ? 45 : 6)) { does(o, wrong ? (want === 'low' ? 'high' : 'low') : want); wrong = false; wait = 0; still = 0; } else o.r.frame({}); most = Math.max(most, still);
    }
    assert.ok(o.R.runs[SHOWS].done, `${set} ${how}`); assert.equal(o.r.p.hp, hp); assert.equal(o.R.fires.log.filter((e) => e.what === 'touch').length, 0); assert.equal(o.R.log.filter((e) => e.what === 'glad').length, s.lamps.length); assert.equal(o.R.heard.filter((e) => e === 'glad').length, 3); if (how === 'after') assert.ok(most / 30 < 4, `${set}: ${(most / 30).toFixed(1)} s`);
  }
  assert.match(roadFaults({ stands: [{ ...s, shows: [['low']] }], end: 19000 }, [{ x0: 0, x1: 19000, y: s.floor }]).join(), /a round for each lamp/);
});
test('up on the stone: none is on its way at his legs while he gets up, and up there the dark takes a breath first; a thumb that runs on is not waited for for ever', () => {
  for (const set of SETS) for (const k of [3, 4]) {
    const o = road(set), s = STANDS_94[k], x = k === 3 ? 2695 : 3425; at(o, k, s.x0 + 60); if (k === 3) o.R.runs[3].under = true; let up = -1, glow = -1, hop = -9;
    for (let i = 0; i < 200 && glow < 0; i++) { const p = o.r.p, d = x - p.x; if (up < 0 && p.grounded && d < 115 && d > 30 && i - hop > 12) hop = i; o.r.frame({ right: d > 12, press: hop === i, jump: i - hop < 7 }); if (up < 0 && p.grounded && p.y < s.floor - 20) up = o.r.t; if (o.R.fires.log.length) glow = o.r.t; }
    assert.ok(up > 0 && glow - up >= ROAD.breath - 0.05 && glow - up < 2, `${set}, stand ${k + 1}: up at ${up.toFixed(2)}, the glow at ${glow.toFixed(2)}`);
  }
});
test('both ways up a coal is as long in sight: upright it sets off nearer and glows longer', () => {
  for (const set of SETS) { const t = (upright: boolean) => { const o = road(set); if (upright) Object.assign(o.r.e as object, { cssW: 390, cssH: 844 }); const slow = ROAD.speed * (set === 'easy' ? FIRE.easy : 1), far = upright ? ROAD.near : ROAD.far; return fireGlow(set === 'easy', upright ? { wait: (ROAD.far - ROAD.near) / slow } : {}) + far / slow; }; assert.ok(Math.abs(t(true) - t(false)) < 0.01); }
});
test('the last wick has caught: he and the light stay till it burns; after the five he sees all of them burning together, and only then the light goes on', () => {
  for (const k of [0, FIVE]) { const o = road('normal'); at(o, k); let lit = -1, open = -1, n = 0; while (open < 0 && n++ < 900) { answers(o); if (lit < 0 && litAt(STANDS_94[k], o.R.runs[k]) >= 0) lit = o.r.t; if (o.R.runs[k].done) open = o.r.t; } assert.ok(open - lit >= ROAD.burns + (k ? ROAD.row : 0) - 0.05 && open - lit < 2, `${k}: ${(open - lit).toFixed(2)}`); if (k) assert.ok(o.R.runs[k].lit.every((a) => a >= 0)); }
});
test('the high wick: from the floor one goes under it and it stays cold, and only then the light shows the stone; the five: each lamp lit, the light ends one step further on', () => {
  const o = road('normal'); at(o, 3, 2520); const duck = () => { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); };
  const stone = level94Layout('normal').beats.flatMap((b) => b.floors ?? []).find((q) => q.thin === S94.stone)!;
  assert.ok(o.R.end < stone.x0, 'the stone lies in the dark'); let n = 0; while (!o.R.runs[3].under && n++ < 200) duck(); assert.ok(o.R.runs[3].under && o.R.runs[3].lit[0] < 0); assert.ok(o.R.end > stone.x1 + 30);
  const q = road('normal'); at(q, FIVE); const ends = [q.R.end]; n = 0; while (!q.R.runs[FIVE].done && n++ < 1500) { const a = fireAsks(q.R.fires.list, { x: q.r.p.x, y: q.r.p.y, vx: 0, grounded: q.r.p.grounded, ducking: q.r.p.ducking }, 0.3); q.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !q.r.p.grounded, down: a?.act === 'duck' }); if (q.R.end !== ends.at(-1)) ends.push(q.R.end); }
  assert.ok(q.R.runs[FIVE].done); assert.deepEqual(ends.slice(0, 5), STANDS_94[FIVE].edges);
});
test('nobody is held for ever: he only stands there, and every coal has him; after two (three where a touch costs nothing) the next one leaps over him, and his lamp is lit; helped so at two stands running, after one; and who does the next by himself is as well trusted as ever', () => {
  for (const set of SETS) for (const k of STANDS_94.keys()) if (!STANDS_94[k].on) {
    const o = road(set); o.r.safe = true; at(o, k); let n = 0; while (!o.R.runs[k].done && n++ < 30 * 60) o.r.frame({ left: o.r.p.x > STANDS_94[k].x0 + 130, right: o.r.p.x < STANDS_94[k].x0 + 20 });
    assert.ok(o.R.runs[k].done, `${set}, stand ${k + 1}`); { const n = o.R.fires.log.filter((q) => q.what === 'touch').length; assert.ok(STANDS_94[k].shows ? n === 0 : STANDS_94[k].copies || STANDS_94[k].lamps.length > 2 ? n >= ROAD.lets && n <= 9 : n === ROAD.lets + (STANDS_94[k].teach ? 1 : 0), `${set}, stand ${k + 1}: ${n}`); }
  }
  const o = road('normal'), h = o.R as unknown as { helped: number }; o.r.safe = true; const hits = (k: number) => { at(o, k); const was = o.R.fires.log.filter((q) => q.what === 'touch').length; let n = 0; while (!o.R.runs[k].done && n++ < 30 * 60) o.r.frame({ left: o.r.p.x > STANDS_94[k].x0 + 130, right: o.r.p.x < STANDS_94[k].x0 + 20 }); return o.R.fires.log.filter((q) => q.what === 'touch').length - was; };
  h.helped = ROAD.tired; assert.equal(hits(2), ROAD.lets - 1 + (STANDS_94[2].teach ? 1 : 0)); assert.equal(h.helped, ROAD.tired + 1);
  const q = road('normal'), g = q.R as unknown as { helped: number }; at(q, 2); g.helped = 1; let n = 0; while (!q.R.runs[2].done && n++ < 900) answers(q); assert.ok(q.R.runs[2].done); assert.equal(g.helped, 0);
});
test('at the end of the light: a foot into the dark, back, and a look over his shoulder; the next time only the look; it is only how he is drawn, and a thumb that wants something else has him at once', () => {
  const o = road('normal'), edge = o.R as unknown as { edge: { t: number } }; at(o, 0, 700); o.R.runs[0].next = 1e9; o.R.runs[0].since = 0; const hold = () => { o.R.runs[0].next = 1e9; };
  let first = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) first++; } assert.ok(first > 62 && first < 72, `${first} steps`); assert.equal(o.r.p.x, STANDS_94[0].edge - ROAD.hold);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } let again = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) again++; } assert.ok(again > 12 && again < 22, `${again} steps`);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } for (let i = 0; i < 40 && edge.edge.t < 0; i++) { hold(); o.r.frame({ right: true }); } assert.ok(edge.edge.t >= 0); hold(); o.r.frame({ press: true, jump: true }); hold(); o.r.frame({ jump: true }); assert.ok(edge.edge.t < 0 && !o.r.p.grounded);
});
test('the whole sketch: three thumbs, late, a child\'s, one that never stops, at the door on both settings; no life lost, and he looks back once', () => {
  for (const set of SETS) for (const who of WHO) {
    const o = road(set), hand = handFor(who); let n = 0; while (!won(o.r.e as never) && n++ < 30 * 220) o.r.frame(hand(o.r.e as never));
    assert.ok(won(o.r.e as never), `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(o.r.t < 180, `${o.r.t}`); assert.ok(o.r.p.hp > 0 && !o.r.died, `${set} ${who}`); assert.equal(o.R.log.filter((q) => q.what === 'back').length, 1);
  }
});
test('never one coal too many: the lamps lit, nothing is in the air behind him, and as many were let by as there are lamps', () => {
  for (const set of SETS) for (const k of [0, 1, 2, FIVE]) {
    const o = road(set); at(o, k); let n = 0; while (!o.R.runs[k].done && n++ < 900) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !o.r.p.grounded, down: a?.act === 'duck' }); }
    assert.ok(o.R.runs[k].done, `${set} ${k}`); assert.equal(o.R.fires.log.filter((q) => q.what === 'glow').length, STANDS_94[k].lamps.length + o.R.fires.log.filter((q) => q.what === 'touch').length, `${set}, stand ${k + 1}`);
    o.r.frame({}); assert.equal(o.R.fires.list.length, 0);
  }
});
test('put back in the middle of it: what is lit stays lit, no coal of before is in the air, and more come', () => {
  const o = road('normal'); at(o, FIVE); let n = 0; while (o.R.runs[FIVE].lit.filter((a) => a >= 0).length < 2 && n++ < 900) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: true, down: a?.act === 'duck' }); }
  o.R.respawn(); assert.equal(o.R.fires.list.length, 0); assert.equal(o.R.runs[FIVE].lit.filter((a) => a >= 0).length, 2); for (let i = 0; i < 40; i++) o.r.frame({}); assert.ok(o.R.fires.list.length >= 1);
});
test('a road that cannot run is refused, by name', () => {
  const floors = [{ x0: 0, x1: 2000, y: 1000 }], s = { x0: 500, edge: 800, floor: 1000, lamps: [{ x: 460, up: 190, wick: 0 }], throws: ['low' as const], every: 0.8 }, bad = (more: object) => roadFaults({ stands: [{ ...s, ...more }], end: 1500 }, floors).join();
  assert.equal(bad({}), ''); assert.match(bad({ floor: 900 }), /level floor/); assert.match(bad({ lamps: [{ x: 460, up: 260, wick: 140 }] }), /reaches the wick/); assert.match(bad({ edge: 600 }), /to stand on/); assert.match(bad({ lamps: [{ x: 700, up: 190, wick: 0 }] }), /in front of him/); assert.match(bad({ throws: [] }), /nothing is thrown/);
  assert.ok(ROAD.speed < PHYS.maxRun); assert.ok(!fireTouches(0, 1000 - FIRE.high, { x: 0, y: 1000, vx: 0, grounded: true, ducking: true }));
});
