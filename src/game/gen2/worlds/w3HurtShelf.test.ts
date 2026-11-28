// ENG-THORN (b) (R-165.604): THE HURT SHELF. 3-1.md :30 beat 8: "2 of 7 dark shelves have thorns (Easy 0: moss)": a shelf OFF the route
// (a wrong drop lands on it) whose top is the world's hurt floor, laid as box 4's base shape carries a hollow's bed (the world's shelf
// look, a bare lip HURT_BASE_LIP wide either side, the zone over it with its top as the hurt line; Normal: thorns, a heart; Easy: moss,
// set back, no heart). The toy: the thorn toy row's drops section with one `over` shelf marked `hurt` under c's back end (stepping off
// c the wrong way). PLANTED RED on 3b1e4146a (no PlaceRule field: the shelf is laid as a plain shelf, no bed, no zone).
//   npx tsx --test src/game/gen2/worlds/w3HurtShelf.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../headlessDom.ts';
test('THE HURT SHELF (ENG-THORN (b)): an `over` shelf marked hurt is laid as a bed on a shelf (Normal thorns, Easy moss), lips either side, its zone at its top; on the real engine dropped onto it Normal takes one heart, Easy sets him back with none', async () => {
  // (the draft is readied BEFORE the listed table and the engine load, as the game's own build reads it at import)
  const { readyDraft } = await import('../../../../tools/engine/draft.ts');
  readyDraft('3-1');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const { HURT_BASE_LIP } = await import('../pipeline.ts');
  const { RealPlay, levelConfig } = await import('../../realPlay.ts');
  type RealPlay = InstanceType<typeof RealPlay>;
  const { setDifficulty } = await import('../../difficulty.ts');
  const real = LISTED['3-1'];
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'c' && p.place.kind === 'jump'))!;
  const shelf = { key: 'thorns', shape: 'branch' as const, w: [140, 160] as [number, number], place: { kind: 'over' as const, on: 'c', at: [-0.95, -0.9] as [number, number], dy: [170, 190] as [number, number], hurt: true } };
  const toy = { ...drops, id: 'w3-shelf-toy', maxPerStage: 1, pieces: [...drops.pieces, shelf] };
  LISTED['3-1'] = { ...real, kit: () => { const k = real.kit(); return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections, toy] } }; } };
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
      const mk = (): RealPlay => { setDifficulty(d); try { return new RealPlay('3-1', seed, { ...levelConfig('3-1'), unlocked: true }); } finally { setDifficulty('normal'); } };
      const s = mk();
      const bed = s.platforms.find((q) => q.pit === 'hurt' && (s.stage.heartFalls ?? []).some((z) => z.y === q.y && Math.abs(z.x0 - q.x) < 2 && Math.abs(z.x1 - q.x - q.width) < 2) && q.width >= 140 && q.width <= 161);
      assert.ok(bed, `${d} ${seed}: the toy's hurt shelf was laid with no bed or no zone at its top`);
      const z = (s.stage.heartFalls ?? []).find((q) => q.y === bed.y && Math.abs(q.x0 - bed.x) < 2)!;
      assert.equal(!!z.soft, d === 'easy', `${d} ${seed}: built as ${z.soft ? 'easy' : 'normal'} (D62)`);
      assert.equal((bed as Any).floorArt, d === 'easy' ? 'w3-moss' : 'w3-thorn', `${d} ${seed}: the shelf at x ${bed.x} wears ${(bed as Any).floorArt}`);
      // (NO BED FLOATS: a bare lip either side at its top, or something solid there already)
      for (const [a, b] of [[bed.x - HURT_BASE_LIP, bed.x], [bed.x + bed.width, bed.x + bed.width + HURT_BASE_LIP]] as const)
        assert.ok(s.platforms.some((q) => q !== bed && q.type === 'solid' && q.x < b && q.x + q.width > a && Math.abs(q.y - bed.y) < 4), `${d} ${seed}: no lip at x ${a}..${b} beside the shelf at y ${bed.y}`);
      // (dropped onto it, as a wrong drop comes down to it, after standing still on the nearest storey above it)
      const mid = bed.x + bed.width / 2;
      const p = mk();
      const above = p.platforms.filter((q) => q.type === 'solid' && !q.broken && q.pit !== 'hurt' && q.width >= 120 && q.y < bed.y - 60).sort((a, b) => b.y - a.y)[0];
      assert.ok(above, `${d} ${seed}: no storey above the shelf`);
      p.stand(above.x + above.width / 2, above.y);
      for (let i = 0; i < 5; i++) p.frame({});
      const lost0 = (p.e as Any).statHeartsLost;
      p.fly(mid, bed.y - 60, 0, 200);
      let hit = false;
      for (let i = 0; i < 30 && !hit; i++) { p.frame({}); hit = (p.e as Any).statHeartsLost > lost0 || !(p.p.x > bed.x - 40 && p.p.x < bed.x + bed.width + 40 && p.p.y > bed.y - 120); }
      if (d === 'normal') assert.equal((p.e as Any).statHeartsLost, lost0 + 1, `${d} ${seed}: dropped onto the thorn shelf x ${bed.x}..${bed.x + bed.width} y ${bed.y}: no heart taken`);
      else assert.ok((p.e as Any).statHeartsLost === lost0 && hit, `${d} ${seed}: dropped onto the moss shelf: not set back, or a heart taken`);
    }
  } finally {
    LISTED['3-1'] = real;
  }
});

test('a hurt shelf under a storey end is REFUSED (ruling (a): a tower descent is the route): on every built roll no walk-off lands on a bed off its edge (R-165.604 (b))', async () => {
  // (the toy's shelf under c's front end: a walk-off lands on it on raw seeds 1 and 3. PLANTED RED on 4957ff94a, whose check let a drop on
  // another storey in the same x mask it: "normal 1: descents onto the bed x 253..407 y 1435: [{x 372, end 396, y0 1305, y1 1435}]")
  const { readyDraft } = await import('../../../../tools/engine/draft.ts');
  readyDraft('3-1');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const { towerDescents } = await import('../tower.ts');
  const { RealPlay, levelConfig } = await import('../../realPlay.ts');
  const { setDifficulty } = await import('../../difficulty.ts');
  const real = LISTED['3-1'];
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'c' && p.place.kind === 'jump'))!;
  const shelf = { key: 'thorns', shape: 'branch' as const, w: [140, 160] as [number, number], place: { kind: 'over' as const, on: 'c', at: [0.9, 0.95] as [number, number], dy: [120, 140] as [number, number], hurt: true } };
  LISTED['3-1'] = { ...real, kit: () => { const k = real.kit(); return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections, { ...drops, id: 'w3-shelf-under', maxPerStage: 1, pieces: [...drops.pieces, shelf] }] } }; } };
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
      setDifficulty(d);
      let s: InstanceType<typeof RealPlay>; try { s = new RealPlay('3-1', seed, { ...levelConfig('3-1'), unlocked: true }); } finally { setDifficulty('normal'); }
      const T = (s.stage as Any).gen2.tower;
      for (const bed of s.platforms.filter((q) => q.pit === 'hurt')) {
        const onto = towerDescents(s.platforms, T.floorY, T.width).filter((q) => q.y1 === bed.y && q.x >= bed.x && q.x <= bed.x + bed.width && Math.abs(q.end - bed.x) > 2 && Math.abs(q.end - bed.x - bed.width) > 2);
        assert.deepEqual(onto, [], `${d} ${seed}: descents onto the bed x ${bed.x}..${bed.x + bed.width} y ${bed.y}`);
      }
    }
  } finally {
    LISTED['3-1'] = real;
  }
});
