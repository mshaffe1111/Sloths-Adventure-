import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';

/**
 * A "defeat enough" stage (purge or gauntlet) must hold its quota of enemies on the way to the exit. These layouts once put eagles
 * beyond the exit (they were placed over the planned width, not the real one), so the shrine could never open.
 */
const KNOWN: Array<[string, number]> = [
  // (these four were 6-9's until it was hand-made, direct/level69.ts, with nobody to chase off: the same four on World 7's gauntlet)
  ['7-9', 48592], ['7-9', 56511], ['7-9', 5150], ['7-9', 755183],
  ['9-9', 8675309],
];

test('layouts that once left the quota out of reach now hold every enemy before the exit', () => {
  const levels = generateAllLevels();
  // (a stage laid by hand has no such layouts: its fight's goal is asked by handMade.test.ts)
  for (const [id, v] of KNOWN.filter(([q]) => !DIRECT_LEVELS[q])) {
    const l = levels.find((x) => x.id === id)!;
    setLayoutVariant(v);
    const st = generateStage(l);
    const reachable = st.enemies.filter((e) => e.x <= st.exitTotemX + 35).length;
    assert.ok(reachable >= l.targetCount, `${id} layout ${v}: quota ${l.targetCount}, only ${reachable} before the exit`);
  }
  setLayoutVariant(null);
});
