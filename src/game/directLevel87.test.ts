/** 8-7 in its place (direct/level87.ts): that it is the painted level and nothing else, what ends it, what its third star asks, and that nothing asks for what it does not lay. How it plays: sleepLevel.test.ts and its neighbours (ENG-W6HERD) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_87 } from './direct/level87.ts';
import { sleepPainted } from './direct/sleepwalkHarness.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';

for (const s of ['normal', 'easy'] as const) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old climb in it`, () => {
  const st = generateStage(levelConfig('8-7'), s); assert.equal(st.gray, undefined); assert.ok(st.sleepwalk?.painted && st.sleepwalk.ground?.up?.painted); assert.equal(st.enemies.length, 0); assert.equal(st.collectibles.length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_87.layouts[0][s])), JSON.parse(JSON.stringify(sleepPainted('level', s))));
});
test('no door is asked for and nothing is counted: it ends by itself, and its card says what he is here for', () => {
  const c = levelConfig('8-7'), st = generateStage(c, 'normal'); assert.equal(st.endsSelf, true); assert.equal(st.collectibles.some((q) => q.type === 'exit_totem'), false); assert.equal(c.targetCount, 1); assert.equal(goalInfo(c).line, 'This stage: get them all to\u00a0bed'); assert.equal(c.noTrail, true);
});
test('no clock: the third star is for all seven brought home by him, however long it took', () => {
  const c = levelConfig('8-7'); assert.equal(c.timeLimit, 0);
  setDifficulty('normal'); const t = new RealPlay('8-7', 1), piece = (t.e as unknown as { pieces: StagePiece[] }).pieces.find((q) => q.kind === 'sleepwalk')!; assert.equal(piece.star, false);
  assert.equal(calculateLevelStars(900, c.timeLimit, 1, 0, 0), 2); assert.equal(calculateLevelStars(900, c.timeLimit, 1, 1, 0), 3);
});
