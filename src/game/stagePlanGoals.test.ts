import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels, stageDescription } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { withGoals } from './goals.ts';
import { MISSION_23 } from './gen2/worlds/w2Arc23.ts';

// (the stages as the game builds them: the hand-built ones, protoStage.ts protoStageEnabled, are built where there is a page)
(globalThis as { location?: unknown }).location ??= { search: '', hash: '', href: 'http://localhost/' };

const QUOTA = new Set(['harvest', 'purge', 'gauntlet', 'rescue', 'relic_hunt']);

test("UI-22: a stage's map line names a count only where it is the engine's goal on every layout roll", () => {
  const levels = generateAllLevels().filter((l) => QUOTA.has(l.objectiveType));
  const named: string[] = [];
  for (const l of levels) {
    if (!/\d/.test(l.description)) continue;
    named.push(l.id);
    // (both settings, the map line as the player sees it on each (WorldMap.tsx: worldsData.ts stageDescription, the setting's own goal,
    //  the lead's ruling B 12-10): a count it names must be that setting's goal on every roll)
    for (const setting of ['normal', 'easy'] as const) {
      const line = stageDescription(l, setting);
      const n = line.match(/\d+/)?.[0];
      assert.ok(n, `${l.id} ${setting}: the map line names no count on this setting: "${line}"`);
      for (const roll of [null, 1, 2, 5]) {
        setLayoutVariant(roll);
        const got = withGoals(generateStage({ ...l }, setting)).config.targetCount;
        setLayoutVariant(null);
        assert.equal(Number(n), got, `${l.id} ${setting} (roll ${roll}): the map says ${n}, the stage asks ${got}: "${line}"`);
      }
    }
  }
  // (exactly these, so the check cannot pass on stripped lines. World 7's went with its rolled goals, 12-24, and 9-8's with its rolled search, 12-26. 2-3 named "Free 5 little ones" until BUILD-23
  // took the story keeper's line 8 (reference/story/lines-2-3.md: its goal counts who gets HOME, not who is freed, so "Free {n}" reads
  // wrong; the HUD gives the count): it names none, held to the keeper's words, so it can never name a wrong one)
  assert.deepEqual(named, ['3-6']);
  const free23 = levels.find((l) => l.id === '2-3')!;
  assert.equal(free23.description, MISSION_23);
  assert.doesNotMatch(free23.description, /\d/);
});
