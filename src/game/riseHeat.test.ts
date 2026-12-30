/** EVERY HOLE LETS THE HEAT IN (riseHeat.ts, pieces/risePiece.ts; 9-2, ENG-W5G): one hole a floor, one line throws, nobody shut in, nobody hurt; in the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { RISE_TOY, RISE_WAYS, riseLayout } from './direct/riseHarness.ts';
import { ASK, COPY, FIRST, fullOf, BREATH, breathAt, FLARE, noMiddle, SLIP, HEAL, hiddenIn, WALL_W, breakAt, breaks, linesOf, lineFor, newRise, noThree, openAt, overIt, RISE, riseFaults, riseYs, sectionOf, stepRise, type RiseRow } from './riseHeat.ts';
import { drawGlow, drawHeat } from './riseArt.ts';
import type { RisePiece } from './pieces/risePiece.ts';

type Set = 'normal' | 'easy';
/** `shown`: he has had the look up at each high roof (it holds the world 1.8 s, held sideways; its own test below); the blind hands get it as a player does */
const play = (way = 'one', set: Set = 'normal', shown = true) => { const r = chairToy(RISE_TOY, (s) => riseLayout(way, s), set), R = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'rise') as unknown as RisePiece, X = R.laid.row.x; if (shown) R.ys.forEach((_, f) => (R as unknown as { looked: globalThis.Set<number> }).looked.add(f)); return { r, R, X, mid: (c: number) => X + (c + 0.5) * RISE.w }; };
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
  for (const way of Object.keys(RISE_WAYS)) assert.deepEqual(riseFaults(riseLayout(way).beats[0].rises![0]), [], way);
});
/** (its help counts his tries: these are none) */
const calm = (R: RisePiece) => { (R as unknown as { short: number }).short = 0; };
test('a knock opens a low crust at once, from everywhere under it; a high one never, with one hop or two, still or running, from the floor or out of one hole\'s heat; both settings', () => {
  for (const set of ['normal', 'easy'] as const) {
    { const { r, R, mid } = play('one', set); r.stand(mid(1), R.ys[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); assert.ok(until(r, 0.3, () => R.run.holes[1] === 1)); }
    const { r, R, X } = play('one', set);
    for (let x = X + 24; x < X + 400; x += 47) for (let k = 3; k < 14; k++) for (const d of [0, 1]) { calm(R); r.stand(x, R.ys[2]); wait(r, 0.2); r.frame({ press: true, jump: true, right: !!d }); for (let i = 1; i < 26; i++) r.frame({ jump: true, press: i === k, right: !!d }); assert.equal(R.run.holes[3], -1, `${set}: from ${x - X}, second hop at ${k}`); }
    // (floated: with the second hop at any time)
    for (let k = 1; k < 40; k += 2) { calm(R); breakAt(R.run, 2, 1); R.run.since = 9; r.stand(X + 1.5 * RISE.w, R.ys[2] - 2); for (let i = 0; i < 44; i++) r.frame({ jump: i >= k, press: i === k || i === k + 6 }); assert.equal(R.run.holes[3], -1, `${set}: out of the heat, hop at ${k}`); }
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
test('a cheer is never taken back: whoever bursts through a high roof lands on it, from anywhere in the line, thumb still, held or pushing to a side, and does not break the low crust over it', () => {
  const bad: string[] = []; let n = 0;
  for (const set of ['normal', 'easy'] as const) for (const c of [0, 1, 2]) for (let off = -36; off <= 36; off += 9) for (const pad of [{}, { jump: true }, { left: true }, { right: true }]) for (const lift of [2, 11]) {
    const { r, R, mid } = play('all', set); breakAt(R.run, 1, c); breakAt(R.run, 2, c); R.run.since = 9; r.stand(mid(c) + off, R.ys[1] - lift);
    if (!until(r, 3, () => R.log.some((q) => q.what === 'cheer'))) continue; n++;
    until(r, 1.6, () => r.p.grounded, pad);
    if (!r.p.grounded || Math.abs(r.p.y - R.ys[3]) > 2 || R.run.holes[4] >= 0) bad.push(`${set} ${c} ${off} ${JSON.stringify(pad)} ${lift}: ${Math.round(R.ys[3] - r.p.y)} over it, crust ${R.run.holes[4]}`);
  }
  assert.ok(n > 150, `${n} bursts`); assert.deepEqual(bad.slice(0, 6), [], `${bad.length} of ${n}`);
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
test('THE CORK AND HE NEVER WAIT FOR EACH OTHER: wherever he stands still on the two floors under it, the rim of its hole too, it comes, sticks and pops; it shoulders him aside, and never into a wall', () => {
  for (const set of ['normal', 'easy'] as const) for (const c of [0, 1, 2]) for (const f of [6, 7]) for (let d = -140; d <= 140; d += 14) {
    const { r, R, mid, X } = play('level', set), x = mid(c) + d; if (x < X + 20 || x > X + 400) continue; R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; r.stand(x, R.ys[f]); r.frame({}); breakAt(R.run, 7, c); breakAt(R.run, 8, c);
    assert.ok(until(r, 7, () => R.cat.phase === 'sits'), `${set}: hole ${c}, floor ${f}, ${d} px off: ${R.cat.phase}`); assert.ok(r.p.x > X + 10 && r.p.x < X + 410);
  }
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
test('THE FIRST ANSWER: after his first hole he stands and looks, never longer than 2.05 s; theirs lies down before his feet, in the shaft, wherever he knocked and whichever way he looked; the heat comes after; and never again', () => {
  for (const c of [0, 1, 2]) for (const d of [1, -1] as const) {
    const { r, R, X, mid } = play('one'); r.stand(mid(c), R.ys[0]); wait(r, 0.3); r.p.facing = d; r.frame({ press: true, jump: true });
    assert.ok(until(r, 1.5, () => !!R.first && R.first.t > 0), 'down again, he looks'); const x = r.p.x; let held = 0;
    for (; R.stops() && held < 5; held += DT) { r.frame({ right: true }); if (R.first!.t < FIRST.comes - 0.05) assert.equal(R.run.since, 0, 'one thing at a time'); }
    const q = R.first!, far = (q.at - r.p.x) * r.p.facing;
    assert.ok(held > 1.6 && held <= 2.05, `held ${held.toFixed(2)} s`); assert.ok(Math.abs(q.at - x) > 40 && Math.abs(q.at - x) < 110 && far > 95, `column ${c}, looking ${d}: ${Math.round(far)} before him`);
    assert.ok(q.at > X + 78 && q.at < X + 342 && R.log.filter((k) => k.what === 'answer').length === 1);
    const t = q.t; breakAt(R.run, 2, 1); r.stand(mid(1), R.ys[1]); wait(r, 1); assert.ok(R.first === q && q.t > t && !R.stops(), 'once');
  }
});
test('petals ride only in a chimney that goes through its roof, once for each roof; one hole has none, a line under plain rock has none', () => {
  { const { r, R, mid } = play('one'); breakAt(R.run, 1, 1); R.run.since = 9; r.stand(mid(0), R.ys[0]); wait(r, 0.5); assert.equal(R.gifts, null, 'one hole'); }
  { const { r, R, mid } = play('all'); breakAt(R.run, 4, 0); breakAt(R.run, 5, 0); R.run.since = 9; r.stand(mid(2), R.ys[3]); wait(r, 0.5); assert.equal(R.laid.row.floors[5].cells[0], 'p'); assert.equal(R.gifts, null, 'plain rock over it'); }
  const { r, R, mid } = play('one'); const line = (c: number) => { breakAt(R.run, 1, c); breakAt(R.run, 2, c); R.run.since = 9; r.stand(mid(c ? 0 : 2), R.ys[0]); wait(r, 0.3); };
  line(1); assert.equal(R.gifts?.at.length, 7); assert.ok(until(r, 3, () => r.p.y < R.ys[3], { right: true }));
  const had = R.log.filter((q) => q.what === 'petal').length; assert.ok(had >= 5, `he has them as he flies: ${had}`);
  for (const c of [1, 0]) { wait(r, 1); line(c); assert.ok(linesOf(R.run).some((q) => q.n > 1 && q.c === c)); assert.ok(R.gifts === null || R.gifts.at.some((q) => q.had), `not laid out again, column ${c}`); }
});
test('once he is out nothing throws him again, from whichever floor under it the ring took him; and the ocelot comes up after him, sits down in the hole he hated, and waves', () => {
  for (const from of [3, 2, 1]) {
    const { r, R, mid } = play('all'), top = R.ys.length - 1, Y = R.ys[top];
    R.cat.phase = 'sits'; (R as unknown as { nth: number }).nth = 9; breakAt(R.run, top - 2, 0); breakAt(R.run, top - 1, 0); R.run.since = 9; r.stand(mid(0), R.ys[top - 1] - 2);
    assert.ok(until(r, 3, () => R.end?.phase === 'crack')); r.stand(mid(2), R.ys[top - from]); wait(r, 0.2);
    assert.ok(until(r, 12, () => R.end?.phase === 'lifts')); breakAt(R.run, top - 2, 0); breakAt(R.run, top - 1, 0); r.stand(mid(0), R.ys[top - from]);
    assert.ok(until(r, 6, () => R.out), `out, from ${from} under`);
    let high = 0, held = 0; for (let i = 0; i < 6 / DT; i++) { r.frame({}); if (R.stops()) held += DT; high = Math.max(high, Y - r.p.y); }
    assert.ok(high < RISE.out + 30, `from ${from} under it he goes ${Math.round(high)} over the roof, the ring lifts him ${RISE.out}`);
    assert.ok(r.p.grounded && Math.abs(r.p.y - Y) < 2, 'and stands on it'); assert.equal(R.cat.phase, 'waves'); assert.ok(Math.abs(R.cat.y - Y - 26) < 1, 'in it, as when he was stuck'); assert.equal(R.cat.x, mid(0));
    assert.ok(held > 0.5 && held < 2 && r.p.facing === -1 && !R.stops(), `he watches it, ${held.toFixed(2)} s, and is free again`);
  }
});
test('held sideways he is shown each high roof once, as he first stands under it, before he can make a hole; the world waits under 2 s, and the picture is back on him', () => {
  const { r, R, mid } = play('all', 'normal', false), looks = () => (r.e as unknown as { travelLook: unknown }).travelLook, cam = () => (r.e as unknown as { camera: { y: number; viewportHeight: number } }).camera;
  delete (r.e as unknown as { updateCamera?: unknown }).updateCamera; // (the real one: the headless engine stands still)
  const said: number[] = [];
  for (const f of [...R.ys.keys(), 0, 3]) {
    r.stand(mid(1), R.ys[f]); let held = 0, seen = false; const roof = sectionOf(R.laid.row, Math.min(f, R.ys.length - 2)).roof;
    for (let i = 0; i < 4 / DT; i++) { r.frame({}); if (looks()) { held += DT; seen ||= cam().y + HUD_BAND.land / (r.e as unknown as { zoom: number }).zoom < R.ys[roof] - 6; /* (clear of the hearts and the bar) */ } }
    if (held > 0) { said.push(f); assert.ok(held < 2 && seen, `floor ${f}: ${held.toFixed(2)} s, seen ${seen}`); }
    assert.ok(r.p.y > cam().y + 40 && r.p.y <= cam().y + cam().viewportHeight, `floor ${f}: he is in the picture again: ${Math.round(r.p.y - cam().y)} of ${Math.round(cam().viewportHeight)}`);
  }
  assert.deepEqual(said, [0, 3, 6, 9], 'once each');
});
test('A FLICK IS NEVER LOST: made while the picture is up at the roof it is done on the next frame, whole, the way it leaned, and the picture hurries home behind him; at the first answer and at the end it is done at once, and he is free', () => {
  type Eng = { travelLook: { t: number } | null };
  const flick = (r: RealPlay, inp: ReturnType<RealPlay['useRealInput']>, lean: -1 | 0 | 1) => { inp.triggerTouchUp(lean, undefined, lean); r.frame({}); inp.releaseTouchUp(); };
  const rise = (r: RealPlay, floor: number, s: number) => { let up = 0, v = r.p.vy; const x0 = r.p.x; for (let i = 0; i < s / DT; i++) { r.frame({}); up = Math.max(up, floor - r.p.y); v = Math.min(v, r.p.vy); } return { up, v, dx: r.p.x - x0 }; };
  // (beside it the same flick with no look in its way)
  for (const at of [0.1, 0.7, 1.2, 1.6, 1.75]) for (const lean of [-1, 0, 1] as const) {
    // (the second chimney's floor: his first answer is long past)
    const a = play('all', 'normal', false), b = play('all'); const got = [a, b].map(({ r, R, mid }, k) => {
      const inp = r.useRealInput(), e = r.e as unknown as Eng; inp.source = 'gesture'; R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0 }; r.stand(mid(1), R.ys[3]);
      if (k === 0) { assert.ok(until(r, 1, () => !!e.travelLook)); while (e.travelLook && e.travelLook.t < at) r.frame({}); }
      else wait(r, 0.4);
      flick(r, inp, lean); let n = 1; for (; k === 0 && e.travelLook; n++) r.frame({}); assert.ok(n <= 2, `his on frame ${n}`);
      return rise(r, R.ys[3], 0.35);
    });
    assert.ok(got[0].up > 10 && Math.abs(got[0].up - got[1].up) < 6 && Math.abs(got[0].v - got[1].v) < 60 && Math.abs(got[0].dx - got[1].dx) < 8 && (!lean || got[0].dx * lean > 8) && (lean || Math.abs(got[0].dx) < 2), `at ${at} s, leaning ${lean}: ${JSON.stringify(got)}`);
  }
  { const { r, R, mid } = play('one'), inp = r.useRealInput(); r.stand(mid(0), R.ys[0]); wait(r, 0.3); flick(r, inp, 0); assert.ok(until(r, 1.5, () => !!R.first && R.first.t > 0.3) && R.stops());
    flick(r, inp, 0); wait(r, 0.1); assert.ok(!r.p.grounded && !R.stops(), 'the first answer lets him go'); assert.ok(until(r, 3, () => R.log.some((q) => q.what === 'answer')), 'and it comes down all the same'); }
  const { r, R, mid } = play('all'), top = R.ys.length - 1; R.cat.phase = 'sits'; (R as unknown as { nth: number }).nth = 9; breakAt(R.run, top - 2, 0); breakAt(R.run, top - 1, 0); R.run.since = 9; r.stand(mid(0), R.ys[top - 1] - 2);
  assert.ok(until(r, 12, () => R.out, { left: r.p.x > mid(0) + 10 })); assert.ok(until(r, 3, () => r.p.grounded)); r.frame({}); assert.ok(R.stops());
  const inp = r.useRealInput(); flick(r, inp, 0); wait(r, 0.1); assert.ok(!r.p.grounded && !R.stops()); assert.ok(until(r, 2, () => r.p.grounded)); wait(r, 0.1); assert.ok(!R.stops(), 'free from then on'); assert.ok(until(r, 3, () => R.cat.phase === 'waves'));
});
test('petals ride in his own line though the one he came up by still stands in the chimney below', () => {
  const { r, R, mid } = play('all'); R.cat.phase = 'sits'; (R as unknown as { nth: number }).nth = 9;
  breakAt(R.run, 4, 2); breakAt(R.run, 5, 2); breakAt(R.run, 7, 0); breakAt(R.run, 8, 0); R.run.since = 9; r.stand(mid(1), R.ys[6]); wait(r, 0.3);
  assert.deepEqual([R.gifts?.roof, R.gifts?.c], [9, 0]);
});
test('WHERE? ASK UP THERE: every place in the roof looks alike; his puff is answered through the thin one, down to the floor he is on, under it; the mark lies there till he has built; only there does the line go through, elsewhere crumbs fall from the right place', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('ask', set), hid = hiddenIn(R.laid.row, 3); assert.equal(hid, 2); assert.deepEqual([...R.laid.row.floors[2].cells].filter((k) => k !== 'p'), ['h']);
    r.stand(mid(0), R.ys[0]); wait(r, 0.3); assert.equal(R.ask, null); r.frame({ press: true, jump: true }); assert.ok(until(r, 1, () => !!R.ask)); assert.ok(!R.stops(), 'he is not held');
    assert.ok(until(r, ASK.lands + 0.2, () => R.log.some((q) => q.what === 'shows'))); assert.deepEqual([R.ask!.c, R.ask!.f], [hid, 0]);
    wait(r, 40); assert.ok(R.ask, 'the mark is there still');
    breakAt(R.run, 1, 1); breakAt(R.run, 2, 1); R.run.since = 9; r.stand(mid(1), R.ys[1] - 2); const bits = () => (R as unknown as { bits: Array<{ x: number }> }).bits;
    assert.ok(until(r, 2, () => R.log.some((q) => q.what === 'bump' && q.f === 3)), 'plain rock there'); assert.equal(R.run.holes[3], -1); assert.ok(bits().some((q) => Math.abs(q.x - mid(hid)) < 60), 'crumbs from the thin place');
    breakAt(R.run, 1, hid); breakAt(R.run, 2, hid); R.run.since = 9; r.stand(mid(hid), R.ys[1] - 2); assert.ok(until(r, 3, () => r.p.grounded && Math.abs(r.p.y - R.ys[3]) < 2), 'up through it');
  }
});
test('A LINE UNDER SOLID ROCK IS SPENT after one bump: cold, nothing drawn, no hot floor, and its holes let him down to the ground, whatever his thumb does; down there the upper one grows shut, the lower one warms again, and nothing throws him till he makes a new one', () => {
  for (const set of ['normal', 'easy'] as const) for (const way of ['ask', 'down', 'friend'] as const) for (const pad of [{}, { right: true }, { left: true }]) {
    const { r, R, mid } = play(way, set); breakAt(R.run, 1, 0); breakAt(R.run, 2, 0); R.run.since = 9; r.stand(mid(0), R.ys[0]);
    assert.ok(until(r, 3, () => R.log.some((q) => q.what === 'bump' && q.f === 3), {}), `${way}: up he goes, once`); const n = R.log.filter((q) => q.what === 'thrown').length;
    wait(r, 1.5, pad); let down = false; for (let i = 0; i < 8 / DT && !down; i++) { r.frame(r.p.x > mid(0) + 6 ? { left: true } : r.p.x < mid(0) - 6 ? { right: true } : {}); down ||= r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2; }
    assert.ok(down, `${way} ${JSON.stringify(pad)}: down by his own holes`); assert.equal(R.log.filter((q) => q.what === 'thrown').length, n, 'and not up again');
    wait(r, 3); assert.deepEqual([R.run.cold, R.run.holes[1], R.run.holes[2]], [-1, 0, -1]); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2, 'he stands under it, and stays'); assert.equal(R.log.filter((q) => q.what === 'thrown').length, n);
    r.stand(mid(0), R.ys[0]); wait(r, 0.2); r.frame({ press: true, jump: true }); for (let i = 0; i < 3; i++) r.frame({ jump: true }); assert.ok(until(r, 2, () => R.run.holes[2] === 0), 'one small hop, and up it lifts him');
  }
});
test('the answer never falls past him unseen: with a hole of his own right under the thin place it lies on the next floor down', () => {
  const { r, R, mid } = play('ask'); breakAt(R.run, 1, 2); breakAt(R.run, 2, 0); r.stand(mid(1), R.ys[1]); R.ask = { t: 0, c: 2, roof: 3, f: -1 }; wait(r, 1.2); assert.equal(R.ask!.f, 0);
  const b = play('ask'); breakAt(b.R.run, 1, 0); b.r.stand(b.mid(1), b.R.ys[1]); b.R.ask = { t: 0, c: 2, roof: 3, f: -1 }; wait(b.r, 1.2); assert.equal(b.R.ask!.f, 1);
});
test('DOWN TO GO UP: the wall holds him on the ground, from both sides, running and jumping; over it on the floor above, and whoever runs on falls through the old gap; that gap has no heat, and the hot floor ends at it; there he makes the line', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, X, mid } = play('down', set), Y = R.ys, gap = R.laid.ids[0][1]; r.frame({});
    for (const id of [gap.mid, ...gap.rims]) assert.ok(r.platforms.find((q) => q.id === id)!.broken, 'nothing of the crust is there, its rims neither');
    r.stand(mid(0), Y[0]); for (let i = 0; i < 3 / DT; i++) { R.run.holes[1] = -1; r.frame({ right: true, press: i % 25 === 0, jump: i % 25 < 8 }); assert.ok(r.p.x < X + 140 && r.p.y > Y[1], `through the wall: ${Math.round(r.p.x - X)}, ${Math.round(Y[0] - r.p.y)} up`); }
    r.stand(mid(2), Y[0]); for (let i = 0; i < 2 / DT; i++) { r.frame({ left: true }); assert.ok(r.p.x > X + 140 + WALL_W); }
    r.stand(mid(1), Y[0]); wait(r, 3); assert.ok(r.p.grounded && Math.abs(r.p.y - Y[0]) < 2, 'no heat takes him in the gap');
    breakAt(R.run, 1, 0); R.run.since = 9; r.stand(mid(2), Y[1]); let hot = false; for (let i = 0; i < 6 / DT; i++) { r.frame({}); hot ||= R.hot; } assert.ok(!hot, 'cool beyond the gap');
    r.stand(mid(0) + 45, Y[1]); assert.ok(until(r, 2, () => r.p.grounded && Math.abs(r.p.y - Y[0]) < 2 && r.p.x > X + 160, { right: true }), 'running on he is down on the far side');
    r.stand(mid(2), Y[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); assert.ok(until(r, 1, () => R.run.holes[1] === 2)); breakAt(R.run, 2, 2); R.run.since = 9; r.stand(mid(1) + 20, Y[0]); assert.ok(until(r, 3, () => r.p.y < Y[3], { right: r.p.x < mid(2) }));
  }
});
test('a hidden place, a gap and a wall laid wrong say so', () => {
  const says = (x: Partial<RiseRow> & { floors: RiseRow['floors'] }, what: RegExp) => assert.match(riseFaults({ x: 0, y: 1000, ...x }).join('; '), what), f = (...q: Array<[number, string]>) => q.map(([up, cells]) => ({ up, cells }));
  says({ floors: f([135, 'ttt'], [135, 'ttt'], [320, 'phh']) }, /h is one place/); says({ floors: f([135, 'hpp'], [135, 'ttt'], [320, 'ttt']) }, /h is one place/); says({ floors: f([135, 'ttt'], [135, 'ttt'], [320, 'oth']) }, /gap belongs/);
  says({ floors: f([135, 'ttt'], [135, 'ttt'], [320, 'ppt']), walls: [{ f: 1, c: 1 }] }, /the wall under floor 1/); says({ floors: f([135, 'pot'], [135, 'ttt'], [320, 'ppt']), walls: [{ f: 1, c: 1 }] }, /the wall under floor 1/);
});
test('WHICH TWO? with three low floors under the roof, and the lowest thin on the wrong side only, the line stands on the upper two, and he can make it nowhere else', () => {
  const { r, R, mid } = play('two'), row = R.laid.row; assert.equal(lineFor(row, 4, 0), 2); assert.equal(row.floors[0].cells[2], 'p');
  r.stand(mid(2), R.ys[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); wait(r, 1); assert.equal(R.run.holes[1], -1, 'not from the ground');
  breakAt(R.run, 2, 2); breakAt(R.run, 3, 2); R.run.since = 9; r.stand(mid(1) + 20, R.ys[1]); assert.ok(until(r, 3, () => r.p.y < R.ys[4] - 4, { right: r.p.x < mid(2) }));
});
test('QUICK! a hole grows shut, a new one in its line gives both their time again; not while he is in it; what grew back gives way under him, at once as he lands on it, so he is never shut in; the line that is opened for him stays', () => {
  for (const set of ['normal', 'easy'] as const) {
    const life = set === 'easy' ? HEAL.openEasy : HEAL.open;
    { const { r, R, mid } = play('grows', set); r.stand(mid(0), R.ys[0]); breakAt(R.run, 1, 2); wait(r, life - 0.3); assert.equal(R.run.holes[1], 2); breakAt(R.run, 2, 2); wait(r, life - 0.3); assert.deepEqual(R.run.holes.slice(1, 3), [2, 2], 'both had their time again'); wait(r, 1.2); assert.deepEqual([R.run.holes.slice(1, 3), R.run.weak.slice(1, 3)], [[-1, -1], [2, 2]]); }
    { const { r, R, mid } = play('grows', set); breakAt(R.run, 2, 1); wait(r, life + 1); r.stand(mid(1), R.ys[2]); assert.ok(until(r, 1, () => R.log.some((q) => q.what === 'gives')), 'it gives'); }
    { const { r, R, mid } = play('grows', set); breakAt(R.run, 2, 1); wait(r, life + 1); r.fly(mid(1), R.ys[2] - 30, 0, 100); assert.ok(until(r, 0.35, () => R.run.holes[2] === 1), 'at once, as he lands'); assert.ok(until(r, 6, () => r.p.y > R.ys[2] + 40), 'and down he gets'); }
    { const { r, R } = play('grows', set); for (let i = 0; i < 3 / DT; i++) { R.run.age[1] = 99; breakAt(R.run, 1, 1); R.run.age[1] = 99; r.stand(R.laid.row.x + 210, R.ys[1] + 40); r.frame({}); assert.equal(R.run.holes[1], 1, 'never over him'); } }
    { const { r, R, mid } = play('grows', set); (R as unknown as { short: number; under: number }).under = 3; (R as unknown as { short: number }).short = 3; R.run.since = 9; r.stand(mid(2), R.ys[1]); assert.ok(until(r, 1, () => R.log.some((q) => q.what === 'kind'))); wait(r, life + 4); assert.deepEqual(R.run.holes.slice(1, 3), [1, 1]); }
  }
  const { r, R, mid } = play('one'); breakAt(R.run, 1, 1); r.stand(mid(0), R.ys[0]); wait(r, 12); assert.equal(R.run.holes[1], 1, 'elsewhere holes stay');
});
test('I CAN\'T, WHO CAN? thrown at that roof he only bumps; a hole under the friend and he shuffles aside, and it stays the way down; a whole line, and he hops in and opens the roof; Pokey goes up after him, with petals', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('friend', set), F = R.laid.row.friend!; r.frame({}); assert.equal(R.cat.phase, 'friend'); assert.ok(Math.abs(R.cat.x - mid(F.c)) < 1 && R.cat.y === R.ys[F.f]);
    R.thrown = true; r.stand(mid(F.c), R.ys[2]); wait(r, 0.2); assert.equal(R.run.holes[3], -1);
    breakAt(R.run, 2, F.c); r.stand(mid(0), R.ys[2]); wait(r, 1); assert.equal(R.cat.phase, 'friend'); assert.ok(Math.abs(R.cat.x - mid(F.c)) > 80, 'aside');
    r.stand(mid(F.c), R.ys[2]); assert.ok(until(r, 5, () => r.p.y > R.ys[2] + 40), 'the hole is free to go down by');
    r.stand(mid(0), R.ys[0]); breakAt(R.run, 1, F.c); breakAt(R.run, 2, F.c); assert.ok(until(r, 6, () => R.log.some((q) => q.what === 'pop'))); assert.ok(until(r, 3, () => R.run.holes[3] === F.c), 'the roof is open'); wait(r, 1.5); assert.equal(R.cat.phase, 'sits'); assert.ok(Math.abs(R.cat.y - R.ys[3]) < 2);
    r.stand(mid(F.c), R.ys[1] - 2); R.run.since = 9; assert.ok(until(r, 3, () => r.p.grounded && Math.abs(r.p.y - R.ys[3]) < 2)); assert.ok(R.log.filter((q) => q.what === 'petal').length >= 3);
  }
});
test('HE COPIES ME, THE WRONG WAY ROUND: each hole of his is answered in the roof under a second later, at the mirrored column; with one line at a side the roof is open on the other and he bumps his head; in the middle they meet and he is through', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('copy', set); r.stand(mid(0), R.ys[0]); wait(r, 0.3); r.frame({ press: true, jump: true }); assert.ok(until(r, 1, () => R.run.holes[1] === 0)); assert.ok(until(r, 0.9, () => R.run.holes[3] === 2), 'his very first hole is answered');
    r.stand(mid(1), R.ys[1]); wait(r, 0.2); r.frame({ press: true, jump: true }); assert.ok(until(r, 1, () => R.run.holes[2] === 1)); assert.ok(until(r, 0.9, () => R.run.holes[3] === 1), 'and his second');
    { const b = play('copy', set); b.r.stand(b.mid(1), b.R.ys[0]); b.R.run.since = 9; for (const f of [1, 2]) (b.R as unknown as { open(h: unknown, f: number, c: number): void }).open((b.r.e as unknown as { pieceHost: unknown }).pieceHost, f, 0); b.r.stand(b.mid(0), b.R.ys[1] - 2); assert.ok(until(b.r, 4, () => b.R.log.some((q) => q.what === 'bump' && q.f === 3))); assert.equal(b.R.run.holes[3], 2); assert.ok(b.r.p.y > b.R.ys[3]); }
    breakAt(R.run, 1, 1); r.stand(mid(1), R.ys[1] - 2); assert.ok(until(r, 5, () => r.p.y < R.ys[3] - 4)); assert.ok(until(r, 2, () => r.p.grounded) && Math.abs(r.p.y - R.ys[3]) < 2, 'he lands on it');
  }
  const { r, R, mid } = play('copy'); R.run.holes[3] = 2; R.run.above = 3; assert.deepEqual(linesOf(R.run), []); R.run.holes[2] = 2; assert.deepEqual(linesOf(R.run), [{ c: 2, top: 2, n: 1 }]); R.run.holes[2] = -1; R.run.since = 9; r.stand(mid(2), R.ys[2]); wait(r, 3); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[2]) < 2, 'a hole of theirs alone has no heat');
});
test('WHO NEEDS IT FIRST? with the nest in the thin place nobody gets through, and he bumps; a line under the little one, and it flies up to its mother; then the nest is gone, day falls in, and the next line there is his', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('chick', set), q = R.laid.row.chick!, nest = R.laid.row.floors[2].cells.indexOf('n');
    breakAt(R.run, 1, nest); breakAt(R.run, 2, nest); R.run.since = 9; r.stand(mid(nest), R.ys[1] - 2); assert.ok(until(r, 3, () => R.log.some((k) => k.what === 'bump' && k.f === 3))); assert.equal(R.run.holes[3], -1); assert.equal(R.run.cold, nest, 'and that line is spent'); assert.equal(R.chick!.phase, 'sits');
    r.stand(mid(1), R.ys[1]); breakAt(R.run, 2, q.c); wait(r, 2); assert.equal(R.chick!.phase, 'sits', 'one hole is not enough'); assert.ok(Math.abs(R.chick!.x - mid(q.c)) > 60, 'aside');
    breakAt(R.run, 1, q.c); breakAt(R.run, 2, q.c); assert.ok(until(r, 6, () => R.chick!.phase === 'home')); assert.ok(until(r, 2, () => R.run.free));
    breakAt(R.run, 1, nest); breakAt(R.run, 2, nest); R.run.since = 9; r.stand(mid(nest), R.ys[1] - 2); assert.ok(until(r, 3, () => r.p.grounded && Math.abs(r.p.y - R.ys[3]) < 2)); assert.ok(R.log.filter((k) => k.what === 'petal').length >= 3);
  }
});
test('WHO NEEDS IT FIRST? for who never sees it: he takes every line himself; the first that is opened for him takes the little one along, though he stands in it; not before help has come', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('chick', set), c = R.laid.row.chick!.c, k = R as unknown as { short: number; open(h: unknown, f: number, c: number): void }, h = (r.e as unknown as { pieceHost: unknown }).pieceHost;
    r.stand(mid(c), R.ys[0]); wait(r, 0.2); k.open(h, 1, c); k.open(h, 2, c); assert.ok(until(r, 4, () => R.log.some((q) => q.what === 'bump'))); wait(r, 1); assert.equal(R.chick!.phase, 'sits', 'his own ride does nothing for it');
    r.stand(mid(c), R.ys[0]); R.run.holes.fill(-1); R.run.cold = -1; k.short = 3; assert.ok(until(r, 1, () => R.log.some((q) => q.what === 'kind'))); assert.ok(until(r, 3, () => R.chick!.phase === 'flies'), `${set}: along with him`); assert.ok(R.log.filter((q) => q.what === 'thrown').length >= 2, 'and he rode it too'); assert.ok(until(r, 5, () => R.run.free));
  }
});
test('THE REST: solid rock over the landing; out by the left, up a step or in two hops, and in again over it; nobody gets past the tree, falls off, or walks through the wall anywhere else', () => {
  const { r, R, X, mid } = play('rest'), f = R.laid.row.rest!, Y = R.ys;
  r.stand(mid(1), Y[f]); wait(r, 0.3); for (let i = 0; i < 40; i++) r.frame({ press: i % 12 === 0, jump: true }); assert.equal(R.run.holes[f + 1], -1, 'solid');
  r.stand(mid(0), Y[f]); let least = 0; for (let i = 0; i < 6 / DT; i++) { r.frame({ left: true, press: i % 9 === 0, jump: true }); least = Math.min(least, r.p.x - X); assert.ok(r.p.y < Y[f] + 30); } assert.ok(least < -250 && least > -345, `to the tree: ${Math.round(least)}`);
  r.stand(X - 120, Y[f]); wait(r, 0.2); for (let i = 0; i < 70 && !(r.p.grounded && r.p.x > X + 20); i++) r.frame({ right: true, press: i === 0 || i === 9, jump: i < 24 }); assert.ok(until(r, 1, () => r.p.grounded)); assert.ok(Math.abs(r.p.y - Y[f + 1]) < 2 && r.p.x > X, `in again: ${Math.round(Y[f] - r.p.y)} up`);
  for (const g of [1, f - 1, f + 2]) { r.stand(mid(0), Y[g]); for (let i = 0; i < 2 / DT; i++) { r.frame({ left: true }); assert.ok(r.p.x > X, `floor ${g}: the wall holds`); } }
});
test('THE WHOLE LEVEL: each stretch ends in its own roof, each new thing once and in its order; the door is at the top', () => {
  const row = riseLayout('level').beats[0].rises![0], roofs: string[] = []; for (let f = 0; f < row.floors.length; f = sectionOf(row, f).roof) roofs.push(row.floors[sectionOf(row, f).roof - 1].cells);
  assert.deepEqual(roofs, ['ttt', 'ppt', 'ttt', 'ppt', 'hpp', 'mmm', 'mmm', 'ppp', 'tpp', 'ppt', 'npp', 'mmm', 'ppf', 'qpp']); assert.equal(row.heals, row.rest! + 2);
  assert.equal(riseLayout('level').exit.floor, riseYs(row).at(-1));
});
test('JUST BESIDE HIS OWN HOLE a hop costs him nothing: he slides into it and is up; a hop further off breaks the next crust, as he means to; thrown, never', () => {
  for (const set of ['normal', 'easy'] as const) for (const [own, d] of [[0, 1], [1, 1], [1, -1], [2, -1]] as const) for (const off of [78, 95, 104, 112, 140, 170]) {
    const { r, R, X, mid } = play('one', set), x = mid(own) + off * d; if (x < X + 20 || x > X + 400) continue;
    breakAt(R.run, 1, own); r.stand(x, R.ys[0]); wait(r, 0.2); r.frame({ press: true, jump: true });
    let up = 0; for (let i = 0; i < 30; i++) { r.frame({ jump: i < 8 }); up = Math.max(up, R.ys[0] - r.p.y); }
    if (off < 70 + SLIP.near) { assert.equal(R.run.holes[1], own, `${own}, ${off * d}: his hole is his still`); assert.ok(up > 135, `${own}, ${off * d}: and he is up through it: ${Math.round(up)}`); } else assert.equal(R.run.holes[1], own + d, `${own}, ${off * d}: the next one`);
  }
});
test('JUST BESIDE HIS OWN HOLE, the second time: he has come down again and knocks there once more, so he means the next slab, and it breaks; once he has stood on that floor he is helped anew', () => {
  for (const set of ['normal', 'easy'] as const) { const { r, R, mid } = play('one', set), x = mid(1) + 90, knock = () => { r.stand(x, R.ys[0]); wait(r, 0.2); r.frame({ press: true, jump: true }); for (let i = 0; i < 20; i++) r.frame({ jump: i < 8 }); };
    breakAt(R.run, 1, 1); knock(); assert.equal(R.run.holes[1], 1, 'helped'); knock(); assert.equal(R.run.holes[1], 2, 'he means it'); const again = () => { R.run.holes.fill(-1); R.run.shuts = []; breakAt(R.run, 1, 1); }; again(); knock(); assert.equal(R.run.holes[1], 1, 'a new hole, helped again'); again(); r.stand(mid(2), R.ys[1]); wait(r, 0.2); knock(); assert.equal(R.run.holes[1], 1, 'and again once he was up there'); }
});
test('EVERY WAY SHUT on the floor he is on: the weak place shivers and gives by itself, so whoever only waits gets down too', () => {
  for (const set of ['normal', 'easy'] as const) for (const f of [1, 2]) {
    const { r, R, mid } = play('grows', set); breakAt(R.run, 1, 2); breakAt(R.run, 2, 2); r.stand(mid(0), R.ys[f]); wait(r, (set === 'easy' ? HEAL.openEasy : HEAL.open) + 0.6); assert.equal(R.run.holes[f], -1); assert.ok(r.p.grounded);
    assert.ok(!until(r, 1.5, () => R.run.holes[f] >= 0)); assert.ok(until(r, HEAL.alone, () => R.run.holes[f] === 2), `${set}, floor ${f}`);
  }
});
test('A STEP IS NEVER LOST: made while the picture is up at the roof he walks from the next frame on, as far as without it, and the picture is home in 0.2 s; with his thumb already on its way it does not go up at all', () => {
  type Eng = { travelLook: { t: number } | null; camera: { x: number; y: number } };
  for (const at of [0.1, 0.7, 1.2, 1.6]) for (const d of ['left', 'right'] as const) for (const s of [0.15, 0.4]) {
    const got = [false, true].map((shown) => {
      const { r, R, mid } = play('all', 'normal', shown), inp = r.useRealInput(), e = r.e as unknown as Eng; delete (r.e as unknown as { updateCamera?: unknown }).updateCamera; inp.source = 'gesture'; R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0 }; r.stand(mid(1), R.ys[3]);
      if (!shown) { assert.ok(until(r, 1, () => !!e.travelLook)); while (e.travelLook!.t < at) r.frame({}); } else wait(r, 0.4);
      const x0 = r.p.x, up = e.camera.y; wait(r, s, { [d]: true }); wait(r, 0.2); assert.ok(!(e as unknown as { lookHome: unknown }).lookHome); wait(r, 1.8); return { dx: r.p.x - x0, up, y: e.camera.y };
    });
    assert.ok(Math.abs(got[0].dx) > 15 && Math.abs(got[0].dx - got[1].dx) < 12, `at ${at} s, ${d} ${s} s: ${JSON.stringify(got)}`); assert.ok(Math.abs(got[0].y - got[1].y) < 8, `the picture is home: ${JSON.stringify(got)}`);
  }
  const { r, R } = play('all', 'normal', false), e = r.e as unknown as Eng; R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0 }; r.stand(R.laid.row.x + 24, R.ys[3]); for (let i = 0; i < 40; i++) { r.frame({ left: true }); assert.ok(!e.travelLook, 'not under his thumb, pushing at the wall'); } assert.ok(until(r, 0.5, () => !!e.travelLook), 'as he lets go');
});
test('NOBODY IS FLUNG: hopping in and out of the balcony\'s doorway, any way, from anywhere, he never goes further in one frame than he can run or fly', () => {
  for (const set of ['normal', 'easy'] as const) { const { r, R } = play('rest', set), X = R.laid.row.x, F = R.laid.row.rest!; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 260; n++) { r.stand(X - 330 + rnd() * 420, R.ys[F] - (n % 3) * 45 - 1); r.frame({}); let x = r.p.x, y = r.p.y, d = 1; for (let i = 0; i < 60; i++) { if (rnd() < 0.08) d = rnd() < 0.7 ? 1 : -1; r.frame({ right: d > 0, left: d < 0, press: i % 9 === 0, jump: i % 9 < 5 }); assert.ok(Math.abs(r.p.x - x) < 32 && Math.abs(r.p.y - y) < 70, `${set}: from ${Math.round(x - X)}, ${Math.round(R.ys[F] - y)} to ${Math.round(r.p.x - X)}, ${Math.round(R.ys[F] - r.p.y)}`); x = r.p.x; y = r.p.y; } } }
});
test('IN AGAIN FROM THE BALCONY: off the top step, from anywhere on it, a finger\'s flick as he walks or a double hop gets him in', () => {
  const { r, R } = play('rest'), X = R.laid.row.x, inp = r.useRealInput(); inp.source = 'gesture';
  for (const two of [false, true]) for (let x = X - 330; x < X - 204; x += 9) {
    r.stand(x, R.ys[3] - 90); wait(r, 0.15); if (!two) wait(r, 0.12, { right: true });
    for (let i = 0; i < 60 && !(r.p.grounded && i > 8); i++) { if (i === 0 || (two && i === 9)) inp.triggerTouchUp(1, undefined, 0); if (i === 4 || i === 13) inp.releaseTouchUp(); r.frame({ right: i > 4 }); }
    assert.ok(Math.abs(r.p.y - R.ys[4]) < 3, `${two ? 'double' : 'flick'} from ${X - x} px out: ${Math.round(R.ys[4] - r.p.y)}`);
  }
});
test('NEVER SHUT IN, in no room: three holes in one line under a solid roof shut the lowest; he sinks back on to it, and whoever only stands there gets down to the ground in time (READ-2, 12-27)', () => {
  for (const set of ['normal', 'easy'] as const) for (const [way, c] of [['mirror', 0], ['two', 1], ['one', 0]] as const) {
    const { r, R, mid } = play(way, set); breakAt(R.run, 1, c); breakAt(R.run, 2, c); breakAt(R.run, 3, c); r.stand(mid(c), R.ys[1]); r.frame({}); assert.equal(R.run.holes[1], -1, 'the lowest has shut'); assert.equal(R.run.weak[1], c, 'and is weak there');
    R.run.cold = c; let t = 0; for (; t < 8 && !(r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2); t += DT) { R.run.cold = c; r.frame({}); } assert.ok(t < HEAL.alone + 2, `${way}, ${set}: down after ${t.toFixed(1)} s`);
    // (and whatever else shut it)
    R.run.holes.fill(-1); R.run.weak.fill(-1); R.run.shuts = []; r.stand(mid(1), R.ys[1]); r.frame({}); assert.ok(until(r, HEAL.alone + 0.5, () => R.run.holes[1] >= 0), `${way}: it gives`);
  }
});
test('A SLOW THUMB: each hole that grew shut on him keeps the next open longer; crust that breathes warns 0.9 s and stays after two falls through it; in the mirror his line waits a second longer after two tries; dropped to the landing and back his tries still count', () => {
  assert.ok(BREATH.warns >= 0.9 && HEAL.more >= 1);
  for (const set of ['normal', 'easy'] as const) {
    { const { r, R, mid } = play('grows', set), life = set === 'easy' ? HEAL.openEasy : HEAL.open, open = () => { breakAt(R.run, 1, 2); let t = 0; for (; t < 20 && R.run.holes[1] >= 0; t += DT) { calm(R); r.p.x = mid(0); r.frame({}); } return t; }; r.stand(mid(0), R.ys[0]); wait(r, 0.2);
      const all = [1, 2, 3, 4, 5, 6, 7].map(open); all.forEach((t, i) => assert.ok(Math.abs(t - life - Math.min(HEAL.most, i * HEAL.more)) < 0.15, `${set}: ${all.map((q) => q.toFixed(1))}`)); }
    { const { r, R, mid } = play('quick', set), falls = () => R.log.filter((q) => q.what === 'fell').length; for (let k = 0; k < BREATH.stays; k++) { r.stand(mid(1), R.ys[1]); assert.ok(until(r, 6, () => falls() > k), `fall ${k + 1}`); wait(r, 0.3); } r.stand(mid(1), R.ys[1]); wait(r, 9); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[1]) < 2, `${set}: it bears him now`); }
    { const { r, R, mid } = play('copy', set), fill = () => { R.run.since = 0; let t = 0; while (t < 5 && fullOf(R.run, set === 'easy') < 1) { r.frame({}); t += DT; } return t; }; r.stand(mid(1), R.ys[0]); wait(r, 0.2); breakAt(R.run, 1, 1); const before = fill(); (R as unknown as { miss(n: number): void }).miss(COPY.tries); const after = fill(); assert.ok(Math.abs(after - before - COPY.waits) < 0.1, `${before.toFixed(2)} ${after.toFixed(2)}`); }
    { const { r, R, mid } = play('rest', set), k = R as unknown as { short: number; miss(n: number): void }; r.stand(mid(1), R.ys[4]); wait(r, 0.2); k.miss(1.5); r.stand(mid(1), R.ys[3]); wait(r, 0.3); r.stand(mid(1), R.ys[4]); wait(r, 0.3); assert.ok(k.short >= 1.5, 'not forgotten'); }
  }
});
test('THE RUSH TAKES HIM TO ITS MIDDLE: whoever walks into his line with the thumb held, from either side and either floor, is up through a roof that is open over it, and never knocks on its rim', () => {
  for (const set of ['normal', 'easy'] as const) for (const from of [0, 1]) for (const side of [-1, 1]) for (let d = 40; d <= 130; d += 10) {
    const { r, R, mid } = play('copy', set); breakAt(R.run, 1, 1); breakAt(R.run, 2, 1); R.run.holes[3] = 1; R.run.above = 3; R.run.since = 9; r.stand(mid(1) + side * d, R.ys[from]);
    assert.ok(until(r, 4, () => R.log.some((q) => q.what === 'cheer' || q.what === 'bump'), { left: side > 0, right: side < 0 })); assert.ok(!R.log.some((q) => q.what === 'bump'), `${set}: from floor ${from}, ${side * d} px off: his head`);
  }
});
test('WHAT IS OUT OF THE PICTURE IS NOT DRAWN: every room he has done keeps its line, and at the top a frame costs no more than with the one line that is in it', () => {
  const { R } = play('level'), row = R.laid.row, ys = R.ys, ops = (run: ReturnType<typeof newRise>, f: number) => { let n = 0; const g = new Proxy({} as Record<string, unknown>, { get: (_, k) => (k === 'globalAlpha' ? 1 : k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : () => { n++; }), set: () => true }) as unknown as CanvasRenderingContext2D; drawHeat(g, row, ys, run, false, 3, null, ys[f] - 700, ys[f] + 300); drawGlow(g, row, ys, run, 90, 3, ys[f] - 700, ys[f] + 300); return n; };
  const all = newRise(row.floors.length), one = newRise(row.floors.length); all.since = one.since = 9; for (let f = 2; f < row.floors.length; f++) if (row.floors[f].up === RISE.high && row.floors[f - 1].up === RISE.low && row.floors[f - 2].up === RISE.low) { all.holes[f] = all.holes[f - 1] = 0; if (f === 33 || f === 36 || f === 39) one.holes[f] = one.holes[f - 1] = 0; }
  assert.ok(all.holes.filter((c) => c === 0).length > 18); assert.ok(ops(one, 34) > 0); assert.equal(ops(all, 34), ops(one, 34));
});
test('HE KEEPS IT OPEN: the ocelot sits down in the first hole that is copied, however quick the second comes, and there it stays; a line under him, and up he goes, and Pokey after him; that hole never shuts again', () => {
  type K = { open(h: unknown, f: number, c: number): void; seated: boolean };
  for (const set of ['normal', 'easy'] as const) for (const gap of [0.1, 0.5, 1.6]) {
    const { r, R, mid } = play('seat', set), k = R as unknown as K, h = (r.e as unknown as { pieceHost: unknown }).pieceHost, grace = () => { R.run.grace = 9; };
    r.stand(mid(1), R.ys[0]); wait(r, 0.2); grace(); k.open(h, 1, 2); wait(r, gap); r.stand(mid(1), R.ys[1]); k.open(h, 2, 0); wait(r, 1.4); assert.deepEqual([R.cat.phase, R.cat.c, R.run.holes[3]], ['lid', 0, 0], `${set}, ${gap} s: mirrored`);
    for (const c of [1, 0]) { r.stand(mid(1) + 40, R.ys[0]); k.open(h, 1, c); wait(r, 0.9); assert.ok(R.cat.c === 0 && R.run.holes[3] === 0 && !openAt(R.run, 3, 2 - c) || c === 1 && openAt(R.run, 3, 0), 'he keeps it'); }
    assert.ok(until(r, 3, () => R.log.some((q) => q.what === 'pop'))); wait(r, 1); assert.equal(R.run.holes[3], 0); k.open(h, 1, 1); wait(r, 1.2); assert.equal(R.run.holes[3], 0, 'open for good');
    k.open(h, 1, 0); r.stand(mid(1), R.ys[0]); wait(r, 0.3); assert.ok(until(r, 6, () => r.p.grounded && Math.abs(r.p.y - R.ys[3]) < 2, { left: r.p.x > mid(0) }), `${set}: through`);
  }
});
test('HE KEEPS IT OPEN, and beside him it is rock: the line knocks, he gets up, the hole shuts, and the next first hole seats him anew; help moves him over to the line, and a hand that only stands in it is up', () => {
  type K = { open(h: unknown, f: number, c: number): void; seated: boolean; short: number };
  for (const set of ['normal', 'easy'] as const) for (const first of [0, 1]) {
    const { r, R, mid } = play('seat', set), k = R as unknown as K, h = (r.e as unknown as { pieceHost: unknown }).pieceHost;
    r.stand(mid(1), R.ys[0]); wait(r, 0.2); R.run.grace = 9; k.open(h, 1, first); wait(r, 1.4); assert.equal(R.cat.c, 2 - first); k.open(h, 2, 0); if (first) k.open(h, 1, 0); r.stand(mid(1), R.ys[0]);
    assert.ok(until(r, 6, () => R.log.some((q) => q.what === 'wakes'), { left: r.p.x > mid(0) }), `${set}, first ${first}`); wait(r, 1.5); assert.deepEqual([k.seated, R.run.holes[3]], [false, -1]);
    { R.run.grace = 0; R.run.holes[1] = -1; R.run.weak[1] = 0; r.stand(mid(0), R.ys[1]); assert.ok(until(r, 4, () => R.run.holes[1] === 0), 'it gives under him'); wait(r, 1.4); assert.ok(!k.seated && R.run.holes[3] < 0, 'and nobody copies that: it was not his'); }
    r.stand(mid(1), R.ys[0]); k.open(h, 1, 2); wait(r, 1.4); assert.deepEqual([R.cat.phase, R.cat.c], ['lid', 0], 'anew');
    const b = play('seat', set), q = b.R as unknown as K; b.r.stand(b.mid(0), b.R.ys[0]); wait(b.r, 0.2); q.open((b.r.e as unknown as { pieceHost: unknown }).pieceHost, 1, 0); wait(b.r, 1.4); assert.equal(b.R.cat.c, 2); (b.R as unknown as { signed: boolean }).signed = true; q.short = 3;
    assert.ok(until(b.r, 12, () => b.r.p.grounded && Math.abs(b.r.p.y - b.R.ys[3]) < 2), `${set}: helped up, ${b.R.log.map((e) => e.what).join(' ')}`);
  }
});
test('ONE ROOF A THROW, though somebody else had opened it: he lands on it, with his cheer, and no crust over it is touched', () => {
  for (const set of ['normal', 'easy'] as const) for (const pad of [{}, { jump: true }, { right: true }]) {
    const { r, R, mid } = play('level', set); R.cat.phase = 'sits'; (R as unknown as { nth: number }).nth = 9; R.run.holes[9] = 2; breakAt(R.run, 7, 2); breakAt(R.run, 8, 2); R.run.since = 9; r.stand(mid(2), R.ys[7] - 2);
    assert.ok(until(r, 3, () => r.p.y < R.ys[9])); until(r, 2, () => r.p.grounded, pad); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[9]) < 2, `${Math.round(R.ys[9] - r.p.y)} over it`); assert.equal(R.run.holes[10], -1); assert.ok(R.log.some((q) => q.what === 'cheer' && q.f === 9));
  }
});
const host = (r: RealPlay) => (r.e as unknown as { pieceHost: unknown }).pieceHost, made = (R: RisePiece, r: RealPlay, f: number, c: number) => (R as unknown as { open(h: unknown, f: number, c: number): void }).open(host(r), f, c);
test('THE LAST CHIMNEY, NORMAL: a line under solid rock growls, then burns: a heart to whoever stays in it, once; who steps out in time keeps it; before the answer has shown where, never; on Easy never; and nowhere else', () => {
  const go = (set: Set, shown: boolean, pad: (r: RealPlay, X: number) => object, way = 'last') => {
    const { r, R, X, mid } = play(way, set), top = R.ys.length - 1, hp = r.p.hp; r.safe = false; (R as unknown as { base: number }).base = sectionOf(R.laid.row, top - 1).base; r.stand(mid(1), R.ys[top - 3]); wait(r, 0.1);
    (R as unknown as { answered: boolean }).answered = shown; made(R, r, top - 2, 1); made(R, r, top - 1, 1); R.ask = null; R.run.since = 9; r.stand(mid(1), R.ys[top - 2] - 2);
    until(r, 3, () => R.log.some((q) => q.what === 'bump' && q.f === top)); let growl = 0; for (let i = 0; i < 5 / DT; i++) { r.frame(pad(r, X)); if (R.flare && !R.flare.burns) growl += DT; }
    return { lost: hp - r.p.hp, growl, burnt: R.log.filter((q) => q.what === 'burns').length };
  };
  // (whoever is held in it)
  const stay = (r: RealPlay, X: number) => { r.p.x = X + 210; r.p.y = Math.min(r.p.y, 960); r.p.vy = 0; return {}; }, away = (r: RealPlay, X: number) => (r.p.x > X + 290 ? {} : { right: true });
  const a = go('normal', true, stay); assert.deepEqual([a.lost, a.burnt], [1, 1]); assert.ok(a.growl > 1.2, `${a.growl.toFixed(2)} s of warning`);
  assert.deepEqual([go('normal', true, away).lost, go('normal', false, stay).burnt, go('easy', true, stay).burnt, go('easy', true, stay).lost], [0, 0, 0, 0]);
  { const { r, R, mid } = play('friend'), hp = r.p.hp; r.safe = false; made(R, r, 1, 0); made(R, r, 2, 0); R.run.since = 9; r.stand(mid(0), R.ys[1] - 2); wait(r, 8); assert.equal(R.log.filter((q) => q.what === 'flare').length, 0); assert.equal(r.p.hp, hp); }
  assert.ok(FLARE.warns >= 1.2);
});
test('CRUST THAT BREATHES bears him, shivers, is gone, and comes again: caught on it he falls one floor and loses nothing; it never closes on him, and never opens under a line of his; on Easy it bears longer', () => {
  assert.ok(BREATH.shutEasy > BREATH.shut && BREATH.openEasy < BREATH.open); assert.ok(breathAt(BREATH.shut - 0.1, false).warns > 0.7 && !breathAt(BREATH.shut - 0.1, false).open && breathAt(BREATH.shut + 0.1, false).open);
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('quick', set), hp = r.p.hp; r.safe = false; R.beat = 0; r.stand(mid(1), R.ys[1]); wait(r, 1); assert.ok(r.p.grounded && Math.abs(r.p.y - R.ys[1]) < 2, 'it bears him');
    assert.ok(until(r, 5, () => r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2), 'and lets him down'); r.frame({}); assert.equal(r.p.hp, hp); assert.equal(Math.max(...R.log.filter((q) => q.what === 'fell').map((q) => q.c)), 1);
    const ps = R.laid.ids[0][1]; R.beat = (set === 'easy' ? BREATH.shutEasy : BREATH.shut) + 0.1; r.stand(mid(0), R.ys[0]); r.frame({}); assert.ok(r.platforms.find((q) => q.id === ps.mid)!.broken);
    for (let i = 0; i < 2 / DT; i++) { r.p.x = mid(1); r.p.y = R.ys[1] + 40; r.p.vy = 0; r.frame({}); assert.ok(r.platforms.find((q) => q.id === ps.mid)!.broken, 'not while he is in it'); }
    R.run.holes[2] = R.run.holes[3] = 1; R.run.age[2] = R.run.age[3] = 0; r.stand(mid(0), R.ys[3]); for (let i = 0; i < 4 / DT; i++) { R.run.age[2] = R.run.age[3] = 0; r.frame({}); if (i > 3) assert.ok(!r.platforms.find((q) => q.id === ps.mid)!.broken, 'never under his line'); }
  }
});
test('THE MIRROR WITH NO MIDDLE: his line at the left bumps his head and stays, though he goes down; a hole at the right in the floor that is left over, and the roof over it opens; up he goes. He gets down by his own warm hole', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('mirror', set); assert.ok(noMiddle(R.laid.row, 4)); assert.equal(lineFor(R.laid.row, 4, -1), 0);
    r.stand(mid(1), R.ys[0]); wait(r, 0.2); made(R, r, 1, 1); r.stand(mid(1) + 95, R.ys[1]); made(R, r, 2, 0); made(R, r, 3, 0); wait(r, 1.2); assert.equal(R.run.holes[4], 2, 'mirrored');
    r.stand(mid(0), R.ys[2] - 2); assert.ok(until(r, 3, () => R.log.some((q) => q.what === 'bump' && q.f === 4))); r.stand(mid(1) + 95, R.ys[1]); wait(r, 0.3);
    assert.ok(until(r, 4, () => r.p.grounded && Math.abs(r.p.y - R.ys[0]) < 2, { left: r.p.x > mid(1) + 20 }) || until(r, 4, () => Math.abs(r.p.y - R.ys[0]) < 2 && r.p.grounded), 'down by his own hole'); wait(r, 1); assert.deepEqual(R.run.holes.slice(2, 4), [0, 0], 'his line stands');
    r.stand(mid(2) + 20, R.ys[0]); wait(r, 0.2); r.frame({ press: true, jump: true }); assert.ok(until(r, 1, () => R.run.holes[1] === 2)); assert.ok(until(r, 1.2, () => R.run.holes[4] === 0), 'the one up there answers');
    R.run.since = 9; r.stand(mid(0), R.ys[1] - 2); assert.ok(until(r, 4, () => r.p.grounded && Math.abs(r.p.y - R.ys[4]) < 2), 'through');
  }
});
test('HELP COUNTS TRIES: who runs after the light in the mirror gets a sign after two or three changes of side, then the line; who butts in the very column gets it there; hops between two floors do not put it off; sitting down in the heat counts', () => {
  for (const set of ['normal', 'easy'] as const) {
    { const { r, R, mid } = play('copy', set); r.stand(mid(1), R.ys[0]); let n = 0; for (let c = 0; n < 8 && !R.log.some((q) => q.what === 'sign'); c = 2 - c, n++) { made(R, r, 1, c); wait(r, 1.2); } assert.ok(n >= 3 && n <= 4, `a sign after ${n} crusts`); assert.equal(R.ask!.c, 1);
      for (let c = 0; n < 16 && !R.log.some((q) => q.what === 'kind'); c = 2 - c, n++) { made(R, r, 1, c); wait(r, 1.2); } assert.ok(n <= 9, `and the line after ${n}`); }
    { const { r, R, mid } = play('chick', set), c = R.laid.row.chick!.c; breakAt(R.run, 2, c); r.stand(mid(c), R.ys[0]); let t = 0; for (; t < 60 && !R.log.some((q) => q.what === 'kind' || (q.what === 'hole' && q.n === 2)); t += DT) { R.run.holes[1] = -1; r.p.x = mid(c); r.frame({ press: Math.round(t / DT) % 30 === 0, jump: Math.round(t / DT) % 30 < 5 }); if (R.run.holes[1] >= 0 && !R.log.some((q) => q.what === 'kind')) { R.log.splice(0); } } assert.ok(t < 25, `where he stands, after ${t.toFixed(0)} s`); }
    { const { r, R, mid } = play('grows', set); breakAt(R.run, 1, 2); breakAt(R.run, 2, 2); r.stand(mid(0), R.ys[1]); wait(r, (set === 'easy' ? HEAL.openEasy : HEAL.open) + 0.5); let t = 0; for (; t < 20 && R.run.holes[1] < 0; t += DT) r.frame({ press: Math.round(t / DT) % 24 === 0, jump: Math.round(t / DT) % 24 < 5 }); assert.ok(t < HEAL.alone + 1.5, `hopping there, ${t.toFixed(1)} s`); }
    { const { r, R } = play('one', set); const was = (R as unknown as { short: number }).short; R.heat.heat = 0.99; breakAt(R.run, 1, 0); R.run.since = 9; r.stand(R.laid.row.x + 160, R.ys[1]); assert.ok(until(r, 9, () => R.log.some((q) => q.what === 'sits'))); assert.ok((R as unknown as { short: number }).short >= was + 1); }
  }
});
test('NEVER MORE THAN TWO FLOORS in one fall, through three holes in three columns, or a hole over crust that breathes; and after a moment that hole is open again', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, R, mid } = play('two', set); r.stand(mid(1), R.ys[3]); wait(r, 0.2); breakAt(R.run, 1, 0); breakAt(R.run, 2, 1); breakAt(R.run, 3, 1); R.run.cold = 1; r.stand(mid(1), R.ys[3] + 1); r.p.grounded = false;
    until(r, 3, () => { if (r.p.y > R.ys[2] + 40 && r.p.y < R.ys[1] - 4) r.p.x = mid(0); return r.p.grounded; }); assert.ok(Math.abs(r.p.y - R.ys[1]) < 2, `caught on the first floor: ${Math.round(R.ys[0] - r.p.y)} up`);
    assert.ok(until(r, 4, () => r.p.y > R.ys[1] + 30), 'and then on down by that hole, or he would be shut in');
  }
});
test('THE FRIEND CATCHES HIM: whoever falls through the gap on to the ocelot is up on that floor again if it is still open; standing by him nothing happens', () => {
  const { r, R, X, mid } = play('level'), b = R.ys.length - 5, up = R.ys[b + 1]; R.cat.phase = 'sits'; R.cat.t = 9; R.cat.over = true; R.cat.x = mid(1); R.cat.y = R.ys[b]; (R as unknown as { nth: number }).nth = 9; R.at = b;
  assert.equal(R.laid.row.floors[b].cells[1], 'b'); R.beat = BREATH.shut + 0.05; r.fly(mid(1), up - 6, 0, 300); R.cat.t = 9; assert.ok(until(r, 2, () => R.log.some((q) => q.what === 'catch'))); let high = 0; for (let i = 0; i < 20; i++) { r.frame({}); high = Math.max(high, R.ys[b] - r.p.y); } assert.ok(high > 135 && high < 200, `${Math.round(high)} up`);
  const n = () => R.log.filter((q) => q.what === 'catch').length; r.stand(X + 60, R.ys[b]); wait(r, 0.5); const was = n(); until(r, 3, () => r.p.x > X + 330, { right: true }); assert.equal(n(), was);
});
test('upright on the balcony the picture goes with him to the tree and back: he is whole in it all the way', () => {
  const { r, R, X, mid } = play('rest'), f = R.laid.row.rest!, e = r.e as unknown as { updateCamera?: unknown; viewCssW: number; viewCssH: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number } };
  delete e.updateCamera; e.viewCssW = 390; e.viewCssH = 844; e.applyZoom(); r.stand(mid(0), R.ys[f]); wait(r, 2); let far = 0;
  for (let i = 0; i < 12 / DT; i++) { r.frame(i * DT < 5 ? { left: true, press: i % 12 === 0, jump: i % 12 < 6 } : { right: true }); far = Math.min(far, r.p.x - X); assert.ok(r.p.x - 30 >= e.camera.x && r.p.x + 30 <= e.camera.x + e.camera.viewportWidth, `x ${Math.round(r.p.x - X)}: the picture begins at ${Math.round(e.camera.x - X)}`); }
  assert.ok(far < -290, `${Math.round(far)}`);
});

/** a hand that sees nothing: to and fro, a flick now and then, one hop or two, its thumb off the glass again at once */
function blind(way: string, set: Set, seed: number, cap: number) {
  const { r, R, X } = play(way, set, false), W = R.laid.row.floors[0].cells.length * RISE.w, top = R.ys.length - 1, hp = r.p.hp;
  // (headless he is shielded: off, or his hearts say nothing)
  r.safe = false;
  let a = seed * 7919, t = 0, dir = 1, till = 0, jumps: number[] = [], most = 0;
  const q = () => { a = (a + 0x6d2b79f5) | 0; let k = Math.imul(a ^ (a >>> 15), 1 | a); k = (k + Math.imul(k ^ (k >>> 7), 61 | k)) ^ k; return ((k ^ (k >>> 14)) >>> 0) / 4294967296; };
  // (stairs and a sill are made for a thumb's own flick; elsewhere the smallest tap must do)
  if (R.laid.row.rest !== undefined) r.useRealInput();
  r.stand(X + 60, R.ys[0]);
  for (; t < cap && !(r.p.grounded && Math.abs(r.p.y - R.ys[top]) < 4); t += DT) {
    if (t >= till) { const u = q(); dir = u < 0.38 ? 1 : u < 0.76 ? -1 : 0; till = t + 0.3 + q() * 0.7; if (q() < 0.62) { jumps = [t + q() * 0.2]; if (q() < 0.6) jumps.push(jumps[0] + 0.18 + q() * 0.25); } }
    const press = jumps.length > 0 && t >= jumps[0]; if (press) jumps.shift();
    if (r.p.x < X + (R.at === R.laid.row.rest ? -290 : 24)) dir = 1; if (r.p.x > X + W + 40) dir = -1;
    r.frame({ right: dir > 0, left: dir < 0, press, jump: press });
  }
  for (const e of R.log) if (e.what === 'fell') most = Math.max(most, e.c);
  return { t, up: r.p.grounded && Math.abs(r.p.y - R.ys[top]) < 4, most, hurt: hp - r.p.hp };
}
test('NOBODY IS STUCK: hands that see nothing all come out at the top, one chimney and the whole shaft, both settings; none falls more than two floors; none is hurt but in the last chimney, on Normal', () => {
  for (const [way, set, n, cap] of [['one', 'normal', 20, 240], ['all', 'normal', 12, 300], ['all', 'easy', 6, 300], ['ask', 'normal', 12, 200], ['ask', 'easy', 6, 200], ['down', 'normal', 12, 200], ['down', 'easy', 6, 200], ['two', 'normal', 8, 200], ['quick', 'normal', 20, 200], ['quick', 'easy', 10, 200], ['friend', 'normal', 30, 200], ['friend', 'easy', 10, 200], ['copy', 'normal', 12, 200], ['chick', 'normal', 12, 300], ['chick', 'easy', 6, 300], ['rest', 'normal', 12, 300], ['last', 'normal', 24, 300], ['last', 'easy', 10, 300], ['mirror', 'normal', 12, 300], ['mirror', 'easy', 6, 300], ['level', 'normal', 5, 900], ['level', 'easy', 3, 900]] as const) for (let seed = 1; seed <= n; seed++) {
    const b = blind(way, set, seed, cap);
    assert.ok(b.up && b.most <= 2 && (b.hurt === 0 || (set === 'normal' && (way === 'last' || way === 'level'))), `${way}, ${set}, hand ${seed}: ${JSON.stringify(b)}`);
  }
});
test('THE RING SAYS HERE, AND IT IS TRUE: he stands under it, the stone works more and more, and within about 4 s the line and the roof are open and lift him; the ring lies there till then; beside it nothing comes; and whoever builds there himself is not overtaken (READ-1, 12-28: 9 to 14 s, the ring gone after 4)', () => {
  for (const set of ['normal', 'easy'] as const) for (const [way, c] of [['ask', 2], ['copy', 1], ['mirror', 0]] as const) {
    const ring = () => { const q = play(way, set), top = q.R.ys.length - 1; q.R.ask = { t: ASK.lands, c, roof: top, f: 0 }; (q.R as unknown as { signed: boolean }).signed = true; return { ...q, top }; }, opened = (R: RisePiece, top: number) => R.run.holes[top] === c || R.at >= top;
    { const { r, R, mid, top } = ring(); r.stand(mid(c) + 30, R.ys[0]); let t = 0, was = 0, gave = -1; for (; t < 9 && R.at < top; t += DT) { r.frame({}); const on = R.ask?.on ?? 0; if (!R.log.some((q) => q.what === 'kind')) { assert.ok(R.ask, `${way} ${set}: the ring is there at ${t.toFixed(1)} s`); assert.ok(on >= was, 'more and more'); was = on; } else if (gave < 0) gave = t; }
      assert.ok(gave > 3 && gave <= 4, `${way} ${set}: it gives after ${gave.toFixed(1)} s`); assert.ok(t < 7.5, `${way} ${set}: he stands there and does nothing: out after ${t.toFixed(1)} s, at ${R.at}`); }
    { const { r, R, mid, top } = ring(); r.stand(mid(c === 1 ? 0 : 1), R.ys[0]); wait(r, 12); assert.ok(!opened(R, top) && R.ask, `${way} ${set}: beside it nothing comes, and it waits`); }
    // (his line stands there, spent, under a roof that is shut: the place he stood 5 s in)
    if (way !== 'ask') { const { r, R, mid, top } = ring(); breakAt(R.run, top - 1, c); breakAt(R.run, top - 2, c); if (top > 3) breakAt(R.run, 1, c); R.run.cold = c; r.stand(mid(c), R.ys[0]); let t = 0; for (; t < 9 && R.at < top; t += DT) r.frame({}); assert.ok(t < 7.5, `${way} ${set}: with his own line cold: out after ${t.toFixed(1)} s, at ${R.at}`); }
  }
  // (he builds: his first hole there sets it back, and the line is his)
  { const { r, R, mid } = play('ask'); R.ask = { t: ASK.lands, c: 2, roof: 3, f: 0 }; r.stand(mid(2), R.ys[0]); wait(r, 3); breakAt(R.run, 1, 2); r.frame({}); assert.ok((R.ask!.on ?? 9) <= ASK.opens - ASK.builds + 0.1); }
});
test('THE FIRE WARNS HIM ON HIS FEET: thrown against the solid roof of the last chimney he falls back through the line, and from the moment he stands he has a second before it burns', () => {
  const { r, R, mid } = play('last'), top = R.ys.length - 1, hp = r.p.hp; r.safe = false; (R as unknown as { answered: boolean }).answered = true; made(R, r, top - 2, 1); made(R, r, top - 1, 1); R.ask = null; R.run.since = 9; r.stand(mid(1), R.ys[top - 3]);
  assert.ok(until(r, 4, () => R.log.some((q) => q.what === 'flare')), 'his head has met rock'); assert.ok(!r.p.grounded); assert.ok(until(r, 4, () => r.p.grounded)); let t = 0; for (; t < 4 && !R.flare?.burns; t += DT) r.frame({}); assert.ok(t >= 1 && t < 1.4, `${t.toFixed(2)} s on his feet`); void hp;
});
