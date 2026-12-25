/** EVERY HOLE LETS THE HEAT IN (riseHeat.ts, pieces/risePiece.ts; 9-2, ENG-W5G): one hole a floor, one line throws, nobody shut in, nobody hurt; in the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { RISE_TOY, RISE_WAYS, riseLayout } from './direct/riseHarness.ts';
import { breakAt, breaks, linesOf, lineFor, newRise, noThree, openAt, overIt, RISE, riseFaults, riseYs, sectionOf, stepRise, type RiseRow } from './riseHeat.ts';
import type { RisePiece } from './pieces/risePiece.ts';

type Set = 'normal' | 'easy';
const play = (way = 'one', set: Set = 'normal') => { const r = chairToy(RISE_TOY, (s) => riseLayout(way, s), set), R = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'rise') as unknown as RisePiece, X = R.laid.row.x; return { r, R, X, mid: (c: number) => X + (c + 0.5) * RISE.w }; };
const wait = (r: RealPlay, s: number, pad = {}) => { for (let i = 0; i < s / DT; i++) r.frame(pad); };
const until = (r: RealPlay, s: number, fn: () => boolean, pad = {}) => { for (let i = 0; i < s / DT; i++) { if (fn()) return true; r.frame(pad); } return fn(); };
const row = (...floors: Array<[number, string]>): RiseRow => ({ x: 0, y: 1000, floors: floors.map(([up, cells]) => ({ up, cells })) });

test('the rule alone: one hole a floor, the old one shuts; two in line, and a third shuts the lowest; a high roof shuts as he is over it, a low one does not', () => {
  const w = row([135, 'ttt'], [135, 'ttt'], [320, 'ttt'], [135, 'ttt']), r = newRise(4);
  breakAt(r, 1, 0); breakAt(r, 1, 2);
  assert.deepEqual([r.holes[1], openAt(r, 1, 0), r.shuts.length], [2, true, 1], 'the old one still lets him through while it shuts');
  { const k = newRise(4); breakAt(k, 1, 0); breakAt(k, 1, 2); for (let t = 0; t < 1.5; t += DT) stepRise(k, DT, (f, c) => f === 1 && c === 0); assert.ok(k.holes[1] === 0 && k.shuts.some((q) => q.c === 2), 'the one he stays in is the hole'); }
  breakAt(r, 2, 2); assert.deepEqual(linesOf(r), [{ c: 2, top: 2, n: 2 }]);
  breakAt(r, 3, 2); noThree(r, riseYs(w), 900); assert.equal(r.holes[1], 2, 'under it still: his way up'); noThree(r, riseYs(w), 860); assert.deepEqual([r.holes, linesOf(r)], [[-1, -1, 2, 2, -1], [{ c: 2, top: 3, n: 2 }]]);
  assert.ok(!overIt(w, r, 2) && overIt(w, r, 3) && !openAt(r, 3, 2), 'and it bears him at once');
  assert.ok(breaks(w, 1, 0, false) && !breaks(w, 3, 0, false) && breaks(w, 3, 0, true));
  assert.deepEqual([sectionOf(w, 0), sectionOf(w, 2), sectionOf(w, 3)], [{ base: 0, roof: 3 }, { base: 0, roof: 3 }, { base: 3, roof: 4 }]);
  assert.equal(lineFor(row([135, 'ttt'], [135, 'tpt'], [320, 'ptt']), 3, 0), 2, 'thin in all three floors');
});
test('a shaft laid wrong says so: no way up, a storey neither low nor high, a high roof no line can stand under, two high ones too near, a cork in the wrong place; both toys are right', () => {
  const says = (r: RiseRow, what: RegExp) => assert.match(riseFaults(r).join('; '), what);
  says(row([135, 'ppp']), /no way up/); says(row([200, 'ttt']), /200 high/); says(row([135, 'tt']), /cells wide/);
  says(row([135, 'ttt'], [320, 'ttt']), /no two holes/); says(row([135, 'ttt'], [135, 'tpp'], [320, 'ppt']), /no two holes/); says(row([135, 'ttt'], [135, 'ttt'], [320, 'ttt'], [135, 'ttt'], [320, 'ttt']), /floor 5: high/);
  says({ ...row([135, 'ttt'], [135, 'ttt'], [320, 'ttt']), cats: [1] }, /cork on floor 1/); says(row([135, 'ttt'], [135, 'ttt'], [320, 'kpp'], [135, 'ttt']), /k is the last/);
  for (const floors of Object.values(RISE_WAYS)) assert.deepEqual(riseFaults({ x: 0, y: 0, floors }), []);
});
test('a knock opens a low crust at once, from everywhere under it; a high one never, with one hop or two, still or running, from the floor or out of one hole\'s heat; both settings', () => {
  for (const set of ['normal', 'easy'] as const) {
    { const { r, R, mid } = play('one', set); r.stand(mid(1), R.ys[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); assert.ok(until(r, 0.3, () => R.run.holes[1] === 1)); }
    const { r, R, X } = play('one', set);
    for (let x = X + 24; x < X + 400; x += 47) for (let k = 3; k < 14; k++) for (const d of [0, 1]) { r.stand(x, R.ys[2]); wait(r, 0.2); r.frame({ press: true, jump: true, right: !!d }); for (let i = 1; i < 26; i++) r.frame({ jump: true, press: i === k, right: !!d }); assert.equal(R.run.holes[3], -1, `${set}: from ${x - X}, second hop at ${k}`); }
    // (floated: with the second hop at any time)
    for (let k = 1; k < 40; k += 2) { breakAt(R.run, 2, 1); R.run.since = 9; r.stand(X + 1.5 * RISE.w, R.ys[2] - 2); for (let i = 0; i < 44; i++) r.frame({ jump: i >= k, press: i === k || i === k + 6 }); assert.equal(R.run.holes[3], -1, `${set}: out of the heat, hop at ${k}`); }
  }
});
test('his own hole floats him to the next crust, in line with it; the line throws him through a roof he could never knock, thumb on the glass or off; he stands on it, and it has shut behind him', () => {
  for (const set of ['normal', 'easy'] as const) for (const held of [false, true]) {
    const { r, R, mid } = play('one', set);
    r.stand(mid(1), R.ys[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); wait(r, 2);
    r.stand(mid(2), R.ys[1]); assert.ok(until(r, 3, () => R.run.holes[2] === 1, { left: true }), 'his head has opened it');
    r.stand(mid(2), R.ys[1]); wait(r, 1.4);
    assert.ok(until(r, 2, () => R.thrown, { left: true, jump: held }), 'the line has him');
    assert.ok(until(r, 2, () => r.p.y < R.ys[3] - 4, { jump: held }), `${set}: through it`);
    assert.ok(until(r, 2, () => r.p.grounded, {}) && Math.abs(r.p.y - R.ys[3]) < 2, `he stands on it, thumb off: ${Math.round(R.ys[3] - r.p.y)}`);
    assert.equal(r.p.hp, r.p.maxHp ?? r.p.hp);
  }
});
test('under a high roof one hole\'s heat lifts him, gives out and lets him down through it: nobody is shut in up there', () => {
  const { r, R, mid } = play('one');
  breakAt(R.run, 1, 0); breakAt(R.run, 2, 1); R.run.since = 9;
  r.stand(mid(1), R.ys[2] - 2);
  assert.ok(until(r, 4, () => r.p.grounded && Math.abs(r.p.y - R.ys[1]) < 2), 'on the floor under it, where he can put it right');
});
test('what is drawn is true: whoever walks into a chimney from the floor under it is thrown; who stands under one hole is not taken; and a line under plain rock lets him go, he is not thrown at it again where he lands', () => {
  { const { r, R, mid } = play('one'); breakAt(R.run, 1, 1); breakAt(R.run, 2, 1); R.run.since = 9; r.stand(mid(0), R.ys[0]); wait(r, 0.2); assert.ok(until(r, 2, () => R.thrown, { right: true })); assert.ok(until(r, 3, () => r.p.y < R.ys[3])); }
  { const { r, R, mid } = play('one'); breakAt(R.run, 1, 1); R.run.since = 9; r.stand(mid(1), R.ys[0]); wait(r, 3); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2, 'standing still takes nobody up'); }
  const { r, R, mid } = play('all'); breakAt(R.run, 4, 0); breakAt(R.run, 5, 0); R.run.since = 9; r.stand(mid(0), R.ys[5] - 2);
  assert.ok(until(r, 4, () => r.p.grounded && Math.abs(r.p.y - R.ys[3]) < 2), 'down on the floor under his line');
  wait(r, 1); assert.ok(r.p.grounded, 'and he has a second to walk off');
});
test('the cork goes fast in the very hole he hangs in, right at a wall: it waits for him or lifts him on its back; he is never put in the wall, where he fell past every floor', () => {
  let was = 0;
  for (const c of [0, 2]) for (let deep = 0; deep < 60; deep += 4) for (const off of [-34, -12, 12, 34]) {
    const { r, R, X, mid } = play('all'), Y = R.ys[8];
    breakAt(R.run, 7, c); breakAt(R.run, 8, c); r.stand(mid(1), R.ys[7]); assert.ok(until(r, 3, () => R.cat.phase === 'comes' && R.cat.t > RISE.comes - 0.05));
    // (there he hangs, his feet so far under the hole's edge, as it comes)
    for (let i = 0; i < 6; i++) { if (R.cat.phase === 'comes') { r.p.x = mid(c) + off; r.p.y = Y + deep; r.p.vy = 0; r.p.vx = 0; } r.frame({}); if (R.cat.phase === 'stuck') was++; assert.ok(r.p.x > X + 18 && r.p.x < X + 402, `column ${c}, ${deep} deep, ${off}: x ${Math.round(r.p.x - X)}`); }
  }
  assert.ok(was > 20, 'it did go fast with him there');
});
test('three lifts that fall short, and two holes open in one line by themselves', () => {
  const { r, R, mid } = play('one');
  breakAt(R.run, 1, 0); breakAt(R.run, 2, 1); R.run.since = 9;
  for (let i = 0; i < 3; i++) { r.stand(mid(1), R.ys[2] - 2); wait(r, 0.5); r.stand(mid(2), R.ys[2]); wait(r, 0.2); }
  wait(r, 1.5);
  assert.ok(R.log.some((q) => q.what === 'kind') && R.run.holes[1] === R.run.holes[2], `${R.run.holes}`);
});
test('the floor round a hole that blows gets hot, time and never a heart; the next floor is cool', () => {
  const { r, R, mid } = play('one'), hp = r.p.hp;
  breakAt(R.run, 1, 0); R.run.since = 9; r.stand(mid(1), R.ys[1]);
  assert.ok(until(r, 9, () => R.log.some((q) => q.what === 'sits')), 'who stays, sits down in the end');
  assert.equal(r.p.hp, hp);
  r.stand(mid(1), R.ys[0]); wait(r, 0.2); assert.equal(R.heat.heat, 0);
});
test('the cork comes up the first line under his roof, holds it shut, and pops through that roof; under the last floor he bumps his head and stays', () => {
  const { r, R, mid } = play('all');
  breakAt(R.run, 7, 2); breakAt(R.run, 8, 2); r.stand(mid(0), R.ys[8]);
  assert.ok(until(r, 3, () => R.cat.phase === 'stuck')); assert.ok(!R.laid.ids[7].some((_, c) => c === 2 && r.platforms.find((q) => q.id === R.laid.ids[7][2].mid)!.broken), 'he bears whoever stands on him');
  assert.ok(until(r, 5, () => R.cat.phase === 'sits') && R.run.holes[9] === 2, 'the roof is open');
  assert.ok(Math.abs(R.cat.y - R.ys[9]) < 2);
});
test('the last floor: thrown at it he only cracks it; the ring lies down on it, the heat lifts both, and he comes out over it and stands there', () => {
  const { r, R, mid } = play('all'), top = R.ys.length - 1;
  R.cat.phase = 'sits'; (R as unknown as { nth: number }).nth = 9;
  breakAt(R.run, top - 2, 0); breakAt(R.run, top - 1, 0); R.run.since = 9;
  r.stand(mid(0), R.ys[top - 1] - 2);
  assert.ok(until(r, 3, () => R.end?.phase === 'crack') && R.run.holes[top] === -1);
  assert.ok(until(r, 12, () => R.out, { left: r.p.x > mid(0) + 10 }), JSON.stringify(R.end));
  assert.ok(until(r, 4, () => r.p.grounded) && Math.abs(r.p.y - R.ys[top]) < 2, 'on top of it all');
});

/** a hand that sees nothing: to and fro, a flick now and then, one hop or two, its thumb off the glass again at once */
function blind(way: string, set: Set, seed: number, cap: number) {
  const { r, R, X } = play(way, set), W = R.laid.row.floors[0].cells.length * RISE.w, top = R.ys.length - 1, hp = r.p.hp;
  let a = seed * 7919, t = 0, dir = 1, till = 0, jumps: number[] = [], most = 0;
  const q = () => { a = (a + 0x6d2b79f5) | 0; let k = Math.imul(a ^ (a >>> 15), 1 | a); k = (k + Math.imul(k ^ (k >>> 7), 61 | k)) ^ k; return ((k ^ (k >>> 14)) >>> 0) / 4294967296; };
  r.stand(X + 60, R.ys[0]);
  for (; t < cap && !(r.p.grounded && Math.abs(r.p.y - R.ys[top]) < 4); t += DT) {
    if (t >= till) { const u = q(); dir = u < 0.38 ? 1 : u < 0.76 ? -1 : 0; till = t + 0.3 + q() * 0.7; if (q() < 0.62) { jumps = [t + q() * 0.2]; if (q() < 0.6) jumps.push(jumps[0] + 0.18 + q() * 0.25); } }
    const press = jumps.length > 0 && t >= jumps[0]; if (press) jumps.shift();
    if (r.p.x < X + 24) dir = 1; if (r.p.x > X + W + 40) dir = -1;
    r.frame({ right: dir > 0, left: dir < 0, press, jump: press });
  }
  for (const e of R.log) if (e.what === 'fell') most = Math.max(most, e.c);
  return { t, up: r.p.grounded && Math.abs(r.p.y - R.ys[top]) < 4, most, hurt: hp - r.p.hp };
}
test('NOBODY IS STUCK: hands that see nothing all come out at the top, one chimney and the whole shaft, both settings; none falls more than two floors, none is hurt', () => {
  for (const [way, set, n, cap] of [['one', 'normal', 20, 240], ['all', 'normal', 12, 300], ['all', 'easy', 6, 300]] as const) for (let seed = 1; seed <= n; seed++) {
    const b = blind(way, set, seed, cap);
    assert.ok(b.up && b.most <= 2 && b.hurt === 0, `${way}, ${set}, hand ${seed}: ${JSON.stringify(b)}`);
  }
});
