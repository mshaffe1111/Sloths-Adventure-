/** 9-4 in its place (direct/level94.ts): that it is the painted level and nothing else, its card and sky, what its third star asks, and that Dot's lines stand in her list. How it plays: fireLine.test.ts, tapCoal.test.ts, lampRoadReach.test.ts (ENG-W9FIRE) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { LEVEL_94_REAL, level94PaintLayout, MEETS_94, WORDS_94 } from './direct/level94.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { validateStage } from './levelCheck.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';

const ID = '9-4', SETS = ['normal', 'easy'] as const;
for (const s of SETS) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old level in it; the level check has nothing against it`, () => {
  const st = generateStage(levelConfig(ID), s); assert.equal(st.gray, undefined); assert.ok(st.lampRoad && st.tapCoals?.length); assert.equal(st.enemies.length, 0); assert.equal(st.vines.length, 0); assert.deepEqual(validateStage(st).errors, []);
  assert.deepEqual([...new Set(st.collectibles.map((q) => q.type))].sort(), ['exit_totem', 'flower', 'heart']);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_94_REAL.layouts[0][s])), JSON.parse(JSON.stringify(level94PaintLayout(s))));
});
test('the door is open and nothing is counted; no clock; its card says what he is here for, the map its word, and the night is its sky', () => {
  const c = levelConfig(ID); assert.equal(c.timeLimit, 0); assert.equal(c.objectiveType, 'sprint'); assert.equal(c.description, WORDS_94.description); assert.equal(c.name, WORDS_94.name); assert.equal(goalInfo(c).line, 'This stage: light your own way to the\u00a0door'); assert.equal(stageBackdropStem(ID), 'w9night');
});
test('the third star: a flower out of each of the seven lanterns; one left dark, and it is two', () => {
  const c = levelConfig(ID), R = (new RealPlay(ID, 1).e as unknown as { pieces: StagePiece[] }).pieces.find((q) => q.kind === 'lampRoad') as LampRoadPiece; assert.equal(MEETS_94.length, 7); assert.equal(R.star, false);
  const lit = R.meetLit as number[]; assert.equal(lit.length, 7); lit.fill(1); assert.equal(R.star, true); lit[3] = -1; assert.equal(R.star, false);
  assert.equal(calculateLevelStars(900, c.timeLimit, 1, 1, 0), 3); assert.equal(calculateLevelStars(900, c.timeLimit, 1, 0, 0), 2);
});
test("Dot's two lines stand in her list, to the letter, and the old one does not", () => {
  const mine = DOT_LINES.filter((q) => q[1] === ID); assert.deepEqual(mine.map((q) => q[5]), [WORDS_94.copies, WORDS_94.behind, WORDS_94.tap]);
});
