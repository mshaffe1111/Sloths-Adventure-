/**
 * R-165.616 (ENG-PLACE-a): a rolled graph's length grow (growPlan) spreads the new section by each working node's SHARE, and never doubles
 * the signature. Before: the grow handed every new slot to the LAST working node (nodes reversed), so a stage whose last working node is
 * its signature laid the signature twice (3-2: S twice on every roll, the copy empty on Normal). A toy plan, no stage id or seed.
 *   npx tsx --test src/game/gen2/growSpread.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { growPlan } from './pipeline.ts';
import type { MissionGraph, PlanSlot } from './types.ts';

const node = (id: string, role: string, job: string, share: number) => ({ id, role, job, share, phase: 'test', tension: 1, wants: [] });
const slot = (node: string): PlanSlot => ({ template: `t-${node}`, mirrored: false, node, join: 'walk' });
const graphOf = (nodes: ReturnType<typeof node>[]) => ({ archetype: 'run', flow: 'right', nodes, id: 'toy' }) as unknown as MissionGraph;

test('a grow goes to the working node furthest under its share, never the signature at the end', () => {
  const g = graphOf([node('a', 'start', 'arrive', 0.1), node('b', 'work', 'teach', 0.2), node('c', 'work', 'practise', 0.4), node('d', 'work', 'signature', 0.3), node('e', 'goal', 'exit', 0.1)]);
  const plan = ['a', 'b', 'c', 'd', 'e'].map(slot);
  const grown = growPlan(plan, g);
  assert.equal(grown.plan.length, plan.length + 1);
  assert.equal(grown.plan[grown.open].node, 'c', `the new slot went to ${grown.plan[grown.open].node}, not the node furthest under its share`);
  assert.equal(grown.plan[grown.open].template, '', 'the new slot is chosen fresh');
  assert.deepEqual(grown.plan.slice(0, grown.open), plan.slice(0, grown.open), 'nothing before the new slot moves');
});

test('growing again and again spreads by share and never lays the signature twice', () => {
  const g = graphOf([node('a', 'start', 'arrive', 0.1), node('b', 'work', 'teach', 0.25), node('c', 'work', 'practise', 0.25), node('d', 'work', 'signature', 0.4), node('e', 'goal', 'exit', 0.1)]);
  let plan: PlanSlot[] = ['a', 'b', 'c', 'd', 'e'].map(slot);
  for (let k = 0; k < 4; k++) plan = growPlan(plan, g).plan.map((p) => (p.template ? p : { ...p, template: `t-${p.node}` }));
  const count = (n: string) => plan.filter((p) => p.node === n).length;
  assert.equal(count('d'), 1, 'the signature is never doubled');
  assert.equal(count('b'), 3);
  assert.equal(count('c'), 3);
});

test('a graph whose only working node is its signature still grows (no other node to take it)', () => {
  const g = graphOf([node('a', 'start', 'arrive', 0.2), node('d', 'work', 'signature', 0.6), node('e', 'goal', 'exit', 0.2)]);
  const grown = growPlan(['a', 'd', 'e'].map(slot), g);
  assert.equal(grown.plan[grown.open].node, 'd');
});
