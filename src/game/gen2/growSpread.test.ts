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

// (the lead's ruling, ENG-PLACE-c, R-165.616's cadence: a hard node (dials rating 5 or more) climbs, then its last section cools
// (graph.test's cadence). A grow goes first to a working node WITHOUT that cadence, by share; a hard node grows only when no other
// working node can take the slot, and then the new slot is its new peak, before the cool-down, and the cool-down is chosen again)
const hard = (id: string, share: number) => ({ ...node(id, 'work', 'practise', share), dials: { rating: 6 } });

test('a grow goes to a plain working node before a hard one, even when the hard node is further under its share', () => {
  const g = graphOf([node('a', 'start', 'arrive', 0.1), node('b', 'work', 'practise', 0.3), hard('h', 0.5), node('e', 'goal', 'exit', 0.1)]);
  const plan = ['a', 'b', 'b', 'h', 'h', 'e'].map(slot);
  const grown = growPlan(plan, g);
  assert.equal(grown.plan[grown.open].node, 'b', `the new slot went to ${grown.plan[grown.open].node}: the hard node's climb-then-cool flattens`);
  assert.deepEqual(grown.plan.filter((p) => p.node === 'h').map((p) => p.template), ['t-h', 't-h'], 'the hard node is left as it was');
});

test('a hard node that must grow takes its new peak before its cool-down, and the cool-down is chosen again', () => {
  const g = graphOf([node('a', 'start', 'arrive', 0.2), hard('h', 0.6), node('e', 'goal', 'exit', 0.2)]);
  const grown = growPlan(['a', 'h', 'h', 'e'].map(slot), g);
  assert.equal(grown.plan[grown.open].node, 'h');
  assert.equal(grown.open, 2, 'the new peak stands before the cool-down');
  assert.equal(grown.plan[grown.open + 1].node, 'h');
  assert.deepEqual(grown.cool, grown.open + 1, 'the cool-down is chosen again after the new peak');
});
