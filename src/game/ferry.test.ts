/** THE FERRY on the guardians' frame (ferry.ts, pieces/ferryPiece.ts, guardian.ts; 2-10 in gray; DIRECT-64), played on the real engine: what must stay true of a back that tips. What a miss costs is the frame's, and tested there. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { plantConfig, type Pad } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERRY_GUARDIAN, FERRY_LAID, FERRY_TOY, ferryLayout } from './direct/ferryHarness.ts';
import { guardianPlay, guardianToy, GUARD_HANDS } from './guardianPlay.ts';
import { Ferry, FERRY, ferryFaults } from './ferry.ts';
import { GOES, type FerryPiece } from './pieces/ferryPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';

plantConfig(threadFixtureLevel(FERRY_TOY));
type Set2 = 'normal' | 'easy';
type Who = (f: Ferry, s: number, was: { mode: string }, him: { hangs: boolean }) => -1 | 0 | 1;
/** round `r` alone, by a hand 0.3 s late, till it is won or `secs` are gone. (In round one he runs on to the back first) */
function play(set: Set2, who: Who, secs = 60, r: 1 | 2 | 3 = 1, frame?: (T: ReturnType<typeof guardianToy>, f: Ferry) => void, hops?: () => boolean) {
  const T = guardianToy(FERRY_TOY, ferryLayout, set), pc = T.q as unknown as FerryPiece, g = T.q.g, p = T.sim.p, host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; if (r > 1) T.q.resume(host, [r - 1]); const f = pc.f, past: Array<{ mode: string }> = []; let t = 0, low = p.hp, on = r > 1;
  for (; t < secs * 30 && g.i === r - 1 && (g.part === 'plays' || g.part === 'waits' || g.part === 'opens'); t++) { past.push({ mode: f.mode }); const s = f.s(p.x); on ||= s > -30; const d = !on ? 1 : who(f, s, past[Math.max(0, past.length - 10)], { hangs: !!p.isVineSwinging }); T.glass(true); T.sim.frame({ ...(d > 0 ? { right: true } : d < 0 ? { left: true } : {}), ...(hops?.() ? { press: true, jump: true, up: true } : {}) } as Pad); low = Math.min(low, p.hp); frame?.(T, f); }
  const C = g.count[r - 1]; return { f, T, pc, t: t / 30, lost: 5 - low, C, won: g.part === 'seam' || g.part === 'end' || g.i !== r - 1, had: (w: string) => pc.said.filter((l) => l.what === w).length };
}
/** a hand 0.3 s late: up the back when he tips, else in the middle */
const RUNS: Who = (_f, s, was) => (was.mode === 'tip' ? -1 : s < -40 ? 1 : 0);

test('his row has no fault', () => {
  assert.deepEqual(ferryFaults(FERRY_LAID), []); assert.equal(ferryFaults({ ...FERRY_LAID, water: FERRY_LAID.y - 1 }).length, 1); assert.equal(ferryFaults({ ...FERRY_LAID, bank: FERRY_LAID.y + 200 }).length, 1); assert.ok(ferryFaults({ ...FERRY_LAID, guardian: { ...FERRY_GUARDIAN, words: [] } }).length > 1);
});
test('ALL THREE ROUNDS in one go, by each of the frame\'s three people, on both settings: nobody falls past the teeth, every great throw is caught, no life goes', () => {
  for (const set of ['normal', 'easy'] as const) for (const [name, h] of Object.entries(GUARD_HANDS)) { const r = guardianPlay(FERRY_TOY, ferryLayout, set, h), said = (r.q as unknown as FerryPiece).said, n = (w: string) => said.filter((l) => l.what === w).length; assert.ok(r.won, `${set}, ${name}`); assert.equal(n('splash'), 0); assert.equal(n('great'), n('caught'), `${set}, ${name}`); assert.ok(r.hp > 0); assert.ok(r.rounds.every((c) => !c.given), `${set}, ${name}: given`); }
});
test('BETWEEN THE ROUNDS HE SWIMS, and he is on his back: the bank goes, the liana comes and goes again, and the next round never begins before it is there', () => {
  let one = NaN, two = NaN; guardianPlay(FERRY_TOY, ferryLayout, 'normal', GUARD_HANDS['knows it'], { watch: (sim, q) => { const g = q.g, pc = q as unknown as { liana: { x: number }; bank: { x: number; width: number } }; if (g.part !== 'plays') return; const s = (q as unknown as FerryPiece).f.s(sim.p.x);
    if (g.i === 1 && Number.isNaN(one)) { one = pc.liana.x - FERRY_LAID.x; assert.ok(s > FERRY.rest - 2 && s < FERRY.teeth, `${s}`); assert.ok(pc.bank.x + pc.bank.width < FERRY_LAID.x - GOES.by, 'the bank is gone'); } if (g.i === 2 && Number.isNaN(two)) two = pc.liana.x - FERRY_LAID.x; } });
  assert.equal(one, FERRY_LAID.vine.s); assert.ok(two <= FERRY_LAID.vine.s - GOES.by + 200, `${two}`);
});
test('who is on the bank as round one is given him is thrown on to the back by the tail: the bank goes without him', () => {
  const T = guardianToy(FERRY_TOY, ferryLayout, 'easy'), g = T.q.g, f = (T.q as unknown as FerryPiece).f; let t = 0; for (; t < 30 * 80 && g.i === 0; t++) { T.glass(true); T.sim.frame({}); } assert.ok(g.count[0].given); assert.equal(g.i, 1); for (let i = 0; i < 40; i++) T.sim.frame({}); const s = f.s(T.sim.p.x); assert.ok(s > FERRY.rest && s < 60, `${s}`); assert.ok(T.sim.p.grounded);
});
test('HE FEELS IT AT ONCE: before anything is asked of him, and within ten seconds, his own weight has put one end of the back 5 degrees down', () => {
  const r = play('normal', RUNS, 10), first = r.pc.said.find((l) => l.what === 'tell')!; assert.ok(first.t > 4 && first.t < 10, `the first tell at ${first.t}`); assert.ok(Math.min(...r.f.count.felt) < (-5 * Math.PI) / 180, `${r.f.count.felt}`);
});
test('who only stands there slides into the teeth and is thrown back up his back, not into the water: the first is free, the next costs a heart on Normal, none on Easy', () => {
  for (const set of ['normal', 'easy'] as const) { const r = play(set, () => 0, 22); assert.ok(r.had('bite') >= 2, `${set}: ${r.had('bite')}`); assert.equal(r.C.hearts, set === 'normal' ? r.C.misses - 1 : 0); assert.equal(r.lost, r.C.hearts); assert.equal(r.had('splash'), 0); }
});
test('THE BITE IS ONE: his head is turned back to him; Pokey is shut in it for a beat and not to be seen, and comes down at the middle, never at the tail, which would throw him off again (W8-PITCH-2)', () => {
  let shut = 0, down = NaN, bit = false; play('normal', () => 0, 14, 1, (T, f) => { const pc = T.q as unknown as FerryPiece; if (f.mode === 'tip') assert.ok(f.turned); if (f.mode === 'bite') bit = true; if (!bit || !Number.isNaN(down)) return; if (pc.drawHero()) shut++; else if (!f.holds && f.t > 0.8 && T.sim.p.grounded) down = f.s(T.sim.p.x); });
  assert.ok(shut >= 12 && shut <= 20, `${shut} frames`); assert.ok(down > FERRY.tail + 20 && down < 40, `down at ${down}`);
});
test('A HELD THUMB NEVER WINS A ROUND: to either end and never let go, in all three rounds. On Normal it is never over; on Easy only the frame gives it him', () => {
  for (const round of [1, 2, 3] as const) for (const set of ['normal', 'easy'] as const) for (const d of [-1, 1] as const) { const r = play(set, () => d, 70, round); if (set === 'normal') assert.ok(!r.won, `round ${round}, ${d}: ${r.t} s`); else assert.ok(!r.won || r.C.given, `round ${round}, easy, ${d}: ${r.t} s`); }
});
test('WHO STANDS STILL ON EASY, thumb down or not, is given every round within a minute and a half: he is on the back, and the water rocks him up to its high end', () => {
  for (const round of [1, 2, 3] as const) { const r = play('easy', () => 0, 90, round); assert.ok(r.C.given, `round ${round}`); assert.equal(r.C.hearts, 0); if (round < 3) { for (let i = 0; i < 60; i++) r.T.sim.frame({}); assert.ok(r.f.s(r.T.sim.p.x) < FERRY.to + 20, `${r.f.s(r.T.sim.p.x)}`); } }
});
test('a wet seat, and who fell in, cost no heart and are no miss on Normal', () => {
  const r = play('normal', (f) => (f.mode === 'tip' || f.mode === 'tell' ? -1 : 0), 40, 2); assert.ok(r.had('dunk') >= 1); assert.equal(r.C.misses, r.had('bite')); const q = play('normal', () => 1, 40, 3); assert.ok(q.had('oh') >= 1); assert.equal(q.C.misses, 0); assert.equal(q.lost, 0);
});
test('who pushed on against the tail all the while is tipped the other way, and it is no win; who let go of it is tipped to the teeth', () => {
  for (const held of [true, false]) { const f = new Ferry(FERRY_LAID), x = FERRY_LAID.x + FERRY.tail - 20; let out: string[] = []; for (let i = 0; i < 200 && !out.includes('tell'); i++) out = f.step(1 / 30, { x, on: true, thumb: { way: held ? -1 : 0, for: i / 30 } }); assert.ok(out.includes('shove')); assert.equal(f.dir, held ? -1 : 1);
    if (held) { for (let i = 0; i < 120 && (f.mode as string) !== 'air'; i++) f.step(1 / 30, { x: FERRY_LAID.x + 150, on: true }); assert.equal(f.mode, 'air'); assert.equal(f.n, 0); } }
});
/** round two: up the slope; and at the bite close to the teeth, then back to the tail. `shy`: he stays away */
const TWO = (shy: boolean): Who => (f, s, was, him) => { const to = (x: number) => (Math.abs(s - x) < 14 ? 0 : s < x ? 1 : -1); return him.hangs ? 0 : was.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : was.mode === 'gape' ? (!shy && f.t < 0.85 ? to(125) : to(-150)) : was.mode === 'slam' ? 0 : to(shy ? -10 : 60); };
test('ROUND TWO tips him both ways; who goes close to the teeth and runs back is thrown to the liana, and three of those win it; who stays far off gets small throws, and on Normal none of them ever reaches it', () => {
  const a = play('normal', TWO(false), 70, 2); assert.ok(a.won); assert.equal(a.had('caught'), FERRY_GUARDIAN.need); assert.equal(a.lost, 0); assert.equal(a.f.count.throws.filter((q) => q >= FERRY.great).length, FERRY_GUARDIAN.need, `${a.f.count.throws}`);
  const b = play('normal', TWO(true), 70, 2); assert.ok(!b.won); assert.ok(b.f.count.throws.length >= 3 && b.f.count.throws.every((q) => q < 0.3), `${b.f.count.throws}`); assert.equal(new Set(b.pc.said.filter((l) => l.what === 'won').map((l) => Math.sign(l.a))).size, 2);
  const c = play('easy', TWO(true), 60, 2); assert.ok(c.won && !c.C.given, 'on Easy half way up his back is near enough');
});
test('ROUND THREE: who runs against the slope brings them over; nobody is hurt, all three are on, who falls in is back, and a part of the way that is done stays done', () => {
  for (const set of ['normal', 'easy'] as const) { let far = 0; const r = play(set, (f, _s) => (Math.abs(f.angle) < 0.03 ? 0 : f.angle > 0 ? -1 : 1), 90, 3, (T, f) => { assert.ok(f.far >= Math.floor(far * f.need + 1e-6) / f.need - 1e-6); far = Math.max(far, f.far); }); assert.ok(r.won && !r.C.given, set); assert.equal(r.lost, 0); assert.equal(r.f.guests.length, 3); assert.ok(r.t >= FERRY.swims, `${r.t}: never sooner than he swims`); }
});
test('A LOST LIFE in round two: he stands on the back lying level, the round from its beginning; a play cut off goes on there too', () => {
  for (const how of ['life', 'cut'] as const) { const T = guardianToy(FERRY_TOY, ferryLayout, 'normal'), pc = T.q as unknown as FerryPiece, host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; T.q.resume(host, [1]); if (how === 'life') { for (let i = 0; i < 150; i++) T.sim.frame({ right: true }); (T.sim.e as unknown as { respawnAtCheckpoint(r: string, a: boolean, b: boolean, c: string): void }).respawnAtCheckpoint('hurt', true, true, 'loss'); }
    for (let i = 0; i < 20; i++) T.sim.frame({}); assert.equal(T.q.g.i, 1, how); assert.equal(T.q.g.have, 0); assert.ok(Math.abs(pc.f.s(T.sim.p.x) + 60) < 12, `${how}: ${pc.f.s(T.sim.p.x)}`); assert.ok(T.sim.p.grounded, how); assert.ok(Math.abs(T.sim.p.y - FERRY_LAID.y) < 12); }
});
test('the teeth stay over the water at his steepest, on both settings, and Easy is never as steep', () => {
  assert.ok(FERRY.most.easy < FERRY.most.normal); for (const k of ['normal', 'easy'] as const) { const y = FERRY_LAID.y + FERRY.neck * Math.tan(FERRY.most[k]); assert.ok(y < FERRY_LAID.water + 26, `${k}: the jaws' hinge at ${Math.round(y)}, the water at ${FERRY_LAID.water}`); }
});
test('run up, and it gets less steep; run down, and it gets steeper: the same tip, met at three places', () => {
  const at = (s: number) => { const f = new Ferry(FERRY_LAID); f.mode = 'tip'; for (let i = 0; i < 12; i++) f.step(1 / 30, { x: FERRY_LAID.x + s, on: true }); return f.angle; }; assert.ok(at(-150) < at(0) && at(0) < at(120), `${at(-150)} ${at(0)} ${at(120)}`); assert.ok(at(0) > 0);
});
test('THE BLIND THUMB (right held, a hop every 1.5 to 4 s) wins no round on Normal; and one that holds right, holds left or rests gets nowhere either', () => {
  for (const round of [1, 2, 3] as const) for (const seed of [1, 2, 3, 4]) { let q = seed * 7919, next = 1.5, t = 0; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; const r = play('normal', () => 1, 100, round, undefined, () => { t += 1 / 30; if (t < next) return false; next = t + 1.5 + 2.5 * rnd(); return true; }); assert.ok(!r.won, `round ${round}, seed ${seed}: ${r.t} s`); }
});
test('SEEN FIRST: from the first sign to the earliest bite there is a second or more, on both settings', () => { for (const set of ['normal', 'easy'] as const) { const r = play(set, () => 1, 40), at = (w: string) => r.pc.said.filter((l) => l.what === w).map((l) => l.t); for (const b of at('bite')) { const tell = at('tell').filter((x) => x < b).at(-1)!; assert.ok(b - tell >= 1, `${set}: ${b - tell}`); } } });
