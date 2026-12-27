/** THE SLOW COAL HE TAPS BACK (tapCoal.ts, pieces/tapCoalPiece.ts; ENG-W9FIRE), in the real engine: it comes, he taps it, it comes again; how he meets it is how it comes back; it never costs a heart; and what is heard and seen of it really is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAL_AT, COAL_TOY, coalLayout, coalRow } from './direct/coalHarness.ts';
import type { TapCoalPiece } from './pieces/tapCoalPiece.ts';
import { newSpark, SPARK, stepSpark } from './littleSpark.ts';
import { aimOf, TAP, tapCoalFaults } from './tapCoal.ts';
import { LEVEL_94, level94Layout, S94, STANDS_94, WORDS_94 } from './direct/level94.ts';
import { PHYS } from './physics.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';

const SETS = ['normal', 'easy'] as const;
const on = (set: 'normal' | 'easy', ever = false) => { const r = chairToy(COAL_TOY, () => coalLayout(ever), set), C = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'tapCoal') as unknown as TapCoalPiece; r.safe = false; return { r, C, c: () => C.runs[0] }; };
const till = (o: ReturnType<typeof on>, ok: () => boolean, pad: () => object = () => ({}), most = 300) => { let n = 0; while (!ok() && n++ < most) o.r.frame(pad()); assert.ok(ok(), `not so after ${most} steps: ${o.c().phase}, he at ${Math.round(o.r.p.x)}`); };
const count = (o: ReturnType<typeof on>, what: string) => o.C.log.filter((q) => q.what === what).length;

test('three thumbs, late, a child\'s, one that never stops: six home, or fewer when one goes by over the bowl; the last stays in the lamp, no heart is lost, both settings', () => {
  for (const set of SETS) for (const who of WHO) {
    const o = on(set), hand = handFor(who), hp = o.r.p.hp; let n = 0;
    while (o.c().phase !== 'lit' && n++ < 30 * 40) o.r.frame(hand(o.r.e as never));
    assert.equal(o.c().phase, 'lit', `${set} ${who}`); assert.ok(who === 'never' ? count(o, 'tap') <= 6 : count(o, 'tap') === 6, `${set} ${who}: ${count(o, 'tap')}`); assert.equal(o.r.p.hp, hp);
  }
});
test('it is heard and seen: every tap a thump, a note and sparks, every landing its dust and its sound, counted at the speaker', () => {
  const o = on('normal'), said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playSniff', 'playHitImpact', 'playRoadStep', 'playWhoosh', 'playPuzzle'], was = names.map((n) => s[n]);
  names.forEach((n, i) => { s[n] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? `${n}: no such sound` : n); return v; }; });
  try { const hand = handFor('late'); let n = 0; while (o.c().phase !== 'lit' && n++ < 1200) o.r.frame(hand(o.r.e as never)); } finally { names.forEach((n, i) => { s[n] = was[i]; }); }
  const heard = (n: string) => said.filter((q) => q === n).length;
  assert.ok(heard('playHitImpact') >= 6); assert.equal(heard('playRoadStep'), 7, 'six notes and the lamp\'s'); assert.ok(heard('playWhoosh') >= 6);
  assert.equal(heard('playPuzzle'), count(o, 'lands') + count(o, 'hot')); assert.ok(!said.some((q) => q.includes('no such')), said.join());
  assert.equal(o.C.sparks.made, count(o, 'tap') + count(o, 'lands') + count(o, 'hot') + 1);
});
/** he stands at x, the coal has settled at his arm's length; he taps it from the ground, or hops, and taps it in the air so many steps on. Did it go in, and what else */
const thrown = (set: 'normal' | 'easy', x: number, hop: number | null) => {
  const o = on(set); till(o, () => Math.abs(o.r.p.x - x) < 9 && Math.abs(o.r.p.vx) < 5, () => ({ right: o.r.p.x < x - 6, left: o.r.p.x > x + 6 })); till(o, () => o.c().phase === 'spot');
  if (hop !== null) for (let i = 0; i < hop; i++) o.r.frame({ press: i === 0, jump: true }); o.r.frame({ punch: true, jump: hop !== null }); for (let i = 0; i < 12; i++) o.r.frame({});
  return { taps: o.c().taps, goes: o.c().phase === 'lamp', rim: count(o, 'rim') > 0, o };
};
test('THE LAMP IS A REAL THROW: hopped at and hit in the air from the left of the lamp it goes in, on the very first tap; tapped from the ground it is too flat from everywhere, till the sixth, which goes in whatever he does; and where and how high he hits it counts: near under the lamp it knocks on the bowl, at the top of his hop from far off it flies over', () => {
  const L = coalRow(COAL_AT.x, COAL_AT.floor).lamp!; let knocks = 0;
  for (const set of SETS) {
    let good = 0, all = 0; for (let x = COAL_AT.x - 200; x <= COAL_AT.x + 180; x += 40) for (const hop of [1, 3, 5, 8, 10]) { const q = thrown(set, x, hop); if (q.taps !== 1) continue; all++; if (q.goes) good++; if (q.rim) knocks++; }
    assert.ok(all >= 40 && good / all > 0.45 && good / all < 0.8, `${set}: ${good} of ${all} hits out of a hop went in`);
    for (let x = COAL_AT.x - 120; x <= COAL_AT.x + 90; x += 30) { const q = thrown(set, x, null); assert.equal(q.taps, 1, `${set} at ${x}`); assert.ok(!q.goes, `${set}: a settled one tapped from the ground at ${x} went in`); }
    assert.ok(thrown(set, COAL_AT.x - 40, 4).goes, `${set}: the first tap, well hit`); assert.ok(thrown(set, L.x + 10, 4).rim, `${set}: from right under the lamp it knocks`); { const over = thrown(set, COAL_AT.x - 120, 8); assert.ok(over.taps === 1 && !over.goes && !over.rim, `${set}: over it`); }
    const o = on(set); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); for (let n = 1; n <= 6; n++) { till(o, () => o.c().phase === 'spot', () => ({}), 400); if (Math.abs(o.c().x - o.r.p.x) > 70) till(o, () => Math.abs(o.c().x - o.r.p.x) < 66, () => ({ right: o.c().x > o.r.p.x, left: o.c().x < o.r.p.x })); o.r.frame({ punch: true }); till(o, () => o.c().taps === n, undefined, 20); assert.equal(o.c().phase === 'lamp', n === 6, `${set}: tap ${n}`); }
  }
  assert.ok(knocks >= 6); assert.ok(TAP.rim < TAP.bowl[0]);
});
test('one that goes by a little too low knocks on the bowl, and is heard', () => {
  let n = 0; for (const set of SETS) for (let x = COAL_AT.x - 60; x <= COAL_AT.x + 110; x += 10) for (const hop of [2, 4, 6]) { const q = thrown(set, x, hop); if (!q.rim) continue; n++; assert.ok(!q.goes && q.o.C.heard.includes('rim')); } assert.ok(n > 0, 'none knocked');
});
test('THE LITTLE COAL COMES WITH HIM: out of the bowl when the lamp burns, after him, waiting where he waits, never left behind however he runs, and at last it lies on the mat; nothing he does hurts it', () => {
  for (const how of ['runs', 'stops', 'turns back'] as const) {
    const q = newSpark(1000, 750), mat = 2000, floor = 1000, dt = 1 / 30; let him = 1000, most = 0, rest = 0; const said: string[] = [];
    for (let i = 0; i < 900 && q.phase !== 'lies'; i++) { const t = i * dt, go = how === 'runs' ? 1 : how === 'stops' ? (t % 4 < 2 ? 1 : 0) : t < 3 ? 1 : t < 5 ? -1 : 1; him = Math.min(mat + 120, him + go * PHYS.maxRun * dt); const ev = stepSpark(q, dt, him, floor, mat); if (ev) said.push(ev); if (q.phase === 'with' && i > 60) { most = Math.max(most, Math.abs(q.x - him)); if (!go && t % 4 > 3 && Math.abs(q.x - him) < SPARK.behind + 20) rest++; } assert.ok(q.y <= floor - SPARK.r + 0.01); }
    assert.equal(q.phase, 'lies', how); assert.equal(q.x, mat); assert.deepEqual([said[0], said.at(-1)], ['out', 'lies']); assert.ok(most < 330, `${how}: ${Math.round(most)} px behind him`); if (how === 'stops') assert.ok(rest > 20);
  }
  // (and in 9-4: it lies on the mat before he is at the door)
  for (const set of SETS) for (const who of WHO) {
    const r = chairToy(LEVEL_94, level94Layout, set), P = (k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k), R = P('lampRoad') as unknown as LampRoadPiece, C = P('tapCoal') as unknown as TapCoalPiece; r.safe = false; R.runs.forEach((q, i) => { if (i < STANDS_94.length - 1) { q.done = true; q.lit.fill(0); } }); r.stand(STANDS_94.at(-1)!.x0 - 40, S94.floor);
    const hand = handFor(who); let n = 0; while (!won(r.e as never) && n++ < 1500) r.frame(hand(r.e as never)); assert.ok(won(r.e as never), `${set} ${who}`); assert.equal(C.little.get(0)!.phase, 'lies', `${set} ${who}`); assert.ok(C.heard.includes('out') && C.heard.includes('lies'));
  }
});
test('how he meets it is how it comes back: settled it goes low; out of a jump it is a lob, and comes again higher', () => {
  const tall = (jump: boolean) => {
    const o = on('normal', true);
    till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
    if (jump) { o.r.frame({ press: true, jump: true }); for (let i = 0; i < 3; i++) o.r.frame({ jump: true }); }
    o.r.frame({ punch: true }); till(o, () => count(o, 'tap') === 1, undefined, 20);
    till(o, () => count(o, 'comes') === 2); let top = Infinity; till(o, () => o.c().phase === 'hops', () => { top = Math.min(top, o.c().y); return {}; });
    return COAL_AT.floor - top;
  };
  const low = tall(false), high = tall(true);
  assert.ok(high > low + 60, `low ${Math.round(low)}, high ${Math.round(high)}`);
});
test('a rally gets quicker, touch by touch, to about 1.1 s by the fifth, on Easy 1.4; let one settle, and it is slow again', () => {
  for (const set of SETS) {
    const o = on(set, true), taps = () => o.C.log.filter((q) => q.what === 'tap').map((q) => q.t); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true }));
    const volley = () => { const c = o.c(), d = c.x - o.r.p.x; return (c.phase === 'come' || c.phase === 'hops') && Math.abs(d) < 84 && o.r.p.y - c.y < 60 ? { punch: true } : {}; };
    till(o, () => taps().length >= 6, volley, 600);
    const t = taps(), gap = t.slice(1).map((q, i) => q - t[i]), say = `${set}, touch to touch: ${gap.map((q) => q.toFixed(2)).join(' ')}`;
    assert.ok(gap[0] > 1.5 && gap[0] < 1.95, say); for (let i = 1; i < 4; i++) assert.ok(gap[i] <= gap[i - 1] + 0.07, say);
    assert.ok(Math.abs(gap[3] - (set === 'easy' ? 1.4 : 1.1)) < 0.13, say);
    till(o, () => o.c().phase === 'spot'); assert.equal(o.c().run, 0); const n = taps().length; till(o, () => taps().length > n, () => ({ punch: o.c().phase === 'spot' }), 40); till(o, () => taps().length > n + 1, volley);
    const u = taps(); assert.ok(u[n + 1] - u[n] > 1.5, `after a miss: ${(u[n + 1] - u[n]).toFixed(2)}`);
  }
});
test('belted, it goes far, there is a sniff and a wait, and it comes again more slowly', () => {
  const o = on('normal', true); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
  const come = o.c().arc.T; void come;
  (o.r.e.input.state as { megaPunchPressed: boolean }).megaPunchPressed = true; (o.r.e as { atk: unknown }).atk = null;
  const e = o.r.e as unknown as { startAttack(w: string): void }; e.startAttack('mega'); o.r.frame({});
  till(o, () => count(o, 'belt') === 1, undefined, 20); till(o, () => count(o, 'sniff') === 1); assert.equal(count(o, 'comes'), 1); till(o, () => count(o, 'comes') === 2);
  assert.ok(o.c().arc.T > 1.05, `${o.c().arc.T}`); assert.equal(o.c().taps, 1, 'and it counts');
});
test('it never costs a heart, and never puts him in a wall or off the floor: he runs through it both ways, stands, hops on it; two walls beside him', () => {
  for (const set of SETS) for (const way of [1, -1, 0]) {
    const o = on(set, true), hp = o.r.p.hp; till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
    for (let i = 0; i < 240; i++) { const f = Math.floor(i / 40) % 2 ? -way : way; o.r.frame({ right: f > 0, left: f < 0, press: way === 0 && i % 25 === 0, jump: way === 0 }); assert.ok(o.r.p.y <= COAL_AT.floor + 1 && o.r.p.x > 20 && o.r.p.x < COAL_AT.width); }
    assert.equal(o.r.p.hp, hp); if (way) assert.ok(count(o, 'hot') > 0, 'it is hot');
  }
  // (a wall close behind him: he hops up, never back into it)
  const o = on('normal', true); till(o, () => o.r.p.x > COAL_AT.x - 60, () => ({ right: true })); till(o, () => o.c().phase === 'spot');
  const side = o.c().x > o.r.p.x ? 1 : -1, face = o.r.p.x - side * 40, wall = { ...o.r.platforms[0], id: 9999, x: side > 0 ? face - 40 : face, y: COAL_AT.floor - 300, width: 40, height: 300 }; o.r.platforms.push(wall);
  let n = 0; while (!count(o, 'hot') && n++ < 90) o.r.frame({ right: side > 0, left: side < 0 });
  assert.ok(count(o, 'hot')); for (let i = 0; i < 30; i++) { o.r.frame({}); assert.ok((o.r.p.x - face) * side > 0, `in the wall: ${o.r.p.x - face}`); }
});
test('a row that cannot run fair is refused, by name', () => {
  const floors = [{ x0: 0, x1: 2000, y: 1000 }];
  assert.deepEqual(tapCoalFaults(coalRow(640, 1000), floors), []);
  assert.match(tapCoalFaults(coalRow(640, 900), floors).join(), /level floor/); assert.match(tapCoalFaults(coalRow(640, 1000, { from: { x: 700, up: 100 } }), floors).join(), /out of the dark/); assert.match(tapCoalFaults(coalRow(640, 1000, { from: { x: 1100, up: 150 } }), floors).join(), /out of the picture/); assert.match(tapCoalFaults(coalRow(640, 1000, { beside: 6 }), floors).join(), /fewer than all/);
});
test('NEVER BEHIND THE POST: wherever he stands, at the post or beyond it, it comes to rest on the near side of it, where he can send it by the lamp', () => {
  const L = coalRow(COAL_AT.x, COAL_AT.floor).lamp!;
  for (const set of SETS) for (const taps of [0, 1, 4]) for (let x = L.x - 90; x <= L.x + 50; x += 10) {
    const o = on(set); o.r.stand(x, COAL_AT.floor); o.c().taps = taps; let n = 0; while (o.c().phase !== 'spot' && n++ < 300) o.r.frame({}); for (let i = 0; i < 40; i++) o.r.frame({}); const c = o.c(), p = o.r.p;
    assert.equal(c.phase, 'spot'); assert.ok(c.x <= L.x - TAP.post + 1, `${set}, he at ${Math.round(p.x - L.x)} from the post, it at ${Math.round(c.x - L.x)}`); assert.equal(o.C.log.filter((q) => q.what === 'hot').length, 0, `${set}, ${taps} taps, at ${x - L.x}: it came down on him`);
    if (Math.abs(c.x - p.x) < TAP.reach - 4) assert.ok(aimOf(c, o.C.rows[0], { x: p.x, y: p.y, facing: c.x < p.x ? -1 : 1, grounded: true }, set === 'easy'), `${set}, at ${x - L.x}: his tap sends it by the lamp`); else assert.ok(taps === 4, 'only one of the last three is his to walk to');
  }
});
test('THE VERY FIRST ONE comes to his foot and lies there, he bends and looks down at it; five seconds without a tap, and Dot says what to do, once; from the second on it waits at his arm\'s length', () => {
  for (const set of SETS) {
    const r = chairToy(LEVEL_94, level94Layout, set), P = (k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k), R = P('lampRoad') as unknown as LampRoadPiece, C = P('tapCoal') as unknown as TapCoalPiece, row = C.rows[0], c = () => C.runs[0], looks = () => (C as unknown as { looks: number }).looks;
    r.safe = false; R.runs.slice(0, -1).forEach((q) => { q.done = true; q.lit.fill(0); }); const said: Array<[string, string]> = [], cb = (r.e as unknown as { callbacks: { onGuide?: (t: string) => void } }).callbacks; cb.onGuide = (t: string) => { if (t) said.push([t, c().phase]); };
    r.stand(row.x - 20, row.floor); let n = 0; while (looks() < 0.5 && n++ < 200) r.frame({}); const hp = r.p.hp;
    assert.ok(looks() >= 0.5, `${set}: he looks at it, ${c().phase}`); assert.ok(n / 30 < 4.2, `${(n / 30).toFixed(1)} s`); assert.ok(Math.abs(c().x - r.p.x) < TAP.foot + 4 && Math.abs(c().x - r.p.x) > TAP.touch, `at his foot: ${Math.abs(c().x - r.p.x).toFixed(0)}`); assert.equal(said.length, 0, 'no word at once');
    n = 0; while (!said.length && n++ < 200) r.frame({}); const came = C.log.find((q) => q.what === 'lands')!.t; assert.deepEqual(said, [[WORDS_94.tap, 'spot']]); assert.ok(Math.abs(r.t - came - TAP.told) < 0.15, `${(r.t - came).toFixed(1)}`); for (let i = 0; i < 200; i++) r.frame({}); assert.ok(!C.log.some((q) => q.what === 'hot'), 'it never burns him there'); assert.equal(r.p.hp, hp);
    r.frame({ punch: true }); n = 0; while (!c().taps && n++ < 12) r.frame({}); assert.equal(c().taps, 1, 'one tap has it'); r.frame({}); assert.ok(looks() < 0); n = 0; while (c().phase !== 'spot' && n++ < 200) r.frame({}); for (let i = 0; i < 60; i++) r.frame({}); assert.ok(Math.abs(c().x - r.p.x) > TAP.stand - 6, `${Math.abs(c().x - r.p.x)}`); assert.ok(looks() < 0); assert.equal(said.length, 1);
  }
  assert.match(tapCoalFaults(coalRow(640, 1000, { tells: 'a b c d e f g h i' }), [{ x0: 0, x1: 1500, y: 1000 }]).join(), /what Dot says/);
});
