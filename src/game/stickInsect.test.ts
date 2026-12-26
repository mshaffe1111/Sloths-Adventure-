/** THE BRANCH HAS KNEES (stickInsect.ts, pieces/stickInsectPiece.ts; ENG-W9FIRE), in the real engine: an ember that runs past him tickles it and it steps with him, standing or hanging; one that has him costs the step and no heart; it fetches who got off; at the end it is the way */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy, onChairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { FIRE } from './fireLine.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { REACH_FIRE, RealReach } from './realReach.ts';
import { sideOf, STICK, stickFaults } from './stickInsect.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';
import { fireRun } from '../../tools/inspect/fireBots.ts';
import { FIRE_SKILL } from '../../tools/inspect/fireSkill.ts';

const SETS = ['normal', 'easy'] as const;
const on = (set: (typeof SETS)[number] = 'normal') => { const r = chairToy(LEVEL_93, level93Layout, set), P = (k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k); r.safe = false; return { r, K: P('stick') as unknown as StickInsectPiece, B: P('emberBranch') as unknown as EmberBranchPiece }; };
/** he rides insect `i`, on the right side each time (or, `wrong`, never moving), and what the step he goes with it is: where he is on it stays the same */
const ride = (o: ReturnType<typeof on>, i: number, wrong = false, most = 1200) => {
  const root = o.K.roots[i], s = o.K.runs[i]; let n = 0, wait = 0, slip = 0; const hung: boolean[] = [];
  while (s.phase !== 'home' && n++ < most) {
    const p = o.r.p, under = !!p.hanging, at = p.x - root.x0, q = o.K.fires.list.find((f) => f.phase === 'fly' && !f.past && f.x > p.x - 10 && f.x - p.x < 190), flip = !wrong && !!q && (q.spec.side < 0) === under && wait <= 0; wait = flip ? 14 : wait - 1;
    o.r.frame({ punch: flip }); if (!flip && (p.grounded || p.hanging) && Math.abs(p.vx) < 1) slip = Math.max(slip, Math.abs(o.r.p.x - root.x0 - at)); if (s.phase === 'steps') hung.push(!!p.hanging);
  }
  return { steps: s.k, slip, hung, n };
};
test('an ember that runs past him to its tail tickles it, and it takes a step with him on it or under it: he keeps his place on it to the pixel; both settings; its last step brings it to the far side, within a hop', () => {
  for (const set of SETS) for (const i of [0, 1]) {
    const o = on(set), r = o.K.roots[i], x0 = r.x0; o.r.stand(x0 + 150, T.y); const hp = o.r.p.hp, q = ride(o, i);
    assert.equal(q.steps, o.K.rows[i].steps.length, `${set} ${i}`); assert.ok(q.slip < 1.5, `${set} ${i}: he slid ${q.slip.toFixed(1)} px on it`); assert.ok(q.hung.includes(true) && q.hung.includes(false), 'standing and hanging'); assert.equal(o.r.p.hp, hp); assert.equal(o.K.fires.log.filter((e) => e.what === 'touch').length, 0);
    assert.ok(Math.abs(r.x0 - x0 - q.steps * STICK.stride) < 0.01); const far = i ? T.r3[0] : T.r2[0]; assert.ok(far - r.x1 >= 0 && far - r.x1 <= STICK.gap, `${far - r.x1} px to go`);
  }
});
test('one that has him goes out on him: no giggle, no step, no heart; and who never gets out of the way is taken across all the same', () => {
  for (const set of SETS) { const o = on(set); o.r.stand(o.K.roots[0].x0 + 150, T.y); const hp = o.r.p.hp; let n = 0; while (!o.K.fires.log.some((q) => q.what === 'touch') && n++ < 200) o.r.frame({}); for (let i = 0; i < 8; i++) o.r.frame({}); assert.equal(o.K.runs[0].k, 0); assert.equal(o.K.runs[0].dx, 0); assert.equal(o.r.p.hp, hp); const q = ride(o, 0, true, 1500); assert.equal(q.steps, 3, `${set}: ${q.n} steps of the clock`); assert.equal(o.r.p.hp, hp); }
});
test('each ember is in sight a second or more before it can have him, wherever on it he stands; the one that follows on the same side comes at once, and he is out of its way already', () => {
  for (const set of SETS) for (const place of [40, 300]) {
    const o = on(set); o.r.stand(o.K.roots[0].x0 + place, T.y); let n = 0; while (!o.K.fires.log.some((q) => q.what === 'touch') && n++ < 300) o.r.frame({}); const log = o.K.fires.log, hit = log.find((q) => q.what === 'touch')!; assert.ok(hit.t - log.find((q) => q.what === 'glow')!.t >= FIRE.seen, `${set} at ${place}: ${(hit.t - log[0].t).toFixed(2)} s`);
  }
  const o = on('normal'); o.r.stand(o.K.roots[0].x0 + 150, T.y); ride(o, 0); assert.deepEqual([0, 1, 2].map((k) => sideOf(o.K.rows[0], k)), [1, -1, -1]); const g = o.K.fires.log.filter((q) => q.what === 'glow').map((q) => q.t), out = o.K.fires.log.filter((q) => q.what === 'out').length; assert.equal(g.length, 3); assert.equal(out, 2, 'the third had no glow of its own'); assert.ok(g[2] - g[1] < g[1] - g[0]);
});
test('who gets off it too soon is fetched: it walks back for him, step by step; put back to his flag, it is at its own side again; played again, it begins there', () => {
  const o = on(), r = o.K.roots[0], x0 = r.x0; o.r.stand(x0 + 150, T.y); let n = 0; while (o.K.runs[0].k < 1 && n++ < 600) { const p = o.r.p, q = o.K.fires.list.find((f) => f.phase === 'fly' && !f.past && f.x - p.x < 190); o.r.frame({ punch: !!q && (q.spec.side < 0) === !!p.hanging && n % 3 === 0 }); } assert.equal(o.K.runs[0].k, 1); assert.ok(r.x0 > x0 + 100);
  o.r.stand(T.r1[1] - 60, T.y); for (let i = 0; i < 90; i++) o.r.frame({}); assert.equal(o.K.runs[0].k, 0); assert.ok(Math.abs(r.x0 - x0) < 0.01, `${r.x0 - x0}`);
  const q = on(), s = q.K.roots[1], y0 = s.x0; q.r.stand(y0 + 150, T.y); ride(q, 1, false, 260); assert.ok(s.x0 > y0 + 50); q.r.stand(T.r2[0] + 60, T.y); q.K.respawn({ player: q.r.p } as never); assert.equal(s.x0, y0);
  q.r.stand(y0 + 150, T.y); ride(q, 1, false, 260); const again = on(); assert.equal(again.K.roots[1].x0, y0); assert.equal(again.K.runs[1].k, 0);
});
test('THE ANSWER: before the hiss there is no way to the door, and it is not there; the one with the leaf that took him over climbs into its leaves behind him, and after the hiss it lets itself down over the last fire: there are never two of it; nothing to do, nothing to lose', () => {
  const o = on(), [, was, r] = o.K.roots, [, B, C] = o.K.runs; assert.ok(o.K.rows[2].leaf && o.K.rows[1].leaf && !o.K.rows[0].leaf); o.r.stand(was.x0 + 150, T.y); ride(o, 1); assert.equal(B.phase, 'home');
  const seen = () => [B, C].filter((q) => q.lift < STICK.leaves + 60).length; let n = 0, two = 0; while (o.r.p.x < T.r3[0] + 60 && n++ < 200) o.r.frame({ right: true }); assert.equal(B.phase, 'home', 'it is still there as he steps off'); assert.equal(C.phase, 'up');
  o.r.stand(T.r3[0] + 180, T.y); for (let i = 0; i < 60; i++) { o.r.frame({}); two = Math.max(two, seen()); } assert.equal(B.phase, 'up'); for (const q of [was, r]) assert.ok(o.r.platforms.filter((k) => q.tops!.some((t) => t.id === k.id)).every((k) => k.broken)); assert.equal(seen(), 0);
  o.r.stand(T.flame, T.y); n = 0; while (!o.B.drip.done && n++ < 200) { o.r.frame({}); two = Math.max(two, seen()); } for (let i = 0; i < 45; i++) { o.r.frame({}); two = Math.max(two, seen()); } assert.equal(two, 1); assert.equal(r.y, T.y); assert.equal(C.phase, 'home');
  const sent = o.K.fires.log.length; n = 0; while (!won(o.r.e as never) && n++ < 400) o.r.frame({ right: true }); assert.ok(won(o.r.e as never), `at ${Math.round(o.r.p.x)}`); assert.equal(o.K.fires.log.length, sent);
});
test('it is heard: each giggle, each step, the end, counted at the speaker', () => {
  const said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playRoadStep', 'playPuzzle'], was = names.map((k) => s[k]); names.forEach((k, i) => { s[k] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? 'no such sound' : k); return v; }; });
  const o = on(); try { o.r.stand(o.K.roots[0].x0 + 150, T.y); ride(o, 0); } finally { names.forEach((k, i) => { s[k] = was[i]; }); }
  assert.equal(said.filter((q) => q === 'playRoadStep').length, 3 + 1); assert.equal(said.filter((q) => q === 'playPuzzle').length, 3); assert.ok(!said.includes('no such sound'));
});
test('three thumbs to the door, both settings, none loses more than three hearts; the search player and the bots ride it; planted: one that never gets out of the way of an ember, or cannot flip, does not', () => {
  for (const set of SETS) for (const who of WHO) { const o = on(set), hand = handFor(who); let n = 0, lost = 0, hp = o.r.p.hp; while (!won(o.r.e as never) && n++ < 30 * 120) { o.r.frame(hand(o.r.e as never)); lost += Math.max(0, hp - o.r.p.hp); hp = o.r.p.hp; } assert.ok(won(o.r.e as never) && !o.r.died, `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(lost <= 3, `${set} ${who}: ${lost}`); }
  const search = () => onChairToy(LEVEL_93, level93Layout, 'normal', () => new RealReach(LEVEL_93, 1).search()), r = search(); assert.ok(r.exitReached); assert.deepEqual(r.traps.map((a) => a.key), []);
  for (const [bot, set] of [['child', 'easy'], ['middle', 'normal']] as const) { const q = fireRun(bot, set, 1, LEVEL_93, level93Layout); assert.ok(q.pass, `${bot} ${set}: ${JSON.stringify(q.rescueWhat)}`); }
  // (without its kindness: three hits, and it goes by itself)
  const K = STICK as { lets: number }, was = K.lets; REACH_FIRE.rides = false; K.lets = Infinity; try { assert.ok(!search().exitReached, 'planted: cannot ride'); FIRE_SKILL.reads = false; assert.ok(!fireRun('middle', 'normal', 1, LEVEL_93, level93Layout).pass, 'planted: reads no ember'); } finally { REACH_FIRE.rides = FIRE_SKILL.reads = true; K.lets = was; }
});
test('a row that cannot be is refused, by name', () => {
  const root = { x0: 100, x1: 450, y: 700, tap: true as const, roll: true as const, catch: true as const, alive: true as const }, floors = [{ x0: 0, x1: 85, y: 700 }, { x0: 800, x1: 1200, y: 700 }], w = { branch: 0, steps: ['under', 'over', 'over'] as Array<'under' | 'over'> };
  const leaf = { ...w, leaf: true as const }, comes = { branch: 0, steps: [], leaf: true as const, comes: { on: 'x', was: 0 } }; assert.ok(!stickFaults([leaf, comes], [root], floors).join().includes('ridden')); assert.match(stickFaults([w, comes], [root], floors).join(), /ridden/);
  assert.deepEqual(stickFaults([w], [root], floors), []); assert.match(stickFaults([{ ...w, steps: ['under'] }], [root], floors).join(), /far side/); assert.match(stickFaults([w], [{ ...root, alive: undefined }], floors).join(), /alive/); assert.match(stickFaults([w], [root], [floors[1]]).join(), /its tail/);
});
