/** 8-2 "Night Blooms" IN ITS PLACE IN THE GAME (direct/world8.ts; DIRECT-65, 12-25). How it plays is dream.test.ts; here: it is the painted level under its own name, nothing is asked that is not laid, what ends it, what its third star is for */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL_82, WALK_AT } from './direct/level82.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import { RealPlay } from './realPlay.ts';
import { stageSpec } from './stagePlan.ts';
import type { Collectible } from './types.ts';

const play = <T>(easy: boolean, fn: (sim: RealPlay, d: DreamPiece) => T): T => { setDifficulty(easy ? 'easy' : 'normal'); try { const sim = new RealPlay('8-2', 0); return fn(sim, (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece); } finally { setDifficulty('normal'); } };
const things = (sim: RealPlay) => (sim.e as unknown as { collectibles: Collectible[] }).collectibles;

test('the game plays this level under its own name, in paint, and draws nothing of the world under it or over it', () => {
  assert.equal(DIRECT_LEVELS['8-2'], LEVEL_82);
  for (const easy of [false, true]) play(easy, (sim, d) => { const st = sim.stage as unknown as { ownLight?: true; gray?: unknown; quietDoor?: true }; assert.ok(d); assert.equal(st.ownLight, true); assert.equal(st.gray, undefined); assert.equal(st.quietDoor, true); });
});
test('nothing is counted, so the door is never locked for something he has not got; and there are twenty-two petals and one pink bell in it', () => {
  const spec = stageSpec(8, 2)!; assert.equal(spec.type, 'sprint'); assert.equal(spec.untimed, true); assert.ok(spec.end);
  for (const easy of [false, true]) play(easy, (sim) => { assert.equal(things(sim).filter((q) => q.type === 'flower').length, 22); assert.equal(things(sim).filter((q) => q.type === 'find').length, 1); assert.equal((sim.e as unknown as { enemies: unknown[] }).enemies.length, 0); });
});
test('the bar at the top goes with him though his door is away while he dreams', () => play(false, (sim, d) => {
  d.hangs = null; sim.stand(180, 4128); sim.wait(0.2); const a = d.far(); sim.stand(WALK_AT[1] + 55, 3198); sim.wait(0.2); const b = d.far(); assert.ok(a < 0.05 && b > 0.5 && b < 0.65, `${a} ${b}`);
}));
test('the third star is for looking about, never for a run: three in four of the petals, and nothing else', () => play(false, (sim, d) => {
  const P = things(sim).filter((q) => q.type === 'flower'); assert.equal(d.star, false);
  P.slice(0, 16).forEach((q) => { q.collected = true; }); assert.equal(d.star, false); P[16].collected = true; assert.equal(d.star, true);
  P.forEach((q) => { q.collected = false; }); d.found.add(0); assert.equal(d.star, false, 'the firefly is a gift without a price');
}));
