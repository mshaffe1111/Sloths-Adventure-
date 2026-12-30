/** BRANCHES OVER THE FIRE (emberBranch.ts, pieces/emberBranchPiece.ts, clawRoot.ts `tap`; ENG-W9FIRE), in the real engine: a tap flips him and is never a punch there, each side is safe from the other's ember, black bark holds a moment and his claws have him, the pot goes hiss */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy, onChairToy } from './direct/chairsToy.ts';
import { fireGlow } from './fireLine.ts';
import { BLACK93, comes93, LEVEL_93, level93Layout, S93 as T, TWO } from './direct/level93.ts';
import { CLAW } from './clawRoot.ts';
import { BRANCH, emberFaults } from './emberBranch.ts';
import { GameEngine } from './engine.ts';
import { STICK } from './stickInsect.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import { REACH_FIRE, RealReach } from './realReach.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';
import { fireRun } from '../../tools/inspect/fireBots.ts';
import { FIRE_SKILL } from '../../tools/inspect/fireSkill.ts';

const SETS = ['normal', 'easy'] as const;
const on = (set: (typeof SETS)[number] = 'normal') => { const r = chairToy(LEVEL_93, level93Layout, set), B = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'emberBranch') as unknown as EmberBranchPiece; r.safe = false; return { r, B }; };
const calm = (o: ReturnType<typeof on>) => { for (const q of o.B.row.embers) void q; o.B.fires.clear(); };
const swings = (r: ReturnType<typeof on>['r']) => (r.e as unknown as { swingId: number }).swingId;

test('a tap on the branch rolls him under, another brings him back, at the same place; neither is a punch; on plain ground a tap is a punch as ever', () => {
  for (const set of SETS) for (const touch of [false, true]) {
    const o = on(set); if (touch) o.r.useRealInput(undefined, true); o.r.stand(760, T.y); for (let i = 0; i < 10; i++) o.r.frame({}); const n = swings(o.r), x = o.r.p.x;
    o.r.frame({ punch: true }); for (let i = 0; i < 16; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.hanging, `${set} ${touch}: under it`); assert.ok(Math.abs(o.r.p.x - x) < 2);
    o.r.frame({ punch: true }); for (let i = 0; i < 16; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.grounded && !o.r.p.hanging && Math.abs(o.r.p.y - T.y) < 1); assert.equal(swings(o.r), n, 'no fist');
    // (a second tap that comes while he is still going round is not lost)
    o.r.frame({ punch: true }); for (let i = 0; i < 4; i++) o.r.frame({}); o.r.frame({ punch: true }); for (let i = 0; i < 26; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.grounded, 'two quick taps: down, and up again');
    o.r.stand(300, T.y); for (let i = 0; i < 6; i++) o.r.frame({}); o.r.frame({ punch: true }); o.r.frame({}); assert.equal(swings(o.r), n + 1);
  }
});
test('a finger put down to flick throws a tap as it lands and takes it back: he jumps, and is never rolled under; one that is not taken back flips him, that much later', () => {
  const o = on(), inp = o.r.useRealInput(undefined, true); o.r.stand(760, T.y); for (let i = 0; i < 10; i++) o.r.frame({});
  inp.triggerTouchPunch(100); o.r.frame({}); assert.ok(!o.r.p.hanging, 'it waits'); inp.triggerTouchPunchCancel(); let high: number = T.y; for (let i = 0; i < 20; i++) { o.r.frame({ press: i === 0, jump: i < 5 }); calm(o); high = Math.min(high, o.r.p.y); assert.ok(!o.r.p.hanging); } assert.ok(high < T.y - 40);
  for (let i = 0; i < 20; i++) o.r.frame({}); inp.triggerTouchPunch(100); let n = 0; while (!o.r.p.hanging && n++ < 20) o.r.frame({}); assert.ok(n >= 2 && n <= 5, `${n} steps`);
});
test('each ember has who is on its side, and not who is on the other; under the roof of leaves, where no hop clears the one on top, a flick up as it is at him takes him to the other side too (the sweep of slips, 12-28)', () => {
  const meet = (embersFrom: number, x: number, how: 'top' | 'under' | 'hops') => { const o = on(); o.r.stand(x, T.y); for (let i = 0; i < 3; i++) o.r.frame({}); if (how === 'under') { o.r.frame({ punch: true }); for (let i = 0; i < 14; i++) o.r.frame({}); } let hop = -9; for (let i = 0; i < 150; i++) { const q = o.B.fires.list.find((f) => f.phase === 'fly' && f.x > o.r.p.x); if (how === 'hops' && hop < 0 && q && q.x - o.r.p.x < 90) hop = i; o.r.frame({ press: i === hop, jump: hop >= 0 && i - hop < 6 }); for (const b of o.B.bark.flat()) b.black = false; } void embersFrom; return o.B.fires.log.filter((q) => q.what === 'touch').length; };
  assert.equal(meet(1480, 1020, 'top'), 1); assert.equal(meet(1480, 1020, 'under'), 0); assert.equal(meet(1480, 1020, 'hops'), 0);
  // (the second branch's second one comes from below)
  const low = (under: boolean) => { const o = on(); o.r.stand(1970, T.y); for (let i = 0; i < 3; i++) o.r.frame({}); if (under) { o.r.frame({ punch: true }); for (let i = 0; i < 12; i++) o.r.frame({}); } for (let i = 0; i < 110; i++) { for (const b of o.B.bark.flat()) b.black = false; o.r.frame({}); } return o.B.fires.log.filter((q) => q.what === 'touch' && q.y > T.y).length; };
  assert.equal(low(false), 0); assert.equal(low(true), 1);
});
test('where an ember rolled the bark is black: it ticks, holds him so long, and falls off; he drops into his claws, not a heart gone; who runs on is never dropped; put back, it is whole', () => {
  for (const set of SETS) {
    const o = on(set), hp = o.r.p.hp, b = o.B.bark[0][4], mid = (b.x0 + b.x1) / 2; b.black = true; o.r.stand(mid, T.y); let n = 0; while (!b.gone && n++ < 90) { o.r.frame({}); calm(o); }
    assert.ok(Math.abs(n / 30 - (set === 'easy' ? BRANCH.holds.easy : BRANCH.holds.normal)) < 0.12, `${set}: ${n} steps`); assert.ok(o.B.log.filter((q) => q.what === 'tick').length >= 3);
    for (let i = 0; i < 30 && !o.r.p.hanging; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.hanging, `${set}: in his claws`); assert.equal(o.r.p.hp, hp);
    o.B.respawn(); assert.ok(!b.gone && !b.black && !o.r.platforms.find((q) => q.id === b.id)!.broken);
    const q = on(set); q.B.row.embers.forEach((_, i) => (q.B as unknown as { let: Set<number> }).let.add(i)); /* (nothing sits in his way: he runs) */ for (const k of q.B.bark[0]) k.black = true; q.r.stand(T.b1[0] + 110, T.y); for (let i = 0; i < 80; i++) { q.r.frame({ right: true }); calm(q); } assert.equal(q.B.log.filter((e) => e.what === 'falls' && e.x > T.b1[0] + 1).length, 0);
  }
});
test('THE POT, and nothing unseen stops him: who only holds right walks to the very brink, stops there by himself, and has the answer within five seconds: the pot, the drop, the hiss, and somebody lies across the fire; it comes out wherever he stands from before the flame to the brink; walking about nothing is caught', () => {
  const edge = T.r5[1];
  for (const set of SETS) {
    const o = on(set); o.r.safe = true; o.r.stand(T.r5[0] + 120, T.y); let n = 0, brink = -1, hiss = -1, way = -1, most = 0; while (n++ < 400 && way < 0) { o.r.frame({ right: true }); if (hiss < 0) most = Math.max(most, o.r.p.x); if (brink < 0 && o.r.p.x > edge - BRANCH.brink - 1) brink = n; if (hiss < 0 && o.B.drip.done) hiss = n; if (o.r.p.x > edge + 60) way = n; }
    assert.ok(brink > 0 && most <= edge - BRANCH.brink + 8 && most > edge - 30, `${set}: to the very brink: ${Math.round(edge - most)} px before it`); assert.ok(hiss > 0 && (way - brink) / 30 < 5, `${set}: the way is open ${((way - brink) / 30).toFixed(1)} s after he stands there`); assert.ok(o.r.p.y < T.y + 8, 'and it carries him');
    for (const x of [T.flame - BRANCH.reach + 20, T.flame - 60, T.flame, edge - 40]) { const q = on(set); q.r.stand(x, T.y); let k = 0; while (!q.B.drip.done && k++ < 150) q.r.frame({}); assert.ok(q.B.drip.done, `${set}: he stands ${x - T.flame} from it`); }
    const w = on(set); w.r.stand(T.flame - 60, T.y); for (let k = 0; k < 200; k++) w.r.frame({ right: k % 24 < 12, left: k % 24 >= 12 }); assert.ok(!w.B.drip.done, `${set}: walking about`);
    // (he hops off the brink: nobody who is hidden catches him, he is set back and stands)
    const h = on(set); h.r.safe = true; h.r.stand(edge - 90, T.y); h.B.drip.t = -99; for (let k = 0; k < 90; k++) h.r.frame({ right: true, press: k === 14, jump: k > 13 && k < 30 }); assert.ok(!h.r.p.hanging, `${set}: he hangs in the air at ${Math.round(h.r.p.x)}, ${Math.round(h.r.p.y)}`);
  }
});
test('it is heard: each piece of bark that falls, each tick, the hiss, counted at the speaker', () => {
  const said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playCrumble', 'playPuzzle', 'playHiss'], was = names.map((k) => s[k]); names.forEach((k, i) => { s[k] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? 'no such sound' : k); return v; }; });
  const o = on(); try { const b = o.B.bark[0][4]; b.black = true; o.r.stand((b.x0 + b.x1) / 2, T.y); for (let i = 0; i < 40; i++) { o.r.frame({}); calm(o); } o.r.stand(T.flame, T.y); for (let i = 0; i < 100; i++) o.r.frame({}); } finally { names.forEach((k, i) => { s[k] = was[i]; }); }
  const n = (w: string) => o.B.log.filter((q) => q.what === w).length, heard = (k: string) => said.filter((q) => q === k).length;
  assert.equal(heard('playCrumble'), 1); assert.equal(heard('playPuzzle'), n('tick')); assert.ok(n('tick') >= 3); assert.equal(heard('playHiss'), n('hiss') + n('floor')); assert.equal(n('hiss'), 1); assert.ok(!said.includes('no such sound')); assert.ok(o.B.sparks.made >= 2);
});
test('NONE STAYS AWAY ON NORMAL: with two hearts left every ember comes all the same, and glows half a second longer; on Easy, with two left, none comes; there they cost nothing', () => {
  const run = (set: (typeof SETS)[number], hp: number) => { const o = on(set), { r, B } = o; r.e.player.hp = hp; let lost = 0; const glows: number[] = []; for (const q of B.row.embers) { const root = B.roots[q.branch], n = B.fires.log.length; B.fires.clear(); r.stand(Math.max(root.x0 + 40, q.from - 420), root.y); for (let i = 0; i < 100; i++) { r.frame({ right: r.p.x < q.from - 60 }); lost += Math.max(0, hp - r.p.hp); r.p.hp = hp; } const log = B.fires.log.slice(n), g = log.find((k) => k.what === 'glow'), out = log.find((k) => k.what === 'out'); if (g && out) glows.push(out.t - g.t); } return { lost, glows, of: B.row.embers, sent: B.fires.log.filter((k) => k.what === 'glow').length, xs: B.fires.log.filter((k) => k.what === 'glow').map((k) => k.x) }; };
  const few = run('normal', BRANCH.spares), well = run('normal', 5), n = on().B.row.embers.length; assert.ok(few.sent >= n, `every one of them comes: ${few.sent} of ${n}`); assert.ok(few.lost >= 6, `${few.lost}`);
  // (half a second more to the one who runs at it: it sets off from so much further on, else it would only come out nearer to him; who stands near it already has it as longer glow)
  assert.ok(Math.min(...well.glows) < fireGlow(false) + 0.05); const from = (hp: number, q: (typeof few.of)[number], back: number, runs: boolean) => { const { r, B } = on(); r.e.player.hp = hp; const root = B.roots[q.branch], one = B.row.embers.findIndex((k) => k.from === q.from && k.side === q.side && k.branch === q.branch); r.stand(Math.max(root.x0 + 20, q.from - back), root.y); B.row.embers.forEach((_, k) => { if (k !== one) (B as unknown as { near: boolean[] }).near[k] = true; }); let t = -1, x = 0; for (let i = 0; i < 90; i++) { r.frame({ right: runs }); r.p.hp = hp; const g = B.fires.list.find((k) => Math.abs(k.spec.from - q.from) < 1 && k.spec.side === q.side); if (g && t < 0) { t = r.t; x = r.p.x; } if (g?.phase === 'fly') return { x, glow: r.t - t }; if (g?.phase === 'gone') break; } return { x, glow: NaN }; };
  let n0 = 0; for (const q of few.of) { if (q.once || q.wait) continue; const root = on().B.roots[q.branch]; if (q.from - 740 < root.x0 + 20 || root.stumps?.length) continue; n0++; const a = from(BRANCH.spares, q, 740, true), b = from(5, q, 740, true); assert.ok(b.x - a.x >= BRANCH.few * 310 - 25, `${q.from}: from ${Math.round(a.x)}, well ${Math.round(b.x)}`); } assert.ok(n0 >= 3, `${n0}`);
  { const q = few.of[2], a = from(BRANCH.spares, q, 200, false), b = from(5, q, 200, false); assert.ok(a.glow - b.glow >= BRANCH.few - 0.04, `standing: ${a.glow.toFixed(2)}, ${b.glow.toFixed(2)}`); }
  const easy = run('easy', BRANCH.spares), asks = on('easy').B.row.embers.filter((q) => q.again).length; assert.equal(asks, 4); const own = on('easy').B.row.embers.filter((q) => q.sits).map((q) => q.from); assert.equal(own.length, 3); assert.ok(easy.xs.every((x) => x > T.b5[0] || own.includes(x)), `on Easy only those that ask come then: ${easy.xs.map(Math.round)}`); assert.equal(run('easy', 5).lost, 0);
});
test('WHERE THE WOOD IS DRAWN WHOLE IT CARRIES HIM: on every join, branch to branch in one trunk, and rock to branch, he walks over it, runs over it and may stop on it; only at the fork the branches part, and he sees that', () => {
  const joins: Array<[number, number]> = [[T.r0, T.b1[0]], [T.b1[1], T.k1[0]], [T.k1[1], T.b2[0]], [T.k2[1], T.b3[0]], [T.b3[1], T.k3[0]], [T.k3[1], T.b4[0]], [T.b4[1], T.r1[0]], [T.r3[1], T.b5[0]], [T.b5[1], T.r4[0]]];
  // (the wood alone: nothing sits on it)
  const wood = (set: (typeof SETS)[number]) => { const o = on(set); o.B.row.embers.forEach((_, i) => (o.B as unknown as { let: Set<number> }).let.add(i)); return o; };
  for (const set of SETS) for (const [a, b] of joins) {
    assert.ok(b - a <= 20, `${a} to ${b}`); for (const way of [1, -1] as const) for (const how of ['runs', 'in steps'] as const) { const o = wood(set); o.r.safe = true; o.r.stand(way > 0 ? a - 70 : b + 70, T.y); let n = 0; while ((way > 0 ? o.r.p.x < b + 60 : o.r.p.x > a - 60) && n++ < 260) { const go = how === 'runs' || n % 12 < 4; o.r.frame({ right: go && way > 0, left: go && way < 0 }); calm(o); for (const q of o.B.bark.flat()) q.black = false; assert.ok(!o.r.p.hanging && o.r.p.y < T.y + 8, `${set}, ${how}, at ${Math.round(o.r.p.x)}: he sinks to ${Math.round(o.r.p.y - T.y)}`); } assert.ok(n < 260, `${set}, ${how}: over ${a}`); }
    const o = wood(set); o.r.safe = true; o.r.stand((a + b) / 2, T.y); for (let i = 0; i < 30; i++) { o.r.frame({}); calm(o); for (const q of o.B.bark.flat()) q.black = false; } assert.ok(o.r.p.grounded && Math.abs(o.r.p.y - T.y) < 3, `${set}: he stands on the join at ${Math.round((a + b) / 2)}`);
  }
});
test('NOBODY HANGS AT THE END FOR EVER: the last piece of every branch never turns black, whatever has rolled over it; with all the bark that can fall gone, one tap near the end, and he is up and off it', () => {
  for (const set of SETS) { const o = on(set), B = o.B; for (const [k, bark] of B.bark.entries()) if (!B.roots[k].alive) { const r = B.roots[k]; B.fires.clear(); const q = B.fires.send({ kind: 'low', side: 1, y: r.y, from: r.x1 + 60, to: r.x0 - 20, speed: BRANCH.speed }, { t: 0, easy: false } as never); o.r.stand(160, T.y); for (let i = 0; i < 420 && q.phase !== 'gone'; i++) o.r.frame({}); assert.ok(bark.slice(0, -1).every((b) => b.black), `branch ${k + 1}: all of it has been rolled over`); assert.ok(!bark.at(-1)!.black, `branch ${k + 1}: its end`); } }
  for (const [k, next] of [[0, T.b2[0]], [4, T.b4[0]], [5, T.r1[0]], [8, T.r4[0]]] as const) for (const back of [70, 50, 35, 0]) {
    const o = on('normal'), root = o.B.roots[k]; o.r.safe = true; o.r.stand(root.x1 - 260, T.y); o.r.frame({}); o.r.frame({ punch: true }); for (let i = 0; i < 14; i++) { o.r.frame({}); calm(o); } for (const b of o.B.bark[k].slice(0, -1)) { b.black = b.gone = true; o.r.platforms.find((q) => q.id === b.id)!.broken = true; }
    let n = 0; while (o.r.p.x < root.x1 - back - 2 && n++ < 90) { o.r.frame({ right: true }); calm(o); } n = 0; while (o.r.p.x < next + 30 && n++ < 90) { o.r.frame({ right: true, punch: n === 1 }); calm(o); } assert.ok(n < 90 && o.r.p.grounded, `branch ${k + 1}, one tap ${back} from its end: he is at ${Math.round(o.r.p.x - root.x1)}`);
  }
});
test('IN TWOS, on Normal only: over, and at once under, or the other way round, and last of all three; never before he has had one from each side alone; each finds him on its own branch, with time to turn over between them; a sure hand loses nothing', () => {
  const easy = comes93('easy'), hard = comes93('normal'), gaps = (q: ReadonlyArray<readonly [number, number]>) => q.slice(1).map((a, i) => a[1] - q[i][1]);
  for (const q of [easy.five, easy.alone]) assert.ok(gaps(q).every((g) => g >= 220), 'Easy: one at a time');
  { const met = level93Layout('normal').beats.flatMap((b) => b.emberBranch?.embers ?? []).filter((q) => q.branch < 5); assert.equal(new Set(met.map((q) => q.side)).size, 2, 'he has had one from each side alone, on the branches before'); }
  for (const [q, end] of [[hard.five, T.b4[1]]] as const) {
    const g = gaps(q), first = g.indexOf(TWO); assert.ok(g.filter((a) => a === TWO).length >= 2); g.forEach((a, i) => { assert.ok(a === TWO || a >= 184); if (a === TWO) assert.notEqual(q[i][0], q[i + 1][0], 'two that come together come on both sides'); });
    for (const [, at] of q) assert.ok(at + (T.ahead * 215) / (215 + BRANCH.speed) < end - 20, `the one at ${at} finds him past the branch`);
  }
  assert.ok(TWO / 215 >= CLAW.roll + 0.3, `${(TWO / 215).toFixed(2)} s between them`);
  for (const who of ['late', 'child'] as const) { const o = on('normal'), hand = handFor(who); let n = 0; const hp = o.r.p.hp; while (!won(o.r.e as never) && n++ < 30 * 190) o.r.frame(hand(o.r.e as never)); assert.equal(o.B.fires.log.filter((q) => q.what === 'touch').length, 0, who); assert.equal(o.r.p.hp, hp); }
});
test('WHERE DO I WAIT: before the second stump the bark is black near it and pale further back; from below two come, one after the other, longer than black holds. By the stump the bark breaks under him, and he drops into their way; nor does it help to go from one black piece to the next: they are too few; on the pale bark both go by; stepping back does not call them again; on Easy it is one', () => {
  const [S0, S1] = T.stump5, wait = (set: (typeof SETS)[number], how: 'by the stump' | 'pale' | 'black to black') => {
    const o = on(set), { r, B } = o; B.row.embers.forEach((q, i) => { if (q.again) (B as unknown as { let: Set<number> }).let.add(i); }); const hit = () => B.fires.log.filter((q) => q.what === 'touch').length; r.stand(S0 - 420, T.y); for (let i = 0; i < 100; i++) r.frame({}); const bark = B.bark[8]; assert.ok(bark.some((b) => b.black && b.x1 > S0 - 60) && bark.some((b) => !b.black && b.x1 > S0 - 330 && b.x1 < S0), `${set}: black by it, pale further back, both in sight`); assert.equal(hit(), 0, 'one that burns out half way never gets to him there');
    const spot = how === 'by the stump' ? S0 - 40 : how === 'pale' ? S0 - 360 : S0 - 50; let n = 0; while (Math.abs(r.p.x - (S0 - 50)) > 8 && n++ < 120) r.frame({ right: true }); const below = () => B.fires.list.filter((q) => q.spec.side < 0 && q.phase !== 'gone' && !q.past).length; assert.equal(below(), set === 'easy' ? 1 : 2, `${set}`);
    let steps = 0; n = 0; while ((below() || n < 20) && n++ < 260) { const p = r.p, b = bark.find((q) => p.x > q.x0 && p.x < q.x1); let to = spot; if (how === 'black to black' && b && b.stood > 0.4 && bark.some((q) => q.black && !q.gone && q.x1 <= b.x0 + 9)) steps = b.x0 - 34; if (how === 'black to black' && steps) to = steps; r.frame({ left: p.x > to + 6, right: p.x < to - 6 && !p.hanging }); }
    return { hit: hit(), falls: B.log.filter((q) => q.what === 'falls').length, sent: B.fires.log.filter((q) => q.what === 'glow').length, o };
  };
  // (the insect is not there: it is afraid, and he has come by himself)
  { const w = wait('normal', 'by the stump'); assert.equal(w.falls, 1); assert.ok(w.hit >= 1, 'and what comes below has him'); }
  { const w = wait('normal', 'black to black'); assert.ok(w.falls >= 1 && w.hit >= 1, 'three black pieces hold less long than two take'); }
  for (const set of SETS) {
    const w = wait(set, 'pale'), { r, B } = w.o; assert.equal(w.hit, 0, `${set}: on the pale bark`); assert.equal(w.falls, 0); let n = 0; while (Math.abs(r.p.x - (S0 - 50)) > 8 && n++ < 120) r.frame({ right: true }); for (let i = 0; i < 10; i++) r.frame({}); assert.equal(B.fires.log.filter((q) => q.what === 'glow').length, w.sent, `${set}: they do not come again`);
    r.frame({ punch: true }); n = 0; while (r.p.x < S1 + 20 && n++ < 90) r.frame({ right: true }); assert.ok(r.p.x >= S1 + 20, 'the way under it is free'); assert.equal(B.fires.log.filter((q) => q.what === 'touch').length, 0);
    B.respawn(); r.stand(S0 - 230, T.y); for (let i = 0; i < 40; i++) r.frame({}); assert.ok(B.fires.log.filter((q) => q.what === 'glow').length > w.sent, `${set}: put back, they do`);
  }
  assert.ok(BLACK93 > BRANCH.holds.normal, 'longer than black bark holds');
});
test('ON EASY THE BURNING BRANCH ASKS: who only holds right does not get by its first ember: it comes again and again, from as far ahead, for nothing; let by once, it comes no more; and he gets off at the far end only by a tap of his own', () => {
  const o = on('easy'); o.r.stand(T.r3[1] - 40, T.y); const hp = o.r.p.hp; for (let i = 0; i < 30 * 40; i++) o.r.frame({ right: true }); assert.ok(o.r.p.x < T.r4[0], `he is at ${Math.round(o.r.p.x)}`); assert.equal(o.r.p.hp, hp); assert.ok(o.B.fires.log.filter((q) => q.what === 'touch').length >= 3);
  const q = on('easy'), hand = handFor('child'); q.r.stand(T.r3[1] - 40, T.y); let n = 0; while (q.r.p.x < T.r4[0] + 40 && n++ < 900) q.r.frame(hand(q.r.e as never)); assert.ok(n < 900); assert.equal(q.B.fires.log.filter((k) => k.what === 'touch').length, 0); assert.equal(q.B.fires.log.filter((k) => k.what === 'glow').length, 6, 'each comes once');
});
test("THREE PLACES ON EASY'S FIRST ROAD ASK, each on a branch of its own: an ember that sits where it comes out; who only holds right stops before it by himself, is bumped for nothing, never oftener than every two seconds, and does not get by; one tap and he is under it and past; Dot says once what helps; on Normal none sits", () => {
  assert.equal(on('normal').B.row.embers.filter((q) => q.sits || q.again).length, 0); const rows = on('easy').B.row.embers, sits = rows.filter((q) => q.sits); assert.equal(new Set(sits.map((q) => q.branch)).size, 3);
  for (const q of sits) {
    const o = on('easy'), r = o.B.roots[q.branch]; o.r.stand(r.x0 + 30, r.y); const hp = o.r.p.hp; for (let i = 0; i < 30 * 25; i++) { o.r.frame({ right: true }); assert.ok(o.r.p.hanging || o.r.p.x < q.from - 30, `past ${q.from}: ${Math.round(o.r.p.x)}`); }
    assert.ok(!o.r.p.hanging, 'the bark holds him there'); assert.equal(o.r.p.hp, hp); const had = o.B.fires.log.filter((k) => k.what === 'touch').map((k) => k.t); assert.ok(had.length >= 5); for (let i = 1; i < had.length; i++) assert.ok(had[i] - had[i - 1] >= 2, `${(had[i] - had[i - 1]).toFixed(2)} s`); assert.equal(o.B.heard.filter((k) => k === 'told').length, 1);
    for (let i = 0; i < 150 && !(o.r.p.grounded && o.B.fires.calm > 0.3 && o.B.fires.calm < 1); i++) o.r.frame({ right: true }); /* (he has landed from the bump) */ o.r.frame({ right: true, punch: true }); let n = 0; while (o.r.p.x < q.from + 60 && n++ < 90) o.r.frame({ right: true }); assert.ok(o.r.p.hanging && o.r.p.x >= Math.min(q.from + 60, r.x1 - 30), `one tap: ${Math.round(o.r.p.x)}`);
  }
});
test('ONE MISTAKE COSTS ONE HEART: for a second and a half after one has had him none touches him, and the black bark he stands on neither ticks nor falls; he blinks as long; then both are as ever; planted: without it the second of two has him too', () => {
  const lost = () => { const o = on('normal'), r = o.B.roots.find((q) => q.x0 === T.b4[0])!, k = o.B.roots.indexOf(r), five = o.B.row.embers.filter((q) => q.branch === k && q.side > 0); let worst = 0; for (const q of five) for (const back of [0, 1]) { const s = on('normal'), hp0 = s.r.p.hp; s.r.stand(q.from - q.ahead - 60, T.y); let n = 0, at = -1, hp = hp0; while (n++ < 30 * 6) { s.r.frame({ right: at < 0 || !!back }); if (at < 0 && s.r.p.hp < hp) at = s.r.t; if (at > 0 && s.r.t - at > 1.45) break; if (at > 0) { assert.ok(!s.B.bark[k].some((b) => b.gone && s.r.p.x > b.x0 && s.r.p.x < b.x1) || back, 'it holds'); assert.ok((s.r.p as unknown as { invincibleTimer: number }).invincibleTimer > 0); } } hp = s.r.p.hp; if (at > 0) worst = Math.max(worst, hp0 - hp); } return worst; };
  assert.equal(lost(), 1);
  const o = on('normal'), k = o.B.roots.findIndex((q) => q.x0 === T.b4[0]), b = o.B.bark[k][5]; o.r.stand((b.x0 + b.x1) / 2, T.y); b.black = true; o.B.fires.calm = BRANCH.calm; for (let i = 0; i < Math.floor(BRANCH.calm * 30) - 1; i++) o.r.frame({}); assert.ok(!b.gone && b.stood === 0, 'spared'); for (let i = 0; i < 30; i++) o.r.frame({}); assert.ok(b.gone, 'and then it breaks as ever');
});
test('INTO THE LAVA: he goes down slowly in a splash and a puff, his arms up, is gone in little more than half a second, and only then set back, for a heart, on Easy for nothing; what is under its top is not drawn; it is heard once; planted: a stage without it falls on to its end', () => {
  for (const set of SETS) for (const x of [T.b1[1] + 7, T.r1[1] + 9, T.b3[1] + 7]) {
    const o = on(set), p = o.r.p; Object.assign(p, { x, y: T.lava - 180, vx: 100, vy: 300, grounded: false }); const hp = p.hp; let n = 0, seen = 0, deep = 0, was = p.y; while (n++ < 120 && Math.abs(p.y - was) < 200) { was = p.y; o.r.frame({ right: true }); if ((o.B as unknown as { sunk: number }).sunk >= 0) { seen++; deep = Math.max(deep, p.y - T.lava); assert.ok(o.B.drawHero(document.createElement('canvas').getContext('2d')!, (o.r.e as unknown as { pieceHost: never }).pieceHost), 'he is drawn cut off at its top'); } }
    assert.ok(seen >= 15 && seen <= 20, `${set} ${x}: ${seen} frames`); assert.ok(deep > 89 && deep < 170, `${deep}`); assert.equal(p.hp, hp - (set === 'easy' ? 0 : 1)); assert.ok(!o.r.died && p.y <= T.y + 4); assert.equal(o.B.heard.filter((q) => q === 'sinks').length, 1); assert.equal((o.B as unknown as { sunk: number }).sunk, -1);
  }
  const o = on('normal'); o.B.swallows = () => false; (o.B as unknown as { sinks: () => void }).sinks = () => {}; Object.assign(o.r.p, { x: T.r1[1] + 9, y: T.lava - 180, vy: 300, grounded: false }); let low = 0; for (let i = 0; i < 40; i++) { o.r.frame({}); low = Math.max(low, o.r.p.y); } assert.ok(low > T.lava + 400, `planted: ${low}`);
});
test('NONE COMES OUT OF PLAIN ROCK: where one that runs below starts within a rock there is a hole, and nowhere else; each rock at a road\'s end has its one', () => {
  for (const set of SETS) { const o = on(set), out = (o.B as unknown as { out: Array<{ x: number; y: number }> }).out, rocks = [T.r0 && [0, T.r0], T.k1, T.k2, T.k3, T.r1, T.r2, T.r3, T.r4, T.r5, T.r6] as Array<readonly number[]>; const inside = o.B.row.embers.filter((q) => q.side < 0 && rocks.some(([a, b]) => q.from > a && q.from < b)).map((q) => q.from); assert.deepEqual(out.map((q) => q.x).sort((a, b) => a - b), [...new Set(inside)].sort((a, b) => a - b)); assert.ok(out.some((q) => q.x === T.hole5)); for (const q of out) { const r = rocks.find(([a, b]) => q.x > a && q.x < b)!; assert.ok(q.x - r[0] <= 115, `${q.x}: ${q.x - r[0]} px into the rock`); } }
});
test('PUT BACK IN THE MIDDLE OF THE WAY: at every flag, both settings, he stands, whole, with two seconds and more before anything can have him, and the child goes on from there to the next', () => {
  for (const set of SETS) { const flags = on(set).r.e.currentStage.checkpoints!.map((c: { x: number }) => c.x); assert.ok(flags.length >= 9); /* (sixty seconds from one to the next: since 12-29 the longest ride has three rows with a breath after each, 47 s on Easy. What a FALL costs him there is stickInsect.test.ts's: her steps stay his) */ for (const [i, x] of flags.entries()) { const o = on(set), hand = handFor('child'); o.r.stand(x, T.y); for (const q of o.r.e.pieces) q.respawn?.({ player: o.r.p } as never); const hp = o.r.p.hp; for (let n = 0; n < 60; n++) o.r.frame({}); assert.equal(o.r.p.hp, hp, `${set}: flag ${i + 1}, hands off`); assert.ok(o.r.p.grounded && Math.abs(o.r.p.x - x) < 4); assert.equal(o.B.fires.log.filter((q) => q.what === 'touch').length, 0); if (!flags[i + 1]) continue; let n = 0; while (o.r.p.x < flags[i + 1] - 20 && n++ < 30 * 60 && !o.r.died) o.r.frame(hand(o.r.e as never)); assert.ok(n < 30 * 60 && !o.r.died, `${set}: from flag ${i + 1}: ${Math.round(o.r.p.x)}`); } }
});
test('three thumbs to the door, both settings; the search player too, with no trap; and the bots; planted: a bot that reads no ember loses far more', () => {
  for (const set of SETS) for (const who of WHO) { if (set === 'normal' && who === 'never') continue; /* (it taps blindly: stickInsect.test.ts) */ const o = on(set), hand = handFor(who); let n = 0; while (!won(o.r.e as never) && n++ < 30 * 190) o.r.frame(hand(o.r.e as never)); assert.ok(won(o.r.e as never), `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(!o.r.died); }
  { const e = onChairToy(LEVEL_93, level93Layout, 'easy', () => new RealReach(LEVEL_93, 1).search()); assert.ok(e.exitReached, 'Easy'); assert.deepEqual(e.traps.map((a) => a.key), []); }
  const r = onChairToy(LEVEL_93, level93Layout, 'normal', () => new RealReach(LEVEL_93, 1).search()); assert.ok(r.exitReached); assert.deepEqual(r.traps.map((a) => a.key), []); assert.deepEqual(r.missed.map((c) => `${c.type} ${Math.round(c.x)}`), []); assert.ok(![...r.reached.values()].some((a) => a.kind === 'p' && a.a! < 6100 && a.y! < T.y - 100), 'nobody walks along on top of the leaves, over it all'); assert.ok(r.notes.some((n) => /stump.*on: under it/.test(n)));
  REACH_FIRE.flips = false; try { { const e = onChairToy(LEVEL_93, level93Layout, 'easy', () => new RealReach(LEVEL_93, 1).search()); assert.ok(!e.exitReached && ![...e.reached.values()].some((a) => a.kind === 'p' && a.a! > T.r2[0]), 'planted: one that cannot tap comes no further than the first insect'); /* (it was the first ember that sits, x 1516. Since 12-28 a flick up turns him too, where one is at him and the leaves are too low to hop it: a frightened thumb that slips up as it lands has its answer, thumbSweep.test.ts; the lead: "it is right, the test follows the rule". The search player hops, so it gets by there; she asks for more than that) */ } assert.ok(!onChairToy(LEVEL_93, level93Layout, 'normal', () => new RealReach(LEVEL_93, 1).search()).exitReached, 'planted: a search that cannot flip stays before the stump'); } finally { REACH_FIRE.flips = true; }
  const sees = fireRun('middle', 'normal', 1, LEVEL_93, level93Layout); assert.ok(sees.pass, JSON.stringify(sees.rescueWhat)); const K = BRANCH as { spares: number }, was = K.spares; K.spares = 0; /* (its mercy would hide how much a blind one loses) */ FIRE_SKILL.reads = false; try { assert.ok(fireRun('middle', 'normal', 1, LEVEL_93, level93Layout).hits >= sees.hits + 3); } finally { FIRE_SKILL.reads = true; K.spares = was; }
});
test('the fork: who runs off the end goes on under the higher branch, who lets go from below comes down on the lower one, and the branch he left never takes him back', () => {
  for (const set of SETS) {
    for (const from of [8, 60]) {
      const o = on(set); o.r.stand(T.b2[1] - from, T.y); let back = false, off = false; for (let i = 0; i < 40; i++) { o.r.frame({ right: from > 8 || o.r.p.grounded }); calm(o); off ||= o.r.p.x > T.b2[1]; if (off && o.r.p.hanging && o.r.p.x <= T.b2[1]) back = true; } assert.ok(off && !back, `${set} ${from}: taken back`);
      assert.ok(o.r.p.x > T.hi[0] && o.r.p.hanging, `${set} ${from}: at ${Math.round(o.r.p.x)}, ${Math.round(o.r.p.y)}`);
    }
    const d = on(set); d.r.stand(T.lo[0] + 20, T.y); for (let i = 0; i < 6; i++) d.r.frame({}); d.r.frame({ punch: true }); for (let i = 0; i < 16; i++) { d.r.frame({}); calm(d); } assert.ok(d.r.p.hanging); for (let i = 0; i < 20; i++) { d.r.frame({ down: i < 8 }); calm(d); } assert.ok(d.r.p.grounded && Math.abs(d.r.p.y - T.low) < 1, `${set}: from below, at ${Math.round(d.r.p.y)}`);
  }
});
test('a row that cannot run is refused, by name', () => {
  const root = { x0: 0, x1: 900, y: 700, thick: 38, tap: true as const, roll: true as const, catch: true as const, slice: 90 }, e = { branch: 0, side: 1 as const, from: 900, to: 0, ahead: 470 };
  assert.deepEqual(emberFaults({ lava: 1000, embers: [e] }, [root]), []); assert.match(emberFaults({ lava: 1000, embers: [{ ...e, branch: 3 }] }, [root]).join(), /no marked branch/); assert.match(emberFaults({ lava: 1000, embers: [{ ...e, ahead: 200 }] }, [root]).join(), /second's warning/); assert.match(emberFaults({ lava: 1000, embers: [e] }, [{ ...root, tap: undefined }]).join(), /fall into his claws/);
});
test('A TAP IS NEVER DEAD: hanging anywhere under a stump, or under a hole where the bark has gone, one tap and he stands beside it, on wood, never in the wood of the stump, and he stays up; with no wood in reach he bumps his head, is seen to, and hangs on; planted: with no reach (as it was) he hangs there for ever', () => {
  const X = CLAW as { beside: number }, room = (o: ReturnType<typeof on>, x: number) => o.r.platforms.some((q) => !q.broken && Math.abs(q.y - T.y) < 1 && x >= q.x - 1 && x <= q.x + q.width + 1);
  const hang = (set: (typeof SETS)[number], k: number, x: number, from: number) => { const o = on(set); o.r.safe = true; o.r.stand(from, T.y); o.r.frame({}); o.r.frame({ punch: true }); for (let i = 0; i < 14; i++) { o.r.frame({}); calm(o); } let n = 0; while (Math.abs(o.r.p.x - x) > 4 && n++ < 120) { o.r.frame({ right: o.r.p.x < x, left: o.r.p.x > x }); calm(o); } o.r.frame({}); assert.ok(o.r.p.hanging && Math.abs(o.r.p.x - x) < 10, `${set}, branch ${k}: he hangs at ${Math.round(o.r.p.x)}, not ${x}`); return o; };
  const tap = (o: ReturnType<typeof on>, n = 26) => { let high = Infinity; for (let i = 0; i < n; i++) { o.r.frame({ punch: i === 0 }); calm(o); if (o.r.p.hanging) high = Math.min(high, o.r.p.y); } return high; };
  for (const set of SETS) for (const [k, [x0, x1]] of [[4, T.stump], [8, T.stump5]] as const) for (let x = x0 - 20; x <= x1 + 20; x += 8) {
    const o = hang(set, k, x, x0 - 120); tap(o); const at = o.r.p.x; assert.ok(o.r.p.grounded && Math.abs(o.r.p.y - T.y) < 1, `${set}, under the stump at ${x}: one tap, and he is up`); assert.ok((at <= x0 - 18 || at >= x1 + 18) && Math.abs(at - x) <= X.beside, `${set}: at ${Math.round(at)}`);
  }
  for (const set of SETS) for (const gone of [[4], [4, 5]]) for (const off of [6, 30, 46, 80]) {
    const o0 = on(set), b = o0.B.bark[5], x = b[4].x0 + off, o = hang(set, 5, x, b[1].x0 + 30); for (const i of gone) { const q = o.B.bark[5][i]; q.black = q.gone = true; o.r.platforms.find((f) => f.id === q.id)!.broken = true; }
    tap(o, 40); assert.ok(o.r.p.grounded && room(o, o.r.p.x) && Math.abs(o.r.p.y - T.y) < 1, `${set}: ${gone.length} pieces gone, ${off} px in: he stands on bark, at ${Math.round(o.r.p.x - b[4].x0)}`); for (let i = 0; i < 20; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.grounded);
  }
  // (nothing in reach: his head)
  const o = hang('normal', 5, 5200, 5000), low = o.r.p.y; for (const q of o.B.bark[5]) { q.black = q.gone = true; o.r.platforms.find((f) => f.id === q.id)!.broken = true; } const high = tap(o); assert.ok(o.r.p.hanging && low - high > 6 && low - high < 14, `he went up ${(low - high).toFixed(1)} px`); assert.ok(Math.abs(o.r.p.y - low) < 0.5);
  const was = X.beside; X.beside = 0; try { const q = hang('normal', 4, 4178, 4030); for (let i = 0; i < 5; i++) tap(q); assert.ok(q.r.p.hanging); } finally { X.beside = was; }
});
test('HER WHOLE FACE IS IN THE PICTURE when the first spark falls on her, upright and sideways, walked, run, or stood still before her; and it falls before he is on her', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) for (const how of ['runs', 'stops'] as const) {
    const o = on(), e = o.r.e as unknown as { camera: { x: number; viewportWidth: number }; pieces: Array<{ kind: string; log: Array<{ what: string }> }>; updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void }; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom(); o.r.stand(T.r1[0] - 340, T.y) /* (he comes along the branch before it, as everybody does) */; const S = e.pieces.find((q) => q.kind === 'stickInsect')!; let fell = NaN, n = 0;
    while (Number.isNaN(fell) && n++ < 400) { o.r.frame({ right: how === 'runs' || o.r.p.x < T.r1[1] - 40 }); calm(o); if (S.log.some((q) => q.what === 'spark')) fell = o.r.p.x; } assert.ok(n < 400, `${w} x ${h}, ${how}: it never fell`);
    let out = Infinity; n = 0; while (!S.log.some((q) => q.what === 'singed') && n++ < 90) { o.r.frame({ right: how === 'runs' || o.r.p.x < T.r1[1] - 40 }); calm(o); if (n > STICK.glow * 30) out = Math.min(out, e.camera.x + e.camera.viewportWidth); } assert.ok(out >= T.sA[1] + 62 && e.camera.x < o.r.p.x, `${w} x ${h}, ${how}: as it leaves the leaves the picture ends at ${Math.round(out)}, her face at ${T.sA[1] + 62}`); assert.ok(e.camera.x + e.camera.viewportWidth >= T.sA[1] + 62, `${w} x ${h}, ${how}: as it lands the picture ends at ${Math.round(e.camera.x + e.camera.viewportWidth)}`); assert.ok(n < 90 && o.r.p.x < T.sA[0], `${w} x ${h}, ${how}: it began with him at ${Math.round(fell)} and landed with him at ${Math.round(o.r.p.x)}, on her from ${T.sA[0]}`); if (process.env.SAY) console.log(w, how, Math.round(fell), Math.round(o.r.p.x));
    // (and it has jumped and lies still again before he is there: who runs on runs onto its back, never under it)
    if (how === 'runs') { n = 0; while (o.r.p.x < T.sA[0] + 60 && n++ < 60) { o.r.frame({ right: true }); calm(o); } assert.ok(o.r.p.grounded && !o.r.p.hanging && Math.abs(o.r.p.y - T.y) < 2, `${w} x ${h}: he is at y ${Math.round(o.r.p.y)}`); }
  }
});
test('THE FIRST BRANCH HAS GROUND UNDER IT, up to its column, over 1,300 px from where he starts: he hangs clear of it, falls on it for nothing, and one hop from it has the branch again; planted: the ground out, and it costs him', () => {
  for (const set of SETS) for (const x of [640, 1000, T.k1[0] - 20]) {
    const o = on(set), p = o.r.p; o.r.stand(x, T.low1[2]); let n = 0; while (!p.hanging && n < 40) { o.r.frame({ press: n === 3, jump: n >= 3 && n < 12, up: n >= 3 && n < 12 }); calm(o); n++; } assert.ok(p.hanging && T.low1[2] - p.y >= 60, `${set} at ${x}: ${Math.round(p.y)}`); assert.equal(p.hp, 5);
    assert.ok(o.r.e.platforms.some((q: { x: number; width: number; y: number }) => Math.abs(q.y - T.low1[2]) < 1 && q.x <= x && q.x + q.width >= x));
  }
  assert.equal(T.low1[1], T.k1[0]); assert.ok(T.k1[1] - 160 > 1300); assert.equal(T.b1[0], T.r0); assert.equal(T.b1[1], T.k1[0]);
  const o = on(); o.r.e.platforms = o.r.e.platforms.filter((q: { y: number }) => Math.abs(q.y - T.low1[2]) >= 1); o.r.stand(1000, T.low1[2]); for (let i = 0; i < 90 && o.r.p.hp === 5; i++) { o.r.frame({}); calm(o); } assert.ok(o.r.p.hp < 5 || o.r.died, 'planted');
});
test('THE SNAIL lies on the lower way of the fork: in one picture with the higher one, never where the fire runs (the search player has it: above)', () => {
  for (const set of SETS) {
    const o = on(set), snail = (o.r.e.currentStage.collectibles as Array<{ type: string; x: number; y: number; finds?: string }>).find((q) => Math.abs(q.x - T.snail) < 4 && Math.abs(q.y - T.low) < 90); assert.ok(snail, set); assert.ok(snail.x > T.hi[0] && snail.x < T.hi[1] && T.low - T.high < 300, 'under the higher branch, in one picture with it');
    assert.ok(o.B.row.embers.filter((q) => o.B.roots[q.branch].y === T.low).every((q) => q.side < 0), 'the fire there runs under the wood');
  }
});
