// THE WANT WAY (ENG-39A; predators/types.ts Way 'want', Outcome { ends: 'calmed' }, Phase 'calm'): a kind whose ONLY way is its want is
// fair (helped, never beaten: 3-9's pangolin mum, the cub); every other kind still needs two ways or more. Its want met calms it for
// good: it never tells, acts or hurts again, and nothing else beats it then. RED on db2b3351a (no want way: a want-only kind is refused).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beat, checkPredator, hurt, newPredator, stepPredator } from './predators/core.ts';
import { DT, base, post, prey } from './predators/fixtures.ts';
import { JAGUAR } from './predators/world3.ts';
import type { PredatorDef } from './predators/types.ts';

const wantOnly: PredatorDef = { ...JAGUAR, kind: 'wantOnlyToy', beatenBy: { want: { ends: 'calmed' } }, first: 'want' };

test('checkPredator: a want-only kind is fair; a kind with one ordinary way still is not (planted)', () => {
  assert.deepEqual(checkPredator(wantOnly), []);
  const one = checkPredator({ ...JAGUAR, kind: 'oneWayToy', beatenBy: { trap: { ends: 'chasedOff' } }, first: 'trap' });
  assert.ok(one.some((m) => m.includes('two ways or more')), one.join('; '));
  // (a want that ends any other way, or another way that ends calmed, is refused)
  const bad1 = checkPredator({ ...wantOnly, beatenBy: { want: { ends: 'flees', seconds: 2 } } });
  assert.ok(bad1.some((m) => m.includes("'want' ends 'calmed'")), bad1.join('; '));
  const bad2 = checkPredator({ ...JAGUAR, beatenBy: { ...JAGUAR.beatenBy, punch: { ends: 'calmed' } } });
  assert.ok(bad2.some((m) => m.includes('only its want calms it')), bad2.join('; '));
  // (every shipped kind is untouched by the rule)
  assert.deepEqual(checkPredator(JAGUAR), []);
  assert.deepEqual(checkPredator(base()), []);
});

test("its want met calms it for good: phase 'calm', no tell, no act, no hurt; no other way beats it after", () => {
  const s = newPredator(wantOnly, post({ x: 500, y: 300 }));
  assert.equal(beat(wantOnly, s, 'punch', 0), false, 'a punch is not its way');
  assert.equal(beat(wantOnly, s, 'want', 0), true);
  assert.equal(s.phase, 'calm');
  for (let i = 0; i < 300; i++) {
    const ev = stepPredator(wantOnly, s, { t: i * DT, dt: DT, hero: prey({ x: 500, y: 300 }), easy: false });
    assert.equal(!!ev.tell || !!ev.act || !!ev.notice, false);
    assert.equal(hurt(wantOnly, s), null);
  }
  assert.equal(s.phase, 'calm');
  assert.equal(beat(wantOnly, s, 'want', 10), false, 'calmed once');
});
