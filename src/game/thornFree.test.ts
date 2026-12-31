import test from 'node:test';
import assert from 'node:assert/strict';
import { endTagPanels, finalePanels } from './storyFinale.ts';

const him = (ps: ReturnType<typeof finalePanels>) => ps.flatMap((p) => p.scene.actors.filter((a) => a.kind === 'thornbark'));
test('whoever has freed Thornbark never sees him bound again: in the ending, and after it', () => {
  const free = [...him(finalePanels([], true)), ...him(endTagPanels([], true))]; assert.equal(free.length, 3); assert.ok(free.every((a) => a.beaten));
  const bound = him(finalePanels([], false)); assert.equal(bound.length, 1); assert.ok(!bound[0].beaten, 'nobody has been in his hollow: he still sits in his thorns');
});
