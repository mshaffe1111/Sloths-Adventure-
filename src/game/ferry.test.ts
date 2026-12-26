/** THE FERRY, its three rounds (ferry.ts, pieces/ferryPiece.ts; 2-10 in gray; DIRECT-64), played on the real engine: what must stay true of a back that tips. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, plantConfig, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { FERRY_LAID, FERRY_ROWS, FERRY_TOY, ferryLayout } from './direct/ferryHarness.ts';
import { Ferry, FERRY, ferryFaults, type FerryRound } from './ferry.ts';
import type { FerryPiece } from './pieces/ferryPiece.ts';

const lay = (r: FerryRound) => { DIRECT_LEVELS[FERRY_TOY] = { id: FERRY_TOY, layouts: [{ normal: ferryLayout(r), easy: ferryLayout(r) }] }; };
lay(1);
plantConfig(threadFixtureLevel(FERRY_TOY));
type Who = (f: Ferry, s: number, was: { mode: string }) => -1 | 0 | 1;
/** a hand 0.3 s late: up the back when he tips, else in the middle */
const RUNS: Who = (_f, s, was) => (was.mode === 'tip' ? -1 : s < -40 ? 1 : 0);
function play(set: 'normal' | 'easy', who: Who, secs = 60, round: FerryRound = 1) {
  lay(round); setDifficulty(set); const sim = new RealPlay(FERRY_TOY, 1); sim.safe = false; const pc = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ferry') as unknown as FerryPiece, f = pc.f, past: Array<{ mode: string }> = [], hp = sim.p.hp; let t = 0, low = Infinity, in1 = false, hung = 0;
  for (; t < secs * 30 && f.mode !== 'done'; t++) { past.push({ mode: f.mode }); in1 ||= f.round > 1 || f.s(sim.p.x) > -30; const s = f.s(sim.p.x), d = !in1 ? 1 : who(f, s, past[Math.max(0, past.length - 10)]); hung = sim.p.isVineSwinging ? hung + 1 : 0; sim.frame((hung ? (hung > 25 ? { jump: true, press: true } : {}) : d > 0 ? { right: true } : d < 0 ? { left: true } : {}) as Pad); low = Math.min(low, sim.p.hp); }
  setDifficulty('normal'); return { f, pc, t: t / 30, lost: hp - low };
}

test('who runs up at every tip wins the round, on both settings, and no heart goes; it takes about half a minute', () => {
  for (const set of ['normal', 'easy'] as const) { const r = play(set, RUNS); assert.equal(r.f.mode, 'done', set); assert.equal(r.f.n, 3); assert.equal(r.f.count.bites, 0); assert.equal(r.lost, 0); assert.ok(r.t > 15 && r.t < 40, `${set}: ${r.t} s`); }
});
test('HE FEELS IT AT ONCE: before anything is asked of him, and within ten seconds, his own weight has put one end of the back 5 degrees down', () => {
  const r = play('normal', RUNS, 10), first = r.pc.log.find((l) => l.what === 'tell')!; assert.ok(first.t > 4 && first.t < 10, `the first tell at ${first.t}`); assert.ok(Math.min(...r.f.count.felt) < (-5 * Math.PI) / 180, `${r.f.count.felt}`);
});
test('who only stands there slides into the teeth: a heart on Normal, none on Easy, and he is thrown back up his back, not into the water', () => {
  for (const set of ['normal', 'easy'] as const) { const r = play(set, () => 0, 14); assert.ok(r.f.count.bites >= 1, `${set}: ${r.f.count.bites}`); assert.equal(r.lost > 0, set === 'normal'); assert.ok(!r.pc.log.some((l) => l.what === 'splash'), 'no splash'); assert.ok(r.f.s(r.f.row.x) === 0); }
});
test('THE BITE IS ONE: his head is turned back to him; Pokey is shut in it for a beat and not to be seen, and comes down at the middle, never at the tail, which would throw him off again (W8-PITCH-2)', () => {
  lay(1); setDifficulty('normal'); const sim = new RealPlay(FERRY_TOY, 1); sim.safe = false; const pc = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ferry') as unknown as FerryPiece, f = pc.f; let in1 = false, shut = 0, t = 0;
  for (; t < 900 && f.mode !== 'bite'; t++) { in1 ||= f.s(sim.p.x) > -30; if (f.mode === 'tip') assert.ok(f.turned); sim.frame(in1 ? {} : { right: true }); } assert.equal(f.mode, 'bite');
  for (; t < 1000 && (f.holds || !sim.p.grounded || f.t < 0.9); t++) { if (pc.drawHero()) shut++; sim.frame({}); } const s = f.s(sim.p.x); assert.ok(shut >= 12 && shut <= 20, `${shut} frames`); assert.ok(s > FERRY.tail + 20 && s < 40, `down at ${s}`); assert.ok(!pc.drawHero());
});
test('A HELD THUMB NEVER WINS A ROUND: from the middle of his back to either end and never let go, in all three rounds, on both settings, 70 s', () => {
  for (const round of [1, 2, 3] as const) for (const set of ['normal', 'easy'] as const) for (const d of [-1, 1] as const) { const r = play(set, () => d, 70, round); assert.notEqual(r.f.mode, 'done', `round ${round}, ${set}, ${d}: ${r.t} s`); }
});
test('who pushed on against the tail all the while is tipped the other way, and it is no win; who let go of it is tipped to the teeth', () => {
  for (const held of [true, false]) { const f = new Ferry(FERRY_LAID), x = FERRY_LAID.x + FERRY.tail - 20; let out: string[] = []; for (let i = 0; i < 200 && !out.includes('tell'); i++) out = f.step(1 / 30, { x, on: true, thumb: { way: held ? -1 : 0, for: i / 30 } }); assert.ok(out.includes('shove')); assert.equal(f.dir, held ? -1 : 1);
    if (held) { for (let i = 0; i < 120 && (f.mode as string) !== 'air'; i++) f.step(1 / 30, { x: FERRY_LAID.x + 150, on: true }); assert.equal(f.mode, 'air'); assert.equal(f.n, 0); } }
});
/** round two: up the slope; and at the bite close to the teeth, then back to the tail. `shy`: he stays away */
const TWO = (shy: boolean): Who => (f, s, was) => { const to = (x: number) => (Math.abs(s - x) < 14 ? 0 : s < x ? 1 : -1); return was.mode === 'tip' ? (f.dir > 0 ? -1 : 1) : was.mode === 'gape' ? (!shy && f.t < 0.85 ? to(125) : to(-150)) : was.mode === 'slam' ? 0 : to(shy ? -10 : 60); };
test('ROUND TWO: who goes close to the teeth and runs back is thrown to the liana, and two of those win it; who stays far off gets small throws, and on Normal none of them ever reaches it', () => {
  const a = play('normal', TWO(false), 60, 2); assert.equal(a.f.mode, 'done'); assert.equal(a.f.n, FERRY.greats); assert.equal(a.lost, 0); assert.ok(a.f.count.throws.filter((q) => q >= FERRY.great).length === FERRY.greats, `every great throw is caught: ${a.f.count.throws}`);
  const b = play('normal', TWO(true), 60, 2); assert.notEqual(b.f.mode, 'done'); assert.ok(b.f.count.throws.length >= 3 && b.f.count.throws.every((q) => q < 0.3), `${b.f.count.throws}`); assert.equal(play('easy', TWO(true), 60, 2).f.mode, 'done', 'on Easy half way up his back is near enough');
});
test('ROUND TWO tips him both ways', () => { const r = play('normal', TWO(true), 40, 2), dirs = new Set(r.pc.log.filter((l) => l.what === 'won').map((l) => Math.sign(l.a))); assert.equal(dirs.size, 2); });
test('ROUND THREE: who runs against the slope brings them over; nobody is hurt, all three are on, and who falls in is back', () => {
  for (const set of ['normal', 'easy'] as const) { const r = play(set, (f, _s) => (Math.abs(f.angle) < 0.03 ? 0 : f.angle > 0 ? -1 : 1), 90, 3); assert.equal(r.f.mode, 'done', set); assert.equal(r.lost, 0); assert.equal(r.f.guests.length, 3); assert.ok(r.t >= FERRY.swims, `${r.t}: never sooner than he swims`); }
});
test('STANDING STILL ON EASY: after two misses the water rocks him up, and he comes through rounds one and three; on Normal he does not', () => {
  for (const round of [1, 3] as const) { assert.equal(play('easy', () => 0, 120, round).f.mode, 'done', `round ${round}`); assert.notEqual(play('normal', () => 0, 60, round).f.mode, 'done'); }
});
test('the teeth stay over the water at his steepest, on both settings, and Easy is never as steep', () => {
  assert.ok(FERRY.most.easy < FERRY.most.normal); for (const k of ['normal', 'easy'] as const) { const y = FERRY_LAID.y + FERRY.neck * Math.tan(FERRY.most[k]); assert.ok(y < FERRY_LAID.water + 26, `${k}: the jaws' hinge at ${Math.round(y)}, the water at ${FERRY_LAID.water}`); }
  for (const r of [1, 2, 3] as const) assert.deepEqual(ferryFaults(FERRY_ROWS[r]), []); assert.equal(ferryFaults({ ...FERRY_ROWS[2], vine: undefined }).length, 1); assert.equal(ferryFaults({ ...FERRY_LAID, water: FERRY_LAID.y - 1 }).length, 1); assert.equal(ferryFaults({ ...FERRY_LAID, bank: FERRY_LAID.y + 200 }).length, 1);
});
test('run up, and it gets less steep; run down, and it gets steeper: the same tip, met at three places', () => {
  const at = (s: number) => { const f = new Ferry(FERRY_LAID); f.mode = 'tip'; for (let i = 0; i < 12; i++) f.step(1 / 30, { x: FERRY_LAID.x + s, on: true }); return f.angle; }; assert.ok(at(-150) < at(0) && at(0) < at(120), `${at(-150)} ${at(0)} ${at(120)}`); assert.ok(at(0) > 0);
});
