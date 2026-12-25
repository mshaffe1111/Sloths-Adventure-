/**
 * THE DARK as one gen2 brick (gen2/dark.ts, ENG-DARK, R-165.449; WORLD-3-PLAN F2), proven on a REAL row (level.md rule 23): World 3's
 * first stage drafted down (stageTable.ts DRAFT_TABLE '3-1', readied as the tools ready it), its drops laid in the glowworms' dark.
 *   - the brick: World 6's dark is the one lifted (its names are this file's), every drop's rim in the dark has a sleeping light over
 *     its landing that a stop on the rim's own piece wakes (darkGaps, both settings);
 *   - THE WAKE REACHES BELOW, BOUNDED (zones.ts GLOW_REACH up / down, glowReaches): in the real engine, a stop at a rim wakes the light
 *     over its landing under him, and NOT one in the shaft far below (3-1.md: read by x alone, one stop lit the whole shaft);
 *   - 'every gap lit 1 s ahead' (litAhead, GAME-MAP B9): walked off the rim at once, its landing still dark: RED; stood still until the
 *     landing woke and a second more, then walked off: GREEN.
 * Planted faults: reference/qa-reports/ENG-DARK/planted-faults.py (each one turns a named test here red).
 */
import '../headlessDom.ts';
// (the dark's toy row: World 3's manifest frozen, so a test that pins a roll, an x or a y keeps it while 3-1's build grows; darkHarness.ts)
import { onDarkToy } from './darkHarness.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from '../realPlay.ts';
import { GLOW_REACH, glowReaches, keepsClear, type Zone } from '../zones.ts';
import { awakeLights, DARK_AHEAD, DARK_EMIT, DARK_GLOW, DARK_PROPS, DARK_ZONE, darkFlags, darkGaps, darkLandings, darkRims, darkStop, entryPieces, litAhead, RimWatch, runOffRims, type DarkRim } from './dark.ts';
import type { Platform } from '../types.ts';
import type { StageSink } from './types.ts';
import { W6S_EMIT, W6S_PROPS } from './worlds/w6Swing.ts';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';
import { rolledSample } from '../rolledSample.ts';

const DRAFT = '3-1';
/** 3-1's own config, from its LISTED row (STAGE_TABLE '3-1': listed, it travels down from load; KIT-W3a-al, no draft to ready) */
const draftCfg = () => ({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true });
type Wakes = { glowWake: Map<number, number>; gameTime: number };

test('the brick: World 6 lays the one lifted dark (its props and emitters ARE gen2/dark.ts\'s)', () => {
  assert.equal(W6S_PROPS, DARK_PROPS);
  assert.equal(W6S_EMIT, DARK_EMIT);
});

/** the cave mouth (the lead's ruling (ii), 11-25): the lights over the landings of the rims of each piece he reaches from outside the box */
function mouthLights(st: { platforms: readonly Platform[]; zones?: readonly Zone[] }, z: Zone) {
  const mouth = entryPieces(st.platforms, z);
  return new Set(darkRims({ platforms: st.platforms, zones: [z] }).filter((r) => r.light && mouth.has(r.piece)).map((r) => r.light!));
}

test("the brick on a real World 3 row, EVERY roll (1-40, both settings): 3-1's drops lie in the dark; every light inside the dark sleeps, EXCEPT the landings you reach from outside it: the cave mouth is lit; and the verdicts hold: darkGaps, darkFlags, darkLandings", () => onDarkToy(() => {
  for (let seed = 1; seed <= 40; seed++) for (const d of ['normal', 'easy'] as const) {
    setLayoutVariant(seed);
    let st;
    try { st = generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); }
    const dark = (st.zones ?? []).filter((z) => z.kind === 'dark');
    assert.ok(dark.length >= 3, `seed ${seed} ${d}: the drops lie in the dark (${dark.length} stretches)`);
    for (const z of dark) {
      // (awake: the cave mouth's (mouthLights, a subset) and the landings a run off a rim with no stop comes down too near (box 14))
      const awake = awakeLights(st.platforms, z), mouth = mouthLights(st, z);
      assert.ok([...mouth].every((l) => awake.has(l)), `seed ${seed} ${d}: the cave mouth is lit`);
      assert.ok(z.lights!.length && z.lights!.every((l) => l.id !== undefined), `seed ${seed} ${d}: every light is a glowworm with an id`);
      const wrong = z.lights!.filter((l) => !l.sleep !== awake.has(l));
      assert.deepEqual(wrong.map((l) => `${l.x},${l.y} ${l.sleep ? 'asleep at the cave mouth or a run-off landing' : 'awake inside the dark'}`), [], `seed ${seed} ${d}: every light sleeps but the cave mouth's and the run-off landings'`);
      assert.ok(z.lights!.some((l) => l.sleep), `seed ${seed} ${d}: a glowworm dark still (some light sleeps)`);
    }
    const ids = dark.flatMap((z) => z.lights!.map((l) => l.id));
    assert.equal(new Set(ids).size, ids.length, `seed ${seed} ${d}: every glowworm has its own id`);
    assert.ok(darkRims(st).length >= dark.length, `seed ${seed} ${d}: rims in the dark`);
    assert.deepEqual(darkGaps(st), [], `seed ${seed} ${d}`);
    assert.deepEqual(darkFlags(st), [], `seed ${seed} ${d}`);
    assert.deepEqual(darkLandings(st, d), [], `seed ${seed} ${d}`);
  }
}));

test("the lay leaves every other stage as it was: a stage with no glowworm dark (World 1's, World 6's firefly dark) builds with no glowworm counter in its gen2 extras (lockall moved 37 stages' proto.gen2 when glowFlags wrote it everywhere)", () => {
  for (const id of ['1-1', rolledSample('6-1', '6-3', '6-5', '6-6', '7-5')]) for (const seed of [1, 2]) {
    setLayoutVariant(seed);
    let st;
    try { st = generateStage({ ...generateAllLevels().find((c) => c.id === id && !c.secret)!, unlocked: true }, 'normal'); } finally { setLayoutVariant(null); }
    const gen2 = (st as { proto?: { gen2?: Record<string, unknown> } }).proto?.gen2 ?? {};
    assert.ok(!Object.keys(gen2).some((k) => /glow/i.test(k)), `${id} seed ${seed}: gen2 extras ${JSON.stringify(Object.keys(gen2))}`);
  }
});

/** the draft's roll `seed` on `d`, built as the game builds it */
function built(seed: number, d: 'normal' | 'easy' = 'normal') {
  setLayoutVariant(seed);
  try { return generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); }
}

/** (ENG-DARK box 14) a SHAPE toy's lay: the glowworm dark `z` of a real row laid again by the brick's own emitters (DARK_EMIT, its
 *  ends at the box's corners) over `platforms` (the real row's, a piece moved by hand), its box grown `deeper` px down */
function relay(z: Zone, platforms: Platform[], deeper: number): Zone {
  const out = { platforms, zones: [] as Zone[], extras: {}, enemies: [], collectibles: [], proto: {} } as unknown as StageSink;
  const at = (x: number, y: number) => ({ x, y }) as never;
  DARK_EMIT.darkFrom(at(z.x0, z.top + DARK_GLOW.above), undefined as never, out);
  DARK_EMIT.darkToGlow(at(z.x1, z.bottom - DARK_GLOW.below + deeper), undefined as never, out);
  return out.zones[0];
}
/** (ENG-DARK box 14) the SHAPE no real roll deals any more (ENG-DOWNBOT's lay, merged): a DEEP drop. Roll 1 Normal's first sleeping DROP
 *  rim whose landing piece, moved by hand to `drop` px under the rim (and `shift` px along), still takes his drop as a drop; with
 *  `floor`, a hand-laid floor that many px under that piece (so its own rims have landings in the dark); the dark laid again (relay) */
function deepDrop(drop: number, shift: (r: DarkRim) => number, floor: number | null, ok: (d: { stage: { platforms: Platform[]; zones: Zone[] }; rim: DarkRim; moved: Platform }) => boolean = () => true, seeds = 1, clear = false) {
  for (let seed = 1; seed <= seeds; seed++) {
  const st = built(seed, 'normal');
  for (const z of st.zones ?? []) {
    if (z.kind !== 'dark' || !z.lights?.length) continue;
    for (const r of darkRims({ platforms: st.platforms, zones: [z] })) {
      if (!r.drop || !r.light?.sleep) continue;
      const moved: Platform = { ...r.onto, y: r.y + drop, x: r.onto.x + shift(r) };
      const under: Platform[] = floor === null ? [] : [{ ...r.onto, x: moved.x - 400, width: moved.width + 800, y: moved.y + floor }];
      // (`clear`: the wood between the rim and that deep landing over it taken out, so no other rim drops onto it with its own light)
      const between = (p: Platform) => clear && p !== r.piece && p !== r.onto && p.y > r.y && p.y < moved.y && p.x < moved.x + moved.width + 100 && p.x + p.width > moved.x - 100;
      const platforms = [...st.platforms.filter((p) => !between(p)).map((p) => (p === r.onto ? moved : p)), ...under];
      const zone = relay(z, platforms, Math.max(0, moved.y + (floor ?? 0) + 100 - (z.bottom - DARK_GLOW.below)));
      const rim = darkRims({ platforms, zones: [zone] }).find((q) => q.piece === r.piece && q.dir === r.dir);
      const d = rim?.onto === moved && rim.drop && rim.light?.sleep ? { stage: { platforms, zones: [zone] }, rim, moved } : null;
      if (d && ok(d)) return d;
    }
  }
  }
  return null;
}
const named = (r: { x: number; y: number }) => `the rim at x ${r.x}, y ${Math.round(r.y)} `;

test("ruling A: the glowworms' dark is the grotto's air: 3-1's first draft roll builds with its flags standing in it (the fireflies' dark keeps the rule)", () => onDarkToy(() => {
  const st = built(1);
  const glow = (st.zones ?? []).filter((z) => z.kind === 'dark' && !keepsClear(z));
  assert.ok(glow.length, 'a glowworm dark');
  const inDark = (st.checkpoints ?? []).filter((c) => glow.some((z) => c.x >= z.x0 && c.x <= z.x1 && c.y >= z.top && c.y <= z.bottom));
  assert.ok(inDark.length >= 3, `flags stand in the glowworms' dark (${inDark.length})`);
  // (the fireflies' dark, Worlds 6 and 8, keeps 'nothing stands inside'; the glowworms' dark is marked by its kind, awake or asleep)
  assert.equal(keepsClear({ kind: 'dark' }), true);
  assert.equal(keepsClear({ kind: 'dark', glow: true }), false);
}));

// (ENG-FLAG-b, the lead's ruling 11-28) the lay wakes the cave mouth's and the run-offs' glowworms (awakeLights), and a shelf with no rim
//  hangs none: 3-1's real row laid glowworm darks with NO light asleep, and keepsClear's old proxy ('a sleeping light') read them as the
//  fireflies' dark and took 557 flags down over 16 rolls (pipeline.ts flagInZone). The glowworms' dark is marked by its KIND (Zone.glow)
test("the glow marker: a glowworm dark whose lay left no glowworm asleep still lets a flag stand (its kind, never its lights)", () => onDarkToy(() => {
  const st = built(1);
  const z = (st.zones ?? []).find((q) => q.kind === 'dark')!;
  // (a) the brick's own emitters lay the dark again over one wide shelf right across its box: no rim, no landing, no glowworm
  const shelf = { id: 1, x: z.x0 - 200, y: z.bottom - DARK_GLOW.below, width: z.x1 - z.x0 + 400, height: 40, type: 'solid' } as Platform;
  const bare = relay(z, [shelf], 0);
  assert.equal(bare?.kind, 'dark', 'the brick laid a dark');
  assert.equal(bare.lights!.some((l) => l.sleep), false, 'no glowworm asleep in it');
  assert.equal(keepsClear(bare), false, "the bare shelf's glowworm dark keeps a flag clear");
  // (b) a rolled glowworm dark with every glowworm woken (as the cave mouth's are): still the grotto's air
  const woken: Zone = { ...z, lights: (z.lights ?? []).map((l) => ({ ...l, sleep: false })) };
  assert.equal(keepsClear(woken), false, 'the rolled glowworm dark, every light awake, keeps a flag clear');
}));

test("darkFlags: a flag in the glowworms' dark with no glow lit within 1 s of standing at it: RED (its glowworms taken away); the roll as laid: GREEN", () => {
  // (the roll as laid: 3-1's REAL roll 1, the only real-row darkFlags check; the plant below pins roll 1's flag and the lights within
  //  600 px of it, so it plays on the toy, as the other pinned dark tests (KIT-W3a-ad: on 3-1's own string the plant no longer bit))
  assert.deepEqual(darkFlags(built(1)), []);
  return onDarkToy(() => {
  const st = built(1);
  assert.deepEqual(darkFlags(st), []);
  const glow = (st.zones ?? []).filter((z) => z.kind === 'dark' && !keepsClear(z));
  const c = (st.checkpoints ?? []).find((q) => glow.some((z) => q.x >= z.x0 && q.x <= z.x1 && q.y >= z.top && q.y <= z.bottom))!;
  // (every glowworm within 600 px of the flag hung 2000 px lower, out of any stop's reach: still a glowworm dark, no glow near the flag)
  const zones: Zone[] = (st.zones ?? []).map((z) => (z.kind === 'dark' && z.lights ? { ...z, lights: z.lights.map((l) => (Math.hypot(l.x - c.x, l.y - c.y) <= 600 ? { ...l, y: l.y + 2000 } : l)) } : z));
  const red = darkFlags({ ...st, zones });
  assert.ok(red.some((m) => m.includes(`x ${Math.round(c.x)}, y ${Math.round(c.y)}`)), red.join('; ') || 'no flag named');
  });
});

/** a drop rim in the dark on seed 1 whose landing is 110-420 px under it, and a sleeping light far below it in the wake's old reach */
function shaftRim(r: RealPlay): { rim: DarkRim; far: { x: number; y: number; id?: number } } {
  const lights = (r.stage.zones ?? []).filter((z) => z.kind === 'dark').flatMap((z) => z.lights ?? []);
  for (const rim of darkRims(r.stage)) {
    const drop = rim.land.y - rim.y;
    if (!rim.light?.sleep || drop < 110 || drop > 420) continue;
    const sx = rim.x - rim.dir * 30;
    // (old reach: by x alone, from where he stands; far: 600 px and more under his feet)
    const far = lights.find((l) => l.y - rim.y >= 600 && (l.x - sx) * rim.dir >= -GLOW_REACH.back && (l.x - sx) * rim.dir <= GLOW_REACH.ahead);
    if (far) return { rim, far };
  }
  throw new Error('no drop rim with a light far below it');
}

test('the wake reaches below, bounded: a stop at a real rim wakes the light over its landing under him, never one in the shaft far below (one dark over the whole shaft: the reach bounds it, not a stretch\'s box)', () => {
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const { rim, far } = shaftRim(r);
  // (every stretch's glowworms in ONE dark over the whole way down: a long shaft laid as one stretch, as 3-1's beat 8 is)
  const zs: Zone[] = r.e.currentStage.zones!;
  const dark = zs.filter((z) => z.kind === 'dark');
  const one: Zone = { ...dark[0], x0: Math.min(...dark.map((z) => z.x0)), x1: Math.max(...dark.map((z) => z.x1)), top: Math.min(...dark.map((z) => z.top)), bottom: Math.max(...dark.map((z) => z.bottom)), lights: dark.flatMap((z) => z.lights ?? []) };
  r.e.currentStage.zones = [...zs.filter((z) => z.kind !== 'dark'), one];
  r.stand(rim.x - rim.dir * 30, rim.y);
  r.p.facing = rim.dir;
  r.wait(GLOW_REACH.fade + 1.2);
  const e = r.e as unknown as Wakes;
  assert.ok(r.p.grounded && Math.abs(r.p.y - rim.y) <= 2, `he stood on the rim's piece (y ${r.p.y} vs ${rim.y})`);
  assert.ok(e.glowWake.has(rim.light!.id!), `the landing's light ${Math.round(rim.land.y - rim.y)} px under the rim woke`);
  assert.ok(!e.glowWake.has(far.id!), `a light ${Math.round(far.y - rim.y)} px under him stayed asleep`);
  // (and every light that woke is inside the reach, up and down)
  const all = (r.stage.zones ?? []).flatMap((z) => z.lights ?? []);
  for (const id of e.glowWake.keys()) {
    const l = all.find((q) => q.id === id)!;
    assert.ok(glowReaches(l, r.p.x, r.p.y, rim.dir), `light ${id} at y ${l.y} woke from feet ${Math.round(r.p.y)}`);
  }
});

// R-165.598 (ENG-SLIDE box 2's middle Normal 30 on 3-1's draft: a jump past a sleeping rim came down on lower ground 98 px from an
// always-lit light, and the watch named it "landing dark" by the rim's own drop landing, which he never went to): a crossing is lit if
// the light he actually comes down in is lit; one he comes down in the dark is still named. A hand-built toy: its own pieces and lights.
test("RimWatch: a jump past a dark rim is judged by the light he comes down in (R-165.598); down in the dark it is still named", () => {
  const piece = { id: 1, x: 400, y: 1000, width: 200, height: 20 } as unknown as Platform;
  const onto = { id: 2, x: 620, y: 1200, width: 200, height: 20 } as unknown as Platform;
  const asleep = { id: 1, x: 660, y: 1150, r: 190, sleep: true };
  const always = { id: 2, x: 900, y: 1040, r: 190 };
  const later = { id: 3, x: 900, y: 1040, r: 190, sleep: true };
  const rim = { piece, dir: 1, x: 600, y: 1000, land: { x: 660, y: 1200 }, light: asleep, onto, drop: true } as unknown as DarkRim;
  // (a running jump off the rim, over it 40 px up, then down past it onto lower ground at x 880, y 1100: 63 px from the lights at 900, 1040)
  const path = [{ x: 560, y: 1000, g: true }, { x: 590, y: 1000, g: true }, { x: 620, y: 960, g: false }, { x: 700, y: 990, g: false }, { x: 800, y: 1010, g: false }, { x: 860, y: 1080, g: false }, { x: 880, y: 1100, g: true }];
  const run = (lights: readonly { id: number; x: number; y: number; r: number; sleep?: boolean }[], woke: (l: { id?: number }) => number | undefined) => {
    const watch = new RimWatch([rim], lights as never);
    path.forEach((f, i) => watch.step(10 + i / 30, { x: f.x, y: f.y, grounded: f.g }, woke as never));
    return litAhead(watch.crossings, 'normal');
  };
  assert.deepEqual(run([asleep, always], () => undefined), [], 'down inside an always-lit light: lit');
  assert.equal(run([asleep], () => undefined).length, 1, 'down where no light reaches: named');
  assert.equal(run([asleep, later], () => undefined).length, 1, 'down in a light still asleep: named');
  assert.equal(run([asleep, later], (l) => (l.id === 3 ? 10.1 : undefined)).length, 1, 'its light woke after he went over: named');
  assert.deepEqual(run([asleep, later], (l) => (l.id === 3 ? 8 : undefined)), [], 'its light lit 2 s before he went: lit');
});

/** stand him at the rim, wait `wait` s, then walk off it; the rim crossings his run made */
function walkOff(wait: number) {
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const { rim } = shaftRim(r);
  const e = r.e as unknown as Wakes;
  const watch = new RimWatch(darkRims(r.stage));
  const lit = (l: { id?: number }) => e.glowWake.get(l.id!);
  r.stand(rim.x - rim.dir * 30, rim.y);
  r.p.facing = rim.dir;
  for (let i = 0; i < Math.round(wait * 30); i++) { r.frame(); watch.step(e.gameTime, r.p, lit); }
  for (let i = 0; i < 60 && !watch.crossings.length; i++) { r.frame(rim.dir > 0 ? { right: true } : { left: true }); watch.step(e.gameTime, r.p, lit); }
  return { rim, crossings: watch.crossings, at: `rim ${rim.x},${rim.y} dir ${rim.dir}; he ended at ${Math.round(r.p.x)},${Math.round(r.p.y)} ${r.p.grounded ? 'grounded' : 'in the air'}` };
}

test("RimWatch: a rim's piece he left some other way is no crossing when he later walks past its end on ground below it", () => {
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const rims = darkRims(r.stage);
  const watch = new RimWatch(rims);
  const e = r.e as unknown as Wakes;
  const lit = (l: { id?: number }) => e.glowWake.get(l.id!);
  // (a rim with a piece under it reaching past its end, a piece with no dark rim of its own (out of the dark, as the KID's was): he
  //  stands on the rim's piece, then on that lower piece, and walks past the rim's x)
  const pick = rims.map((rim) => ({ rim, under: r.stage.platforms.find((q) => q.y > rim.y + 100 && q.y < rim.y + 600 && (q.type === 'solid' || q.type === 'fragile') && !rims.some((o) => o.piece === q) && rim.x + rim.dir * 40 >= q.x + 10 && rim.x + rim.dir * 40 <= q.x + q.width - 10 && rim.x - rim.dir * 20 >= q.x && rim.x - rim.dir * 20 <= q.x + q.width) })).find((c) => c.under);
  assert.ok(pick, 'a rim with ground under it reaching past its end');
  const { rim, under } = pick!;
  r.stand(rim.x - rim.dir * 30, rim.y);
  for (let i = 0; i < 5; i++) { r.frame(); watch.step(e.gameTime, r.p, lit); }
  r.stand(rim.x - rim.dir * 20, under!.y);
  for (let i = 0; i < 20; i++) { r.frame(rim.dir > 0 ? { right: true } : { left: true }); watch.step(e.gameTime, r.p, lit); }
  assert.ok((r.p.x - rim.x) * rim.dir > 0 && Math.abs(r.p.y - under!.y) <= 2, `he walked past the rim's x on the ground below (${Math.round(r.p.x)},${Math.round(r.p.y)})`);
  assert.equal(watch.crossings.length, 0, watch.crossings.map((c) => `${c.rim.x},${c.rim.y}`).join(' '));
});

test("RimWatch: a climb down a trunk past a dark rim is its own kind ('climbed'), never 'went over', and 'lit 1 s ahead' does not count it; the same pass as a drop: RED", () => {
  // (the lead's ruling, 11-25: castBots x40 on ef811c2a, middle Easy roll 4, 112.80 s: standing 27 px in from a rim, pad down, he snapped
  //  53 px onto a trunk past it and climbed; RimWatch counted 'went over' with its landing dark. A climb is not a blind drop.)
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const rim = darkRims(r.stage).find((q) => q.light?.sleep);
  assert.ok(rim, 'a dark rim with a sleeping light on the real row');
  const pass = (climbing: boolean) => {
    const watch = new RimWatch([rim!]);
    const dark = () => undefined;
    watch.step(10, { x: rim!.x - rim!.dir * 27, y: rim!.y, grounded: true }, dark);
    watch.step(10.1, { x: rim!.x + rim!.dir * 26, y: rim!.y + 12, grounded: false, climbing }, dark);
    return watch.crossings;
  };
  const climbed = pass(true);
  assert.equal(climbed.length, 1, 'the pass is recorded');
  assert.equal(climbed[0].climbed, true, "its kind is 'climbed'");
  assert.deepEqual(litAhead(climbed, 'easy'), [], "'lit 1 s ahead' does not count a climb");
  const dropped = pass(false);
  assert.equal(dropped.length, 1);
  assert.equal(dropped[0].climbed, undefined, "a drop is 'went over'");
  assert.equal(litAhead(dropped, 'easy').length, 1, 'the same pass as a drop, its landing dark: RED');
});

test("'every gap lit 1 s ahead' (litAhead): walked off a dark rim at once, before its landing's light: RED", () => {
  const { rim, crossings, at } = walkOff(0);
  assert.equal(crossings.length, 1, `he went over one rim (${at})`);
  assert.equal(crossings[0].rim.piece, rim.piece);
  const red = litAhead(crossings, 'normal');
  assert.equal(red.length, 1, red.join('; '));
  assert.match(red[0], /landing dark/);
});

test("'every gap lit 1 s ahead' (litAhead): stood still until the landing woke and a second more, then walked off: GREEN on Normal; Easy asks 1.6 s", () => {
  const { crossings } = walkOff(0.7 + 0.2 + DARK_AHEAD.normal + 0.1);
  assert.equal(crossings.length, 1);
  assert.ok(crossings[0].litAt !== undefined, 'its light woke while he stood');
  assert.deepEqual(litAhead(crossings, 'normal'), []);
  assert.equal(litAhead(crossings, 'easy').length, 1, 'the same wait is short of Easy\'s 1.6 s');
});

test("the cave mouth is lit (ruling (ii)): adult Easy roll 30 drops in from OUTSIDE the dark (x 1015, R-165.603: was x 175, a seam between two touching bricks' boxes) onto a piece whose rim light is laid awake: darkLandings GREEN; that entry landing asleep: RED, the drop named", () => onDarkToy(() => {
  const st = built(30, 'easy');
  assert.deepEqual(darkLandings(st, 'easy'), []);
  const zones: Zone[] = (st.zones ?? []).map((z) => {
    if (z.kind !== 'dark' || !z.lights) return z;
    const mouth = mouthLights(st, z);
    return { ...z, lights: z.lights.map((l) => (mouth.has(l) ? { ...l, sleep: true } : l)) };
  });
  const red = darkLandings({ ...st, zones }, 'easy');
  assert.ok(red.some((m) => m.includes('the rim he left outside the dark: the rim at x 1015, y 580')), red.join('; ') || 'nothing named');
}));

/** (ENG-DARK box 14) the hop rim's SHAPE: on Normal rolls 1-40 (1-10 until box 18: the going-down lay left no such rim in them), a hop rim in the dark whose step-off piece (the highest under a body's
 *  width out), moved by hand along so its back end lies 13 px behind his touchdown, is a sleeping rim no other light shows: the dark
 *  laid again (relay) with that piece moved; `own` the same lay with only the lights over the rims' own landings (no second lights) */
const HOP_FLOOR = 540;
function hopStep() {
  for (let seed = 1; seed <= 40; seed++) {
    const st = built(seed, 'normal');
    for (const z of st.zones ?? []) {
      if (z.kind !== 'dark' || !z.lights?.length) continue;
      for (const h of darkRims({ platforms: st.platforms, zones: [z] })) {
        if (h.drop) continue;
        const xs = h.x + h.dir * 24;
        let q: Platform | null = null;
        for (const p of st.platforms) if ((p.type === 'solid' || p.type === 'fragile') && p !== h.piece && xs >= p.x && xs <= p.x + p.width && p.y > h.y + 1 && p.y <= z.bottom && (!q || p.y < q.y)) q = p;
        if (!q) continue;
        const moved: Platform = { ...q, x: h.dir > 0 ? xs - 13 : xs + 13 - q.width };
        // (box 15: a hand floor HOP_FLOOR px under the step-off piece's back end, the wood between taken out, so that edge's own light
        //  hangs past the reach of a stop on the hop rim (GLOW_REACH.down): only the second light can light it. Without it, every hop
        //  rim of rolls 1-10 had that edge's own light near enough to wake with the stop, and no lay went RED without the second lights)
        const bx = h.dir > 0 ? moved.x : moved.x + moved.width, side = -h.dir;
        const lo = Math.min(bx, bx + side * 160), hi = Math.max(bx, bx + side * 160);
        const sq = q;
        const between = (p: Platform) => p !== sq && p !== h.piece && p.y > moved.y && p.y <= moved.y + HOP_FLOOR && p.x < hi && p.x + p.width > lo;
        const floor: Platform = { ...q, x: lo - 240, width: hi - lo + 480, y: moved.y + HOP_FLOOR };
        const platforms = [...st.platforms.filter((p) => !between(p)).map((p) => (p === q ? moved : p)), floor];
        const zone = relay(z, platforms, Math.max(0, floor.y + 100 - (z.bottom - DARK_GLOW.below)));
        const stage = { platforms, zones: [zone] };
        const hop = darkRims(stage).find((r) => r.piece === h.piece && r.dir === h.dir && !r.drop);
        const back = darkRims(stage).find((r) => r.piece === moved && r.dir === -h.dir && r.light?.sleep);
        if (!hop || !back) continue;
        const ownL = new Set(darkRims(stage).map((r) => r.light));
        const own = { platforms, zones: [{ ...zone, lights: zone.lights!.filter((l) => ownL.has(l)) }] };
        if (darkLandings(own, 'normal').some((m) => m.includes(named(hop)) && m.includes(`onto ${named(back)}`))) return { seed, stage, own, hop, back };
      }
    }
  }
  return null;
}

test("a hop rim's step-off landing is lit (the lead's ruling A, 11-25): a SHAPE toy on a real hop rim (hopStep): its step-off piece ends 13 px behind his touchdown; the lay's second light over that touchdown lights it (darkLandings GREEN); the lay without the second lights: RED, the hop rim named", () => onDarkToy(() => {
  // (adult Normal roll 33's hop rim x 951, y 7644 stepping off onto 704-940 was the real row; on ENG-DOWNBOT's lay (merged, box 14) no
  //  hop rim of rolls 1-40 goes red without the second lights (probes/anchors.mts), so the toy is hand-built on a real hop rim)
  const h = hopStep();
  assert.ok(h, 'a hop rim whose step-off edge behind him no other light shows (rolls 1-40)');
  assert.deepEqual(darkLandings(h.stage, 'normal').filter((m) => m.includes(named(h.hop)) && m.includes(`onto ${named(h.back)}`)), []);
}));

/** the RUN-off case, found BY ITS PROPERTY (R-165.637's way, ENG-LINE31-b; D151: no exact x). It was pinned to roll 3's landing (runs
 *  off x 442, y 5351, down 36 px from the sleeping rim at x 214, y 5811); main's running walk-off rule (ENG-26g, tower.ts openEnds)
 *  lays wood under that run, so on the merged line the same run comes down on the rim at x 207, y 5638 instead. The case is a PLACE: the
 *  first Normal roll of 1-40 whose lay woke a light (not a mouth light) and whose red, those lights asleep again, names a running step
 *  off. The bar unchanged: the lay GREEN (darkLandings []), a light woken for it, and asleep again RED naming the running step off,
 *  the rim he leaves and the rim he lands on */
function runOffCase() {
  for (let seed = 1; seed <= 40; seed++) {
    const st = built(seed, 'normal');
    if (darkLandings(st, 'normal').length) continue;
    const run = new Set<object>();
    for (const z of st.zones ?? []) if (z.kind === 'dark' && z.lights?.length) {
      const mouth = mouthLights(st, z);
      for (const l of awakeLights(st.platforms, z)) if (!mouth.has(l)) run.add(l);
    }
    if (!run.size) continue;
    const zones: Zone[] = (st.zones ?? []).map((z) => (!z.lights ? z : { ...z, lights: z.lights.map((l) => (run.has(l) ? { ...l, sleep: true } : l)) }));
    const red = darkLandings({ ...st, zones }, 'normal');
    if (red.some((m) => m.includes('a running step off'))) return { seed, st, run, red };
  }
  return null;
}

test("a RUN off a rim with no stop is judged where it lands (darkLandings (iii), ENG-DARK box 14): on the first Normal roll (1-40) whose lay wakes a light for a running step off, found by that property, the lay is GREEN; asleep again: RED, the running step off named with the rim he leaves and the rim he lands on (was roll 3, x 442, y 5351 onto x 214, y 5811)", () => onDarkToy(() => {
  // (the 3-1 trial merge of ENG-DOWNBOT: the adult Normal 12 ran off a ledge with no dark stop at 268 px/s, flew 92 px and landed 7 px
  //  from a sleeping rim, which he went over dark: 74 such crossings in 44 of 76 runs. darkLandings modelled only a slow step off)
  const found = runOffCase();
  assert.ok(found, 'a Normal roll of 1-40 whose lay woke a light for a running step off');
  assert.deepEqual(darkLandings(found.st, 'normal'), [], `roll ${found.seed}: the lay is clean`);
  assert.ok(found.run.size >= 1, `roll ${found.seed}: the lay woke a light for a running step off`);
  assert.ok(found.red.some((m) => /a running step off/.test(m) && /: the rim at x \d+, y \d+ \((left|right) end of/.test(m) && /onto the rim at x \d+, y \d+/.test(m)), `roll ${found.seed}: ${found.red.join('; ') || 'nothing named'}`);
}));

/** a dark rim with a sleeping light on the real row, and RimWatch fed by hand (the x40's crossing judge) */
function watchOne(frames: ReadonlyArray<{ dx: number; dy: number; grounded: boolean }>) {
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const rim = darkRims(r.stage).find((q) => q.light?.sleep)!;
  const watch = new RimWatch([rim]);
  frames.forEach((f, i) => watch.step(10 + i / 30, { x: rim.x + rim.dir * f.dx, y: rim.y + f.dy, grounded: f.grounded }, () => undefined));
  return watch.crossings;
}

test("RimWatch: a grounded slide on the edge grace that turns back is no going over (the lead's ruling, 11-25: child Easy 21 x 191 slid 2 px past and turned); a real step off still is", () => {
  const slide = watchOne([{ dx: -20, dy: 0, grounded: true }, { dx: -5, dy: 0, grounded: true }, { dx: 2, dy: 0, grounded: true }, { dx: 1, dy: 0, grounded: true }, { dx: -10, dy: 0, grounded: true }]);
  assert.equal(slide.length, 0, 'the grace slide is not counted');
  const off = watchOne([{ dx: -20, dy: 0, grounded: true }, { dx: 2, dy: 0, grounded: true }, { dx: 6, dy: 1, grounded: false }, { dx: 10, dy: 12, grounded: false }]);
  assert.equal(off.length, 1, 'leaving the ground past the rim is going over');
});

test("RimWatch: a jump UP over a rim onto higher ground is no crossing (the lead's ruling, 11-25: middle Easy 1 x 517 passed 161 px above it); the same jump coming down below the rim is", () => {
  const up = watchOne([{ dx: -30, dy: 0, grounded: true }, { dx: -10, dy: -60, grounded: false }, { dx: 5, dy: -161, grounded: false }, { dx: 30, dy: -130, grounded: false }, { dx: 45, dy: -108, grounded: true }]);
  assert.equal(up.length, 0, 'the jump up onto higher ground');
  const down = watchOne([{ dx: -30, dy: 0, grounded: true }, { dx: -10, dy: -60, grounded: false }, { dx: 5, dy: -161, grounded: false }, { dx: 30, dy: -20, grounded: false }, { dx: 40, dy: 30, grounded: false }]);
  assert.equal(down.length, 1, 'the jump that comes down into the dark below');
  assert.equal(down[0].t, 10 + 2 / 30, 'counted at the pass');
});

test("a wall rim's light hangs no deeper than a stop on the rim reaches (GLOW_REACH.down): a SHAPE toy, a deep drop on a real rim (deepDrop): its light hangs within the reach and a stop wakes it (darkGaps GREEN); its light hung over the landing as before, past the reach: RED", () => onDarkToy(() => {
  // (Normal roll 21's wall-side rim at x 24 was the real row; on ENG-DOWNBOT's lay (merged, box 14) no roll 1-40 has a drop deeper than a
  //  stop's reach (probes/anchors.mts), so the toy is hand-built: roll 1's first sleeping drop rim, its landing piece moved to 560 px under it)
  // (560 px: past the stop's reach (GLOW_REACH.down + DARK_ZONE.lightUp), the light hung at the reach still reaching the landing)
  const d = deepDrop(560, () => 0, null);
  assert.ok(d, 'a deep drop on a real rim');
  const { stage, rim } = d;
  assert.ok(rim.land.y - DARK_ZONE.lightUp > rim.y + GLOW_REACH.down, `the landing lies past the reach (${Math.round(rim.land.y - rim.y)} px down)`);
  assert.ok(rim.light!.y <= rim.y + GLOW_REACH.down, `its light ${Math.round(rim.light!.y - rim.y)} px under the rim`);
  assert.deepEqual(darkGaps(stage).filter((m) => m.includes(named(rim))), []);
  const deep = { ...rim.light!, y: rim.land.y - DARK_ZONE.lightUp };
  const zones: Zone[] = stage.zones.map((z) => ({ ...z, lights: z.lights!.map((l) => (l === rim.light ? deep : l)) }));
  const red = darkGaps({ ...stage, zones });
  assert.ok(red.some((m) => m.includes(`a sleeping light no stop wakes: ${named(rim)}`)), red.join('; ') || 'nothing named');
}));

/** R-165.601 (KIT-W3a-l 11-28): darkRims gave each rim the NEAREST light covering its landing, not one its own stop reaches, so a rim
 *  borrowed a neighbour's light and darkGaps judged it against the wrong one (dark.ts darkRims). The SHAPE toy: deepDrop's 560 px drop
 *  (its own light hung at the stop's reach, still over the landing), plus a neighbour's sleeping light hung over that landing nearer
 *  it, past any stop on the rim's piece. Planted: the nearest light taken (the old pick): RED */
test("R-165.601: a rim takes a light its OWN stop wakes over a neighbour's nearer one: a SHAPE toy, deepDrop's 560 px drop plus a neighbour's sleeping light nearer its landing that no stop on the rim's piece wakes: darkRims gives the rim its own light and darkGaps is GREEN", () => onDarkToy(() => {
  const d = deepDrop(560, () => 0, null);
  assert.ok(d, 'a deep drop on a real rim');
  const { stage, rim } = d;
  const own = rim.light!;
  const z = stage.zones.find((q) => q.lights?.includes(own))!;
  const wakes = (l: { x: number; y: number }) => { for (let x = rim.piece.x + 10; x <= rim.piece.x + rim.piece.width - 10; x += 10) if (glowReaches(l, x, rim.piece.y, rim.dir)) return true; return false; };
  assert.ok(Math.hypot(own.x - rim.land.x, own.y - rim.land.y) <= own.r && wakes(own), 'its own light covers the landing and a stop on its piece wakes it');
  // (the neighbour's: over the landing, DARK_ZONE.lightUp up, past the stop's reach (the 560 px drop's landing lies past it))
  const ids = stage.zones.flatMap((q) => q.lights ?? []).map((l) => l.id ?? 0);
  const near = { x: rim.land.x, y: rim.land.y - DARK_ZONE.lightUp, r: own.r, sleep: true, id: Math.max(...ids) + 1 };
  assert.ok(Math.hypot(near.x - rim.land.x, near.y - rim.land.y) < Math.hypot(own.x - rim.land.x, own.y - rim.land.y), 'the neighbour hangs nearer the landing');
  assert.ok(!wakes(near), 'no stop on the rim\'s piece wakes the neighbour');
  const two = { platforms: stage.platforms, zones: stage.zones.map((q) => (q === z ? { ...q, lights: [...q.lights!, near] } : q)) };
  const got = darkRims(two).find((q) => q.piece === rim.piece && q.dir === rim.dir)!;
  assert.equal(got.light, own, `the rim's light: its own at ${own.x},${own.y}, not the neighbour's at ${near.x},${near.y} (got ${got.light?.x},${got.light?.y})`);
  assert.deepEqual(darkGaps(two).filter((m) => m.includes(named(rim))), []);
}));

test("an edge BEHIND a dark-rim drop's landing is no edge he lands toward (the lead's ruling (i)): a SHAPE toy, a deep drop on a real rim whose landing piece ends 60 px behind his touchdown (BEHIND), out of that drop's light: darkLandings GREEN; that edge judged as one he lands toward: RED (the plant)", () => {
  // (ENG-DARK box 13: no real row decides the exemption (probes/behind.mts, rolls 1-12); the lead's ruling (box 14): a hand-built SHAPE
  //  toy on a real rim. The drop is deep (deepDrop: 608 px), so the light over its landing hangs at the stop's reach, out of that edge's reach)
  // (608 px: the light hung at the stop's reach (GLOW_REACH.down) hangs 188 px over his landing; that edge lies BEHIND px behind, out
  //  of its radius (box 15: 13 px behind, as box 14 had it, lies inside a 190 px light 188 px up, and a drop deeper than 608 px no
  //  longer lands on that piece: no rim held the shape); the floor 400 px under the landing piece gives that edge its own landing,
  //  its light out of the stop's reach; the wood between taken out (clear): on roll 1 a piece 346 px down dropped onto that landing too,
  //  its own light 90 px over it, and that light was the landing's)
  // (box 15: on roll 1's first sleeping drop rim the light nearest that landing was another rim's, 90 px over it, and it reached that
  //  edge: the builder now takes the first real drop rim of rolls 1-10 whose shape holds (deepDrop's check))
  const BEHIND = 60;
  const behind = (q: { stage: { platforms: Platform[]; zones: Zone[] }; rim: DarkRim; moved: Platform }) => {
    const b = darkRims(q.stage).find((m) => m.piece === q.moved && m.dir === -q.rim.dir);
    return !!b?.light?.sleep && Math.hypot(q.rim.light!.x - b.x, q.rim.light!.y - b.y) > q.rim.light!.r;
  };
  const d = deepDrop(608, (r) => (r.dir > 0 ? r.x + 24 - BEHIND - r.onto.x : r.x - 24 + BEHIND - r.onto.width - r.onto.x), 400, behind, 10, true);
  assert.ok(d, 'a deep drop on a real rim');
  const { stage, rim, moved } = d;
  const back = darkRims(stage).find((q) => q.piece === moved && q.dir === -rim.dir);
  assert.ok(back?.light?.sleep, "the landing piece's back end is a sleeping rim");
  assert.equal(Math.round((back.x - (rim.x + rim.dir * 24)) * back.dir), BEHIND, `it lies ${BEHIND} px behind his touchdown`);
  assert.ok(BEHIND < darkStop('normal'), 'inside his stopping distance: judged were it an edge he lands toward');
  assert.ok(Math.hypot(rim.light!.x - back.x, rim.light!.y - back.y) > rim.light!.r, "the drop's own light does not reach it");
  assert.deepEqual(darkLandings(stage, 'normal').filter((m) => m.includes(named(rim)) && m.includes(`onto ${named(back)}`)), []);
});

/** (ENG-DARK box 16's change 89ef9a985, its toy written box 18) an edge with a dark stop OF ITS OWN is judged as a run off too: the
 *  stop ends when its own landing's light is lit, and he runs off from it like any other run. Skipped, the child on Normal 22 stood
 *  63 px from piece 106's left end (699, 5658) until its landing's light woke, ran off at 268 px/s and touched down on 590-811 at its
 *  sleeping left rim (8 such went over in the x40 on a5e15a74d). Planted: runOffs skips an edge whose own rim's light sleeps. */
test("a RUN off an edge with its OWN dark stop is judged too: a roll's edge whose own rim sleeps and whose run off meets another sleeping rim is a rim to stop at for the rim it meets (GREEN; planted: such an edge skipped)", () => onDarkToy(() => {
  // (ENG-REDS 12-04, re-planted BY PROPERTY: the pin was Normal roll 22's piece 106 at (699, 5658), an edge the lay no longer deals
  //  (red from the drop-air line, 8b9b7279a: the roll moved). The fault it guards is rolled still: roll 22 first, the roll it was found
  //  on, then 1 up, the first roll holding an edge with a dark stop OF ITS OWN (its rim, light asleep) that runOffRims judges. Were
  //  such an edge skipped again (the plant), no roll would hold one and this fails by name)
  const N = 12;
  const at = (a: { x: number; y: number; dir: number }, b: { x: number; y: number; dir: number }) => Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1 && a.dir === b.dir;
  let found: { seed: number; own: ReturnType<typeof runOffRims>; all: ReturnType<typeof runOffRims>; rims: ReturnType<typeof darkRims> } | undefined;
  for (const seed of [22, ...Array.from({ length: N }, (_, k) => k + 1)]) {
    const st = built(seed), rims = darkRims(st), all = runOffRims(st, 'normal');
    const own = all.filter((q) => rims.some((r) => at(r, q) && r.light?.sleep));
    if (own.length) { found = { seed, own, all, rims }; break; }
  }
  assert.ok(found, `no roll (22, 1-${N}) holds an edge with a dark stop of its own whose run off is judged: such an edge is skipped, or widen the search (never pin a roll)`);
  console.log(`RUN-OFF Normal roll ${found.seed}: ${found.own.length} edge(s) with a dark stop of their own judged as a run off: ${found.own.map((q) => `(${q.x}, ${q.y}, ${q.dir})`).join(' ')}`);
  for (const q of found.own) {
    const mine = found.rims.find((r) => at(r, q))!;
    assert.ok(mine.light?.sleep, `roll ${found.seed} (${q.x}, ${q.y}): the edge has a dark stop of its own (its rim, light asleep)`);
    const ro: ReturnType<typeof runOffRims> = found.all.filter((r) => at(r, q));
    assert.equal(ro.length, 1, `roll ${found.seed} (${q.x}, ${q.y}): its run off is judged once: a stop for the sleeping rim it meets (${JSON.stringify(found.all.map((r) => [r.x, r.y, r.dir]))})`);
    assert.ok(ro[0].runOff && ro[0].land.y > q.y && ro[0].light !== mine.light, `roll ${found.seed} (${q.x}, ${q.y}): it waits for the light of the rim the run meets, not its own`);
    assert.ok(ro[0].light?.sleep, `roll ${found.seed} (${q.x}, ${q.y}): the rim the run meets is asleep`);
  }
}));

/** a put-back across a rim (ENG-DARK box 22, the lead's ruling: a measurement fix, a teleport is no crossing): expert Normal 25 of c15's
 *  3-1 x40 stood on 648-885 at x 800 (stuck 'in a dip 281 px deep'); the rescue put him 261 px under it at x 218 and the next frame,
 *  in the air there, RimWatch counted the rim at x 648 gone over with its landing dark. The pass, on a real sleeping rim: on its piece
 *  30 px in, then put 260 px under it and 200 px past its end, in the air */
function putAcross(put: boolean) {
  const r = new RealPlay(DRAFT, 1, draftCfg());
  const rim = darkRims(r.stage).find((q) => q.light?.sleep);
  assert.ok(rim, 'a dark rim with a sleeping light on the real row');
  const watch = new RimWatch([rim!]);
  const dark = () => undefined;
  watch.step(10, { x: rim!.x - rim!.dir * 30, y: rim!.y, grounded: true }, dark);
  if (put) watch.put();
  watch.step(10.1, { x: rim!.x + rim!.dir * 200, y: rim!.y + 260, grounded: false }, dark);
  return watch.crossings;
}

test("RimWatch: a put-back (a rescue) from a rim's piece to past its end is no crossing: the watch starts again where he is put (GREEN; planted: put() a no-op)", () => {
  assert.deepEqual(putAcross(true), [], 'a put-back across the rim is no going over');
});

test("RimWatch without the put-back (the old watch): the same put across the rim counts it gone over, its landing dark (RED)", () => {
  const c = putAcross(false);
  assert.equal(c.length, 1, 'the old watch counted the put-back as a crossing');
  assert.deepEqual(litAhead(c, 'normal').length, 1, "'lit 1 s ahead' named it");
});

/** R-165.603 (the lead, ENG-DARKW box 3): a descent laid as BRICKS, each section with its own darkEnds, so its dark comes in boxes that
 *  touch or overlap. Hand-built: an entry floor in the light, then three pieces stepping down (each starts under the one above's end,
 *  so a step off lands on it), the first in brick 1's box, the other two in brick 2's; the boxes touch at brick 1's far end (`touch`)
 *  or stand 10 px apart; both laid by the brick's own emitters (DARK_EMIT) on ONE sink, in order */
function bricks(touch: boolean) {
  const piece = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 40, type: 'solid' }) as unknown as Platform;
  const entry = piece(1, 0, 1000, 400), p1 = piece(2, 360, 1100, 400), p2 = piece(3, 740, 1250, 400), p3 = piece(4, 1120, 1400, 420);
  const out = { platforms: [entry, p1, p2, p3], zones: [] as Zone[], extras: {}, enemies: [], collectibles: [], proto: {} } as unknown as StageSink;
  const at = (x: number, y: number) => ({ x, y }) as never;
  DARK_EMIT.darkFrom(at(420, 1100), undefined as never, out);
  DARK_EMIT.darkToGlow(at(touch ? 790 : 780, 1100), undefined as never, out);
  DARK_EMIT.darkFrom(at(touch ? 790 : 800, 1250), undefined as never, out);
  DARK_EMIT.darkToGlow(at(1560, 1400), undefined as never, out);
  const darks = out.zones.filter((z) => z.kind === 'dark');
  const lights = darks.flatMap((z) => z.lights ?? []);
  const over = (q: Platform) => lights.filter((l) => l.x >= q.x && l.x <= q.x + q.width);
  // (the mouth: the step off the entry floor lands on p1, so the light over p1's step-off landing (on p2) is lit; deep: the light over
  //  p3, where a step off p2's far rim comes down, inside the descent: a stop on p2 wakes it)
  return { darks, mouth: over(p2), deep: over(p3) };
}

test("a dark laid in touching bricks is ONE dark: only the true cave mouth is lit; the landing past the second brick's first piece sleeps until a stop wakes it, and the one zone covers both bricks (R-165.603, RED on f6c18672)", () => {
  const { darks, mouth, deep } = bricks(true);
  assert.ok(mouth.length >= 1 && mouth.every((l) => !l.sleep), `the cave mouth is lit (${JSON.stringify(mouth)})`);
  assert.ok(deep.length >= 1, 'a light over the deepest landing');
  assert.ok(deep.every((l) => l.sleep), `the deep landing's light sleeps: the second brick is no cave mouth (${JSON.stringify(deep)})`);
  assert.equal(darks.length, 1, `one dark zone for the touching bricks (${darks.map((z) => `${z.x0}-${z.x1}`).join(', ')})`);
  assert.ok(darks[0].x0 <= 420 && darks[0].x1 >= 1560, `the zone covers both bricks (${darks[0].x0}-${darks[0].x1})`);
});

test("bricks apart stay two darks (the control): 10 px of light between them, the second brick's first piece is reached from outside it, its own cave mouth, lit (GREEN on f6c18672)", () => {
  const { darks, mouth, deep } = bricks(false);
  assert.equal(darks.length, 2, 'two darks');
  assert.ok(mouth.every((l) => !l.sleep) && deep.length >= 1 && deep.every((l) => !l.sleep), `both mouths lit (${JSON.stringify({ mouth, deep })})`);
});
