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
  // (3-1 is LISTED: built ROLL BY NUMBER in this process, as its draft was: tools/engine/byNumber.ts, KIT-W3a-al)
  (await import('../../../../tools/engine/byNumber.ts')).rollByNumber('3-1');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN, w3ShelfHops } = await import('./w3.ts');
  const { HURT_BASE_LIP } = await import('../pipeline.ts');
  const { RealPlay, levelConfig } = await import('../../realPlay.ts');
  type RealPlay = InstanceType<typeof RealPlay>;
  const { setDifficulty } = await import('../../difficulty.ts');
  const real = LISTED['3-1'];
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'c' && p.place.kind === 'jump'))!;
  const shelf = { key: 'thorns', shape: 'branch' as const, w: [140, 160] as [number, number], place: { kind: 'over' as const, on: 'c', at: [-0.95, -0.9] as [number, number], dy: [170, 190] as [number, number], hurt: true } };
  // (THE TOY IS LAID, ENG-THORN 12-04, the lead's ruling: a toy kit, as w3Sig31.test's toyKit is: 3-1's real kit and real code with the
  //  POOL changed so the code's own node lays the toy. The toy takes the place of the one floating brick 3-1's row lays (w3-shelf-hops),
  //  typed as that brick is (its content and jobs). Appended to the pool untyped, as it was, it was laid on NO roll: 3-1's row lays its
  //  design string's bricks and no node of the string asks an untyped one (KIT-W3a-am's probe; 6 of 6 rolls on 8ff568bf), so the test
  //  read nothing. The code stays 3-1's own because the real engine builds only a CLEAN roll; the assertions below are as they were)
  const TOY = 'w3-shelf-toy';
  LISTED['3-1'] = { ...real, kit: () => {
    const k = real.kit(), hops = k.manifest.sections.find((t) => t.id === w3ShelfHops.id)!;
    const toy = { ...drops, id: TOY, maxPerStage: 1, pieces: [...drops.pieces, shelf], content: hops.content, jobs: hops.jobs };
    return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections.filter((t) => t !== hops), toy] } };
  } };
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    // (raw seeds 1-3 BY NUMBER, the lead's call, KIT-W3a-am)
    for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
      const mk = (): RealPlay => { setDifficulty(d); try { return new RealPlay('3-1', seed, { ...levelConfig('3-1'), unlocked: true }); } finally { setDifficulty('normal'); } };
      const s = mk();
      assert.ok(((s.stage as Any).gen2.sections as Array<{ template: string }>).some((q) => q.template === TOY), `${d} ${seed}: the toy is laid on no section of the roll: the test would read nothing`);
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
  // (3-1 is LISTED: built ROLL BY NUMBER in this process, as its draft was: tools/engine/byNumber.ts, KIT-W3a-al)
  (await import('../../../../tools/engine/byNumber.ts')).rollByNumber('3-1');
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
    // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 3 seeds (the rolls Play plays), searched with the toy in the kit; were raw
    //  seeds 1-3, and raw seed 1 throws on Easy, R-165.668/669; the bar unchanged)
    for (const d of ['normal', 'easy'] as const) for (const seed of (await import('../../../../tools/engine/libstage.ts')).listedEntries('3-1', 3).map((e) => e.seed)) {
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

// R-165.604 (b): the bots read a hurt top (a thorn bed, a hurt shelf: pit 'hurt') as a hurt landing. The route every bot steers by
// (route.ts findRoute) is the check's graph (levelCheck.ts validateAsJudged), which never stands him on one (levelCheck.ts layout():
// 'a hollow's hurt floor ... is never stood on'): Normal it costs a heart, Easy it sets him back, so he goes over the thorns on purpose,
// not because no edge happened to lead there. A hurt shelf (pipeline.ts, PlaceRule over.hurt) is laid pit 'hurt', so it is read the same.
// The toy: the longest walk of a gen2 1-1 roll (which lays no hurt piece) cut in the middle by a 160 px thorn bed at the floor's own
// height, the floor either side kept (the bed's lips). PLANTED RED (that one line of levelCheck.ts dropped): the route walks across the bed.
test('THE BOTS READ IT (R-165.604 (b) iii): a hurt bed cut into a walk is jumped, never walked or landed on; the route still reaches the end', async () => {
  const { generateAllLevels } = await import('../../worldsData.ts');
  const { buildGen2Stage } = await import('../pipeline.ts');
  const { w1World } = await import('./w1.ts');
  const { withGoals } = await import('../../goals.ts');
  const { findRoute } = await import('../../../../tools/inspect/route.ts');
  type Platform = import('../../types.ts').Platform;
  const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
  const BED = 160;
  const st = withGoals(buildGen2Stage({ config: cfg, kit: w1World(), seed: 79191, difficulty: 'normal' }) as never) as never as { platforms: Platform[]; goalX?: number };
  assert.equal(st.platforms.filter((q) => q.pit === 'hurt').length, 0, 'the 1-1 roll lays no hurt piece of its own');
  const r0 = findRoute(st as never);
  const w = r0.segs.filter((s) => s.kind === 'walk' && s.plat && s.plat.width > BED + 200).sort((a, b) => Math.abs(b.x1 - b.x0) - Math.abs(a.x1 - a.x0))[0];
  assert.ok(w && Math.abs(w.x1 - w.x0) > BED + 120, 'a walk long enough to cut a bed into');
  const F = w.plat!;
  const mid = Math.round((Math.max(Math.min(w.x0, w.x1), F.x + 60) + Math.min(Math.max(w.x0, w.x1), F.x + F.width - 60)) / 2);
  const a = mid - BED / 2, b = mid + BED / 2;
  // (the floor cut in three: its left part, the bed, its right part; the bed at the floor's own top, as a thorn shelf's top is its bed)
  const left: Platform = { ...F, width: a - F.x };
  const bed: Platform = { ...F, id: 99998, x: a, width: BED, pit: 'hurt', floorArt: 'w3-thorn' } as Platform;
  const right: Platform = { ...F, id: 99999, x: b, width: F.x + F.width - b };
  st.platforms.splice(st.platforms.indexOf(F), 1, left, bed, right);
  const r = findRoute(st as never);
  const onBed = r.segs.filter((s) => s.plat === bed || (s.kind === 'walk' && Math.abs(s.y0 - bed.y) < 2 && Math.min(s.x0, s.x1) < b - 1 && Math.max(s.x0, s.x1) > a + 1));
  assert.deepEqual(onBed.map((s) => `${s.kind} ${Math.round(s.x0)}..${Math.round(s.x1)} y ${Math.round(s.y1)}`), [], `the route lands on or walks the thorn bed x ${a}..${b} y ${bed.y}`);
  assert.ok(r.segs.some((s) => s.from === left && s.plat === right && s.kind !== 'walk'), `the route does not go over the bed from its left lip to its right (x ${a}..${b})`);
  const end0 = r0.segs[r0.segs.length - 1], end = r.segs[r.segs.length - 1];
  assert.ok(Math.abs(end.x1 - end0.x1) < 2 && Math.abs(end.y1 - end0.y1) < 2, `the route ends at x ${Math.round(end.x1)} y ${Math.round(end.y1)}, not at the unbroken roll's end x ${Math.round(end0.x1)} y ${Math.round(end0.y1)}`);
});

