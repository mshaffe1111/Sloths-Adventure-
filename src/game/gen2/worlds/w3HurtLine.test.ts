// ENG-THORN box 5 (R-165.604): the hurt line is AT the bed. Its own file: the real engine plays the thorn toy row (3-1's draft with one
// drops section's jump marked `hurt`, as w3Thorns.test.ts lays it), swapped into the listed table and put back after.
//   npx tsx --test src/game/gen2/worlds/w3HurtLine.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../headlessDom.ts';
test('THE HURT LINE IS AT THE BED (ENG-THORN box 5): on the real engine a storey UNDER a mid-tower bed, in its x range, never hurts; dropped onto the bed he is hurt (Normal: a heart; Easy: set back, no heart)', async () => {
  // (engine.ts's hurt line read p.y >= z.y - 1 with no depth: a half-column under the bed, so in a down tower every storey below a bed,
  // inside its x, cost a heart EVERY frame. Box 5's probe, toy seed 1 Normal: stood on the storey 669 px under the bed, 15 hearts lost
  // in 0.5 s. Planted RED on e94009ce. Both ways: a fix that drops the line entirely fails the second half)
  // (the draft is readied BEFORE the listed table and the engine load, as the game's own build reads it at import)
  const { readyDraft } = await import('../../../../tools/engine/draft.ts');
  readyDraft('3-1');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const { RealPlay, levelConfig } = await import('../../realPlay.ts');
  type RealPlay = InstanceType<typeof RealPlay>;
  const { setDifficulty } = await import('../../difficulty.ts');
  const real = LISTED['3-1'];
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
    pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
  LISTED['3-1'] = { ...real, kit: () => { const k = real.kit(); return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections, toy] } }; } };
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  let under = 0;
  try {
    for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
      const mk = (): RealPlay => { setDifficulty(d); try { return new RealPlay('3-1', seed, { ...levelConfig('3-1'), unlocked: true }); } finally { setDifficulty('normal'); } };
      let s = mk();
      const z = (s.stage.heartFalls ?? []).find((q) => q.y !== undefined)!;
      assert.ok(z, `${d} ${seed}: the toy laid no hurt bed`);
      assert.equal(!!z.soft, d === 'easy', `${d} ${seed}: built as ${z.soft ? 'easy' : 'normal'} (D62)`);
      const mid = (z.x0 + z.x1) / 2;
      const low = s.platforms.filter((q) => q.type === 'solid' && !q.broken && q.pit !== 'hurt' && q.y > z.y! + 100 && q.x < mid - 30 && q.x + q.width > mid + 30).sort((a, b) => a.y - b.y)[0];
      if (low) {
        under++;
        s.stand(mid, low.y);
        const hp = s.p.hp, lost = (s.e as Any).statHeartsLost;
        for (let i = 0; i < 15; i++) s.frame({});
        assert.deepEqual([s.p.hp, (s.e as Any).statHeartsLost, Math.round(s.p.x), Math.round(s.p.y)], [hp, lost, Math.round(mid), low.y],
          `${d} ${seed}: stood on the storey at y ${low.y} (${low.y - z.y!} px under the bed x ${z.x0}..${z.x1} y ${z.y}), 0.5 s later`);
      }
      // (dropped onto the bed after standing still on the nearest storey above it, as real play comes down to it: the set-back's spot,
      // engine.ts softAt, wants a piece 60 px wide or more, so the bed's own 40 px lips are none)
      s = mk();
      const above = s.platforms.filter((q) => q.type === 'solid' && !q.broken && q.pit !== 'hurt' && q.width >= 120 && q.y < z.y! - 60).sort((a, b) => b.y - a.y)[0];
      assert.ok(above, `${d} ${seed}: no storey above the bed`);
      s.stand(above.x + above.width / 2, above.y);
      for (let i = 0; i < 5; i++) s.frame({});
      const lost0 = (s.e as Any).statHeartsLost;
      s.fly(mid, z.y! - 60, 0, 200);
      let hit = false;
      for (let i = 0; i < 30 && !hit; i++) { s.frame({}); hit = (s.e as Any).statHeartsLost > lost0 || !(s.p.x > z.x0 - 40 && s.p.x < z.x1 + 40 && s.p.y > z.y! - 120); }
      if (d === 'normal') assert.equal((s.e as Any).statHeartsLost, lost0 + 1, `${d} ${seed}: dropped onto the bed x ${z.x0}..${z.x1} y ${z.y}: no heart taken`);
      else assert.ok((s.e as Any).statHeartsLost === lost0 && hit, `${d} ${seed}: dropped onto the moss: not set back (at x ${Math.round(s.p.x)} y ${Math.round(s.p.y)}), or a heart taken`);
    }
  } finally {
    LISTED['3-1'] = real;
  }
  assert.ok(under >= 4, `only ${under} of the 6 toy rolls have a storey under the bed to stand on`);
});
