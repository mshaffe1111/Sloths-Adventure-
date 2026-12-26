/** THE FERRY, round one (ferry.ts, pieces/ferryPiece.ts; 2-10 in gray; DIRECT-64), played on the real engine: what must stay true of a back that tips. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, plantConfig, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { FERRY_LAID, FERRY_TOY, ferryLayout } from './direct/ferryHarness.ts';
import { Ferry, FERRY, ferryFaults } from './ferry.ts';
import type { FerryPiece } from './pieces/ferryPiece.ts';

DIRECT_LEVELS[FERRY_TOY] = { id: FERRY_TOY, layouts: [{ normal: ferryLayout(), easy: ferryLayout() }] };
plantConfig(threadFixtureLevel(FERRY_TOY));
type Who = (f: Ferry, s: number, was: { mode: string }) => -1 | 0 | 1;
/** a hand 0.3 s late: up the back when he tips, else in the middle */
const RUNS: Who = (_f, s, was) => (was.mode === 'tip' ? -1 : s < -40 ? 1 : 0);
function play(set: 'normal' | 'easy', who: Who, secs = 60) {
  setDifficulty(set); const sim = new RealPlay(FERRY_TOY, 1); sim.safe = false; const pc = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ferry') as unknown as FerryPiece, f = pc.f, past: Array<{ mode: string }> = [], hp = sim.p.hp; let t = 0, low = Infinity;
  for (; t < secs * 30 && f.mode !== 'done'; t++) { past.push({ mode: f.mode }); const s = f.s(sim.p.x), d = f.mode === 'bank' || s < -330 ? 1 : who(f, s, past[Math.max(0, past.length - 10)]); sim.frame((d > 0 ? { right: true } : d < 0 ? { left: true } : {}) as Pad); low = Math.min(low, sim.p.hp); }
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
test('no thumb held to one side for ever stops the round: to the tail, and it pushes him back; to the teeth, and he is nodded and thrown back, tip after tip', () => {
  for (const d of [-1, 1] as const) { const r = play('normal', () => d, 40), tips = r.pc.log.filter((l) => l.what === 'tip').length; assert.ok(tips >= 3, `${d}: ${tips} tips in ${r.t} s`); if (d < 0) assert.ok(r.f.count.shoves >= 2, `${r.f.count.shoves}`); else assert.ok(r.f.count.nods >= 2 && !r.pc.log.some((l) => l.what === 'splash')); }
});
test('the teeth stay over the water at his steepest, on both settings, and Easy is never as steep', () => {
  assert.ok(FERRY.most.easy < FERRY.most.normal); for (const k of ['normal', 'easy'] as const) { const y = FERRY_LAID.y + FERRY.neck * Math.tan(FERRY.most[k]); assert.ok(y < FERRY_LAID.water + 26, `${k}: the jaws' hinge at ${Math.round(y)}, the water at ${FERRY_LAID.water}`); }
  assert.deepEqual(ferryFaults(FERRY_LAID), []); assert.equal(ferryFaults({ ...FERRY_LAID, water: FERRY_LAID.y - 1 }).length, 1); assert.equal(ferryFaults({ ...FERRY_LAID, bank: FERRY_LAID.y + 200 }).length, 1);
});
test('run up, and it gets less steep; run down, and it gets steeper: the same tip, met at three places', () => {
  const at = (s: number) => { const f = new Ferry(FERRY_LAID); f.mode = 'tip'; for (let i = 0; i < 12; i++) f.step(1 / 30, { x: FERRY_LAID.x + s, on: true }); return f.angle; }; assert.ok(at(-150) < at(0) && at(0) < at(120), `${at(-150)} ${at(0)} ${at(120)}`); assert.ok(at(0) > 0);
});
