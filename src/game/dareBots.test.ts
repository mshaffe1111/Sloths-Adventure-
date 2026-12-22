/**
 * The bots at 5-5's pieces (ENG-W5F; tools/inspect/dareBot.ts DARE_SKILL; toys direct/dareHarness.ts): every tier on both settings through
 * 5-79 (all of it) with no orchid taken and with every one, planting on an even seed and walking by on an odd; and each skill planted off.
 * (The full bar, seeds 1-12 on every toy and 1-40 for the accidents: tools/engine/w5fbar.ts; the report has its counts.)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { BASKET_TOY, BREATH_TOY, DARE_TOY, DARE_TOYS, STEAM_TOY } from './direct/dareHarness.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { DARE_SKILL, dareOf } = await import('../../tools/inspect/dareBot.ts');
type S = 'normal' | 'easy';

function on<T>(id: string, f: () => T): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: DARE_TOYS[id]('normal'), easy: DARE_TOYS[id]('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), f); } finally { delete DIRECT_LEVELS[id]; }
}
function go(id: string, bot: string, s: S, seed: number, cap = 400) {
  setDifficulty(s);
  let sim: RealPlay | null = null;
  const r = on(id, () => firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap, dotSetting: true, onFrame: (q: RealPlay) => { sim = q; } }));
  return { pass: r.end === 'shrine' && r.rescues === 0, end: r.end, rescues: r.rescues, ...dareOf(sim!)!.count };
}
const tiers = Object.keys(CAST_BOTS).flatMap((b) => (Object.keys(CAST_BOTS[b]) as S[]).map((s) => [b, s] as const));

test('every tier ends 5-79 with no orchid, and none is ever taken by accident', () => {
  DARE_SKILL.take = 'none';
  for (const [b, s] of tiers) { const r = go(DARE_TOY, b, s, 3); assert.ok(r.pass && r.picked === 0, `${b} ${s}: ${JSON.stringify(r)}`); }
});
test('every tier ends 5-79 with every orchid taken: an even seed plants one, an odd one walks by with both', () => {
  DARE_SKILL.take = 'all';
  try {
    for (const [b, s] of tiers) for (const seed of [2, 3]) {
      const r = go(DARE_TOY, b, s, seed);
      assert.ok(r.pass && r.picked === r.of && r.carries === (seed % 2 ? r.of : r.of - 1), `${b} ${s} ${seed}: ${JSON.stringify(r)}`);
    }
  } finally { DARE_SKILL.take = 'seed'; }
});
test('planted: with the steam skill off no kid gets up the ledge over the steady pot unhelped (on: all of them)', () => {
  const passes = () => [1, 2, 3].filter((seed) => go(STEAM_TOY, 'kid', 'normal', seed, 120).pass).length;
  assert.equal(passes(), 3);
  DARE_SKILL.ride = false;
  try { assert.equal(passes(), 0); } finally { DARE_SKILL.ride = true; }
});
test('the real-flight search gets to every exit there is, and strands him nowhere', () => {
  for (const s of ['normal', 'easy'] as const) for (const id of [STEAM_TOY, BREATH_TOY, BASKET_TOY]) {
    setDifficulty(s);
    const r = on(id, () => new RealReach(id, 1).search());
    assert.ok(r.exitReached, `${id} ${s}: ${JSON.stringify(r.notes)}`);
    assert.deepEqual(r.traps.map((a) => a.key), [], `${id} ${s}`);
  }
});
