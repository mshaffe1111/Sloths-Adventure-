// dangerRim.ts (ENG-39B, the lead's ruling 12-12): a want's body wears the danger rim only while its act can hurt him; every other
// animal as before. Then the real engine on the lane toy (3-79): her rim is off standing, winded, held and calmed, and on through her
// hurting roll's tell and roll, never through the free one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wearsDangerRim } from './dangerRim.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';

test('a plain animal always wears it (alive, not leaving, not calmed); a want body only on its hurting tell and act', () => {
  for (const state of ['patrol', 'alert', 'rear', 'strike', 'recover']) assert.equal(wearsDangerRim({ defeated: false, state }), true, state);
  assert.equal(wearsDangerRim({ defeated: true, state: 'strike' }), false);
  assert.equal(wearsDangerRim({ defeated: false, glide: 0.2, state: 'strike' }), false);
  const want = (state: string, phase = 'rest') => ({ defeated: false, kitWant: 'mum', state, kit: { phase } });
  for (const state of ['patrol', 'held', 'recover', 'alert']) assert.equal(wearsDangerRim(want(state)), false, state);
  assert.equal(wearsDangerRim(want('calm', 'calm')), false, 'calmed');
  assert.equal(wearsDangerRim(want('rear', 'tell')), true, 'its tell');
  assert.equal(wearsDangerRim(want('strike', 'act')), true, 'its act');
  assert.equal(wearsDangerRim(want('strike', 'act'), true), false, 'a free run cannot hurt');
  assert.equal(wearsDangerRim(want('rear', 'tell'), true), false, 'nor the tell into one');
});

for (const setting of ['normal', 'easy'] as const) {
  test(`the lane toy (${setting}): the mum's rim is off through her free roll and on through her next roll's tell and roll`, () => {
    setDifficulty(setting);
    DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    const e = r.e as unknown as { easy: boolean; cast: { members: Array<{ e: Parameters<typeof wearsDangerRim>[0]; s: { phase: string; passes: number } }>; spares(m: unknown, easy: boolean): boolean } };
    const m = e.cast.members[0];
    const seen = new Map<string, Set<boolean>>();
    for (let i = 0; i < 30 * 25; i++) {
      r.frame(i < 30 * 5 ? { right: true } : {});
      const key = `${m.s.phase}${m.s.passes === 0 ? ' free' : ''}`;
      if (!seen.has(key)) seen.set(key, new Set());
      seen.get(key)!.add(wearsDangerRim(m.e, e.cast.spares(m, e.easy)));
    }
    const got = Object.fromEntries([...seen].map(([k, v]) => [k, [...v].join('/')]));
    assert.equal(got['rest free'], 'false', JSON.stringify(got));
    assert.equal(got['act free'], 'false', JSON.stringify(got));
    assert.equal(got['tell'], 'true', JSON.stringify(got));
    assert.equal(got['act'], 'true', JSON.stringify(got));
    assert.equal(got['recover'], 'false', JSON.stringify(got));
  });
}
