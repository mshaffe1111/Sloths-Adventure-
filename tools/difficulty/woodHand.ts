/**
 * 8-9 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (ENG-W6BASKET), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts). It has understood the wood and goes from place to
 * place; before every deed it thinks for `late` s, never twice alike. By real touches: tools/testlink/woodplay.mjs, the same way
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { WOOD_FULL_ROW, WOOD_LONG as L, WOOD_LONG_TOY, WOOD_ONE as O, woodPaintLayout } from '../../src/game/direct/woodVoiceHarness.ts';
import type { WoodVoicePiece } from '../../src/game/pieces/woodVoicePiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';

/** how long he thinks before each deed (s): he knows the way; an ordinary child */
export const LATE89 = { quick: 0.15, typical: 0.6 } as const;
export function playWood(s: Setting, who: keyof typeof LATE89, seed = 1): { out: boolean; at: string; jolts: number; caught: number } {
  const r = chairToy(WOOD_LONG_TOY, woodPaintLayout, s), p = r.p, k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece, W = k.wood, over = () => (r.e as unknown as { exitOn: boolean }).exitOn, F = 900, late = LATE89[who];
  let z = seed * 7919 + 1; const d = () => { z = (z * 48271) % 2147483647; return z / 2147483647; }; const f = (q: Pad = {}) => r.frame(q), wait = (t: number) => { for (let i = 0; i < t * 30; i++) f(); }, until = (g: () => boolean, q: () => Pad = () => ({}), t = 8) => { for (let i = 0; i < t * 30 && !g(); i++) f(q()); return g(); };
  const think = () => wait(late * (0.7 + 0.6 * d())), way = (x: number): Pad => (x > p.x ? { right: true } : { left: true }), still = () => until(() => Math.abs(p.vx) < 20, undefined, 1), to = (x: number, stop = true) => { const a = way(x), g = a.right ? 1 : -1; until(() => (x - p.x) * g < (stop ? 14 : 2), () => a, 20); if (stop) still(); };
  const down = () => until(() => p.grounded, undefined, 3), hop = (g: Pad, x = Infinity, n = 13) => { f({ ...g, jump: true, press: true }); for (let i = 0; i < 70 && (i < 3 || !p.grounded) && !W.hang && !W.ride; i++) f({ ...(Number.isFinite(x) && Math.abs(p.x - x) < 16 ? {} : g), jump: i < n }); }, call = () => { think(); f({ punch: true }); f(); f(); };
  const seats = (x: number) => until(() => W.kids.every((q) => q.mode === 'home' || (q.mode === 'sits' && q.x > x)), undefined, 6), up = (x: number, y: number, edge = x - 42) => { for (let i = 0; i < 4 && (Math.abs(p.y - y) > 4 || p.x < edge - 20); i++) { to(edge - 74); hop({ right: true }, x); still(); } to(x); }, roof = (y: number) => { hop({ right: true }); down(); if (Math.abs(p.y - y) > 4) hop({ right: true }); }, off = (n = 2) => { for (let i = 0; i < n; i++) { until(() => !p.grounded, () => ({ right: true }), 4); until(() => p.grounded, () => ({ right: true }), 2); } };
  const flower = (n: number, act: () => void) => { const B = W.row.blooms![n]; for (let i = 0; i < 4 && !W.hang; i++) { to(B.hole[0] - 120); to(B.hole[0] - 30, false); hop({ right: true }); if (!W.hang && p.y > F + 20) { to(B.hole[0] + 26); hop({}); hop({ left: true }); } } wait(0.3); act(); think(); until(() => !W.hang, () => ({ right: true }), 3); until(() => p.grounded, undefined, 3); };
  const FULL = WOOD_FULL_ROW, [m0, m1, pa, pb] = FULL.moths.map((m) => m.x), STEP = F - 95, UP = F - 190;
  /** he calls till they are all on their way to him, or by */
  const all = (x: number, n = 3) => { for (let i = 0; i < n; i++) { call(); if (until(() => W.kids.every((q) => q.asleep || q.mode === 'home' || q.x > x), undefined, 3.4)) return; } };
  // the first two calls, the first moth, the second
  to(540); call(); until(() => W.kids[0].x > 500, undefined, 5); to(885); call(); until(() => W.kids[0].x > 860, undefined, 5); up(m0 - 150, STEP); call(); wait(0.8); roof(UP); to(m0 + 165); call(); off(); up(m1 - 150, STEP); call(); roof(UP); to(O.logs[1] + 40); to(O.logs[1] + 48, false); hop({ right: true }); down(); if (p.y > UP + 4) { to(2707); hop({}); hop({ left: true }); } else to(2450); all(2440); off();
  // the quiet place; the sleeper; the first pair
  to(3150); wait(2.5); up(3500, STEP); all(3340); until(() => W.kids.some((q) => q.asleep), undefined, 1); wait(0.3); if (W.kids.some((q) => q.asleep)) { to(3240); call(); until(() => W.kids.every((q) => !q.asleep), undefined, 6); up(3500, STEP); all(3390); }
  up(pa - 150, STEP, pa - 292); call(); roof(UP); to((pa + pb) / 2); call(); to(pb + 165); all(pb + 86); off();
  // the moth's back
  const T = L.trunk, lifts = W.moths.filter((m) => m.row.lift), lift = lifts[0]; up(5010, STEP, L.trunk.step[0]); for (let i = 0; i < 4 && p.y > F - T.up + 4; i++) { if (lift.at !== 'looks') { call(); until(() => lift.at === 'looks', undefined, 4); } think(); if (lift.at !== 'looks') continue; hop(way(lift.x), lift.x); until(() => !W.ride && p.grounded, undefined, 5); if (p.y > STEP + 4) up(5010, STEP, L.trunk.step[0]); }
  to(T.x[1] - 22); all(T.x[1]); off(3);
  // two backs: hers from beyond the hole
  const N = L.backs, far = lifts.find((m) => m.row.x > N.hole[0])!; for (let i = 0; i < 4 && p.x < N.hole[1]; i++) { up(N.step[0] + 60, STEP, N.step[0]); to(N.call); call(); until(() => far.at === 'looks', undefined, 4); think(); if (far.at !== 'looks') continue; hop(way(far.x), far.x); until(() => !W.ride && p.grounded, undefined, 5); }
  all(N.stump[0], 4); to(N.stump[1] - 24); all(N.stump[1]); off(2);
  // the restless pair; the two flowers
  up(L.start, STEP, L.start - 142); call(); roof(UP); to(L.pair[0] + 220); for (let i = 0; i < 4; i++) { call(); wait(0.9); f({ punch: true }); if (seats(L.pair[1] + 86)) break; } off();
  flower(0, () => { call(); seats(W.row.blooms![0].hole[1]); }); flower(1, () => { const B = W.row.blooms![1], far = () => W.kids.filter((q) => q.x > B.hole[1]).length; call(); until(() => W.kids[2].asleep && far() === 2, undefined, 7); wait(0.6); call(); until(() => !W.kids[2].asleep, undefined, 7); until(() => W.kids.filter((q) => q.x < B.hole[0]).length > 1, undefined, 3); call(); until(() => far() === 3, undefined, 7); });
  // the long log; back for the littlest; home on his back
  const her = W.moths.find((m) => m.row.deep)!, past = (from: number, x: number) => { for (let i = 0; i < 5; i++) { call(); until(() => her.at === 'flies' || her.at === 'looks', undefined, 2); if (from > L.bed) { until(() => her.at === 'looks', undefined, 3); hop({ left: true }); } to(x, x > L.log[0]); if ((x - from) * (p.x - L.bed) > 0 || Math.abs(p.x - x) < 20) return; until(() => her.at === 'home', undefined, 6); to(from); } };
  up(L.step, STEP); call(); seats(L.dip - 80); hop({ right: true }); down(); to(L.bed - 130); past(L.bed - 130, L.bed - 4); call(); until(() => W.kids[2].asleep, undefined, 5); to(L.log[1] + 50); past(L.log[1] + 50, L.log[0] - 14); until(() => p.grounded, undefined, 2); if (!W.lap) to(L.log[0] - 18); until(() => !!W.lap, undefined, 9); if (!W.lap) { to(L.nap - 60); to(L.nap - 16); until(() => !!W.lap, undefined, 6); } wait(0.6);
  up(L.step, STEP); hop({ right: true }); down(); off(1); up(L.boughs[0][0] + 42, STEP); hop({ right: true }); down(); off(1); to(L.boughs[1][0] + 42); hop({ right: true }); down(); off(1); to(W.row.door.x); until(() => W.kids.every((q) => q.mode === 'home'), undefined, 6); wait(5.2);
  until(over, () => ({ right: true }), 12); return { out: over(), at: `x ${Math.round(p.x)}, y ${Math.round(p.y)}, ${W.kids.map((q) => q.mode + Math.round(q.x)).join(' ')}`, jolts: W.jolts, caught: W.caught };
}
