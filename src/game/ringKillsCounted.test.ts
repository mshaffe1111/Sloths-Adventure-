/**
 * Audit C (things): two systems share one id range. A boss's summoned minions get ids from 9000 (engine.ts spawnMinion), and "id >= 9000"
 * means "a minion" everywhere: not counted as a kill (knockOut: `e.id < 9000`), swept away when the boss falls. 1-9's ring drops its
 * snakes and prowlers with ids from 9500 (updateRing), so they read as minions too: every one of them counts for the stage's goal
 * (goals.ts: "the ring's snakes ... count too") and none of them is counted as a predator beaten for the medals (Predator Patrol,
 * Pest Control), the creature cards ("Settled xN") or the journal's note.
 *
 * Correct: an animal that counts toward the stage's beat-the-animals goal is a predator beaten in the stage's report.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, levelConfig, withFixtureConfig } from './realPlay.ts';
import { HAND_STAGES } from './protoStage.ts';
import './oldStages.ts'; // (the ring plan's builder, out of the game)
import type { Enemy, LevelConfig } from './types.ts';

/**
 * The ring is a built piece no stage of the game lays today (ENG-CAM39 job 11d, the lead's ruling 12-14: keep it, test it on a fixture).
 * 1-9's ring went when 1-9 rolled on gen2 (BUILD-19 11-18), and 3-9's "Prowler's Ring" plan (protoStage.ts prowlerRing) when 3-9 became
 * the direct level. So the test builds its stage from that plan under a fixture name: a hand-built stage of World 3 named RING_FIXTURE,
 * laid by protoStage.ts's ring plan, flown in the real engine. No stage of the game is pinned.
 */
const RING_FIXTURE = 'ring-fixture';
const RING_PLAN = '3-9';
function withRingStage<T>(fn: () => T): T {
  const cfg: LevelConfig = { ...levelConfig('3-9'), id: RING_FIXTURE, name: 'The ring (a test fixture)' };
  const had = HAND_STAGES[RING_FIXTURE];
  HAND_STAGES[RING_FIXTURE] = RING_PLAN;
  try { return withFixtureConfig(cfg, fn); } finally { if (had === undefined) delete HAND_STAGES[RING_FIXTURE]; else HAND_STAGES[RING_FIXTURE] = had; }
}

test("the ring's animals he beats are in the stage's count of predators beaten (a fixture built from the ring plan)", () => withRingStage(() => {
  const r = new RealPlay(RING_FIXTURE, 1);
  const e = r.e;
  const ring = e.proto?.ring as { x0: number; x1: number; waves: unknown[][] } | undefined;
  assert.ok(ring, 'the fixture lays its ring');
  const floor = r.platforms.filter((p) => ring.x0 + 300 >= p.x && ring.x0 + 300 <= p.x + p.width).sort((a, b) => a.y - b.y)[0];
  r.stand(ring.x0 + 300, floor?.y ?? r.p.y);
  // the first wave drops and lands
  for (let i = 0; i < 150 && !(e.enemies as Enemy[]).some((x) => x.id >= 9500); i++) r.frame();
  for (let i = 0; i < 90 && e.ringDrops.length; i++) r.frame();
  const wave = (e.enemies as Enemy[]).filter((x) => x.id >= 9500 && !x.defeated);
  assert.ok(wave.length > 0, 'the first wave is in the ring');

  const goalBefore = r.p.enemiesDefeated;
  for (const x of wave) {
    x.hp = 0;
    e.knockOut(x, 1, 'test'); // (the engine's own knock-out, as a punch that finishes one calls it)
  }
  const beaten = r.p.enemiesDefeated - goalBefore;
  assert.equal(beaten, wave.length, 'each one counts toward the goal');
  const kills = Object.values(e.liveStats().kills as Record<string, number>).reduce((a, b) => a + b, 0);
  assert.equal(kills, beaten, `the goal counted ${beaten} beaten, the stage's report (medals, cards, journal) counts ${kills}`);
}));

test("a guardian's summoned animals are still not predators beaten (the rule the ring was caught by)", () => {
  const r = new RealPlay('10-10', 1);
  const e = r.e;
  assert.ok(e.currentStage.arena, '10-10 is fought in an arena');
  e.spawnMinion('snake', e.currentStage.arena.left + 200, 0);
  const minions = (e.enemies as Enemy[]).filter((x) => x.minion);
  assert.equal(minions.length, 1, 'the guardian summoned one');
  e.knockOut(minions[0], 1, 'test');
  assert.deepEqual(e.liveStats().kills, {}, 'a summoned animal is not counted');
});
