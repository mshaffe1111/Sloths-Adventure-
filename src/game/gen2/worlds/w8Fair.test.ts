/**
 * World 8's fungus stairs, fair for a Normal first-timer (w8-rope2, 2026-11-01): their steps were thin brackets with nothing under them, and a hop that fell short went under the next step and into the
 * void (5-15 lives on layout 2 of release-0.9.2's 8-2). 8-2 is laid by hand since 12-26 and has no stairs; 8-5 still rolls them, so it is asked there (the lead's ruling, 12-26).
 */
import '../../headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { rolledSample } from '../../rolledSample.ts';
import { buildGen2ForGame } from '../game.ts';
import { TRUNK_ID, TRUNK_UNDER } from './w8.ts';

// (and 8-5 is laid by hand since 12-26 as well: its old roll, as long as there is a roller)
const id = rolledSample('8-5'), cfg = generateAllLevels().find((c) => c.id === id)!;
const rolls = (difficulty: 'normal' | 'easy') => Array.from({ length: 16 }, (_, v) => buildGen2ForGame(cfg, difficulty, v));

test('8-5: no fungus step floats over the void: each stands on a trunk to the ground', () => {
  let stairs = 0;
  for (const [v, st] of [...rolls('normal').entries(), ...rolls('easy').entries()]) {
    const secs = (st.gen2?.sections ?? []).filter((s) => /^w8-fungus-/.test(s.template));
    for (const s of secs) {
      const steps = st.platforms.filter((p) => p.id < TRUNK_ID && p.height <= 30 && p.x >= s.x0 - 2 && p.x + p.width <= s.x1 + 2);
      for (const p of steps) {
        stairs++;
        const under = st.platforms.find((q) => q.id >= TRUNK_ID && Math.abs(q.x - p.x) < 1 && Math.abs(q.y - (p.y + TRUNK_UNDER)) < 1);
        assert.ok(under && under.height > 150, `layout ${v}, ${s.template}: the step at x ${p.x} has a trunk under it`);
      }
    }
  }
  assert.ok(stairs > 50, `${stairs} steps checked`);
});
