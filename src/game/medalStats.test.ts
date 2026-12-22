/**
 * What the engine reports at a stage's end for the medals (badges.ts StageStats), played in the real engine (realPlay.ts): World 5's
 * cakes avoided and the times he wiggled free of a soft seat (the Silk Shaker), and the stage's difficulty and Dot's help setting.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { softChair, w5Live, w5Where } from './w5FindHarness.ts';
import { BUTLER, SOFT, type W5Extras } from './w5Kit.ts';
import type { StageStats } from './badges.ts';

const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const stats = (sim: RealPlay, win = true) => (sim.e as unknown as { buildStats(win: boolean, stars: number): StageStats }).buildStats(win, 3);

test("a tray punched away counts as a cake avoided, and on a clear so does every cake left uneaten", () => {
  const at = w5Live('a Butler and a cake left on the way', (q) => !!q.butlers?.length && !!q.cakes?.length);
  const sim = new RealPlay(at.id, at.seed);
  const cakes = w5Of(sim).cakes?.length ?? 0;
  assert.ok(cakes > 0);
  assert.equal(stats(sim, false).cakesAvoided, 0, 'nothing avoided yet on a stage lost at once');
  const b = w5Of(sim).butlers![0];
  sim.stand(b.x - 120, b.y);
  sim.p.facing = 1;
  for (let i = 0; i < Math.ceil(BUTLER.tell * 30) + 3; i++) sim.frame();
  sim.stand(b.x - 80, b.y);
  sim.p.facing = 1;
  const st = () => sim.e.w5.butlers[0] as { phase: string };
  for (let i = 0; i < 12 && st().phase === 'offer'; i++) sim.frame({ punch: i === 0 });
  assert.equal(st().phase, 'knocked');
  assert.equal(stats(sim, false).cakesAvoided, 1, 'the tray');
  assert.equal(stats(sim, true).cakesAvoided, 1 + cakes, 'the tray and every cake not eaten');
  const s = stats(sim);
  assert.ok((s.punches ?? 0) >= 0 && (s.kicks ?? 0) >= 0 && (s.swings ?? 0) >= 0 && (s.freed ?? 0) >= 0);
  assert.equal(s.difficulty, 'normal');
  assert.equal(typeof s.quiet, 'boolean');
});

test('wiggling free of a soft chair\'s seat counts once for the Silk Shaker (ENG-W5A: a shed is one wiggle-free)', () => {
  const at = w5Where('a soft chair', (q) => !!softChair(q));
  const sim = new RealPlay(at.id, at.seed);
  sim.safe = false;
  const chair = softChair(at.st)!;
  sim.stand(chair.x - 40, chair.y);
  for (let i = 0; i < 6 && sim.p.x < chair.x - 4; i++) sim.frame({ right: true });
  for (let i = 0; i < 30 * 2 && !sim.e.w5.held; i++) sim.frame();
  assert.ok(sim.e.w5.held, 'sat in the seat');
  assert.equal(stats(sim).silkShed, 0);
  sim.wait(SOFT.sink + 0.2);
  for (let k = 0; k < 8 && sim.e.w5.softNow.phase === 'held'; k++) for (let i = 0; i < 3; i++) sim.frame(k % 2 ? { right: true } : { left: true });
  sim.wait(SOFT.pop + 0.2);
  assert.equal(sim.e.w5.held, false, 'free');
  assert.equal(stats(sim).silkShed, 1);
});
