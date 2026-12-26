/** 8-5 in its place (direct/level85.ts): that it is the painted level and nothing else, what ends it, what its third star asks, what a fall costs, and that a hand plays it to its door. How its parts play: moth*.test.ts, along.test.ts, flyChase.test.ts (ENG-W5F) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { playMothLevel } from '../../tools/difficulty/mothLevelHand.ts';
import { setDifficulty } from './difficulty.ts';
import { GRAB_85, LEVEL_85, LIGHT_85, level85Layout } from './direct/level85.ts';
import { engineGuideLine } from './dotLines.ts';
import { mothPaintLayout } from './direct/mothHarness.ts';
import type { OneMothPiece } from './pieces/oneMothPiece.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { validateStage } from './levelCheck.ts';
import { mothRides } from './mothReach.ts';
import { generateStage } from './stageGenerator.ts';

const her = (r: RealPlay) => (r.e as unknown as { pieces: OneMothPiece[] }).pieces.find((q) => q.kind === 'moth')!;
for (const s of ['normal', 'easy'] as const) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old swings in it`, () => {
  const st = generateStage(levelConfig('8-5'), s); assert.equal(st.gray, undefined); assert.equal(st.clearNight, true); assert.equal(st.enemies.length, 0); assert.equal(st.vines.length, 0); assert.deepEqual(st.collectibles.filter((q) => q.type === 'find').map((q) => q.findId), ['w8_keepsake']);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_85.layouts[0][s])), JSON.parse(JSON.stringify({ ...level85Layout(s), lean: true }))); // (`lean`: all of World 8, world8.ts)
  assert.equal(level85Layout(s).moths!.length, mothPaintLayout('whole', s).moths!.length); for (const t of [GRAB_85, LIGHT_85]) assert.ok(t.split(' ').length <= 8, t);
  // (each a lesson of the level's own: without `teach` the page drops them, a hold on a vine learned long ago and a plain word, on the setting everybody plays; the game itself, 12-26)
  { const said = level85Layout(s).beats.flatMap((b) => b.says ?? []); assert.deepEqual(said.map((q) => q.text), [GRAB_85, LIGHT_85]); for (const q of said) assert.equal(engineGuideLine(q.text, '8-5', { dot: true, teach: q.teach })?.stageTeach, true, q.text); }
});
test('nothing is asked for that is not laid: the shrine alone ends it, it has no clock, and its card says how he crosses', () => {
  const c = levelConfig('8-5'), st = generateStage(c, 'normal'); assert.notEqual(st.endsSelf, true); assert.ok(st.collectibles.some((q) => q.type === 'exit_totem')); assert.equal(c.timeLimit, 0); assert.equal(goalInfo(c).line, 'This stage: cross by moth');
});
test('the third star is for the four petals that hang where only she brings him, however long it took', () => {
  setDifficulty('normal'); const r = new RealPlay('8-5', 1), P = her(r); assert.equal(P.got.flat().length, 4); assert.equal(P.star, false);
  for (const q of P.got) for (let i = 0; i < q.length; i++) (q as number[])[i] = 1; assert.equal(P.star, true);
  assert.equal(calculateLevelStars(900, 0, 1, 0, 0), 2); assert.equal(calculateLevelStars(900, 0, 1, 1, 0), 3);
});
for (const s of ['normal', 'easy'] as const) test(`${s}: a hand plays it from its start to its door, sure or late; and every fall on the way ends on a bank of its own`, () => {
  for (const [who, seed] of [['quick', 1], ['typical', 1], ['typical', 2]] as const) { let air = 0, most = 0; const q = playMothLevel(s, who, seed, level85Layout, (sim, P) => { air = sim.p.grounded || P.carries() || P.on || P.stand || (P.moon?.t ?? -1) >= 0 ? 0 : air + 1 / 30; most = Math.max(most, air); });
    assert.ok(q.out, `${who} ${seed}: ${q.at}`); assert.ok(q.t < 200, `${q.t}`); assert.ok(most < 2.6, `in the air by himself for ${most.toFixed(1)} s`); }
});

test('the level check comes to the shrine in her feet, ride after ride, on both settings; planted: any one of her flown away, and it does not', () => {
  for (const d of ['normal', 'easy'] as const) {
    const s = generateStage(levelConfig('8-5'), d); assert.deepEqual(validateStage(s).errors, [], d);
    s.moths!.forEach((m, k) => { if (!mothRides([m], s.greatMoth).length) return; assert.notEqual(validateStage({ ...s, moths: s.moths!.filter((_, i) => i !== k) }).errors.length, 0, `${d}: she is not there in row ${k}, and the check goes past`); });
  }
});
