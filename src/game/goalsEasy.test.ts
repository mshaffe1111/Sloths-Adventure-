import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import { gen2EasyGoal, goalHave, heldEasyGoal, kidMedian, kidReaches, withGoals } from './goals.ts';
import { loadSeedList } from './gen2/seedList.ts';
import { easyStage } from './easyMode.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { GEN2_STAGES } from './gen2/game.ts';
import { W8_GAME_STAGES } from './gen2/worlds/w8Game.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { rollAgain } from './rolledSample.ts';

test("LV-24: a gen2 stage's Easy goal is 65% of what it holds, capped at the kid bot's median", () => {
  assert.equal(gen2EasyGoal(19), 12, '65% of 19');
  assert.equal(kidMedian([5, 5, 9, 10, 10, 10]), 9);
  assert.equal(kidMedian([4, 7, 8]), 7);
  assert.equal(gen2EasyGoal(18, kidMedian([5, 6, 4, 6, 6, 5])), 5, "the old 5-9: 5 of 18 (bot-fix 2026-11-01; 9 came from the hopping bot)");
  assert.equal(gen2EasyGoal(6, 9), 4, 'the floor when the kid reaches more');
  assert.equal(gen2EasyGoal(1), 1);
  // (the rule on runs as they were recorded, the old rolled 5-9's kid of 12-17: a goal at or under their lower median is in reach, one over it is not)
  const runs = [14, 16, 16, 16, 7, 7];
  assert.ok(kidReaches(5, runs) && kidReaches(kidMedian(runs), runs));
  assert.equal(kidReaches(kidMedian(runs) + 1, runs), false, 'a goal above the kid\'s lower median must be out of reach');
});

test('LV-24: every gen2 stage on Easy asks min(65% of what it holds, the kid bot\'s median)', () => {
  // (every stage of World 8 the roller has a kit for: the last of them was laid by hand on 12-26, so their old rolls are rolled again for this test, and put away after it: rolledSample.ts)
  const laid = { ...DIRECT_LEVELS }, rolled = Object.keys(GEN2_STAGES); rollAgain();
  try {
  const levels = generateAllLevels().filter((l) => GEN2_STAGES[l.id] && l.objectiveType !== 'boss_lair');
  let seen = 0, counted = 0;
  for (const l of levels) {
    const st = easyStage(withGoals(generateStage({ ...l }, 'easy')));
    if (!st.gen2) continue;
    seen++;
    const have = goalHave(st as never);
    if (!have) continue;
    counted++;
    const kid = GEN2_STAGES[l.id].easyGoal;
    assert.equal(st.config.targetCount, Math.min(Math.round(have * 0.65), kid ?? Infinity), `${l.id}: Easy asks ${st.config.targetCount} of ${have}`);
  }
  assert.ok(seen >= 3 && seen === levels.length, `gen2 stages checked: ${seen}`);
  } finally { Object.assign(DIRECT_LEVELS, laid); for (const id of W8_GAME_STAGES) if (!rolled.includes(id)) delete (GEN2_STAGES as Record<string, unknown>)[id]; }
});

test("R-165.336: a stage whose design sets its goal (countSet) asks THAT goal in Play, Normal as designed, Easy round(x 0.6), never a share of what it laid", async () => {
  // (Play's own path, engine.ts: withGoals, then easyStage on Easy. BUILD-25b 11-20: 2-5 designed 8 of 9 and Play asked 7, Easy 6)
  assert.equal(heldEasyGoal(8), 5);
  assert.equal(heldEasyGoal(1), 1);
  const set = generateAllLevels().filter((l) => l.countSet);
  assert.ok(set.length >= 1, 'a countSet stage to check (2-5)');
  for (const l of set) {
    await loadSeedList(l.id);
    const n = withGoals(generateStage({ ...l }, 'normal'));
    assert.equal(n.config.targetCount, l.targetCount, `${l.id}: Normal asks the designed ${l.targetCount} (laid ${goalHave(n as never)})`);
    const e = easyStage(withGoals(generateStage({ ...l }, 'easy')));
    assert.equal(e.config.targetCount, heldEasyGoal(l.targetCount), `${l.id}: Easy asks round(${l.targetCount} x 0.6)`);
  }
});

test("the map card's goal number is the setting's own: every stage whose line names a count ({n}) says the goal Play asks on that setting, rolls 1-3 (3-6's Easy card said 2 where Easy asks 1, the lead's ruling B 12-10)", async () => {
  const g = globalThis as { location?: unknown };
  g.location ??= { search: '' };
  const named = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair' && stageSpec(l.worldIndex, l.miniIndex)?.desc?.includes('{n}'));
  assert.ok(named.some((l) => l.countSet), 'a stage with a set goal and a count in its line (3-6)');
  try {
    for (const l of named) {
      await loadSeedList(l.id);
      for (const v of [1, 2, 3]) {
        setLayoutVariant(v);
        // (Play's own path, engine.ts: withGoals, then easyStage on Easy)
        const ask = { normal: withGoals(generateStage({ ...l }, 'normal')).config.targetCount, easy: easyStage(withGoals(generateStage({ ...l }, 'easy'))).config.targetCount };
        for (const d of ['normal', 'easy'] as const) {
          const said = stageDescription(l, d);
          const n = stageSpec(l.worldIndex, l.miniIndex)!.desc!.split('{n}');
          assert.ok(said.startsWith(n[0]) && said.endsWith(n[1]), `${l.id} ${d}: the line's words changed: ${said}`);
          assert.equal(Number(said.slice(n[0].length, said.length - n[1].length)), ask[d], `${l.id} ${d} roll ${v}: the card says "${said}", Play asks ${ask[d]}`);
        }
      }
    }
  } finally {
    setLayoutVariant(null);
  }
  // (Normal's card is the line the level list always carried)
  for (const l of named) assert.equal(stageDescription(l, 'normal'), l.description, l.id);
});
