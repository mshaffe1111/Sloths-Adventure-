/** HE'S A CAT (lightCat.ts, direct/catHarness.ts; ENG-W6HERD): 3-10 anew, gray, on the real engine */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAT_HALL, CAT_ROW, CAT_TOY, catLayout } from './direct/catHarness.ts';
import { guardianFaults, type GuardHim } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import { CAT, CatHall, type CatRound } from './lightCat.ts';
import { poseOf, wiggleOf } from './lightCatArt.ts';
import type { PieceHost } from './stagePiece.types.ts';

type T = ReturnType<typeof guardianToy>;
const toy = (s: 'normal' | 'easy' = 'normal', from = 0): T & { H: CatHall; run(n: number, pad?: Parameters<T['sim']['frame']>[0]): void } => { const q = guardianToy(CAT_TOY, catLayout, s), H = (q.q.g.rounds[0] as CatRound).H; if (from) q.q.resume((q.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); return { ...q, H, run: (n, pad = {}) => { for (let i = 0; i < n * 30 - 1e-6; i++) { q.glass(!!(pad.left || pad.right)); q.sim.frame(pad); } } }; };
/** in play, the light in his hands, at x and looking that way */
const holds = (t: ReturnType<typeof toy>, x: number, d: 1 | -1) => { t.run(1.5); Object.assign(t.H.bead, { mode: 'held' }); t.H.held = 0; t.H.mode = 'sits'; Object.assign(t.sim.p, { x, vx: 0, facing: d }); t.H.thrown = Math.max(1, t.H.thrown); };
const throws = (t: ReturnType<typeof toy>) => { t.sim.frame({ punch: true }); t.run(0.3); };
const HIM: GuardHim = { x: 0, y: 900, vx: 0, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 };

test('the row has no faults, and it ends as the third mushroom is lit', () => { assert.deepEqual(guardianFaults(CAT_ROW), []); const r = guardianPlay(CAT_TOY, catLayout, 'normal', { ...GUARD_HANDS['knows it'], seed: 1 }), H = (r.q.g.rounds[0] as CatRound).H; assert.ok(r.won); assert.deepEqual(H.lit, [true, true, true]); assert.equal(H.log.filter((l) => l === 'cap 2').length, 1); assert.ok(H.log.includes('pat')); });
test('three people get home on both settings, and Easy takes no heart', () => { for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 4; seed++) { const r = guardianPlay(CAT_TOY, catLayout, s, { ...GUARD_HANDS[w], seed }); assert.ok(r.won, `${s} ${w} ${seed}`); if (s === 'easy') assert.equal(r.hp, 5); } });
test('within ten seconds of play he has wiggled and pounced, nothing done but walking, and it cost nothing', () => { const t = toy(); let wig = 0, leap = 0; for (let i = 0; i < 30 * 10; i++) { t.glass(true); t.sim.frame({ right: true }); if (t.H.mode === 'wiggles' && !wig) wig = i / 30; if (t.H.mode === 'leaps' && !leap) leap = i / 30; } assert.ok(wig > 0 && wig < 4, `${wig}`); assert.ok(leap > wig && leap < 6.5, `${leap}`); const T2 = toy(); T2.run(0.9); while (T2.H.pounces < 1) T2.run(1 / 30, { right: true }); assert.equal(T2.q.g.count[0].misses, 0); assert.equal(T2.sim.p.hp, 5); });
test('thrown away from him: he pounces on nothing, looks under his paw, and it rolls home', () => { const t = toy(); holds(t, 300, 1); const have = t.q.g.have; throws(t); assert.equal(t.H.bead.mode, 'flies'); while (t.H.mode !== 'puzzled') t.run(1 / 30); assert.equal(t.H.bead.mode, 'under'); assert.equal(t.q.g.have, have + 1); assert.equal(t.sim.p.hp, 5); t.run(CAT.normal.under + CAT.throw.home + 0.2); assert.equal(t.H.bead.mode, 'held'); });
test('a child who runs after the light is under his paw: a heart, after the first', () => { const t = toy(); let n = 0; for (let k = 0; k < 3 && t.q.g.i === 0; k++) { holds(t, 300, 1); throws(t); for (let i = 0; i < 30 * 5 && t.H.mode !== 'puzzled'; i++) { const to = t.H.bead.x; t.glass(true); t.sim.frame(Math.abs(to - t.sim.p.x) < 45 ? {} : to > t.sim.p.x ? { right: true } : { left: true }); } n = t.q.g.count[0].misses; t.run(3); } assert.ok(n >= 2, `${n}`); assert.ok(t.sim.p.hp < 5); });
test('who keeps the light is what he looks at: on Normal he comes, on Easy he only sighs', () => { for (const s of ['normal', 'easy'] as const) { const t = toy(s); holds(t, 300, 1); t.run(CAT[s].holds + CAT[s].eyes + 2.2); assert.equal(t.q.g.count[0].misses, s === 'normal' ? 1 : 0); assert.equal(t.H.log.includes('sighs'), s === 'easy'); } });
test('round two: on the mushroom it wakes; beside it he lands on nothing, and after two the light finds it from further off', () => {
  const t = toy('normal', 1); holds(t, CAT_HALL.caps[0].x - CatHall.reach(92) - 18, 1); throws(t); while (t.H.mode !== 'puzzled') t.run(1 / 30); assert.deepEqual(t.H.lit, [true, false, false, false]); assert.equal(t.H.h, 92); assert.equal(t.q.g.have, 1);
  const far = CAT_HALL.caps[1].x - CatHall.reach(92) - 190, u = toy('normal', 1); u.H.lit[0] = true; for (let k = 0; k < 3; k++) { holds(u, far, 1); throws(u); for (let i = 0; i < 200 && u.H.mode !== 'puzzled'; i++) u.run(1 / 30); assert.equal(u.H.lit[1], k === 2, `throw ${k + 1} ${u.H.tries}`); if (k < 2) u.run(3); }
});
test('round three: what he sees leave he bats back; stand still, and he washes, and does not see it', () => {
  const t = toy('normal', 2); holds(t, 860, 1); t.H.mode = 'sits'; t.H.t = 0; throws(t); t.run(1.2); assert.equal(t.H.bats, 1); assert.equal(t.H.lit[2], false);
  const u = toy('normal', 2); holds(u, 860, 1); u.H.mode = 'sits'; const does = () => u.H.mode as string; for (let i = 0; i < 120 && does() !== 'washes'; i++) u.run(1 / 30); assert.equal(does(), 'washes'); throws(u); u.run(4); assert.equal(u.H.bats, 0); assert.equal(u.H.lit[2], true); assert.equal(u.q.g.part, 'end');
  const m = toy('normal', 2); holds(m, 700, 1); for (let i = 0; i < 30 * 4; i++) { m.run(1 / 30, i % 20 < 10 ? { right: true } : { left: true }); assert.notEqual(m.H.mode, 'washes', 'he looks at who moves'); }
});
test('he himself is soft: to stand in him costs nothing', () => { const t = toy(); holds(t, 500, 1); for (let i = 0; i < 60; i++) { t.sim.p.x = t.H.x; t.H.held = 0; t.run(1 / 30); } assert.equal(t.q.g.count[0].misses, 0); });
test('a lost life begins its round again, with what is lit before it', () => { const t = toy('normal', 1); t.H.lit[0] = true; const h = (t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; t.q.respawn(h); assert.deepEqual(t.H.lit, [false, false, false]); const u = toy('normal', 2); u.q.respawn(h); assert.deepEqual(u.H.lit, [true, true, false]); assert.equal(u.H.bead.mode, 'held'); });
test('the wiggle: small, then faster and wider, and still for a blink before he leaps; his hips high, his chest low', () => {
  const s = 1.2, at = (a: number, b: number) => { let m = 0, turns = 0, was = 0; for (let t = a; t < b; t += 0.005) { const w = wiggleOf(t, s); m = Math.max(m, Math.abs(w)); if (w * was < 0) turns++; if (w) was = w; } return { m, turns }; };
  assert.ok(at(0.6, 1.1).turns >= at(0.15, 0.6).turns && at(0.7, 1.1).m > at(0.15, 0.45).m); assert.equal(at(1.13, 1.2).m, 0);
  const H = new CatHall(CAT_HALL, CAT.normal, false); H.mode = 'wiggles'; H.t = 0.6; H.secs = s; const p = poseOf(H, 0); assert.ok(p.back > p.front + 35 && p.wide === 1); H.step(0, HIM, null);
});
