/** FIRE ALONG A LINE and the LAMP ROAD (fireLine.ts, lampRoad.ts, and their pieces; ENG-W9FIRE), in the real engine: a second of warning, each height has its answer and a flick is enough, a lamp for each let by, nobody stuck, nobody in the dark, and what is heard and seen really is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout } from './direct/lay.ts';
import { LEVEL_94, level94Layout, level94PaintLayout, MEETS_94, RUN_94, S94, STANDS_94, stands94, WORDS_94 } from './direct/level94.ts';
import { FIRE, fireAsks, fireFaults, fireGlow, fireRoom, fireTouches, newFire, stepFire, type FireKind, type FireRow } from './fireLine.ts';
import { alone, askedOf, catches, copyOf, litAt, needs, ROAD, roadFaults, SHOW, wantOf, type LampStand } from './lampRoad.ts';
import type { FirePiece } from './pieces/firePiece.ts';
import { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { PHYS } from './physics.ts';
import type { RealPlay } from './realPlay.ts';
import { handFor, WHO, won, type Who } from '../../tools/difficulty/fireHands.ts';

const SETS = ['normal', 'easy'] as const, F = S94.floor, BLOCK = 2, CORDS = 3, SAYS = 4, RING = 5, STAIR = 6, SHOWS = 7, FIVE = 8, ROADS = { normal: stands94('normal'), easy: stands94('easy') };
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
  const s = STANDS_94[BLOCK], l = s.lamps[0], from = (y: number, kind: FireKind) => catches(l, s.floor, { kind, y, side: 1 });
  assert.deepEqual([from(s.floor, 'low'), from(s.floor, 'high'), from(s.floor - S94.stone, 'low'), from(s.floor - S94.stone, 'high')], [false, false, false, true]);
  for (const [y, lit] of [[s.floor, false], [s.floor - S94.stone, true]] as const) { const o = road('normal'); at(o, BLOCK, y === s.floor ? 1860 : 2055, y); if (lit) o.R.runs[BLOCK].under = true; for (let i = 0; i < 260; i++) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); } assert.equal(o.R.runs[BLOCK].done, lit, `from ${y}`); assert.equal(o.R.log.some((q) => q.what === 'under'), !lit, `${y}`); }
});
/** a hand that hops and ducks at random where they do what he did, and answers what comes: what it did there, and what came */
const mimic = (set: Set, k: number, seed: number, most = 5) => {
  const o = road(set); o.r.safe = true; at(o, k); if (STANDS_94[k].tells) o.R.runs[k].lit[0] = 0; /* (where they first do it, a tune of his begins once a lamp burns) */ o.r.frame({}); for (let i = 0; i < 60 && !o.R.ready; i++) o.r.frame({}); let x = seed * 7919, next = 12; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647, mine: Array<{ kind: FireKind; t: number }> = [], own = o.R.runs[k]; let act: FireKind | null = null, since = 99, hopped = -9;
  for (let i = 0; i < 700 && !own.queue.length && !o.R.fires.log.length; i++) {
    since++; if (mine.length < most && i >= next && o.r.p.grounded && since > 14) { act = rnd() < 0.5 ? 'low' : 'high'; since = 0; next = i + 26 + Math.floor(rnd() * 10); mine.push({ kind: act, t: o.r.t }); }
    o.r.frame({ press: act === 'low' && since === 0, jump: act === 'low' && since < 5, down: act === 'high' && since < 8 });
  }
  const n0 = mine.length; for (let i = 0; i < 700 && o.R.fires.log.filter((q) => q.what === 'glow').length < n0; i++) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3); if (a?.act === 'hop' && o.r.p.grounded) hopped = i; o.r.frame({ press: hopped === i, jump: i - hopped < 5, down: a?.act === 'duck' }); }
  return { mine, came: o.R.fires.log.filter((q) => q.what === 'glow').slice(0, n0) };
};
test('THEY DO WHAT HE DID: a hand that hops and ducks at random gets its own hops and ducks back, in its order, as far apart as it did them; never the same tune twice', () => {
  for (const set of SETS) for (const [k, most] of [[SAYS, 2], [FIVE, 5]] as const) {
    const apart = ROADS[set][k].apart ?? ROAD.apart;
    const tunes = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) {
      const { mine, came } = mimic(set, k, seed, most), word = (q: Array<{ kind: FireKind }>) => q.map((e) => e.kind).join(' '); assert.equal(mine.length, most); assert.equal(word(came), word(mine), `${set}, stand ${k + 1}, hand ${seed}`); tunes.add(word(mine));
      came.forEach((q, i) => { if (i) assert.ok(Math.abs(q.t - came[i - 1].t - Math.max(mine[i - 1].kind === 'low' ? ROAD.apart : apart, Math.min(ROAD.most, (mine[i].t - mine[i - 1].t) * (mine[i - 1].kind === 'low' ? 1 : apart / ROAD.apart)))) < 0.12, `${set}, stand ${k + 1}, hand ${seed}: ${(q.t - came[i - 1].t).toFixed(2)} for ${(mine[i].t - mine[i - 1].t).toFixed(2)}`); });
    }
    assert.ok(tunes.size >= (most === 2 ? 3 : 5), [...tunes].join('; '));
  }
});
test('nothing flies while he tries it out, and the light answers at once; one thing alone brings one; WHO DOES NOTHING IS ASKED, a hop, a duck, bigger each time, and nothing comes; asked three times, and any touch of his thumb will do', () => {
  const o = road('normal'); at(o, SAYS); for (let i = 0; i < 20; i++) o.r.frame({ press: i === 10, jump: i > 9 && i < 14 }); assert.equal(o.R.runs[SAYS].acts.length, 1); assert.equal(o.R.fires.log.length, 0); assert.deepEqual(o.R.heard, ['copies']);
  for (let i = 0; i < 60; i++) o.r.frame({}); assert.equal(o.R.fires.log.filter((q) => q.what === 'glow').length, 1);
  for (const set of SETS) {
    const q = road(set); at(q, SAYS); const own = q.R.runs[SAYS]; let n = 0, first = -1; const t0 = q.r.t, asked: string[] = [], bigs: number[] = []; while (n++ < 30 * 9) { q.r.frame({}); const a = askedOf(own, (q.R as unknown as { t: number }).t); if (a && asked.length < own.asked) { asked.push(a.kind); bigs.push(a.big); } if (first < 0 && own.asked) first = q.r.t - t0; }
    assert.equal(q.R.fires.log.length, 0, 'it never does it for him'); assert.ok(first > 0 && first < 2, `${set}: ${first}`); assert.deepEqual(asked.slice(0, 4), ['low', 'high', 'low', 'high']); assert.ok(bigs[2] > bigs[0]);
    q.r.frame({ punch: true }); for (let i = 0; i < 75; i++) q.r.frame({}); assert.ok(q.R.fires.log.length > 0, `${set}: he has touched it`);
  }
  // (before that a tap is a tap)
  { const q = road('normal'); at(q, SAYS); q.r.frame({}); q.r.frame({ punch: true }); for (let i = 0; i < 30; i++) q.r.frame({}); assert.equal(q.R.runs[SAYS].acts.length, 0); }
  // (what he does to get out of the way of one is no tune of his)
  { const d = road('normal'); d.r.safe = true; at(d, SAYS); does(d, 'low'); let n = 0; while (!d.R.fires.list.length && n++ < 90) d.r.frame({}); while (d.R.fires.list.length && n++ < 400) answers(d); assert.equal(d.R.runs[SAYS].acts.length, 0); }
  assert.deepEqual(copyOf([{ kind: 'high', t: 1 }, { kind: 'low', t: 1.1 }, { kind: 'high', t: 9 }], 5, 5).map((e) => +e.t.toFixed(2)), [5, 5.66, 6.96]);
});
/** what Dot has said */
const dotSays = (o: ReturnType<typeof road>) => { const out: string[] = [], c = (o.r.e as unknown as { callbacks: { onGuide?: (t: string) => void } }).callbacks, was = c.onGuide; c.onGuide = (t: string, ...a: unknown[]) => { if (t) out.push(t); (was as ((...q: unknown[]) => void) | undefined)?.(t, ...a); }; return out; };
test('THE FIRST PLACE WHERE THEY DO WHAT HE DID: his first hop or duck is answered alone, whatever he does in the beat after it; then one comes, from where the answer hangs, and it lights a lamp; only then has he a tune', () => {
  for (const set of SETS) for (const kind of ['low', 'high'] as const) {
    const o = road(set), s = STANDS_94[SAYS], own = o.R.runs[SAYS]; at(o, SAYS); for (let i = 0; i < 4; i++) o.r.frame({}); const t0 = o.r.t; assert.ok(alone(s, own)); does(o, kind); for (let i = 0; i < 6; i++) o.r.frame({}); does(o, 'low');
    assert.equal(own.acts.length, 1, 'the second is not his answer'); assert.equal(wantOf(s, own), null, 'nobody is asked for more in the beat'); let n = 0; while (!o.R.fires.list.length && n++ < 60) o.r.frame({});
    const q = o.R.fires.list[0], late = o.r.t - t0; assert.equal(o.R.fires.list.length, 1); assert.equal(q.spec.kind, kind); assert.equal(q.spec.from, o.R.end + ROAD.near, 'from where the answer hangs, upright and sideways'); assert.ok(late > ROAD.answer + ROAD.hop + 0.35 && late < 1.2, `the answer, a clear beat, and it comes: ${late.toFixed(2)}`);
    n = 0; o.r.safe = true; while (!own.lit.some((a) => a >= 0) && n++ < 200) answers(o); assert.ok(own.lit.some((a) => a >= 0)); assert.ok(!alone(s, own)); assert.ok(!o.R.heard.includes('told'), 'who has it needs no word');
  }
});
test('NO BUMP PUTS HIM OUT OF IT: from every place he can stand on at a stand, bumped again and again, somebody still answers him, and at last the lamps burn; walking away he is out of it', () => {
  let left = Infinity;
  for (const set of SETS) for (const [k, s] of ROADS[set].entries()) if (!s.on && !s.shows && !s.stream && !s.rounds && s.behind === undefined && s.lamps.every((l) => l.wick < 100)) for (let x = s.x0 + 2; x < s.edge - ROAD.hold; x += 24) {
    const o = road(set), own = o.R.runs[k]; o.r.safe = true; at(o, k, x); let n = 0, silent = 0, worst = 0; while (!own.done && n++ < 30 * 60) { if (s.copies) begins(o, k); o.r.frame({}); left = Math.min(left, o.r.p.x - s.x0); silent = o.R.fires.list.length || own.queue.length || own.acts.length || litAt(s, own) >= 0 ? 0 : silent + 1; worst = Math.max(worst, silent); }
    assert.ok(own.done, `${set}, stand ${k + 1}, from x ${x}: he stands at ${Math.round(o.r.p.x)} and nothing comes`); assert.ok(worst < 30 * 3, `${set}, stand ${k + 1}, from ${x}: ${(worst / 30).toFixed(1)} s without an answer`);
  }
  assert.ok(left < -60, `a bump does push him out over where it begins: ${Math.round(left)}`); assert.ok(left > -ROAD.reach + 80, `${Math.round(left)}`);
  // (READ-2's place: close to the lamps, bumped out, and he hops)
  { const o = road('easy'), own = o.R.runs[SAYS]; o.r.safe = true; at(o, SAYS, STANDS_94[SAYS].x0 + 2); for (let i = 0; i < 4; i++) o.r.frame({}); does(o, 'low'); let n = 0; while (!o.R.fires.log.some((q) => q.what === 'touch') && n++ < 200) o.r.frame({}); while (!o.r.p.grounded || o.R.fires.list.length) o.r.frame({}); assert.ok(o.r.p.x < STANDS_94[SAYS].x0); for (let i = 0; i < 6; i++) o.r.frame({}); does(o, 'low'); assert.equal(own.acts.length + own.queue.length, 1, 'it answers him there'); }
  { const o = road('normal'), s = STANDS_94[1]; at(o, 1); for (let i = 0; i < 3; i++) o.r.frame({}); o.R.fires.clear(); o.r.stand(s.x0 - ROAD.reach - 20, s.floor); const n = o.R.fires.log.length; for (let i = 0; i < 90; i++) o.r.frame({}); assert.equal(o.R.fires.log.length, n, 'he has walked away'); }
});
test('THE THIRD STAR: all seven lanterns on the run. A hand that has learned them, whether it answers early or late, lights them all in one run, both settings, and so does a child\'s on Easy; one that has him leaves its lantern dark, its petal in it, and there is no star; a road with no run says nothing of a star', () => {
  const run = (set: Set, pad: (o: ReturnType<typeof road>, n: number) => object) => { const o = road(set); o.r.safe = true; for (let i = 0; i <= RING; i++) { o.R.runs[i].done = true; o.R.runs[i].lit.fill(0); } o.r.stand(MEETS_94[0].at - 60, S94.low); let n = 0; while (o.r.p.x < 7300 && n++ < 900) { assert.equal(o.R.star, o.R.meetLit.every((a) => a >= 0)); o.r.frame(pad(o, n)); } for (let i = 0; i < 45; i++) o.r.frame({}); return o; };
  for (const set of SETS) for (const soon of [0.15, 0.2, 0.3, 0.4]) {
    let hop = -99, duck = -99; const o = run(set, ({ r, R }, n) => { const p = r.p, a = fireAsks(R.fires.list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, soon), step = Math.abs(p.y - S94.low) < 4 && RUN_94.x0 - p.x < 70 && p.x < RUN_94.x0; if ((a?.act === 'hop' || step) && p.grounded && n - hop > 10) hop = n; if (a?.act === 'duck') duck = n; const down = n - duck < 4; return { right: !down, down, press: hop === n, jump: n - hop < 6 }; });
    assert.ok(o.R.star, `${set}, ${soon} s before: ${o.R.meetLit.map((a) => +(a >= 0)).join('')}`);
  }
  { const hand = handFor('child'); assert.ok(run('easy', (o) => hand(o.r.e as never)).R.star); }
  const o = run('normal', () => ({ right: true })); assert.ok(o.R.fires.log.some((q) => q.what === 'touch')); assert.equal(o.R.meetLit[0], -1, 'dark'); assert.equal(o.R.star, false);
  assert.equal(new LampRoadPiece({ stands: [STANDS_94[0]], end: 9000 }).star, undefined);
});
test('the first fire he orders himself only bumps him; once a lamp burns there, one costs a heart, as everywhere on Normal', () => {
  for (const burns of [false, true]) { const o = road('normal'), own = o.R.runs[SAYS]; at(o, SAYS); if (burns) own.lit[0] = 0; for (let i = 0; i < 4; i++) o.r.frame({}); const hp = o.r.p.hp; does(o, 'low'); let n = 0; while (!o.R.fires.log.some((q) => q.what === 'touch') && n++ < 300) o.r.frame({}); for (let i = 0; i < 3; i++) o.r.frame({}); assert.ok(o.R.fires.log.some((q) => q.what === 'touch')); assert.equal(hp - o.r.p.hp, burns ? 1 : 0); }
});
test('DOT SAYS IT ONCE, if he stands there, or two came to nothing; and never at a place that does not ask for it', () => {
  for (const set of SETS) {
    const o = road(set), said = dotSays(o); at(o, SAYS); let n = 0; while (!said.length && n++ < 200) o.r.frame({}); assert.deepEqual(said, [WORDS_94.copies]); assert.ok(n / 30 > 2.5 && n / 30 < 4.6, `${set}: after ${(n / 30).toFixed(1)} s`); for (let i = 0; i < 300; i++) o.r.frame({}); assert.equal(said.length, 1);
    const q = road(set), heard = dotSays(q); at(q, SAYS); q.r.safe = true; for (let i = 0; i < 4; i++) q.r.frame({}); q.R.runs[SAYS].wasted = 1; for (let i = 0; i < 6; i++) q.r.frame({}); assert.equal(heard.length, 0); q.R.runs[SAYS].hits = 1; q.r.frame({}); assert.deepEqual(heard, [WORDS_94.copies]);
    if (set === 'easy') { const f = road(set), none = dotSays(f); at(f, FIVE); for (let i = 0; i < 240; i++) f.r.frame({}); assert.equal(none.length, 0); }
  }
  const bad = (more: Partial<LampStand>) => roadFaults({ stands: [{ ...STANDS_94[SAYS], floor: 1000, ...more }], end: 9000 }, [{ x0: 0, x1: 9000, y: 1000 }]).join(); assert.ok(!/what Dot says/.test(bad({}))); assert.match(bad({ tells: 'one two three four five six seven eight nine' }), /what Dot says/); assert.match(bad({ copies: undefined, throws: ['low'] }), /what Dot says/);
});
/** he answers what comes and stands still else */
const answers = (o: ReturnType<typeof road>) => { const p = o.r.p, a = fireAsks(o.R.fires.list, { x: p.x, y: p.y, vx: 0, grounded: p.grounded, ducking: p.ducking }, 0.3); o.r.frame({ press: a?.act === 'hop' && p.grounded, jump: a?.act === 'hop' || !p.grounded, down: a?.act === 'duck' }); };
test('two lamps side by side: from the ground he lights the long cord, its petal comes to him, and the way stays shut; from the stone the short one, and the way is open: he chooses', () => {
  for (const set of SETS) {
    const s = STANDS_94[CORDS], way = s.lamps.findIndex((l) => !l.petal), gift = s.lamps.findIndex((l) => l.petal), stone = 2785;
    const o = road(set); at(o, CORDS, 2660); let got = 0; const h = (o.R as unknown as { petals: unknown[] }).petals; let n = 0, seen = false; while (n++ < 260) { answers(o); if (h.length) seen = true; if (seen && !h.length) { got = 1; break; } }
    assert.ok(o.R.runs[CORDS].lit[gift] >= 0 && o.R.runs[CORDS].lit[way] < 0 && !o.R.runs[CORDS].done, set); assert.equal(got, 1, 'the petal is his'); assert.ok(o.R.end === s.edge);
    const q = road(set); at(q, CORDS, stone, s.floor - S94.stone); n = 0; while (!q.R.runs[CORDS].done && n++ < 260) answers(q); assert.ok(q.R.runs[CORDS].done && q.R.runs[CORDS].lit[gift] < 0, `${set}: from the stone`);
  }
  assert.match(roadFaults({ stands: [{ ...STANDS_94[CORDS], lamps: [STANDS_94[CORDS].lamps[1]] }], end: 9000 }, [{ x0: 0, x1: 9000, y: 1000 }]).join(), /opens the way/); assert.match(roadFaults({ stands: [{ ...STANDS_94[SAYS], floor: 1000, lamps: [{ x: 3442, up: 190, wick: 120 }] }], end: 9000 }, [{ x0: 0, x1: 9000, y: 1000 }]).join(), /a hop or a duck, lights/);
});
/** where they do what he does he begins: what it wants, once in a while */
const begins = (o: ReturnType<typeof road>, k: number) => { const r = o.R.runs[k]; if (o.R.ready && !o.R.fires.list.length && o.r.p.grounded && !r.queue.length) { const w = o.R.row.stands[k].copies ? wantOf(o.R.row.stands[k], r) : null; if (w) { does(o, w); for (let i = 0; i < 9; i++) o.r.frame({}); } } };
/** a thing he does now, once: a hop or a duck */
const does = (o: ReturnType<typeof road>, kind: FireKind) => { for (let i = 0; i < 9; i++) o.r.frame(kind === 'low' ? { press: i === 0, jump: i < 5 } : { down: true }); };
test('HE SAYS WHAT COMES: a hop brings a low one, and it gets into the small lantern; a duck brings a high one, and it reaches the tall lamp; the wrong one goes by; who does the same thing over and over is helped', () => {
  const [near, tall, far] = STANDS_94[SAYS].lamps; assert.deepEqual([near, tall, far].map((l) => needs(l, S94.low)), ['low', 'high', 'low']);
  const lights = (set: Set, acts: FireKind[]) => { const o = road(set); o.r.safe = true; at(o, SAYS); for (let i = 0; i < 6; i++) o.r.frame({}); for (const a of acts) { does(o, a); for (let i = 0; i < 22; i++) o.r.frame({}); } let n = 0; const want = acts.length; while (n++ < 260 && o.R.log.filter((q) => q.what === 'lamp').length < want && o.R.fires.log.filter((q) => q.what === 'end').length < want) answers(o); return o.R.runs[SAYS].lit.map((a) => a >= 0); };
  for (const set of SETS) { assert.deepEqual(lights(set, ['low']), [true, false, false], `${set}: one hop`); assert.deepEqual(lights(set, ['high']), [false, true, false], `${set}: one duck`); }
  // (only ever hops)
  for (const set of SETS) for (const how of ['hops'] as const) {
    const o = road(set); o.r.safe = true; at(o, SAYS); let n = 0, hop = -99; while (!o.R.runs[SAYS].done && n++ < 30 * 45) { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3), free = !o.R.fires.list.length && !o.R.runs[SAYS].queue.length; if (o.r.p.grounded && n - hop > 26 && (a?.act === 'hop' || (how === 'hops' && free))) hop = n; o.r.frame({ press: hop === n, jump: n - hop < 5, down: a?.act === 'duck' }); }
    assert.ok(o.R.runs[SAYS].done, `${set}, ${how}`);
  }
});
test('IT IS BEHIND HIM: his lamps go out one by one, up to his back; he is held on both sides; it leaps over him; one from behind lights a lamp before him, one from before him a lamp behind; two are at him together wherever he stands; all burning, his lamps burn again', () => {
  for (const set of SETS) {
    const s = ROADS[set][RING], o = road(set); at(o, RING, s.x0 - 60); (o.R as unknown as { shownEnd: number }).shownEnd = s.edge; /* (the light has long been here. He does not stand still before it: that begins it, NOBODY WAITS FOR NOTHING) */ const q = o.R as unknown as { dusk: number | null; ready: boolean; over: { back: boolean } }; let n = 0; const hp = o.r.p.hp;
    while ((q.dusk === null || !q.ready) && n++ < 90) { o.r.frame({ right: o.r.p.x < s.x0 + 100 }); if (q.dusk !== null) assert.ok(q.dusk <= s.behind! && q.dusk < o.r.p.x, 'it never comes over him'); assert.equal(o.R.fires.log.length, 0, 'nothing comes before it is dark behind him'); }
    assert.ok(q.ready && q.dusk === s.behind && q.over.back, `${set}: after ${n} steps`); assert.equal(o.R.heard.filter((e) => e === 'puff').length, 3, `${o.R.heard}`);
    for (let i = 0; i < 40; i++) o.r.frame({ left: true }); assert.ok(o.r.p.x >= s.behind!, `held on the left as well: ${o.r.p.x}`); const x = o.r.p.x;
    // (he stands off the middle: the two that come together are at him together all the same)
    const lit: number[] = []; n = 0; while (!o.R.runs[RING].done && n++ < 1400) { answers(o); o.R.runs[RING].lit.forEach((a, k) => { if (a >= 0 && !lit.includes(k)) lit.push(k); }); }
    assert.ok(o.R.runs[RING].done, set); assert.equal(o.r.p.hp, hp); assert.ok(Math.abs(o.r.p.x - x) < 30); assert.equal(o.R.fires.log.filter((e) => e.what === 'touch').length, 0); assert.equal(lit.length, s.lamps.length); assert.deepEqual(lit.slice(0, 2), [0, 1]); assert.ok(s.lamps[0].by && !s.lamps[1].by);
    const past = o.R.fires.log.filter((e) => e.what === 'past').map((e) => e.t); assert.equal(past.length, s.lamps.length); assert.ok(past[3] - past[2] < 0.2, `${set}: ${(past[3] - past[2]).toFixed(2)} s between the two`); if (set === 'normal') assert.ok(past[5] - past[4] > 0.6 && past[5] - past[4] < 1.3, `${(past[5] - past[4]).toFixed(2)}`);
    for (let i = 0; i < 40; i++) o.r.frame({}); assert.equal(q.dusk, null, 'it is light again behind him');
    const glow = o.R.fires.log.filter((e) => e.what === 'glow').map((e) => e.t); past.forEach((t, i) => assert.ok(t - glow[i] > FIRE.seen, `${set}: seen ${(t - glow[i]).toFixed(2)} s`));
  }
});
test('HE LOOKS WHERE IT COMES FROM, though his thumb holds right for ever at the end of the light (READ-1, 12-29: one after the other burst on his back, and he looked the other way): back from the first glow of one behind him till it is by, on to one before him, and back for a while where one had him; and from there, thumb held, he can answer them all; it is only how he is drawn', () => {
  for (const set of SETS) for (const k of [RING, FIVE]) for (const does of ['nothing', 'answers'] as const) {
    if (ROADS[set][k].behind === undefined) continue; /* (on Easy his tune comes from before him only) */ const o = road(set), s = ROADS[set][k], host = (o.r.e as unknown as { pieceHost: never }).pieceHost, q = o.R as unknown as { dusk: number | null; struck: number; t: number }; o.r.safe = true; at(o, k, s.edge - 40); (o.R as unknown as { shownEnd: number }).shownEnd = s.edge; let n = 0, back = 0, wrong = 0, on = 0, after = 0, looks = 0, hits = 0, hop = -99; const name = `${set}, stand ${k}, ${does}`;
    while (!o.R.runs[k].done && n++ < 30 * (does === 'answers' ? 45 : 14)) {
      const a = does === 'answers' ? fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3) : null, w = does === 'answers' && s.copies && o.R.ready && !o.R.fires.list.length && !o.R.runs[k].queue.length ? wantOf(s, o.R.runs[k]) : null; if (o.r.p.grounded && n - hop > 26 && (a?.act === 'hop' || w === 'low')) hop = n;
      o.r.frame({ right: true, press: hop === n, jump: n - hop < 5, down: a?.act === 'duck' || w === 'high' }); hits = o.R.fires.log.filter((e) => e.what === 'touch').length; if (q.dusk === null || n < 30 || Math.abs(o.r.p.vx) > 60) continue;
      const near = o.R.fires.list.filter((f) => f.phase !== 'gone' && !f.past && !f.hit && (o.r.p.x - f.x) * Math.sign(f.vx) >= 0), to = o.R.turnsTo(host); if (to === -1) looks++; if (near.length && near.every((f) => f.vx > 0)) { if (to === -1) back++; else wrong++; } if (near.length && near.every((f) => f.vx < 0)) { if (to === 1) on++; else wrong++; } if (!near.length && hits && q.struck > q.t - 0.8) { if (to === -1) after++; else wrong++; }
    }
    assert.equal(wrong, 0, name); if (does === 'answers') { assert.ok(o.R.runs[k].done && hits === 0, `${name}: ${hits} hits, ${(n / 30).toFixed(0)} s`); assert.ok((k === RING ? back : looks) > 15 && on > 15, `${name}: ${back} back, ${looks} in all, ${on} on`); } else if (k === RING) assert.ok(back > 60 && hits >= 2, `${name}: ${back} frames, ${hits} hits, ${after}`); assert.ok(o.r.p.x > s.edge - 170, `${name}: he stands near the end of the light: ${Math.round(o.r.p.x - s.edge)}`);
  }
});
test('his own tune, from both sides: it is at him in his own beat wherever he stands between the two darks', () => {
  for (const off of [30, 140, 250]) {
    const s = ROADS.normal[FIVE], o = road('normal'); o.r.safe = true; at(o, FIVE, s.x0 + 60); for (let i = 0; i < 60; i++) o.r.frame({ right: o.r.p.x < s.x0 + off - 4, left: o.r.p.x > s.x0 + off + 4 }); const x = o.r.p.x;
    let n = 0; for (const k of ['low', 'high', 'high', 'low', 'high'] as const) { does(o, k); for (let i = 0; i < 16; i++) o.r.frame({}); } let hop = -99; while (o.R.fires.log.filter((e) => e.what === 'past' || e.what === 'touch').length < 5 && n++ < 900) { const p = o.r.p, a = fireAsks(o.R.fires.list, { x: p.x, y: s.floor, vx: 0, grounded: true, ducking: p.ducking }, 0.3); if (a?.act === 'hop' && p.grounded && n - hop > 8) hop = n; o.r.frame({ press: hop === n, jump: n - hop < 5, down: a?.act === 'duck' }); }
    const t = o.R.fires.log.filter((e) => e.what === 'past' || e.what === 'touch').map((e) => e.t); assert.equal(t.length, 5); assert.ok(Math.abs(o.r.p.x - x) < 40); for (let i = 1; i < 5; i++) assert.ok(t[i] - t[i - 1] > s.apart! - 0.1, `at ${off}: ${(t[i] - t[i - 1]).toFixed(2)} s`);
    assert.equal(o.R.fires.log.filter((e) => e.what === 'touch').length, 0, `at ${off}: who answers each is not hit`);
  }
});
test('two together: which had him comes again, alone, and the other lamp stays lit', () => {
  const s = ROADS.normal[RING], o = road('normal'); at(o, RING, s.x0 + 110); o.r.safe = true; let n = 0; while (o.R.runs[RING].lit.filter((a) => a >= 0).length < 2 && n++ < 900) answers(o); let hop = -9;
  // (he hops for the first of the two only if it is one: here he stands, and both have him)
  while (o.R.fires.log.filter((e) => e.what === 'touch').length < 1 && n++ < 1600) o.r.frame({}); while (o.R.fires.list.length && n++ < 1700) o.r.frame({}); const had = o.R.runs[RING].lit.filter((a) => a >= 0).length, seen = o.R.fires.log.filter((e) => e.what === 'glow').length; assert.ok(had >= 2 && had < 4);
  while (o.R.fires.log.filter((e) => e.what === 'glow').length === seen && n++ < 1800) o.r.frame({}); o.r.frame({}); assert.equal(o.R.fires.log.filter((e) => e.what === 'glow').length - seen, 4 - had); void hop; hop = 0;
});
test('ON THE RUN: each he lets by lights its lantern, and its petal comes to him; one that has him costs him that lantern and no heart, and is no mark against him at the next stand; a second or more of warning', () => {
  for (const set of SETS) for (const how of ['answers', 'runs'] as const) {
    const o = road(set); for (let i = 0; i <= RING; i++) { o.R.runs[i].done = true; o.R.runs[i].lit.fill(0); } o.r.stand(4500, S94.low); const hp = o.r.p.hp; let n = 0, hop = -99; const glow: number[] = [];
    while (o.r.p.x < 7260 && n++ < 1100) { const p = o.r.p, a = fireAsks(o.R.fires.list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, 0.24), step = p.x > RUN_94.x0 - 70 && p.x < RUN_94.x0; if (p.grounded && n - hop > 12 && (step || (how === 'answers' && a?.act === 'hop'))) hop = n; o.r.frame({ right: !(how === 'answers' && a?.act === 'duck'), press: hop === n, jump: n - hop < 5, down: how === 'answers' && a?.act === 'duck' }); }
    for (const q of o.R.fires.log) if (q.what === 'glow') glow.push(q.t); else if (q.what === 'touch' || q.what === 'past') { const g = glow.shift()!; assert.ok(q.t - g >= FIRE.seen, `${(q.t - g).toFixed(2)} s`); }
    for (let i = 0; i < 60; i++) if (how === 'answers') answers(o); else o.r.frame({});
    const lit = o.R.meetLit.filter((a) => a >= 0).length, hits = o.R.fires.log.filter((q) => q.what === 'touch').length; assert.equal(o.r.p.hp, hp); assert.equal(o.R.runs[STAIR].hits, 0, `${set} ${how}: at the next stand`); assert.equal(lit + hits, MEETS_94.length, `${set} ${how}: ${lit} lit, ${hits} hits`); if (how === 'answers') assert.equal(hits, 0, set); else assert.ok(hits >= 3, `${hits}`);
    for (let i = 0; i < 60; i++) o.r.frame({});
    assert.equal((o.R as unknown as { petals: unknown[] }).petals.length, 0, 'every petal has come to him');
  }
});
test('THE STAIR: each step lights its own lamp and no other, in whichever order he likes', () => {
  const s = ROADS.easy[STAIR], ups = [0, 60, 120]; assert.deepEqual(ups.map((up) => s.lamps.map((l) => catches(l, s.floor, { kind: 'high', y: s.floor - up, side: 1 }))), [[true, false, false], [false, true, false], [false, false, true]]);
  for (const set of SETS) for (const order of [[2, 0, 1], [0, 1, 2]]) { const o = road(set); at(o, STAIR); for (const k of order) { o.r.stand(k === 0 ? s.x0 + 20 : k === 1 ? 7530 : 7640, s.floor - ups[k]); let n = 0; while (o.R.runs[STAIR].lit[k] < 0 && n++ < 330) answers(o); assert.ok(o.R.runs[STAIR].lit[k] >= 0, `${set}, step ${k + 1}`); } assert.equal(o.R.fires.log.filter((q) => q.what === 'touch').length, 0); }
});
test('UNDER FIRE, on Normal: on the step whose lamp is cold they come one every so often, two in the air at once; but NONE IS THROWN WHILE A STEP IS ASKED OF HIM, nor while he hops across to one: who does the right thing is never touched for it (a high one had him in the air there; the lead, 12-28); on Easy the next waits till this one has gone by; planted', () => {
  const s = ROADS.normal[STAIR], plays = (who: Who, set: Set, holds = true) => {
    const o = road(set), hand = handFor(who), asked: string[] = []; o.r.safe = true; at(o, STAIR, s.x0 + 4); if (!holds) (o.R as unknown as { climbing: () => void }).climbing = () => {}; let most = 0, n = 0, glows = 0, t0 = -1, close = Infinity;
    while (!o.R.runs[STAIR].done && n++ < 30 * 60) { const run = o.R.runs[STAIR], p = o.r.p, from = p.y, air = !p.grounded && Math.abs(p.vx) > 60, cold = s.lamps.filter((_, k) => run.lit[k] < 0), reach = cold.some((l) => (['low', 'high'] as const).some((kind) => catches(l, s.floor, { kind, y: from, side: 1 }))); o.r.frame(hand(o.r.e as never)); most = Math.max(most, o.R.fires.list.filter((q) => q.phase !== 'gone').length); const g = o.R.fires.log.filter((q) => q.what === 'glow'); if (g.length > glows) { glows = g.length; if (t0 >= 0) close = Math.min(close, g.at(-1)!.t - t0); t0 = g.at(-1)!.t; if (air) asked.push('in the air'); if (p.grounded && !reach && o.R.fires.list.filter((q) => q.phase !== 'gone').length > 1) asked.push('one more while a step is asked'); } }
    return { done: o.R.runs[STAIR].done, touched: o.R.fires.log.filter((q) => q.what === 'touch').length, most, asked, close };
  };
  let two = 0; for (const who of ['child', 'late', 'matt'] as const) { const q = plays(who, 'normal'); assert.ok(q.done, who); assert.deepEqual([q.touched, q.asked], [0, []], who); assert.ok(q.close > s.stream! - 0.06, `${who}: ${q.close}`); two = Math.max(two, q.most); const e = plays(who, 'easy'); assert.ok(e.done && e.most === 1, `Easy, ${who}: ${e.most}`); } assert.ok(two >= 2, 'it is under fire still');
  assert.ok((['child', 'late', 'matt'] as const).some((who) => { const q = plays(who, 'normal', false); return q.touched > 0 || q.asked.length > 0; }), 'planted');
});
test('THE STAIR NEVER LIGHTS ITSELF, on Normal: who stands still on its ground has a lamp for each heart (two was too dear: READ-2 and the lead, 12-28), and never the three for one', () => {
  const o = road('normal'); at(o, STAIR, 7470); const p = o.r.p, lit: number[] = []; let hits = 0, hp = p.hp, n = 0, was = 0; while (lit.length < 3 && n++ < 30 * 60) { o.r.frame({}); if (p.hp < hp) hits++; hp = p.hp = 5; o.r.died = false; const k = o.R.runs[STAIR].lit.filter((t) => t >= 0).length; if (k > was) { lit.push(hits); was = k; } }
  assert.equal(lit.length, 3, 'nobody is held for ever'); lit.forEach((h, i) => assert.ok(h >= i + 1 && h <= i + 2, `lamp ${i + 1} after ${h} hearts: ${lit}`));
});
test('THE LIGHT GOES FIRST: he does it after it, along with it or later, and it is glad and lights his lamp; the wrong thing, and it shows him again, bigger; twice wrong, and whatever he does then is right; who does nothing is shown it for ever, and the lamp waits for him; nothing ever has him', () => {
  const s = STANDS_94[SHOWS];
  for (const set of SETS) for (const how of ['after', 'late', 'nothing', 'wrong first', 'always wrong'] as const) {
    const s = ROADS[set][SHOWS], o = road(set); at(o, SHOWS); const hp = o.r.p.hp, q = o.R.runs[SHOWS].play; let n = 0, wait = 0, wrong = how === 'wrong first' || how === 'always wrong', most = 0, still = 0;
    while (!o.R.runs[SHOWS].done && n++ < 30 * (how === 'nothing' ? 20 : 70)) {
      const want = s.shows![Math.min(q.round, 2)][q.i]; wait = q.phase === 'waits' && o.r.p.grounded && !o.r.p.ducking ? wait + 1 : 0; still++;
      if (how !== 'nothing' && wait > (how === 'late' ? 45 : 6)) { does(o, wrong ? (want === 'low' ? 'high' : 'low') : want); wrong = how === 'always wrong'; wait = 0; still = 0; } else o.r.frame({}); most = Math.max(most, still);
    }
    if (how === 'nothing') { assert.equal(o.R.runs[SHOWS].lit.filter((a) => a >= 0).length, 0); assert.ok(q.tries >= 3); assert.equal(o.R.fires.log.length, 0); continue; }
    assert.ok(o.R.runs[SHOWS].done, `${set} ${how}`); assert.equal(o.r.p.hp, hp); assert.equal(o.R.fires.log.filter((e) => e.what === 'touch').length, 0); assert.equal(o.R.log.filter((e) => e.what === 'glad').length, s.lamps.length); assert.equal(o.R.heard.filter((e) => e === 'glad').length, 3); if (how === 'after') assert.ok(most / 30 < 4, `${set}: ${(most / 30).toFixed(1)} s`);
  }
  assert.match(roadFaults({ stands: [{ ...s, shows: [['low']] }], end: 19000 }, [{ x0: 0, x1: 19000, y: s.floor }]).join(), /a round for each lamp/);
});
test('up on the stone: none is on its way at his legs while he gets up, and up there the dark takes a breath first; a thumb that runs on is not waited for for ever', () => {
  for (const set of SETS) for (const k of [BLOCK, CORDS]) {
    const o = road(set), s = STANDS_94[k], x = k === BLOCK ? 2055 : 2785; at(o, k, s.x0 + 60); if (k === BLOCK) o.R.runs[BLOCK].under = true; let up = -1, glow = -1, hop = -9;
    for (let i = 0; i < 200 && glow < 0; i++) { const p = o.r.p, d = x - p.x; if (up < 0 && p.grounded && d < 115 && d > 30 && i - hop > 12) hop = i; o.r.frame({ right: d > 12, press: hop === i, jump: i - hop < 7 }); if (up < 0 && p.grounded && p.y < s.floor - 20) up = o.r.t; if (o.R.fires.log.length) glow = o.r.t; }
    assert.ok(up > 0 && glow - up >= ROAD.breath - 0.05 && glow - up < 2, `${set}, stand ${k + 1}: up at ${up.toFixed(2)}, the glow at ${glow.toFixed(2)}`);
  }
});
test('both ways up a coal is as long in sight: upright it sets off nearer and glows longer', () => {
  for (const set of SETS) { const t = (upright: boolean) => { const o = road(set); if (upright) Object.assign(o.r.e as object, { cssW: 390, cssH: 844 }); const slow = ROAD.speed * (set === 'easy' ? FIRE.easy : 1), far = upright ? ROAD.near : ROAD.far; return fireGlow(set === 'easy', upright ? { wait: (ROAD.far - ROAD.near) / slow } : {}) + far / slow; }; assert.ok(Math.abs(t(true) - t(false)) < 0.01); }
});
test('the last wick has caught: he and the light stay till it burns; after the five he sees all of them burning together, and only then the light goes on', () => {
  for (const k of [0, FIVE]) { const o = road('normal'); at(o, k); let lit = -1, open = -1, n = 0; while (open < 0 && n++ < 1200) { begins(o, k); answers(o); if (lit < 0 && litAt(STANDS_94[k], o.R.runs[k]) >= 0) lit = o.r.t; if (o.R.runs[k].done) open = o.r.t; } assert.ok(open - lit >= ROAD.burns + (k ? ROAD.row : 0) - 0.05 && open - lit < 2, `${k}: ${(open - lit).toFixed(2)}`); if (k) assert.ok(o.R.runs[k].lit.every((a) => a >= 0)); }
});
test('the high wick: from the floor one goes under it and it stays cold, and only then the light shows the stone; the five: each lamp lit, the light ends one step further on', () => {
  const o = road('normal'); at(o, BLOCK, 1880); const duck = () => { const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: true }); o.r.frame({ down: a?.act === 'duck' }); };
  const stone = level94Layout('normal').beats.flatMap((b) => b.floors ?? []).find((q) => q.thin === S94.stone)!;
  assert.ok(o.R.end < stone.x0, 'the stone lies in the dark'); let n = 0; while (!o.R.runs[BLOCK].under && n++ < 200) duck(); assert.ok(o.R.runs[BLOCK].under && o.R.runs[BLOCK].lit[0] < 0); assert.ok(o.R.end > stone.x1 + 30);
  const q = road('easy'); at(q, FIVE); const ends = [q.R.end]; n = 0; while (!q.R.runs[FIVE].done && n++ < 1500) { begins(q, FIVE); const a = fireAsks(q.R.fires.list, { x: q.r.p.x, y: q.r.p.y, vx: 0, grounded: q.r.p.grounded, ducking: q.r.p.ducking }, 0.3); q.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !q.r.p.grounded, down: a?.act === 'duck' }); if (q.R.end !== ends.at(-1)) ends.push(q.R.end); }
  assert.ok(q.R.runs[FIVE].done); assert.deepEqual(ends.slice(0, 5), ROADS.easy[FIVE].edges);
});
test("THE STONES HE HOPS ON are seen: World 9's own rock lies just over every small block of the painted level, in its own width; no two of the four on the ways are as wide; NO LOW COAL GOES THROUGH A WHOLE ONE, from any stand, from either side: those are tables, open under their capstone; planted: one with no picture, no block, or whole in a coal's way, is named", async () => {
  const { stonePlaces, stoneFaults } = await import('./roadStones.ts'), { coalWays, roadFaults } = await import('./lampRoad.ts'), { readFileSync } = await import('node:fs'), buf = readFileSync(new URL('../assets/w9/w9-stones.webp', import.meta.url)), x = buf.indexOf('VP8X'), size = [1 + buf.readUIntLE(x + 12, 3), 1 + buf.readUIntLE(x + 15, 3)]; for (const a of stonePlaces()) { assert.equal(a[3], 3 * (S94.stone + 16)); assert.ok(a[0] + a[2] <= size[0] && a[1] + a[3] <= size[1]); }
  // (and it is on the list of the painted toy's page: what is not is an empty pixel there, and its own check looks only at the first seconds; found by eye, 12-27)
  const list = /w94p: \/(.+?)\/, /.exec(readFileSync(new URL('../../tools/testlink/vite.testlink.config.ts', import.meta.url), 'utf8').split('TOY_PAINTED')[1])![1]; for (const n of ['ember', 'stones']) assert.ok(new RegExp(list).test(`/src/assets/w9/w9-${n}.webp`), n);
  for (const set of SETS) {
    const L = level94PaintLayout(set), floors = L.beats.flatMap((b) => b.floors ?? []), row = L.beats[0].lampRoad!, stones = row.stones!, small = floors.filter((f) => f.thin === S94.stone), ways = coalWays(row); assert.equal(small.length, 6); assert.deepEqual(stoneFaults(stones, floors, ways), []); assert.deepEqual(roadFaults(row, floors), []);
    for (const f of small) assert.ok(f.kit && stones.some((q) => q.x === f.x0 && q.x + q.w === f.x1), `a pale block at ${f.x0}`); assert.equal(new Set(stones.slice(2).map((q) => q.w)).size, 4); assert.match(stoneFaults([{ ...stones[2], w: 100 }], floors).join(), /no picture.*no picture.*no block|no picture.*no block/);
    // (the four on the ways, whole again as they were: each is named)
    const whole = stones.map(({ open: _, ...q }) => q), named = (l: string[]) => l.filter((q) => /through the middle/.test(q)).length; assert.equal(named(stoneFaults(whole, floors, ways)), 4); assert.equal(named(roadFaults({ ...row, stones: whole }, floors)), 4);
    assert.match(roadFaults(row, [...floors, { x0: 700, x1: 760, y: S94.floor - 60 }]).join(), /through the rock at x 700/);
  }
});
test("A TABLE'S NEAR LEG IS SOLID: a coal is drawn with a hole just where the leg stands, whole beside it and under the cap; every table has its two legs' outlines, and room for a coal between them; planted: with no table there is no hole", async () => {
  const { behindLegs, stoneLegs } = await import('./roadStones.ts'), { FIRE } = await import('./fireLine.ts'), T = level94PaintLayout('normal').beats[0].lampRoad!.stones!.filter((q) => q.open); assert.equal(T.length, 4);
  for (const q of T) {
    const legs = stoneLegs(q.w), subs: number[][][] = [], v = { x: q.x - 200, y: q.floor - 300, w: 500, h: 400 }; let drew = 0, inside = false, rule = '';
    const g = { save() {}, restore() { inside = false; }, beginPath() {}, rect: (x: number, y: number, w: number, h: number) => subs.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), moveTo: (x: number, y: number) => subs.push([[x, y]]), lineTo: (x: number, y: number) => subs.at(-1)!.push([x, y]), closePath() {}, clip: (r: string) => { rule = r; inside = true; } } as unknown as CanvasRenderingContext2D;
    behindLegs(g, T, v, () => { drew++; assert.ok(inside); }); assert.equal(drew, 1); assert.equal(rule, 'evenodd'); assert.equal(subs.length, 1 + 2 * T.filter((o) => o.x < v.x + v.w + 20 && o.x + o.w > v.x - 20).length);
    const seen = (x: number, y: number) => subs.reduce((n, p) => { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if (p[a][1] > y !== p[b][1] > y && x < ((p[b][0] - p[a][0]) * (y - p[a][1])) / (p[b][1] - p[a][1]) + p[a][0]) c = !c; return n + (c ? 1 : 0); }, 0) % 2 === 1, y = q.floor - FIRE.r;
    assert.equal(legs.length, 2); for (const leg of legs) { const xs = leg.map((p) => p[0]); assert.ok(!seen(q.x + (Math.min(...xs) + Math.max(...xs)) / 2, y)); assert.ok(Math.min(...xs) >= -2 && Math.max(...xs) <= q.w + 2); }
    assert.ok(seen(q.x + q.w / 2, y) && seen(q.x - 12, y) && seen(q.x + q.w + 12, y)); assert.ok(Math.min(...legs[1].map((p) => p[0])) - Math.max(...legs[0].map((p) => p[0])) >= 2 * FIRE.r);
    behindLegs(g, [{ ...q, open: undefined }], v, () => { drew++; assert.ok(!inside, 'a whole stone cuts nothing'); }); assert.equal(drew, 2);
  }
});
test('NOBODY WAITS FOR NOTHING: at every lamp of the road, both settings, whoever stops left of it, beside it or right of it, before the stand begins or in it, has something come, or ask him, within three seconds; and doing what is asked he lights them all from there, or a step on; who runs by before it begins nothing early; planted: not called, he stands there for ever', () => {
  const R0 = ROAD as { stood: number }, first = (o: ReturnType<typeof road>, k: number, most: number) => { let n = 0; while (n++ < most * 30) { o.r.frame({}); if (o.R.fires.list.length || o.R.runs[k].asked || o.R.runs[k].play.t >= 0) return n / 30; } return Infinity; };
  for (const set of SETS) for (const [k, s] of ROADS[set].entries()) if (!s.on) {
    const floors = level94Layout(set).beats.flatMap((b) => b.floors ?? []), spots = [...s.lamps.filter((l) => !l.by).filter((_, i, a) => !i || i === a.length - 1).flatMap((l) => [-80, 0, 39].map((d) => l.x + d)), s.x0 - 1, s.x0 + 5, ...(s.behind === undefined ? [] : [s.behind + 1, s.behind + 30, s.behind + 45])].filter((x) => floors.some((f) => f.y === s.floor && x > f.x0 + 20 && x < f.x1 - 20) && !floors.some((f) => f.y < s.floor && f.y > s.floor - 90 && x > f.x0 - 20 && x < f.x1 + 20));
    assert.ok(spots.length > 3, `${spots}`); for (const x of spots) {
      const o = road(set); o.r.safe = true; at(o, k, x); (o.R as unknown as { shownEnd: number }).shownEnd = o.R.end; const t = first(o, k, 5); assert.ok(t <= (s.copies ? 3.4 : 3), `${set}, stand ${k + 1}, stopped at ${Math.round(x)} (its lamps ${s.lamps.map((l) => l.x)}, it begins at ${s.x0}): ${t} s`);
    }
  }
  // (and from the wrong side of the lamp too it ends well: it flares, he is asked again, and is never held there)
  for (const set of SETS) for (const [k, s] of ROADS[set].entries()) if (!s.on && !s.copies && !s.shows && s.behind === undefined && !s.lamps.some((l) => l.wick > 0)) { const o = road(set); o.r.safe = true; at(o, k, s.lamps[0].x - 80); (o.R as unknown as { shownEnd: number }).shownEnd = o.R.end; let n = 0; while (!o.R.runs[k].done && n++ < 30 * 40) answers(o); assert.ok(o.R.runs[k].done, `${set}, stand ${k + 1}`); assert.ok(o.R.log.some((q) => q.what === 'flares' && q.stand === k)); }
  // (who runs on: it begins where it always did)
  { const o = road('normal'), s = ROADS.normal[1]; o.r.safe = true; at(o, 1, s.x0 - 170); (o.R as unknown as { shownEnd: number }).shownEnd = s.edge; let n = 0; while (o.r.p.x < s.x0 - 8) { assert.ok(n++ < 60); o.r.frame({ right: true }); assert.equal(o.R.fires.list.length, 0); assert.ok(!o.R.runs[1].called); } }
  const was = R0.stood; R0.stood = Infinity; try { const o = road('normal'); at(o, 1, 1259); assert.equal(first(o, 1, 14), Infinity); } finally { R0.stood = was; }
});
test('ONE MISTAKE COSTS ONE HEART on the stair: hit once, none has him again for a second and a half and more, though he only stands there; he blinks as long; and of the row the next sets off when he is on his feet', () => {
  const k = STANDS_94.findIndex((q) => q.stream), o = road('normal'), s = ROADS.normal[k]; at(o, k, s.x0 + 60); const hits: number[] = []; let hp = o.r.p.hp, n = 0; while (hits.length < 3 && n++ < 900) { o.r.frame({}); if (o.r.p.hp < hp) hits.push(o.r.t); hp = o.r.p.hp; if (hits.length && o.r.t - hits.at(-1)! < ROAD.calm - 0.1) assert.ok(o.r.p.invincibleTimer > 0, 'he blinks'); }
  assert.ok(hits.length >= 2, `${hits}`); for (let i = 1; i < hits.length; i++) assert.ok(hits[i] - hits[i - 1] > 2, `${(hits[i] - hits[i - 1]).toFixed(2)} s apart`); const out = o.R.fires.log.filter((q) => q.what === 'glow').map((q) => q.t).find((t) => t > hits[0])!; assert.ok(out - hits[0] >= ROAD.again - 0.05, `${(out - hits[0]).toFixed(2)}`);
});
test('nobody is held for ever: he only stands there, or only begins, and every coal has him; after two (three where a touch costs nothing) the next one leaps over him, and his lamp is lit; helped so at two stands running, after one; and who does the next by himself is as well trusted as ever', () => {
  const lasts = (o: ReturnType<typeof road>, k: number, s: LampStand) => { let n = 0; while (!o.R.runs[k].done && n++ < 30 * 70) { if (n % 40 === 0) begins(o, k); else o.r.frame({ left: o.r.p.x > s.x0 + 140, right: o.r.p.x < s.x0 + 50 }); } return o.R.fires.log.filter((q) => q.what === 'touch').length; };
  for (const set of SETS) for (const [k, s] of ROADS[set].entries()) if (!s.on && !s.shows && !s.rounds) { // (where it is behind him nothing plays itself: the test below)
    const o = road(set); o.r.safe = true; at(o, k); const n = lasts(o, k, s); assert.ok(o.R.runs[k].done, `${set}, stand ${k + 1}`); assert.ok(s.copies || s.lamps.length > 2 ? n >= ROAD.lets && n <= 9 : n === ROAD.lets + (s.teach ? 1 : 0), `${set}, stand ${k + 1}: ${n}`);
  }
  const o = road('normal'), h = o.R as unknown as { helped: number }; o.r.safe = true; h.helped = ROAD.tired; at(o, 1); assert.equal(lasts(o, 1, ROADS.normal[1]), ROAD.lets - 1 + 1); assert.equal(h.helped, ROAD.tired + 1);
  const q = road('normal'), g = q.R as unknown as { helped: number }; at(q, 1); g.helped = 1; let n = 0; while (!q.R.runs[1].done && n++ < 900) answers(q); assert.ok(q.R.runs[1].done); assert.equal(g.helped, 0);
});
test('THE TURN NEVER PLAYS ITSELF: a hand that never hops, or only ever ducks, does not get through it, on Normal to no lamp of those from before him; one leaps over him for two hits, its bowl flares and goes out, and he is asked again; on Easy a lamp of help counts, never two in a row', () => {
  for (const set of SETS) for (const how of ['stands', 'ducks'] as const) {
    const o = road(set), own = o.R.runs[RING]; o.r.safe = true; at(o, RING); for (let i = 0; i < 30 * 90; i++) o.r.frame({ down: how === 'ducks' && i % 40 < 25 });
    const lit = own.lit.filter((a) => a >= 0).length, n = (w: string) => o.R.log.filter((q) => q.what === w && q.stand === RING).length, hits = o.R.fires.log.filter((q) => q.what === 'touch').length;
    assert.ok(!own.done, `${set}, ${how}: it played itself`); assert.ok(lit <= (how === 'ducks' ? 3 : 1), `${set}, ${how}: ${lit} lamps`); /* (on Normal it was none at all. Since 12-29 one from behind that has him for the second time flies on to its lamp (the lead, after READ-1: ROAD.backs); what comes from before him still lights nothing by itself) */ if (set === 'normal') ROADS[set][RING].lamps.forEach((l, k) => assert.ok(l.by || own.lit[k] < 0 || how === 'ducks', `${how}: lamp ${k}, from before him`));
    if (how === 'stands') { assert.ok(n('flares') >= 4, `${n('flares')}`); assert.ok(hits >= 2 * (n('flares') + lit) - 1 && hits <= 2 * (n('flares') + lit) + 2, `${set}: ${hits} hits, ${n('flares')} times helped`); assert.equal(o.R.heard.filter((q) => q === 'flares').length, n('flares')); }
  }
  // (hit twice and helped, then he does it: every lamp is his own)
  const o = road('normal'), own = o.R.runs[RING]; o.r.safe = true; at(o, RING); let n = 0; while (!o.R.log.some((q) => q.what === 'flares') && n++ < 900) o.r.frame({}); assert.ok(ROADS.normal[RING].lamps.every((l, k) => l.by || own.lit[k] < 0)); while (!own.done && n++ < 2400) answers(o); assert.ok(own.done);
});
test('who has lost more than three hearts in the turn sees each one half a second longer before it comes, and only then', () => {
  for (const set of SETS) { const glow = (sore: number) => { const o = road(set); at(o, RING); o.R.runs[RING].sore = sore; let n = 0; while (!o.R.fires.list.some((q) => q.phase === 'fly') && n++ < 300) o.r.frame({}); const g = o.R.fires.log.find((q) => q.what === 'glow')!, out = o.R.fires.log.find((q) => q.what === 'out')!; return out.t - g.t; }; assert.ok(Math.abs(glow(ROAD.sore) - glow(0)) < 0.05); assert.ok(Math.abs(glow(ROAD.sore + 1) - glow(0) - ROAD.slower) < 0.07, set); }
  // (what bumps him costs nothing, and does not count; what costs a heart does)
  const o = road('normal'), own = o.R.runs[RING]; at(o, RING); let n = 0; while (own.hits < 1 && n++ < 400) o.r.frame({}); assert.equal(own.sore, 0); own.lit[0] = own.lit[1] = 0; o.R.fires.list.length = 0; const hp = o.r.p.hp; n = 0; while (own.sore < 1 && n++ < 600) o.r.frame({}); assert.ok(own.sore >= 1); o.r.frame({}); assert.ok(o.r.p.hp < hp);
});
test('HELP IS SEEN TO BE HELP: one that leaps over him never comes near him in the picture, whatever his thumb does and from whichever side; it is up early, well over his highest hop', () => {
  const pads: Record<string, (i: number) => object> = { stands: () => ({}), ducks: () => ({ down: true }) }; for (const at of [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40]) for (const held of [3, 14, 40]) pads[`hop at ${at}, ${held}`] = (i) => ({ press: i === at, jump: i >= at && i < at + held }); for (const at of [0, 12, 24]) { pads[`runs at it, ${at}`] = (i) => ({ right: i > at, press: i === at + 8, jump: i >= at + 8 && i < at + 20 }); pads[`runs away, ${at}`] = (i) => ({ left: i > at }); }
  for (const set of SETS) for (const kind of ['low', 'high'] as const) for (const side of [1, -1] as const) for (const [name, pad] of Object.entries(pads)) for (const speed of [ROAD.speed, SHOW.pace]) {
    const o = road(set); o.r.stand(760, S94.floor); o.R.runs[0].next = 1e9; o.R.runs[0].since = 0; o.r.frame({}); const q = o.R.fires.send({ kind, y: S94.floor, side: 1, from: 760 + side * 190, to: 760 - side * 400, speed, leaps: true }, o as never as Parameters<typeof o.R.fires.send>[1]); let over = Infinity, i = 0, high = 0;
    while (q.phase !== 'gone' && i < 200) { o.R.runs[0].next = 1e9; o.r.frame(q.phase === 'fly' ? pad(i) : {}); if (q.phase !== 'fly') continue; i++; const p = o.r.p; if (Math.abs(q.x - p.x) < FIRE.half + FIRE.r) { over = Math.min(over, p.y - FIRE.air - q.y); high = Math.max(high, S94.floor - q.y); } assert.ok(!fireTouches(q.x, q.y, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, q.spec), `${set} ${kind} ${side} ${name}: it is in him`); }
    assert.ok(i < 200, `${name}: it gets by`); if (over < Infinity) assert.ok(over >= FIRE.r + 18, `${set} ${kind} ${side} ${name}: ${Math.round(over)} px over his head`); if (name === 'stands') assert.ok(high >= 195, `${set} ${kind}: ${Math.round(high)} up`);
  }
});
test('THE PACE OF A FINALE: at the last arena, one thing at a time, 3 to 4 s from lamp to lamp', () => {
  for (const set of SETS) { const o = road(set); at(o, FIVE); let n = 0; const own = o.R.runs[FIVE]; while (!own.done && n++ < 1500) { if (!o.R.fires.list.some((q) => !q.past) && !own.acts.length) begins(o, FIVE); answers(o); } const lit = [...own.lit].sort((a, b) => a - b), gaps = lit.slice(1).map((a, i) => a - lit[i]); assert.ok(own.done); assert.ok(gaps.every((g) => g > 2 && g < 4.2), `${set}: ${gaps.map((g) => g.toFixed(1)).join(' ')}`); }
});
test('at the end of the light: a foot into the dark, back, and a look over his shoulder; the next time only the look; it is only how he is drawn, and a thumb that wants something else has him at once', () => {
  const o = road('normal'), edge = o.R as unknown as { edge: { t: number } }; at(o, 0, 700); o.R.runs[0].next = 1e9; o.R.runs[0].since = 0; const hold = () => { o.R.runs[0].next = 1e9; };
  let first = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) first++; } assert.ok(first > 62 && first < 72, `${first} steps`); assert.equal(o.r.p.x, STANDS_94[0].edge - ROAD.hold);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } let again = 0; for (let i = 0; i < 90; i++) { hold(); o.r.frame({ right: true }); if (edge.edge.t >= 0) again++; } assert.ok(again > 12 && again < 22, `${again} steps`);
  for (let i = 0; i < 12; i++) { hold(); o.r.frame({ left: true }); } for (let i = 0; i < 40 && edge.edge.t < 0; i++) { hold(); o.r.frame({ right: true }); } assert.ok(edge.edge.t >= 0); hold(); o.r.frame({ press: true, jump: true }); hold(); o.r.frame({ jump: true }); assert.ok(edge.edge.t < 0 && !o.r.p.grounded);
});
test('the whole sketch: three thumbs, late, a child\'s, one that never stops, at the door on both settings; no life lost, and he looks back once', () => {
  for (const set of SETS) for (const who of WHO) {
    const o = road(set), hand = handFor(who); let n = 0; while (!won(o.r.e as never) && n++ < 30 * 260) o.r.frame(hand(o.r.e as never));
    assert.ok(won(o.r.e as never), `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(o.r.t < (who === 'never' ? 200 : 160), `${o.r.t}`); assert.ok(o.r.p.hp > 0 && !o.r.died, `${set} ${who}`); assert.equal(o.R.log.filter((q) => q.what === 'back').length, 1);
  }
});
test('never one coal too many: the lamps lit, nothing is in the air behind him, and as many were let by as there are lamps', () => {
  for (const set of SETS) for (const k of [0, 1, BLOCK - 1, RING, FIVE]) {
    const o = road(set); at(o, k); let n = 0; while (!o.R.runs[k].done && n++ < 1500) { begins(o, k); const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded, ducking: o.r.p.ducking }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: a?.act === 'hop' || !o.r.p.grounded, down: a?.act === 'duck' }); }
    assert.ok(o.R.runs[k].done, `${set} ${k}`); assert.equal(o.R.fires.log.filter((q) => q.what === 'glow').length, ROADS[set][k].lamps.length + o.R.fires.log.filter((q) => q.what === 'touch').length, `${set}, stand ${k + 1}`);
    o.r.frame({}); assert.equal(o.R.fires.list.length, 0);
  }
});
test('put back in the middle of it: what is lit stays lit, no coal of before is in the air, and more come', () => {
  const o = road('normal'); at(o, FIVE); let n = 0; while (o.R.runs[FIVE].lit.filter((a) => a >= 0).length < 2 && n++ < 900) { begins(o, FIVE); const a = fireAsks(o.R.fires.list, { x: o.r.p.x, y: o.r.p.y, vx: 0, grounded: o.r.p.grounded }, 0.3); o.r.frame({ press: a?.act === 'hop', jump: true, down: a?.act === 'duck' }); }
  o.R.respawn(); assert.equal(o.R.fires.list.length, 0); assert.equal(o.R.runs[FIVE].lit.filter((a) => a >= 0).length, 2); for (let i = 0; i < 40; i++) o.r.frame({}); for (let i = 0; i < 9 && !o.R.fires.list.length; i++) { begins(o, FIVE); for (let k = 0; k < 40 && !o.R.fires.list.length; k++) o.r.frame({}); } assert.ok(o.R.fires.list.length >= 1);
});
test('a road that cannot run is refused, by name', () => {
  const floors = [{ x0: 0, x1: 2000, y: 1000 }], s = { x0: 500, edge: 800, floor: 1000, lamps: [{ x: 460, up: 190, wick: 0 }], throws: ['low' as const], every: 0.8 }, bad = (more: object) => roadFaults({ stands: [{ ...s, ...more }], end: 1500 }, floors).join();
  assert.equal(bad({}), ''); assert.match(bad({ floor: 900 }), /level floor/); assert.match(bad({ lamps: [{ x: 460, up: 260, wick: 140 }] }), /reaches the wick/); assert.match(bad({ edge: 600 }), /to stand on/); assert.match(bad({ lamps: [{ x: 700, up: 190, wick: 0 }] }), /in front of him/); assert.match(bad({ throws: [] }), /nothing is thrown/);
  const ring = ROADS.normal[RING], on = [{ x0: 3000, x1: 5400, y: 1060 }], bad2 = (more: object) => roadFaults({ stands: [{ ...ring, ...more }], end: 5400 }, on).join(); assert.equal(bad2({}), ''); assert.match(bad2({ behind: undefined }), /`behind`/); assert.match(bad2({ rounds: ring.rounds!.slice(1) }), /one thing for each lamp/); assert.match(bad2({ rounds: [...ring.rounds!.slice(0, 3), [{ kind: 'low' }, { kind: 'high' }]] }), /never at him together/); assert.match(bad2({ behind: 4000 }), /260 to 320/); assert.match(bad2({ behind: 4150 }), /nothing comes/);
  assert.ok(ROAD.speed < PHYS.maxRun); assert.ok(!fireTouches(0, 1000 - FIRE.high, { x: 0, y: 1000, vx: 0, grounded: true, ducking: true }));
});
