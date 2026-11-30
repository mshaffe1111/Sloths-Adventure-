/**
 * R-165.640 (ENG-PLACE-b, the lead's ruling): the time model counts an animal socket's fight only when the socket COULD fill: some
 * creature in the stage's cast passes its `allow` and `maxThreat`, and its node is dialled or its chance is above 0. Before: every
 * animal socket counted its chance of a fight, so a section whose socket no cast animal can fill (or a dialled node's chance-0 socket,
 * which fills whatever its chance) was costed wrong, and its node took too few or too many sections. Toys, no stage id or seed.
 *   npx tsx --test src/game/gen2/fightCount.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { sectionSeconds } from './pipeline.ts';
import { MODEL_TYPICAL } from '../stageTime.ts';
import type { CreatureDef } from './types.ts';

const budget = { walkSpeed: 100, enemyShare: 1 };
const tpl = {};
const spider = { id: 'spider', enemy: 'spider', threat: 2, terrain: 'ground' } as unknown as CreatureDef;
const walk = 1000 / budget.walkSpeed;
const fight = MODEL_TYPICAL.fightGround;
const L = (sock: Record<string, unknown>) => ({ width: 1000, sockets: [{ id: 'foe', role: 'enemy', on: 'a', t: 0.5, ...sock }] }) as never;

test('a socket no cast animal can fill costs no fight (allow names none of the cast)', () => {
  assert.equal(sectionSeconds(L({ allow: ['boa'] }), tpl, budget, [spider], false), walk);
});
test('a socket whose maxThreat is under every cast animal costs no fight', () => {
  assert.equal(sectionSeconds(L({ maxThreat: 1 }), tpl, budget, [spider], false), walk);
});
test('a socket a cast animal can fill costs its chance of a fight, as before', () => {
  assert.equal(sectionSeconds(L({ allow: ['spider'], chance: 0.5 }), tpl, budget, [spider], false), walk + 0.5 * fight);
  assert.equal(sectionSeconds(L({}), tpl, budget, [spider], false), walk + fight);
});
test("a chance-0 socket costs no fight (3-3's shelves), unless its node is dialled: then it fills, and costs one", () => {
  assert.equal(sectionSeconds(L({ chance: 0 }), tpl, budget, [spider], false), walk);
  assert.equal(sectionSeconds(L({ chance: 0 }), tpl, budget, [spider], true), walk + fight);
});
