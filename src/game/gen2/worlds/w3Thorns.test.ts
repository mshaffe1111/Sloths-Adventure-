// ENG-THORN (R-165.604): World 3 lays thorns the way 3-1 is designed (3-1.md :26 beat 4's gaps, :30 2 of 7 shaft shelves on Normal,
// moss on Easy), painted with art World 3's catalogue row allows, by a pit painter keyed by the manifest's hurtFloor.art, never by a
// world number. PLANTED RED (box 1, base dcccd1641): World 3's manifest has no hurtFloor (w3.ts w3Manifest), and the only thorn-bed
// painter is World 1's, behind `stageWorld === 1` (protoArt.ts:1761,1766). Green once src/game/hurtBeds.ts and the row land.
//   npx tsx --test src/game/gen2/worlds/w3Thorns.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import '../../headlessDom.ts';
import { w3Manifest } from './w3.ts';
import { w1World } from './w1.ts';
import { THORN_ROW } from './w1Arc12.ts';

test("World 3's manifest has a hurt floor row: the thorns lesson, its own art family (never World 1's 'w1-thorn'), a clear start", () => {
  const H = w3Manifest().hurtFloor;
  assert.ok(H, "World 3 has no hurtFloor: a brick's uses:['thorns'] on 3-1 throws 'no hurtFloor row' (pipeline.ts:3006)");
  assert.equal(H.lesson, 'thorns');
  assert.notEqual(H.art, THORN_ROW.art, "World 3 borrowing World 1's art family paints World 1's soil and leaf bed in the grotto");
  assert.ok(H.clearStart >= 1300, 'nothing hurts in the opening 1,300 px (STAGE-RULES :150)');
  // (Easy: the same hollow, soft, with moss in place of thorns: 3-1.md :30 "Easy 0: moss")
  assert.ok(w3Manifest().hurtLooks?.easy, "World 3 has no 'easy' hurt look for Easy's soft hollows");
});

test("a pit painter exists for EVERY hurt floor art a world names, keyed by the art family, each picture a file that ships", async () => {
  const beds = await import('../../hurtBeds.ts').catch(() => undefined);
  assert.ok(beds, 'src/game/hurtBeds.ts (the world-agnostic hurt-bed painter) does not exist');
  const arts = [w1World().manifest.hurtFloor?.art ?? THORN_ROW.art, w3Manifest().hurtFloor?.art, w3Manifest().hurtLooks?.easy?.art].filter((a): a is string => !!a);
  assert.ok(arts.length >= 3, `only ${arts.length} art families named`);
  for (const art of arts) {
    const set = beds.HURT_BEDS[art];
    assert.ok(set, `no painter row for hurt floor art '${art}'`);
    for (const url of set.files) assert.ok(existsSync(fileURLToPath(new URL(url, import.meta.url))), `${art}: ${url} is not a shipped file`);
  }
});

test("the hurt-bed painter draws a World 3 hollow (a marked hurt piece between two banks) and draws nothing without one", async () => {
  // (planted: remove the painter's draw and this goes red; the drawn pictures are counted on a recording context)
  const beds = await import('../../hurtBeds.ts').catch(() => undefined);
  assert.ok(beds, 'src/game/hurtBeds.ts does not exist');
  const art = w3Manifest().hurtFloor!.art;
  const bank = (x: number, w: number) => ({ x, y: 600, width: w, height: 260, type: 'block' as const, style: 'moss_stone' as const });
  const floor = { ...bank(400, 120), y: 760, height: 90, pit: 'hurt' as const };
  let drawn = 0;
  const ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? () => drawn++ : () => undefined) }) as unknown as CanvasRenderingContext2D;
  beds.drawHurtBeds(ctx, [bank(0, 400), floor, bank(520, 400)] as never, { x0: 0, x1: 900 }, art, { forceReady: true });
  assert.ok(drawn > 0, `World 3's hollow drew ${drawn} pictures`);
  drawn = 0;
  beds.drawHurtBeds(ctx, [bank(0, 400), bank(520, 400)] as never, { x0: 0, x1: 900 }, art, { forceReady: true });
  assert.equal(drawn, 0, 'a bed drawn where no hollow is');
});

// (the tower form, ENG-THORN box 1's probe tools/engine/runs/thornTower.ts: 3-1's draft row going down, World 3's own drops section copied
// test-side with its b jump marked `hurt` and widened to 80-89 px, as the kit's shelf hops lay it. A tower's lips are 24 px branches that
// never reach down to the floor, so World 1's hollow finder (w1Pits.ts hurtPits: a wall to the floor) finds none; PLANTED RED on 4bcf06739:
// nothing drawn. The bed is drawn on the floor's own width)
test('a thorn floor in a DOWN tower (wall-less: lips are branches) is laid, hurts on Normal, is soft moss on Easy, and is drawn', async () => {
  const { generateAllLevels } = await import('../../worldsData.ts');
  const { buildGen2Stage } = await import('../pipeline.ts');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const beds = await import('../../hurtBeds.ts');
  const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
  const base = LISTED['3-1'].kit();
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
    pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
  const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
  for (const [d, art, soft] of [['normal', 'w3-thorn', false], ['easy', 'w3-moss', true]] as const) for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
    assert.deepEqual(st.gen2.errors ?? [], [], `${d} ${seed}`);
    const h = st.platforms.find((p) => p.pit === 'hurt');
    assert.ok(h, `${d} ${seed}: no thorn floor laid in the tower`);
    assert.equal(h.floorArt, art, `${d} ${seed}`);
    assert.ok(h.width >= 80, `${d} ${seed}: a ${h.width} px hollow`);
    const z = (st.heartFalls ?? []).find((q) => q.x0 === h.x && q.x1 === h.x + h.width);
    assert.ok(z && z.y === h.y && !!z.soft === soft, `${d} ${seed}: its zone ${JSON.stringify(z)}`);
    let drawn = 0;
    const ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? () => drawn++ : () => undefined) }) as unknown as CanvasRenderingContext2D;
    beds.drawHurtBeds(ctx, st.platforms, { x0: h.x - 400, x1: h.x + 400 }, undefined, { forceReady: true });
    assert.ok(drawn > 0, `${d} ${seed}: the tower's thorn floor at x ${h.x} drew nothing`);
    // (the verdicts read its true look: a thorn bed hurtBeds paints is 'hurt-art' (drop.look-lies' heart row), never the bare 'ground' it
    // read before (pipeline.ts dropsOf knew only World 1's painter). Planted RED on 7de2da268: look 'ground'. Easy's moss: box 2)
    // (Easy's moss, box 2: a 'w3-moss' bed hurts nothing (HURT_BEDS hurts false) in a soft zone, so its drop is the soft drop it is: set
    // back on the take-off, drawn as a painted pit floor, never a heart drawn as bare ground. Planted RED on 3a9ebccda: ends 'heart')
    const { dropsOf } = await import('../pipeline.ts');
    const { dropVerdicts } = await import('../verdicts.ts');
    const dr = dropsOf(st as never, kit.manifest).find((q) => q.x0 === h.x && q.x1 === h.x + h.width);
    if (d === 'normal') assert.deepEqual([dr?.ends, dr?.look], [{ kind: 'heart', to: 'take-off' }, 'hurt-art'], `${d} ${seed}: the thorn drop at x ${h.x} reads ${JSON.stringify(dr)}`);
    else assert.deepEqual([dr?.ends, dr?.look], [{ kind: 'putback', to: 'take-off' }, 'pit-floor-art'], `${d} ${seed}: the moss drop at x ${h.x} reads ${JSON.stringify(dr)}`);
    assert.deepEqual(dropVerdicts({ setting: d, policy: 'per-gap', drops: [dr!] }).map((v) => v.line), [], `${d} ${seed}`);
  }
});

test("judgeRoll REFUSES a hurt floor in the column of a drop he must take (a descent off a storey above landing in it); its own gap's lips are the hazard, never refused", async () => {
  const { judgeRoll } = await import('../verdicts.ts');
  // (the lead's ruling (a), ENG-THORN box 2: a hurt floor 1000..1088 under lips at y 500; a storey above at y 300 whose end he must walk
  // off to come down drops at x 1040, straight into the thorns. Planted RED on 3a9ebccda: judgeRoll accepted it)
  const heart = { x0: 1000, x1: 1088, lipY: 500, ends: { kind: 'heart', to: 'take-off' }, look: 'hurt-art' } as const;
  const st = (descents: Array<{ x: number; end: number; y0: number; y1: number }>) => ({ stageId: '3-1', setting: 'normal' as const, policy: 'per-gap' as const, drops: [heart] as never, asks: [], routeGaps: [], descents });
  const into = judgeRoll(st([{ x: 1040, end: 1016, y0: 300, y1: 665 }]));
  assert.equal(into.accepted, false);
  assert.deepEqual(!into.accepted && into.failed.map((f) => f.name), ['drop.hurt-must-take']);
  // (a lip's own walk-off into its hollow is the gap he jumps (its Drop record), and a descent that lands beside the bed is safe)
  // (a higher lip of a drop-down gap, its end at the hollow's edge, is the gap too)
  assert.equal(judgeRoll(st([{ x: 1024, end: 1000, y0: 500, y1: 665 }, { x: 1024, end: 1000, y0: 420, y1: 665 }, { x: 1064, end: 1088, y0: 440, y1: 665 }, { x: 1200, end: 1176, y0: 300, y1: 500 }, { x: 980, end: 1004, y0: 300, y1: 500 }])).accepted, true);
  // (THE EASY-MOSS LOOP, ENG-THORN box 3, the lead's ruling: Easy's moss hollow sets him back on the take-off, and under a descent he must
  // take the take-off is the shelf he walked off (engine.ts softAt: the last still ground), so he falls in again, forever. Every drop that
  // sets him back (a heart, a soft put-back to the take-off or the last still ground) under a must-take descent is refused; ground below
  // to walk on sets him back nowhere. Planted RED on 663711e39: both put-backs accepted)
  const under = (ends: object, look: string) => judgeRoll({ ...st([{ x: 1040, end: 1016, y0: 300, y1: 665 }]), setting: 'easy', drops: [{ ...heart, ends, look }] as never });
  for (const [ends, look] of [[{ kind: 'putback', to: 'take-off' }, 'pit-floor-art'], [{ kind: 'putback', to: 'last-still-ground' }, 'ground']] as const) {
    const v = under(ends, look);
    assert.deepEqual(!v.accepted && v.failed.map((f) => f.name), ['drop.hurt-must-take'], `easy ${JSON.stringify(ends)} under a must-take descent`);
  }
  assert.equal(under({ kind: 'floor', y: 665 }, 'ground').accepted, true, 'ground to walk on under a descent is no loop');
  // (and the moss hollow's own lips stay the gap he jumps, on Easy too)
  assert.equal(judgeRoll({ ...st([{ x: 1024, end: 1000, y0: 500, y1: 665 }]), setting: 'easy', drops: [{ ...heart, ends: { kind: 'putback', to: 'take-off' }, look: 'pit-floor-art' }] as never }).accepted, true);
});

test("on 3-1's real down tower (the thorn toy): its own descents never land in the bed, and a shelf planted above the bed is refused", async () => {
  const { generateAllLevels } = await import('../../worldsData.ts');
  const { buildGen2Stage } = await import('../pipeline.ts');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const { towerDescents } = await import('../tower.ts');
  const { mustTakeVerdicts } = await import('../verdicts.ts');
  const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
  const base = LISTED['3-1'].kit();
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
    pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
  const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
  // (Easy, box 3: the same bed is soft moss there, a put-back to the take-off; under the planted shelf that is the loop, refused the same.
  // Planted RED on 663711e39: Easy's planted shelf accepted)
  for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
    const T = st.gen2.tower!, h = st.platforms.find((p) => p.pit === 'hurt')!;
    const real = towerDescents(st.platforms, T.floorY, T.width);
    assert.ok(real.length > 0, `${d} ${seed}: the tower has no descents`);
    assert.deepEqual(mustTakeVerdicts({ setting: d, drops: st.gen2.drops ?? [], descents: real }), [], `${d} ${seed}`);
    // (planted: a shelf over the bed whose right end is 10 px past its left edge: its fall line, 24 px on, drops into the bed. It stands
    // in the FREE AIR straight over the bed, read from the stage (ENG-THORN 12-04, the lead's ruling): halfway between the bed's lips and
    // the lowest piece over that fall line. It stood a fixed 400 px over the bed, which on 3-1's own beds (the first bed a roll lays since
    // 11-30; the toy is laid on no roll) is above the storey over the bed: that storey caught the fall and nothing was there to refuse)
    const like = st.platforms.find((p) => p.type === 'solid' && p.y < h.y)!;
    const lipY = (st.gen2.drops ?? []).find((q) => q.x0 === h.x && q.x1 === h.x + h.width)!.lipY, fx = h.x + 10 + 24;
    const roof = Math.max(0, ...st.platforms.filter((q) => q !== h && q.x <= fx && q.x + q.width >= fx && q.y < lipY).map((q) => q.y + q.height));
    const SHELF_H = 24;
    assert.ok(lipY - roof >= SHELF_H + 40, `${d} ${seed}: ${lipY - roof} px of free air over the bed at x ${fx} (lips y ${lipY}, the piece over it ends y ${roof})`);
    const shelf = { ...like, id: 990001, x: h.x + 10 - 200, width: 200, height: SHELF_H, y: Math.round((roof + lipY - SHELF_H) / 2) };
    const v = mustTakeVerdicts({ setting: d, drops: st.gen2.drops ?? [], descents: towerDescents([...st.platforms, shelf], T.floorY, T.width) });
    assert.deepEqual(v.map((q) => q.name), ['drop.hurt-must-take'], `${d} ${seed}: the planted shelf over x ${h.x}..${h.x + h.width} at y ${shelf.y}`);
  }
});

test('NO BED FLOATS (ENG-THORN box 4, the lead 11/28): every hurt bed no pit painter paints rests on the world\'s own painted shelf, its whole width plus a lip each side', async () => {
  // (the check: under every laid hurt floor (pit 'hurt') of a world with no pit painter, the solid pieces whose TOP is within BED_REST px of
  // the bed's bottom (its piece's top, where hurtBeds.ts stands the brambles / the moss), each a shelf the painted layer draws
  // (protoArt.ts paintedPlatforms: the world's own kit shelf), cover x from HURT_BASE_LIP left of the bed to HURT_BASE_LIP right of it with
  // no hole. Box 3's lay stood the bed on an unpainted 90 px block with nothing beside it: brambles floating mid-shaft (the lead's ruling on
  // box 3's stills). Planted RED on e8975d4e: the bed's own piece unpainted, no lips. The toy rolls (seeds 1-3, both settings) are the
  // ones that lay a wall-less bed on this base; 3-1's own roll lays none here)
  const { generateAllLevels } = await import('../../worldsData.ts');
  const { buildGen2Stage, HURT_BASE_LIP } = await import('../pipeline.ts');
  const { LISTED } = await import('../listed.ts');
  const { W3_DOWN } = await import('./w3.ts');
  const { paintedPlatforms } = await import('../../protoArt.ts');
  const BED_REST = 2;
  assert.ok((HURT_BASE_LIP ?? 0) >= 24, `a lip of ${HURT_BASE_LIP} px does not read as a shelf's end beside an 89.1 px Pokey`);
  const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
  const base = LISTED['3-1'].kit();
  assert.ok(!base.manifest.pitPainter, 'World 3 names no pit painter (the case this rule covers)');
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
    pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
  const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
  let beds = 0;
  for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
    assert.deepEqual(st.gen2.errors ?? [], [], `${d} ${seed}`);
    const painted = paintedPlatforms(st.platforms);
    for (const h of st.platforms.filter((p) => p.pit === 'hurt' && !p.broken)) {
      beds++;
      const under = st.platforms.filter((q) => q.type === 'solid' && !q.broken && Math.abs(q.y - h.y) <= BED_REST && painted.has(q.id)).sort((a, b) => a.x - b.x);
      const want0 = h.x - HURT_BASE_LIP, want1 = h.x + h.width + HURT_BASE_LIP;
      let reach = want0;
      for (const q of under) if (q.x <= reach + BED_REST && q.x + q.width > reach) reach = q.x + q.width;
      const startOk = under.some((q) => q.x <= want0 + BED_REST && q.x + q.width > want0);
      assert.ok(startOk && reach >= want1 - BED_REST, `${d} ${seed}: the ${h.floorArt} bed x ${h.x}..${h.x + h.width} y ${h.y} floats: painted shelf under it from ${startOk ? want0 : 'nothing'} to ${reach} (want ${want0}..${want1}); pieces at its top: ${JSON.stringify(st.platforms.filter((q) => Math.abs(q.y - h.y) <= BED_REST).map((q) => [q.x, q.width, q.height, q.style, painted.has(q.id)]))}`);
    }
  }
  assert.ok(beds >= 6, `only ${beds} beds laid across the 6 toy rolls`);
});
