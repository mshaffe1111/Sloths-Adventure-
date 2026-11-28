/**
 * THE CALL's toys for the engine and the bots (ENG-LURE, R-165.502), on lureHarness.ts's toy.
 *   - the spore span flips with its section (ENG-LURE-c): a section laid mirrored or leftward (a down tower's storey) flips its
 *     sockets and patch bounds (pipeline.ts, `mirrored !== leftward`); its spore cloud's `span` must flip the same way, or the cloud
 *     lands on the far side of its patch and the animal's socket falls in it. PLANTED RED before the fix: 3-1's down tower, seed 1
 *     Normal, lays the toy leftward with the patch at 956 and the cloud at 356-656, and no ocelot.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../worldsData.ts';
import { buildGen2Stage } from './pipeline.ts';
import { kitOf } from './lureHarness.ts';

/** 3-1's draft: World 3's way down, a tower whose storeys alternate their way (the toy is laid leftward on some) */
const TOWER = '3-1';
readyDraft(TOWER);

test('the spore span flips with its section: on a leftward storey the cloud still covers its patch (planted RED: patch 956, cloud 356-656)', () => {
  const config = { ...generateAllLevels().find((c) => c.id === TOWER && !c.secret)!, unlocked: true };
  const kit = kitOf(TOWER);
  let flipped = 0;
  for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config, kit, seed, difficulty: 'normal' });
    const stone = st.proto?.cast?.sounds?.[0];
    const patch = st.proto?.cast?.lures?.[0];
    if (!stone || !patch) continue;
    // (the toy's stone is laid left of its patch (t .22 < .30) unless the section was flipped)
    if (stone.x > patch.x) flipped++;
    const cloud = (st.zones ?? []).find((z) => z.kind === 'spore' && Math.abs(z.baseY - patch.y) < 3);
    assert.ok(cloud, `seed ${seed}: no spore cloud on the patch's floor`);
    assert.ok(cloud!.x0 <= patch.x && patch.x <= cloud!.x1, `seed ${seed}: the patch at ${patch.x} is off its cloud ${cloud!.x0}-${cloud!.x1}`);
  }
  assert.ok(flipped > 0, 'no roll of 3-1 laid the toy flipped: the toy proves nothing');
});
