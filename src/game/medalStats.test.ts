/**
 * What the engine reports at a stage's end for the medals (badges.ts StageStats), played in the real engine (realPlay.ts): the
 * times he wiggled free of soft ground (the Silk Shaker), and the stage's difficulty and Dot's help setting.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { sitDown, softPlace } from './w5FindHarness.ts';
import { SOFT } from './w5Kit.ts';
import type { StageStats } from './badges.ts';

const stats = (sim: RealPlay, win = true) => (sim.e as unknown as { buildStats(win: boolean, stars: number): StageStats }).buildStats(win, 3);

test('wiggling free of soft ground (5-1\'s) counts once for the Silk Shaker (ENG-W5A: a shed is one wiggle-free)', () => {
  const sim = new RealPlay('5-1', 1);
  sim.safe = false;
  sitDown(sim, softPlace(sim, '5-1'));
  assert.equal(stats(sim).silkShed, 0);
  sim.wait(SOFT.sink + 0.2);
  for (let k = 0; k < 8 && sim.e.w5.softNow.phase === 'held'; k++) for (let i = 0; i < 3; i++) sim.frame(k % 2 ? { right: true } : { left: true });
  sim.wait(SOFT.pop + 0.2);
  assert.equal(sim.e.w5.held, false, 'free');
  const s = stats(sim);
  assert.equal(s.silkShed, 1);
  assert.ok((s.punches ?? 0) >= 0 && (s.kicks ?? 0) >= 0 && (s.swings ?? 0) >= 0 && (s.freed ?? 0) >= 0);
  assert.equal(s.difficulty, 'normal');
  assert.equal(typeof s.quiet, 'boolean');
});
