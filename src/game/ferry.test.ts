/** THE FERRY on the guardians' frame (ferry.ts, pieces/ferryPiece.ts, guardian.ts; 2-10 in gray; DIRECT-64), played on the real engine: what must stay true of a back that tips. What a miss costs is the frame's, and tested there. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { plantConfig, type Pad } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERRY_GUARDIAN, FERRY_LAID, FERRY_TOY, ferryLayout, ferryPainted } from './direct/ferryHarness.ts';
import { guardianPlay, guardianToy, GUARD_HANDS } from './guardianPlay.ts';
import { readFileSync } from 'node:fs';
import { GUARDIAN_TOY, guardianLayout } from './direct/guardianHarness.ts';
import { GameEngine } from './engine.ts';
import { Ferry, FERRY, ferryFaults } from './ferry.ts';
import { bellyAt } from './pieces/ferryPaint.ts';
import { GOES, guestOut, type FerryPiece } from './pieces/ferryPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';

plantConfig(threadFixtureLevel(FERRY_TOY));
type Set2 = 'normal' | 'easy';
type Who = (f: Ferry, s: number, was: { mode: string }, him: { hangs: boolean }) => -1 | 0 | 1;
/** round `r` alone, by a hand 0.3 s late, till it is won or `secs` are gone. (In round one he runs on to the back first) */
function play(set: Set2, who: Who, secs = 60, r: 1 | 2 | 3 = 1, frame?: (T: ReturnType<typeof guardianToy>, f: Ferry) => void, hops?: () => boolean) {
  const T = guardianToy(FERRY_TOY, ferryLayout, set), pc = T.q as unknown as FerryPiece, g = T.q.g, p = T.sim.p, host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; if (r > 1) T.q.resume(host, [r - 1]); const f = pc.f, past: Array<{ mode: string }> = []; let t = 0, low = p.hp, on = r > 1;
  for (; t < secs * 30 && g.i === r - 1 && (g.part === 'plays' || g.part === 'waits' || g.part === 'opens'); t++) { past.push({ mode: f.mode }); const s = f.s(p.x); on ||= s > -30; const d = !on ? 1 : who(f, s, past[Math.max(0, past.length - 10)], { hangs: !!p.isVineSwinging }); T.glass(true); T.sim.frame({ ...(d > 0 ? { right: true } : d < 0 ? { left: true } : {}), ...(hops?.() ? { press: true, jump: true, up: true } : {}) } as Pad); low = Math.min(low, p.hp); frame?.(T, f); }
  const C = g.count[r - 1]; return { f, T, pc, t: t / 30, lost: 5 - low, low, C, won: g.part === 'seam' || g.part === 'end' || g.i !== r - 1, had: (w: string) => pc.said.filter((l) => l.what === w).length };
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
  for (const round of [1, 2, 3] as const) for (const set of ['normal', 'easy'] as const) for (const d of [-1, 1] as const) { const r = play(set, () => d, 70, round); if (set === 'normal') assert.ok(!r.won, `round ${round}, ${d}: ${r.t} s`); else /* (on Easy he bites for whoever stands at his tail as well: the lead, 12-30) */ assert.ok(!r.won || r.C.given || (round === 2 && d === -1), `round ${round}, easy, ${d}: ${r.t} s`); }
});
test('WHO STANDS STILL ON EASY comes through every round (round two may throw him by itself once the liana hangs low), or is given it, within two minutes: he is on the back, and the water rocks him up to its high end', () => {
  for (const round of [1, 2, 3] as const) { const r = play('easy', () => 0, 130, round); assert.ok(r.C.given || (round === 2 && r.won), `round ${round}`); assert.equal(r.C.hearts, 0); if (round < 2) { for (let i = 0; i < 60; i++) r.T.sim.frame({}); assert.ok(r.f.s(r.T.sim.p.x) < FERRY.to + 20, `${r.f.s(r.T.sim.p.x)}`); } }
});
/** round two: up the slope; and at the bite close to the teeth, then back to the tail. `shy`: he stays away */
const TWO = (shy: boolean): Who => (f, s, was, him) => { const to = (x: number) => (Math.abs(s - x) < 14 ? 0 : s < x ? 1 : -1); return him.hangs ? 0 : was.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : was.mode === 'gape' ? (!shy && f.t < 0.85 ? to(125) : to(-150)) : was.mode === 'slam' ? 0 : to(shy ? -90 : 60); };
test('a wet seat, and who fell in, cost no heart and are no miss on Normal', () => {
  const r = play('normal', (f, s, was, him) => (f.mode === 'tip' || f.mode === 'tell' ? -1 : TWO(false)(f, s, was, him)), 40, 2); assert.ok(r.had('dunk') >= 1); assert.equal(r.C.misses, r.had('bite')); const q = play('normal', (f, s) => (f.t < 9 ? 1 : s > 60 ? -1 : s < 40 ? 1 : 0), 12, 3); assert.ok(q.had('oh') >= 1); assert.equal(q.C.misses, 0); assert.equal(q.lost, 0);
});
test('who pushed on against the tail all the while is tipped the other way, and it is no win; WHO LET GO OF IT AND WAITS THERE IS NOT FLICKED OFF: the tip comes, and it counts; then the tail puts him back to the middle (the lead, 12-30)', () => {
  const x = FERRY_LAID.x + FERRY.tail - 20, f = new Ferry(FERRY_LAID); let out: string[] = []; for (let i = 0; i < 200 && !out.includes('tell'); i++) out = f.step(1 / 30, { x, on: true, thumb: { way: -1, for: i / 30 } }); assert.ok(out.includes('shove')); assert.equal(f.dir, -1);
  for (let i = 0; i < 120 && (f.mode as string) !== 'air'; i++) f.step(1 / 30, { x: FERRY_LAID.x + 150, on: true }); assert.equal(f.mode, 'air'); assert.equal(f.n, 0);
  // (wherever in the calm or the tell he came there)
  for (const easy of [false, true]) for (let from = 0; from < 5; from += 0.25) { const q = new Ferry(FERRY_LAID, 1, easy), all: string[] = []; for (let i = 0; i < 400 && !all.includes('shove') && !all.includes('bite'); i++) all.push(...q.step(1 / 30, { x: i / 30 < from ? FERRY_LAID.x - 20 : FERRY_LAID.x + FERRY.rest, on: true, thumb: { way: 0, for: 9 } })); assert.ok(!all.includes('bite'), `from ${from}`); assert.equal(q.n, 1, `from ${from}: ${all}`); assert.ok(all.indexOf('won') < all.indexOf('shove'), `${all}`); }
});
test('HIS MOUTH IS A SIGN ONE CAN TRUST: at whatever moment Pokey walks in, however near, and after bites in vain, it stands wide open just as long, and then he bites; and wide open it is never for anything else (DIRECT-63, 12-30: 2.4 s to 0.07 s)', () => {
  for (const easy of [false, true]) { const long = FERRY.wide[easy ? 'easy' : 'normal'], seen: number[] = []; let yawns = 0;
    for (const vain of [0, 2]) for (let go = 0; go < 14; go += 0.1) for (const near of [-40, 0, 40, 90, 150]) for (const stay of [0, 0.5, 9]) { const f = new Ferry(FERRY_LAID, 2, easy); f.vain = vain; let s = -130, wide = NaN, back = false;
      for (let t = 0; t < go + 7; t += 1 / 30) { if (!Number.isNaN(wide) && t > wide + stay) back = true; if (t > go) s = back ? Math.max(-130, s - 260 / 30) : Math.min(near, s + 260 / 30); const out = f.step(1 / 30, { x: FERRY_LAID.x + s, on: true }); if (out.includes('slam')) { assert.ok(!Number.isNaN(wide), 'a bite with no sign'); seen.push(t - wide); wide = NaN; if (t > go) break; } if (out.includes('yawn')) { yawns++; assert.ok(Number.isNaN(wide), 'wide open, and no bite'); } if (f.jaws >= 0.72 && Number.isNaN(wide) && f.mode !== 'bite' && f.dir > 0 && f.mode !== 'tip' && f.mode !== 'air') wide = t; } }
    assert.ok(seen.length > 500 && yawns > 10, `${seen.length}, ${yawns}`); assert.ok(Math.max(...seen) - Math.min(...seen) < 0.07 && Math.abs(Math.min(...seen) - long) < 0.12, `${easy}: ${Math.min(...seen).toFixed(2)} to ${Math.max(...seen).toFixed(2)} s`); }
});
test('ROUND TWO tips him both ways; who goes close to the teeth and runs back is thrown to the liana, and three of those win it; who stays far off is only yawned at on Normal, never thrown', () => {
  const a = play('normal', TWO(false), 70, 2); assert.ok(a.won); assert.equal(a.had('caught'), FERRY_GUARDIAN.need); assert.equal(a.lost, 0); assert.equal(a.f.count.throws.filter((q) => q >= FERRY.great).length, FERRY_GUARDIAN.need, `${a.f.count.throws}`);
  const b = play('normal', TWO(true), 70, 2); assert.ok(!b.won); assert.equal(b.f.count.throws.length, 0); assert.ok(b.had('yawn') >= 3, `${b.had('yawn')}`); assert.equal(new Set(a.pc.said.filter((l) => l.what === 'won').map((l) => Math.sign(l.a))).size, 2);
  const c = play('easy', TWO(true), 60, 2); assert.ok(c.won && !c.C.given, 'on Easy half way up his back is near enough');
});
test('ROUND THREE: who runs against the slope brings them over; nobody is hurt, all three are on, who falls in is back, and a part of the way that is done stays done', () => {
  for (const set of ['normal', 'easy'] as const) { let far = 0; const r = play(set, (f, _s) => (Math.abs(f.angle) < 0.03 ? 0 : f.angle > 0 ? -1 : 1), 90, 3, (T, f) => { assert.ok(f.far >= Math.floor(far * f.need + 1e-6) / f.need - 1e-6); far = Math.max(far, f.far); }); assert.ok(r.won && !r.C.given, set); /* (and never looks up at his bow: one heart, on Normal) */ assert.ok(r.lost <= (set === 'normal' ? 1 : 0), `${r.lost}`); assert.equal(r.f.guests.length, 3); assert.ok(r.t >= FERRY.swims, `${r.t}: never sooner than he swims`); }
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
test('THE WAVE: one in each half; from its first sight in front of his jaws to the moment it lifts him two seconds or more; who is at the front as it comes and then goes back stays dry', () => {
  for (const set of ['normal', 'easy'] as const) { let seen = NaN, t = 0, warn = Infinity, runs = 0; const steady: Who = (f, s) => { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[set] * z.s), 0), to = Math.max(-185, Math.min(160, -w - 185 * (f.heave(0.35) + f.bowing(0.9)))); return Math.abs(s - to) < 14 ? 0 : s < to ? 1 : -1; };
    const r = play(set, steady, 90, 3, (_T, f) => { t += 1 / 30; if (f.wave === null) { seen = NaN; return; } /* (upright the picture ends 110 px before the jaws; there it stands a third of its height, 68 px before its crest) */ if (Number.isNaN(seen) && f.wave - 68 <= FERRY.tip + 110) { seen = t; runs++; } if (Number.isFinite(seen) && f.heave() < -0.3 * FERRY.heave[set] && f.wave > 0) { warn = Math.min(warn, t - seen); seen = Infinity; } });
    assert.ok(r.won); assert.equal(runs, FERRY.waves.length); assert.equal(r.f.count.wets, 0, set); assert.ok(warn >= 2, `${set}: ${warn} s`); }
});
test('WHO IS LATE for it gets wet and slides, and stays on him: one heart in both waves at the most, none on Easy', () => {
  for (const at of [-60, 0]) for (const set of ['normal', 'easy'] as const) { const r = play(set, (f, s) => { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[set] * z.s), 0), to = f.wave !== null && f.wave > 0 ? at : Math.max(-185, Math.min(160, -w - 185 * f.bowing(0.9))); return Math.abs(s - to) < 14 ? 0 : s < to ? 1 : -1; }, 60, 3, (T, f) => assert.ok(f.s(T.sim.p.x) > FERRY.rest - 14 && T.sim.p.y < FERRY_LAID.water)); assert.ok(r.lost <= (set === 'normal' ? 1 : 0), `${set}, ${at}: ${r.lost}`); if (set === 'normal') assert.ok(r.f.count.wets >= 1, `${at}`); assert.equal(r.had('splash'), 0); }
});
test('THE CROWN comes back wherever he stood, and with a thumb pushing either way: in the water, over his head, on his chin; and then he walks ashore, before the end is over', () => {
  for (const at of [-170, -20, 140]) for (const pad of [{}, { right: true }, { left: true }] as Pad[]) { const T = guardianToy(FERRY_TOY, ferryLayout, 'normal'), pc = T.q as unknown as FerryPiece, g = T.q.g, host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, crown = () => (T.q as unknown as { crown: { is: string } | null }).crown?.is, seen: string[] = []; T.q.resume(host, [2]); for (let i = 0; i < 60; i++) T.sim.frame({}); T.sim.p.x = FERRY_LAID.x + at; pc.f.far = 0.9999; pc.f.n = 2; g.have = 2;
    pc.f.guests.push({ s: 0, v: 0, swims: 0, said: 9, grips: 9, stops: 0, comes: 0 }); for (let i = 0; i < 30 * 13 && g.part !== 'over'; i++) { if (g.part === 'plays') { pc.f.angle = pc.f.turn = 0; } T.glass(true); T.sim.frame(pad); const c = crown(); if (c && seen.at(-1) !== c) seen.push(c); } assert.equal(g.part, 'over', `${at}`); assert.deepEqual(seen, ['in', 'his', 'flies', 'on'], `from ${at}, ${JSON.stringify(pad)}`); assert.ok(pc.f.s(T.sim.p.x) > FERRY.tip + 20 && T.sim.p.grounded, `ashore: ${pc.f.s(T.sim.p.x)}`); }
});
test('ROUND THREE IS NOT FIDGETY: a hand that only runs against the slope, a third to half a second late, brings them over within 75 s, and at the most three fall in', () => {
  for (const set of ['normal', 'easy'] as const) for (const late of [9, 12, 15]) { const past: number[] = []; const r = play(set, (f) => { past.push(f.angle); const a = past[Math.max(0, past.length - 1 - late)]; return Math.abs(a) < 0.035 ? 0 : a > 0 ? -1 : 1; }, 75, 3); assert.ok(r.won && !r.C.given, `${set}, ${late}: ${r.t} s`); assert.ok(r.f.count.ohs <= 3, `${set}, ${late}: ${r.f.count.ohs}`); }
});
test('a very late, nervous hand (0.6 and 0.67 s, always against the slope) is tipped more gently when it gets nowhere, and brings them over within 90 s (Normal)', () => {
  for (const late of [18, 20]) for (const dead of [1.5, 3]) { const past: number[] = []; const r = play('normal', (f) => { past.push((f.angle * 180) / Math.PI); const a = past[Math.max(0, past.length - 1 - late)]; return Math.abs(a) < dead ? 0 : a > 0 ? -1 : 1; }, 90, 3); assert.ok(r.won, `${late}, ${dead}: ${r.t} s`); }
});
test('and it is not for nothing: who parks at one end, or in the middle, does not bring them over in the time of a hand that moves (Normal)', () => {
  for (const at of [-150, 0, 150]) { const r = play('normal', (_f, s) => (Math.abs(s - at) < 14 ? 0 : s < at ? 1 : -1), 60, 3); assert.ok(!r.won, `parked at ${at}: ${r.t} s`); }
});
test('WHO STANDS ON HIS TAIL AS HE BITES ALWAYS GOES UP, holds the liana and has his lamp: over the whole tail end, however near he had come, whichever way he looks, wherever the liana swings, on both settings, before it comes down and after; and a bite that is none (nobody came near) is a yawn that throws nobody (READ-2, DIRECT-53 and the lead, 12-29)', () => {
  let n = 0; for (const set of ['normal', 'easy'] as const) for (const vain of [0, 2]) for (const near of [40, 60, 90, 120]) for (const [k, tail] of [-54, -70, -90, -110, -130, -150, -170, -186].entries()) {
    let over = false, hung = false, slams = 0; const late = (k % 4) * 0.35, T = play(set, (f, s) => { const to = f.mode === 'gape' ? (f.t < 0.55 ? near : tail) : f.mode === 'calm' ? (f.t < 1 + late ? -150 : near) : f.mode === 'slam' ? tail : s; return Math.abs(s - to) < 6 ? (f.mode === 'gape' && f.t > 1.75 && f.t < 1.79 && k % 2 ? 1 : 0) : s < to ? 1 : -1; }, 16, 2, (Q, f) => { if (!f.count.throws.length && f.vain < vain) f.vain = vain; if (over) return; if (f.mode === 'slam' && f.t < 0.04) { slams++; } if (Q.sim.p.isVineSwinging) hung = true; if (slams && Q.q.g.have) over = true; });
    const s = T.pc.said.find((l) => l.what === 'slam'); assert.ok(s, `${set} ${near} ${tail}: he bit`); if (s.s >= FERRY.back) continue; n++; assert.ok(hung && over, `${set}, near ${near}, on the tail at ${s.s}, after ${vain}: up and a lamp`); }
  assert.ok(n >= 100, `${n} bites with him on the tail`);
  for (const at of [-186, -120, -80]) { const y = play('normal', (_f, s) => (Math.abs(s - at) < 8 ? 0 : s < at ? 1 : -1), 30, 2); assert.ok(y.had('yawn') >= 2, `${at}`); assert.equal(y.had('slam') + y.had('throws') + y.had('bite'), 0, `${at}`); }
});
test('ROUND TWO begins with what it is about: he asks him closer, and the first thing that happens is the great bite, a long one; no tip before it (W8-PITCH-2: "his stranger went close as told and was swallowed"). Nobody near: he shuts up and waits', () => {
  for (const set of ['normal', 'easy'] as const) { const near = play(set, (_f, s) => (s < 60 ? 1 : 0), 14, 2).pc.said, first = near.find((l) => l.what === 'gape' || l.what === 'tell')!; assert.equal(first.what, 'gape'); assert.ok(first.t < 9, `${first.t}`); assert.ok(near.find((l) => l.what === 'slam')!.t - first.t >= FERRY.wide[set] - 0.1);
    const far = play(set, () => -1, 14, 2).pc.said, one = far.find((l) => ['gape', 'tell', 'yawn'].includes(l.what))!; assert.equal(one.what, 'yawn'); }
});
test('ROUND THREE for who only stands there: the first wave comes all the same, soon after the first of them is aboard, costs a splash and no heart (the free one); and nobody who comes aboard stops on his spot (W8-PITCH-2)', () => {
  for (const at of [-185, 0, 150]) { let near = 0; const r = play('normal', (_f, s) => (Math.abs(s - at) < 14 ? 0 : s < at ? 1 : -1), 16, 3, (T, f) => { const s = f.s(T.sim.p.x); near = f.guests.some((g) => g.swims <= 0 && Math.abs(g.s - s) < 16) ? near + 1 / 30 : 0; assert.ok(near < 1.6, `from ${at}: one stands on his spot`); }); const w = r.pc.said.find((l) => l.what === 'wave'); assert.ok(w && w.t < 13, `${at}: ${w?.t}`); assert.equal(r.C.hearts, 0); assert.equal(r.lost, 0); }
});
test('HIS MOUTH STAYS SHUT until Pokey is near enough that it means the bite: neither far off nor half way does it open, in the calm or after it, and he keeps his eye on him (DIRECT-65, 12-30: a newcomer ran back at every yawn for 62 s)', () => {
  for (const at of [-190, -150, -80, -40, 0]) { const f = new Ferry(FERRY_LAID, 2); let bites = 0; for (let i = 0; i < 30 * 40; i++) { const out = f.step(1 / 30, { x: FERRY_LAID.x + at, on: true }); if (out.includes('gape')) bites++; if (f.mode === 'calm' || (f.mode === 'gape' && f.saw < 0)) { assert.ok(f.jaws < 0.12, `${at}, ${f.mode}: ${f.jaws}`); if (f.asks || f.mode === 'gape') assert.ok(f.turned); } } if (at < -60) assert.equal(bites, 0, `${at}`); if (bites) break; }
});
test('ON EASY WHO STANDS STILL AT HIS TAIL IS CARRIED TOO: after 20 s without a lamp he bites for him as well (DIRECT-65: 75 s, and nothing)', () => {
  const r = play('easy', (_f, s) => (s > -150 ? -1 : 0), 60, 2), one = r.pc.said.find((l) => l.what === 'throws'); assert.ok(one && one.t < 36, `${one?.t}`); assert.ok(r.won, `${r.t}`); assert.equal(r.lost, 0);
});
test('ROUND THREE CANNOT STICK (DIRECT-65: a newcomer stood 40 s in it): who stands still, anywhere, or only holds his thumb, on Normal gets no dot and has lost a life within a minute and a half, from full hearts; who moves gets on, tipped or not; on Easy he is carried', () => {
  for (const at of [-185, -80, 0, 90, 165]) for (const holds of [false, true]) { let t = 0, there = false, all = 0; const r = play('normal', (_f, s) => { there ||= Math.abs(s - at) < 14; return holds && there ? (at < 0 ? -1 : 1) : there ? 0 : s < at ? 1 : -1; }, 90, 3, (T) => { t = T.q.g.count[2].t; all = Math.max(all, T.q.g.have); }); assert.ok(!r.won, `${at}`); assert.ok(r.C.lives > 0 || r.T.sim.died || r.low <= 0, `${at}, ${holds}: ${r.C.misses} misses, ${r.C.hearts} hearts in ${t.toFixed(0)} s`); assert.ok(all < 2, `${at}: ${all} dots`); }
  // (to and fro at one end, badly: he still gets on)
  const r = play('normal', (f, s) => (Math.floor(f.t / 1.2) % 2 ? (s < 160 ? 1 : 0) : s > 60 ? -1 : 0), 60, 3); assert.ok(r.T.q.g.have >= 1 || r.C.lives > 0 || r.won, `${r.T.q.g.have}`);
});
test('HE BOWS, FAIR (the lead, 12-30): his chin is up a good second before, never in one breath with a wave; the first costs no heart, whoever stands wrong, and is done over once; who is at the tail stays dry; nobody who came along is lost; the second gets one wet', () => {
  for (const set of ['normal', 'easy'] as const) for (const good of [true, false]) { let chin = 0, least = 9, wave = -9, t = 0, bow = -9, ohs = 0; const was = { bow: false, wave: false }; const r = play(set, (f, s) => { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[set] * z.s), 0), to = Math.max(-185, Math.min(160, -w - 185 * (f.heave(0.35) + (good ? f.bowing(0.9) : 0)))), at = f.bow && !good ? 60 : to; if (at !== to) return Math.abs(s - at) < 14 ? 0 : s < at ? 1 : -1; return Math.abs(s - to) < 14 ? 0 : s < to ? 1 : -1; }, 90, 3, (T, f) => { t += 1 / 30; const b = f.bow;
      if (b && !was.bow) { chin = 0; assert.ok(t - wave >= 1, `${set}: ${t - wave} s after a wave`); ohs = f.count.ohs; } if (b && f.bowing() === 0 && b.t < b.chin) { chin += 1 / 30; assert.ok(b.t < 0.5 || f.nod < -0.2, 'his chin is up'); } if (b && f.bowing() > 0) { least = Math.min(least, chin); assert.equal(f.wave, null); assert.equal(f.count.ohs, ohs, 'one of them fell'); } if (f.wave !== null && !was.wave) assert.ok(t - bow >= 1, `${set}: a wave ${t - bow} s after a bow`); if (b) bow = t; if (f.wave !== null) wave = t; was.bow = !!b; was.wave = f.wave !== null; });
    assert.ok(r.won, set); assert.ok(least >= 1.4, `${set}: ${least} s`); const calls = r.had('calls'); if (good) { assert.equal(calls, 2); assert.equal(r.C.misses, 0, set); } else { assert.equal(calls, 3); assert.ok(r.had('slid') >= 1); assert.equal(r.had('wet'), 1); assert.equal(r.lost, set === 'normal' ? 1 : 0); } }
});
test('THE 15 SECOND LAW in round two: from the end of one bite to the next one he may use, never more, whoever plays; and Dot says it, twice at the most, to who has no lamp', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of [RUNS, () => 0, () => -1, () => 1, TWO(true), TWO(false)] as Who[]) { const r = play(set, who, 60, 2), bites = r.pc.said.filter((l) => ['gape', 'slam', 'yawn'].includes(l.what)).map((l) => l.t); for (let i = 1; i < bites.length; i++) assert.ok(bites[i] - bites[i - 1] <= 15, `${set}: ${bites[i - 1]} to ${bites[i]}`); assert.ok(bites[0] < 11); /* (with nobody near his mouth stays shut, and what is written down is the end of his patience) */ }
});
test('HE BITES BECAUSE POKEY CAME (DIRECT-68 "did not feel it"): the moment he is near enough the breath is drawn, and who then turns and runs to the tail is thrown to the liana, every time, however near he went', () => {
  for (const set of ['normal', 'easy'] as const) for (const near of [50, 75, 100, 125]) { let came = NaN, t = 0, worst = 0; const r = play(set, (f, s) => { const to = f.mode === 'gape' ? -150 : f.mode === 'calm' ? near : f.mode === 'tip' || f.mode === 'tell' ? (f.dir > 0 ? -170 : 150) : s; return Math.abs(s - to) < 12 ? 0 : s < to ? 1 : -1; }, 60, 2, (_T, f) => { t += 1 / 30; if (f.asks && f.count.throws.length && f.close >= FERRY.great && f.t > FERRY.soonest) came = Number.isNaN(came) ? t : came; else { if (!Number.isNaN(came)) worst = Math.max(worst, t - came); came = NaN; } });
    assert.ok(r.won && !r.C.given, `${set}, ${near}`); assert.ok(r.f.count.throws.every((q) => q >= FERRY.great), `${set}, ${near}: ${r.f.count.throws}`); assert.ok(worst < 0.2, `${worst}`); }
});
test('THE VILLAGE DRIFTS BY in paint while he swims and never while he lies still; in gray, and for every other guardian, never (GuardianCast.drifts, StagePiece.drifts)', () => {
  const paint = () => ferryPainted(ferryLayout()); let was = 0; const seen: Record<string, number> = {}; const r = guardianPlay(FERRY_TOY, paint, 'normal', GUARD_HANDS['knows it'], { watch: (_s, q) => { const at = q.drifts(), by = at - was, k = `${q.g.i}${q.g.part}`; was = at; assert.ok(by >= 0); seen[k] = (seen[k] ?? 0) + by; if (q.g.part === 'plays' && q.g.i < 2 && q.g.t > 0.2) assert.equal(by, 0, `he lies still in round ${q.g.i + 1}, and it moves`); } });
  assert.ok(r.won); assert.ok(seen['0seam'] > 600 && seen['1seam'] > 600 && seen['2plays'] > 2000, JSON.stringify(seen)); assert.ok(!seen['0plays'] && !seen['1plays']);
  const gray = guardianToy(FERRY_TOY, ferryLayout, 'normal'); for (let i = 0; i < 60; i++) gray.sim.frame({ right: true }); assert.equal(gray.q.drifts(), 0); const other = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'); for (let i = 0; i < 60; i++) other.sim.frame({}); assert.equal(other.q.drifts(), 0);
  // (the engine's one line: with it dead the backdrop stands)
  assert.match(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /renderScenery\(ctx, world\.id, this\.camera\.x - shakeX \+ this\.pieces\.reduce\(\(k, q\) => k \+ \(q\.drifts\?\.\(\) \?\? 0\), 0\)(?: \/\*[^*]*\*\/)?,/);
});
test('ROUND THREE COSTS A CARELESS ONE HIS HEART: who keeps him level but sleeps through the waves and the bows gets a splash from the first and loses two at the most; on Easy none', () => {
  for (const set of ['normal', 'easy'] as const) { const r = play(set, (f, s) => { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[set] * z.s), 0), to = f.wave !== null && f.wave > 0 ? -60 : Math.max(-185, Math.min(160, -w)); return Math.abs(s - to) < 14 ? 0 : s < to ? 1 : -1; }, 90, 3); assert.ok(r.won, set); assert.ok(set === 'normal' ? r.lost >= 1 && r.lost <= 2 : !r.lost, `${set}: ${r.C.misses} misses`); }
});
test('THE END READS: rolled over he floats with his head up, his cheek and grin over the water', () => {
  const f = new Ferry(FERRY_LAID, 3); f.give(); for (let i = 0; i < 150; i++) f.step(1 / 30, { x: FERRY_LAID.x, on: true }); assert.ok(f.angle < (-9 * Math.PI) / 180, `${f.angle}`); const grin = FERRY_LAID.y + 128 + 200 * Math.tan(f.angle); assert.ok(grin < FERRY_LAID.water, `his chin at ${Math.round(grin)}, the water at ${FERRY_LAID.water}`);
});
test('ROUND TWO CATCHES WHO STAYS IN THE DRAWN MOUTH, and nobody else: the breath is seen 0.9 s and more before it; the first is a splash, the next a heart on Normal, none on Easy; whoever waits short of the jaw is never bitten', () => {
  for (const set of ['normal', 'easy'] as const) for (const at of [60, 100]) { const r = play(set, (f, s) => (f.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : Math.abs(s - at) < 8 ? 0 : s < at ? 1 : -1), 45, 2), said = r.pc.said; assert.ok(r.had('bite') >= 2, `${set} at ${at}: ${r.had('bite')}`); if (set === 'easy') assert.equal(r.C.hearts, 0); else assert.ok(r.C.hearts >= 1 && r.C.hearts < r.C.misses, `${r.C.hearts} hearts of ${r.C.misses} misses at ${at}`);
    said.forEach((l, i) => { if (l.what !== 'slam') return; const breath = said.slice(0, i).reverse().find((q) => q.what === 'gape')!; assert.ok(l.t - breath.t >= 0.9, `${l.t - breath.t} s of warning`); }); }
  const short = play('normal', (f, s) => (f.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : Math.abs(s - 10) < 8 ? 0 : s < 10 ? 1 : -1), 45, 2); assert.equal(short.had('bite'), 0); assert.equal(short.lost, 0);
});
/** (as deep into his mouth as time allows: the highest flight there is) */
const DEEP: Who = (f, s, _was, him) => { const to = (x: number) => (Math.abs(s - x) < 14 ? 0 : s < x ? 1 : -1); return him.hangs || f.mode === 'slam' ? 0 : f.mode === 'gape' ? (f.saw < 1 ? (s < 125 ? 1 : 0) : to(-150)) : f.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : to(60); };
test('THE WATER STAYS IN THE PICTURE sideways all through round two, in every flight and wherever he hangs, and the view stands still, on small phones and big ones (the lead, 12-29; DIRECT-53 saw it go on the high flight)', () => {
  for (const [w, h] of [[844, 390], [740, 360], [932, 430]]) { let hung = 0, went = 0, flew = Infinity, lo = Infinity, hi = -Infinity, set = false; const r = play('normal', DEEP, 60, 2, (T, f) => {
    const e = T.sim.e as unknown as { camera: { y: number; viewportHeight: number }; viewCssW: number; viewCssH: number; applyZoom(): void }, g = T.q.g; if (!set) { set = true; /* (the headless hand runs no camera: this one runs the game's own) */ (e as unknown as { updateCamera(d: number): void }).updateCamera = (GameEngine.prototype as unknown as { updateCamera(d: number): void }).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom(); } if (g.part !== 'plays' || g.t < 2) return;
    if (T.sim.p.isVineSwinging) { hung++; went++; } else went = 0; flew = Math.min(flew, T.sim.p.y); const at = (FERRY_LAID.water - e.camera.y) / e.camera.viewportHeight; const top = FERRY_LAID.y - T.sim.p.y > 310; /* (the last hand's breadth of the highest flight there is, 341 px: water still in the picture, his head whole) */ assert.ok(at < (top ? 0.94 : 0.92) && at > 0.6, `${w}, ${f.mode}: the water stands at ${at.toFixed(2)} of the view`); lo = Math.min(lo, e.camera.y + (top ? 15 : 0)); hi = Math.max(hi, e.camera.y); }, () => { return went === 40; /* (and he jumps off the liana as it swings, higher still) */ });
    assert.ok(r.won && hung >= 8, `${hung}`); assert.ok(flew < FERRY_LAID.y - 320, `he flew: ${FERRY_LAID.y - flew}`); assert.ok(hi - lo < 80, `${w}: the view moved by ${hi - lo}`) /* (no more than keeps his head whole as he jumps off the liana) */; }
});
test('"HIGHER!" IS FOR WHO STANDS HALFWAY UP while he tips, within 4 s, and never for who runs up, be he late (12-30: it came when the round was won)', () => {
  const says = (who: Who) => { const r = play('normal', who, 40, 1); return { r, said: r.T.q.g.hasSaid('Higher! Right up to his tail!') }; };
  assert.ok(says((f, s) => (f.mode === 'tip' && f.dir > 0 ? (s < -65 ? 1 : s > -45 ? -1 : 0) : s < 30 ? 1 : 0)).said); /* (and not to him who has not moved, DIRECT-65) */ assert.ok(!says((f, s) => (s < -45 ? 1 : s > -15 ? -1 : 0)).said); for (const late of [RUNS, ((_f, s, was) => (was.mode === 'tip' ? -1 : s < 0 ? 1 : 0)) as Who]) { const q = says(late); assert.ok(q.r.won); assert.ok(!q.said); }
});
test('ROUND TWO, WHAT DOT SAYS: first how (lure him, and back), within 7 s or at the first bite; then what the liana is for; never the other way round (DIRECT-63, 12-30)', () => {
  const LURE = 'Lure him! Then back to his tail!', VINE = 'His bite can throw you to the vine!', order = (who: Who) => { const at: Record<string, number> = {}; let t0 = NaN; play('normal', who, 30, 2, (T) => { if (T.q.g.part === 'plays' && Number.isNaN(t0)) t0 = T.q.g.t === undefined ? 0 : T.sim.e.gameTime; const w = T.q.g.word?.word.text; if (w && !(w in at)) at[w] = T.sim.e.gameTime - t0; }); return at; };
  const far = order((_f, s) => (s > -110 ? -1 : s < -140 ? 1 : 0)), bit = order((_f, s) => (s < 90 ? 1 : 0)); for (const q of [far, bit]) { assert.ok(q[LURE] < 9, `${JSON.stringify(q)}`); assert.ok(!(VINE in q) || q[VINE] > q[LURE], JSON.stringify(q)); } assert.ok(VINE in far, JSON.stringify(far));
});
test('THE ENDING: a wave on its way rolls on and is gone, and Pokey stands on his belly, not over it (DIRECT-63, 12-30)', () => {
  const f = new Ferry(FERRY_LAID, 3); for (let i = 0; i < 30 * 13 && f.wave === null; i++) f.step(1 / 30, { x: FERRY_LAID.x, on: true }); assert.ok(f.wave !== null); f.give(); let was = f.wave!, n = 0; while (f.wave !== null && n++ < 600) { f.step(1 / 30, { x: FERRY_LAID.x, on: true }); if (f.wave !== null) { assert.ok(f.wave < was); was = f.wave; } } assert.ok(n < 30 * 10, `${n / 30} s`);
  // (and through the roll itself: he goes up with it, and is down again only when the belly is there)
  const T = guardianToy(FERRY_TOY, ferryLayout, 'normal'), host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; T.q.resume(host, [2]); for (let i = 0; i < 90; i++) T.sim.frame({}); const q = (T.q as unknown as FerryPiece).f; q.give(); let up = 0, down = 0; for (let i = 0; i < 30 * 5; i++) { T.sim.frame({}); if (q.mode === 'done' && q.t > 1.5 && q.t < 1.95) { up++; assert.ok(!T.sim.p.grounded, `on nothing at ${q.t.toFixed(2)}`); } if (q.t > 2.4 && T.sim.p.grounded) down++; } assert.ok(up > 10 && down > 30, `${up}, ${down}`);
  for (let s = -215; s <= 175; s += 5) assert.ok(bellyAt(s) >= 10 && bellyAt(s) <= 40, `${s}: ${bellyAt(s)}`);
});
test('NO CARD LIES ON HIS FACE: the page is told where it is in every step he plays, turned back or before him (12-30: the first card of all lay over the snapping mouth, sideways)', () => {
  for (const r of [1, 2, 3] as const) { let n = 0, back = 0; play('normal', r === 2 ? TWO(false) : RUNS, 25, r, (T, f) => { const out: Array<{ x0: number; y0: number; x1: number; y1: number }> = []; (T.q as unknown as FerryPiece).guideDangers(out); const x = FERRY_LAID.x + (f.turned ? 160 : 260), y = FERRY_LAID.y; n++; if (f.turned) back++; assert.ok(out.some((b) => b.x0 < x && b.x1 > x && b.y0 < y && b.y1 > y), `round ${r}, ${f.mode}`); }); assert.ok(n > 100 && (r === 3 || back > 30), `${r}: ${n}, ${back}`); }
});
test('THE SPLASH IS THE PAINTED ONE, and no drops are drawn in a row on the water: they read as a ruler under his chin (the lead, 12-30)', () => {
  const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8'), river = read('./pieces/ferryPiece.ts').split('private river(')[1].split('private guest(')[0]; assert.match(river, /spray\(c,/); assert.doesNotMatch(river, /c\.arc\(/); assert.match(read('./pieces/ferryPaint.ts').split('export function spray(')[1].split('export function')[0], /drawFx\(c, 'splash'/);
});
test('NO COLOUR RUN IS MADE ANEW IN A FRAME: his picture makes one, once, and the deep water one, once (the draw check on 93f573491e, ENG-W5H: 3.25 a frame, limit 2)', () => {
  const src = readFileSync(new URL('./pieces/ferryPaint.ts', import.meta.url), 'utf8') + readFileSync(new URL('./pieces/ferryPiece.ts', import.meta.url), 'utf8'); assert.equal(src.match(/create(Linear|Radial)Gradient\(/g)?.length, 2); assert.match(src, /belowIt \?\?= shade\(c\)/); assert.match(src, /if \(!dim\) \{[^\n]*createLinearGradient/);
});
test('THE FIRST BOW ONE MEETS IS THE KIND ONE, also when who stands still calls it out (DIRECT-65, 12-30: 1.6 s and a heart, for a thing never seen)', () => {
  for (const at of [90, 165]) for (const holds of [false, true]) { let there = false, chin = NaN, hp = 0; const r = play('normal', (_f, s) => { there ||= Math.abs(s - at) < 14; return there ? (holds ? 1 : 0) : s < at ? 1 : -1; }, 45, 3, (T, f) => { if (Number.isNaN(chin) && f.bow) { chin = f.bow.chin; hp = T.sim.p.hp; } if (!Number.isNaN(chin) && f.count.bows === 1 && f.bow && !f.bow.again) assert.equal(T.sim.p.hp, hp, 'the first bow costs a heart'); }); assert.equal(chin, FERRY.chin.first, `${at}`); const i = r.pc.said.findIndex((l) => l.what === 'bows'); assert.equal(r.pc.said.slice(i).find((l) => l.what === 'slid' || l.what === 'wet')?.what, 'slid', `${at}, ${holds}`); }
});
test('"HIGHER!" IS TRUE WHEN IT IS SAID, on Easy too: never to who only came back from his mouth, nor to who is up at the tail (DIRECT-65, 12-30)', () => {
  for (const set of ['normal', 'easy'] as const) for (const [to, says] of [[60, false], [20, false], [-70, true], [-185, false]] as const) { const r = play(set, (f, s) => { const at = f.mode === 'tip' && f.dir > 0 ? to : 110; return Math.abs(s - at) < 12 ? 0 : s < at ? 1 : -1; }, 30, 1); if (!says) assert.ok(!r.T.q.g.hasSaid('Higher! Right up to his tail!'), `${set}, ${to}`); }
});
test('TWO NEVER SPEAK ON TOP OF EACH OTHER: the same word is drawn once, another stands above the first (DIRECT-65, 12-30)', () => {
  const T = guardianToy(FERRY_TOY, () => ferryPainted(ferryLayout()), 'normal'), pc = T.q as unknown as { talk: Array<{ x: number; y: number; w: number; h: number; text: string }>; bubble(...a: unknown[]): void }, host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; T.q.resume(host, [2]); for (let i = 0; i < 40; i++) T.sim.frame({});
  const c = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => ({ width: 10 })), set: (o, k, v) => { o[k as string] = v; return true; } }), at = FERRY_LAID.x + 60, y = FERRY_LAID.y, g = (said: number) => ({ s: 60, v: 0, swims: 0, said, grips: 0, stops: 0, comes: 0 });
  pc.talk.length = 0; pc.bubble(c, host, g(0), 0, 0, at, 8, y); pc.bubble(c, host, g(0), 0, 1, at + 12, 8, y); assert.equal(pc.talk.length, 1, 'Oh. on Oh.'); pc.bubble(c, host, g(9), 1, 1, at + 12, 8, y); assert.equal(pc.talk.length, 2); const [a, b] = pc.talk; assert.ok(b.y <= a.y - a.h, `${a.y} ${b.y}`);
});
test('THE END, THE THREE WHO CAME ALONG: ashore, or in the air, or on his belly; never on nothing while he is under; and all ashore before the crown is on him (ENG-W5H, 12-30: two of them stood in the air for a second)', () => {
  for (const from of [-185, -100, 0, 60, 150]) for (const i of [0, 1, 2]) { const f = new Ferry(FERRY_LAID, 3); f.give(); let was = -999, air = 0; for (let n = 0; n < 30 * 5; n++) { f.step(1 / 30, { x: FERRY_LAID.x, on: true }); const q = guestOut(f, from, i); assert.ok(q.s >= was - 1e-6); was = q.s; if (q.air) air++; if (f.t > 1.5 && f.t < 2 && q.s <= FERRY.tip - 14) assert.ok(q.air, `${from}, ${i}: on nothing at ${f.t.toFixed(2)}`); if (f.t > 2.15 && q.s < FERRY.neck) assert.ok(Math.abs(q.y - f.surface(FERRY_LAID.x + q.s) - bellyAt(q.s)) < 1, `${from}, ${i}: over his belly at ${f.t.toFixed(2)}`); if (f.t > 2.9) assert.ok(q.s > FERRY.tip, `${from}, ${i}: still on him at ${f.t.toFixed(2)}`); } }
});
test('"TO THE OTHER END!" IS TAKEN BACK as soon as he lies level, and when it is done (12-30: her card stood on through the whole end)', () => {
  const T = guardianToy(FERRY_TOY, ferryLayout, 'normal'), host = (T.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, log: string[] = []; Object.assign(host, { help: (text: string) => log.push(text), helped: (about: string) => log.push(`back ${about}`) }); T.q.resume(host, [2]); const f = (T.q as unknown as FerryPiece).f, p = T.sim.p;
  const walk = (to: number, secs: number, till: () => boolean) => { for (let i = 0; i < secs * 30 && !till(); i++) { const s = f.s(p.x); T.glass(true); T.sim.frame(Math.abs(s - to) < 14 ? {} : s < to ? { right: true } : { left: true }); p.hp = 5; } };
  walk(165, 60, () => log.includes('To the other end!')); assert.ok(log.includes('To the other end!'), 'she never flew'); const at = log.length; f.give(); for (let i = 0; i < 45; i++) T.sim.frame({}); assert.equal(log[at], 'back ferry:end'); assert.equal(log.filter((q) => q.startsWith('back')).length, 1 + log.slice(0, at).filter((q) => q.startsWith('back')).length);
});
test('WHAT DOT SAYS ON THE RIVER IS READ TO ITS END: no wave and no bow begins while she speaks, and nobody is told to do what he is doing (the lead, 12-31: "Stand where nobody else stands!" stood 1.6 s in a child\'s play of the real game, his bow cut it off; and "He bows!" came late after it, 1.4 to 2.3 s)', () => {
  const short: string[] = [], told = new Map<string, number>(); let helped = 0;
  for (const set of ['normal', 'easy'] as const) for (let k = 0; k < 24; k++) {
    // (hands that come late, and now and then go the wrong way: a child's)
    let was: { word: { text: string; who?: string; when: string }; t: number } | null = null, hearts = 0, n = 0, goes: -1 | 0 | 1 = 0; let x = 7 + 13 * k; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    play(set, (f, s) => { if (n++ % (10 + (k % 5) * 3) === 0) { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[set] * z.s), 0), at = Math.max(-185, Math.min(160, -w - 185 * (f.heave(0.35) + f.bowing(0.9)))); goes = rnd() < (k % 4) * 0.12 ? (rnd() < 0.5 ? -1 : 1) : Math.abs(s - at) < 20 ? 0 : s < at ? 1 : -1; } return goes; }, 110, 3, (T, f) => {
      const g = T.q.g, W = g.word, life = g.count[2].lives; if (W?.word.when === 'help' && W.t < 0.05 && life === hearts) helped++;
      if (was && was.word !== W?.word && was.word.who === 'Dot' && life === hearts && g.part === 'plays') { told.set(was.word.text, (told.get(was.word.text) ?? 0) + 1); if (was.t < 3.1) short.push(`${set} ${k}: ${was.word.text} ${was.t.toFixed(1)}`); }
      hearts = life; was = W ? { word: W.word, t: W.t } : null;
    });
  }
  assert.deepEqual(short, []); assert.ok(helped > 5, `${helped}`); assert.ok([...told.keys()].some((q) => /^He bows/.test(q)) && [...told.keys()].some((q) => /^Stand where/.test(q)), [...told].join(' | '));
});
test('AND IN ROUNDS ONE AND TWO: her help waits while he runs up, or while the jaws are open, and he neither tips nor gapes till it is read (12-31: "Go close! When he gapes, run back!" stood 1.3 s in the real game)', () => {
  const short: string[] = []; let helped = 0; for (const r of [1, 2] as const) for (const set of ['normal', 'easy'] as const) for (let k = 0; k < 40; k++) {
    let was: { word: { text: string; who?: string; when: string }; t: number } | null = null, n = 0, goes: -1 | 0 | 1 = 0; let x = 7 + 13 * k; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    play(set, (f, s) => { if (n++ % (10 + (k % 5) * 3) === 0) { const at = r === 1 ? (f.mode === 'tip' ? (f.dir > 0 ? -170 : 150) : -10) : f.mode === 'gape' ? (f.saw < 0 ? 120 : -150) : f.mode === 'slam' ? s : 60; goes = rnd() < 0.2 + (k % 4) * 0.12 ? (rnd() < 0.5 ? -1 : 1) : Math.abs(s - at) < 20 ? 0 : s < at ? 1 : -1; } return goes; }, 110, r, (T) => {
      const g = T.q.g, W = g.word; if (was && was.word !== W?.word && was.word.when === 'help' && g.i === r - 1 && !g.count[r - 1].lives) { helped++; if (was.t < 3.4) short.push(`${r} ${set} ${k}: ${was.word.text} ${was.t.toFixed(1)}`); } was = W ? { word: W.word, t: W.t } : null;
    });
  }
  assert.deepEqual(short, []); assert.ok(helped > 8, `${helped}`);
});
test('"MIND HIS MOUTH!" IS SAID OF WHAT IS IN THE PICTURE: once, on his back, with his teeth to be seen; on the bank she only calls him over (W8-PITCH-2 by the lead, 12-31: upright she said it of a tail)', () => {
  const MOUTH = 'Mind his mouth!';
  const T = guardianToy(FERRY_TOY, ferryLayout, 'normal'); for (let i = 0; i < 30 * 16; i++) { T.glass(true); T.sim.frame({}); } assert.ok(T.q.g.hasSaid('Come on, Pokey! Walk on to his back!')); assert.equal((T.q as unknown as FerryPiece).f.mode, 'bank'); assert.equal(T.q.g.hasSaid(MOUTH), false, 'on the bank');
  for (const set of ['normal', 'easy'] as const) { let up = 0, was = false, cam = false; const r = play(set, RUNS, 25, 1, (Q, f) => { if (!cam) { cam = true; const e = Q.sim.e as unknown as { updateCamera(d: number): void; applyZoom(): void }; e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(d: number): void }).updateCamera.bind(e); Object.assign(e, { viewCssW: 390, viewCssH: 844, introT: 99 }); e.applyZoom(); } const is = Q.q.g.word?.word.text === MOUTH, v = (Q.sim.e as unknown as { pieceHost: PieceHost }).pieceHost.view; if (is && !was) { up++; assert.notEqual(f.mode, 'bank'); assert.ok(v.x + v.w > FERRY_LAID.x + FERRY.tip - 40, `${v.x + v.w}`); } was = is; }); assert.ok(r.T.q.g.hasSaid(MOUTH), set); assert.equal(up, 1); }
});
