import { leansOnFirst } from './firstKit.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGE_DRAWS, W1_ROOMS, W3_CAP_STAGES, W4_FALL_STAGES, everyStage, genFoes, stageSheets } from './stageSheets.ts';
import { levelConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HAND_STAGES, type ProtoExtras } from './protoStage.ts';
import { buildProtoStage } from './oldStages.ts';
import { buildW2Stage, W2_STAGES } from './w2Stages.ts';
import { generateAllLevels } from './worldsData.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID, dotStageConfig } from './extraStages.ts';
import { generateStage, listedRoll, setLayoutVariant } from './stageGenerator.ts';
import { drawsCapsSheet, stageDrawKeys } from './stageDrawKeys.ts';
import { SPRITES } from './spriteSheets.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { isGen2Stage } from './gen2/game.ts';
import { farness, type SpireSpec } from './spire/spire.ts';
import { whenSheetsReady, warmSheets, trackAtlas, releaseWorldArt, enterWorld, sheetReady } from './atlasLoader.ts';

const on = { hand: true, paint: true, ctest: false };
const levels = generateAllLevels();
const lvl = (id: string) => levels.find((l) => l.id === id)!;

test('4-2 gets World 4 ready: both kit sheets, the World 4 props, nothing else', () => {
  // (ENG-W6MUD 12-25, the lead's word: 'dress:4' out of this list, for the direct levels lay no dressing and no longer load it; dressLoad.test.ts holds the rule, stricter)
  // (DIRECT-63 12-25, the lead's word: 'kit-pieces' out of this list and of 3-3's: no World 4 level draws a puzzle piece, and only three of World 3's do; kitUse.test.ts holds the rule)
  assert.deepEqual(stageSheets(lvl('4-2'), on), ['kit:4', 'w4-props', 'perch', 'stage-art', 'gate:4', 'pit-water:4']);
  // (a World 4 stage with falls, found by the property, never by its id: the old 4-3 was pinned here, DIRECT-43)
  const falls = [...W4_FALL_STAGES].sort()[0];
  assert.ok(falls, 'a World 4 stage has falls');
  assert.deepEqual(stageSheets(lvl(falls), on).slice(0, 3), ['kit:4', 'w4-props', 'w4-falls'], falls);
});

test('every hand-built World 3 stage gets the World 3 props and kit; 3-3 (the direct level, direct/level33.ts) its painted walking giant (giantArt.ts: its body, legs, prints, ring and wall) and its painted threads (humArt.ts) and no creature sheet: its frogs are drawn in code', () => {
  for (let m = 1; m <= 10; m++) {
    const s = stageSheets(lvl(`3-${m}`), on);
    assert.deepEqual(s.slice(0, 2), ['kit:3', 'w3-props'], `3-${m}`);
  }
  // (ENG-W6MUD 12-25, the lead's word: 'dress:3' out of this list, for the direct levels lay no dressing and no longer load it; dressLoad.test.ts holds the rule, stricter)
  assert.deepEqual(stageSheets(lvl('3-3'), on).slice(2), ['giant', 'hum-thread', 'water-signs', 'perch', ...everyStage(3)]);
});

test('every stage but Dot\'s flight gets the painted checkpoint, pickups and finds sheet, its world\'s gate, and Worlds 1, 3, 4 and 5 their pit water (hf-art-stage)', () => {
  for (const l of levels) {
    if (l.id === DOT_STAGE_ID) continue;
    const s = stageSheets(l, on);
    assert.ok(s.includes('stage-art'), l.id);
    assert.ok(s.includes(`gate:${Math.min(10, l.worldIndex)}`), l.id);
    assert.equal(s.includes(`pit-water:${l.worldIndex}`), [1, 3, 4, 5].includes(l.worldIndex), l.id);
  }
  assert.deepEqual(everyStage(2), ['stage-art', 'gate:2']);
  assert.deepEqual(everyStage(6), ['stage-art', 'gate:6']);
});

test("Dot's flight gets her own sheets only (it draws no platforms)", () => {
  assert.deepEqual(stageSheets(dotStageConfig(), on), ['dot']);
});

test('a boss lair and a generated stage get only what they draw', () => {
  // a boss lair draws no painted platforms and is not hand-built: its boss's minions and Dot's perch
  // (ENG-W6HERD 12-30: 3-10 stood here, the old Prowler's lair. It is a level laid by hand now, direct/level310.ts, so it is held to the World 3 stages' list above; and every lair that is left is held to this one)
  const lairs = levels.filter((l) => l.objectiveType === 'boss_lair' && !DIRECT_LEVELS[l.id] && !HAND_STAGES[l.id] && !isGen2Stage(l));
  assert.ok(lairs.length, 'no old lair is left: this half of the test holds nothing');
  for (const l of lairs) assert.deepEqual(stageSheets(l, on).filter((k) => !k.startsWith('foe:')), ['perch', ...everyStage(l.worldIndex)], l.id);
  // (ENG-W6LIGHTS 12-30: 1-10 stood here as an old lair, with the golden snakes its boss called. It is a level laid by hand now and its guardian calls nobody: World 1's kit, and no creature at all)
  assert.deepEqual(stageSheets(lvl('1-10'), on), ['kit:1', 'perch', ...everyStage(1)]);
  // a generated stage: the kit when painting is on, and every creature its world's generator can place (rolled with the stage)
  // (found by property, not by id: the first stage of a later world the old generator still rolls whole, with its world's own water; none left
  //  THROWS. It was World 5's until 5-6 and 5-8 became direct levels, 12-22: Worlds 8 to 10 now, their painted animals and bad water with it)
  const roll = levels.find((l) => l.worldIndex >= 5 && !l.secret && l.objectiveType !== 'boss_lair' && !HAND_STAGES[l.id] && !DIRECT_LEVELS[l.id] && !isGen2Stage(l) && stageSheets(l, on).includes('bad-water')); // (nor is a level laid by hand rolled: 8-7 is one since 12-25)
  assert.ok(roll, 'no stage is rolled whole by the old generator any more: this part of the test holds nothing');
  const w = roll.worldIndex, foes = genFoes(w).map((f) => `foe:${f}`);
  const rest = ['dress', 'faces810', ...foes, 'bad-water', 'perch', ...everyStage(w)];
  assert.deepEqual(stageSheets(roll, on), [...(leansOnFirst(w) ? ['kit:1'] : []), `kit:${w}`, ...rest]);
  assert.deepEqual(stageSheets(roll, { ...on, paint: false }), rest, 'painting off: the two kits go, nothing else');
  // (and 5-6, hand-made, with no creature on it, asks for none)
  // (ENG-W6MUD 12-25, the lead's word: 'dress' and 'dress:5' out of this list, for the direct levels lay no dressing and no longer load it; dressLoad.test.ts holds the rule, stricter)
  assert.deepEqual(stageSheets(lvl('5-6'), on), ['kit:1', 'kit:5', 'w5-props', 'water-signs', 'perch', ...everyStage(5)]);
  // with the hand-built stages switched off (?proto=0), a hand-built World 3 stage is a generated stage: no World 3 props
  // (ENG-REDS 12-04: this read 3-1, hand-built until 771cfa5ca listed it. The stage is now picked by that property, from the tables: the
  //  first World 3 stage with a hand-built plan that no list rolls)
  const hand3 = levels.find((l) => l.worldIndex === 3 && !l.secret && HAND_STAGES[l.id] && !listedRoll(l));
  assert.ok(hand3, 'World 3 holds no hand-built stage any more: this half of the test goes with the last of them');
  assert.deepEqual(stageSheets(hand3, { ...on, hand: false }).slice(0, 2), ['kit:3', 'foe:goldsnake'], hand3.id);
  // (and a LISTED stage is rolled from its world's kit whatever the switch, stageSheets.ts `listed`: 3-1 asks for the same sheets with
  //  the hand-built stages off as on, World 3's props among them, and none of the old generator's creatures)
  const listed3 = levels.find((l) => l.worldIndex === 3 && !!listedRoll(l));
  assert.ok(listed3, 'World 3 holds no listed stage');
  assert.deepEqual(stageSheets(listed3, { ...on, hand: false }), stageSheets(listed3, on), `${listed3.id}: a listed stage's sheets change with the hand-built switch`);
  assert.deepEqual(stageSheets(listed3, { ...on, hand: false }).slice(0, 2), ['kit:3', 'w3-props'], listed3.id);
  assert.ok(!stageSheets(listed3, { ...on, hand: false }).some((k) => k.startsWith('foe:') && !(STAGE_DRAWS[listed3.id] ?? []).includes(k)), `${listed3.id}: an old-generator creature's sheet`);
});

test('every sheet a built stage draws is in its preload list, for every stage and roll 1-3 (QA 2026-10-29: blank waits at 80, 179, 201 and 650 s)', () => {
  // (the game's stages, as a browser builds them: protoStage.ts protoStageEnabled reads `location`)
  const g = globalThis as { location?: unknown };
  const had = 'location' in g;
  g.location ??= { search: '' };
  const misses: string[] = [];
  // what each hand-built stage draws over its three rolls (STAGE_DRAWS should be just that: no sheet loaded for nothing)
  const drawn = new Map<string, Set<string>>();
  const withFalls = new Set<string>();
  // (World 3's stages that draw from its caps sheet: W3_CAP_STAGES is held to exactly these)
  const withCaps = new Set<string>();
  // (World 1's stages that build puzzle rooms: W1_ROOMS, which asks for the kit's pieces, is held to exactly these)
  const w1Rooms = new Set<string>();
  try {
    for (const l of [...levels, THORNBARK_LEVEL]) {
      const list = new Set(stageSheets(l, on));
      // Dot perches in every stage but her own flight and Meeca's
      if (l.id !== DOT_STAGE_ID && l.id !== MEECA_STAGE_ID && !list.has('perch')) misses.push(`${l.id}: Dot's perch`);
      for (const v of [1, 2, 3]) {
        setLayoutVariant(v);
        // (a listed stage, rolled from its world's kit (stageGenerator.ts listedRoll), is built on both settings as a gen2 stage is)
        for (const d of isGen2Stage(l) || listedRoll(l) ? (['normal', 'easy'] as const) : (['normal'] as const)) {
          const st = generateStage(l, d);
          // (rooms, or kit decor: drawKitDecor draws from the kit's pieces sheet (puzzleArt.ts), 1-4's nest door, INT-10c: the check read rooms alone)
          if (l.worldIndex === 1 && !l.secret && (st.kit?.rooms.length || (st as { proto?: { kitDecor?: unknown[] } }).proto?.kitDecor?.length)) w1Rooms.add(l.id);
          // (what the built stage draws from its own pieces: stageDrawKeys.ts, the one reading the registration check also calls)
          const keys = stageDrawKeys(st);
          for (const k of keys) if (!list.has(k)) misses.push(`${l.id} roll ${v} ${d}: ${k}`);
          // the painted hazards (zoneArt.ts, w4Play.ts): spore mushrooms on World 3's sheet, web bridges on World 5's and web patches on Dot's, 4-3's pool log on the kit, World 4's falls on its sheet
          const hazards = new Set<string>();
          for (const z of st.zones ?? []) {
            if (z.kind === 'spore' && z.emit?.length) hazards.add('w3-props');
            if (z.kind === 'web') hazards.add(z.bridge ? 'w5-props' : 'dot-props');
          }
          if (st.platforms.some((p) => p.art === 'poolLog')) hazards.add('first-kit');
          // (World 4's falls are the painted waterfall set, w4FallsArt.ts; their stand-in lips are on World 4's sheet)
          if ((st as { proto?: ProtoExtras }).proto?.w4?.falls?.length) {
            hazards.add('w4-props');
            hazards.add('w4-falls');
            withFalls.add(l.id);
          }
          // (and a spire's far face draws World 4's painted falls behind the spire, read as engine.ts draws them (renderSpire, engine.ts:10109:
          //  `if (far > 0.02) drawFallBodies(...)`, far = farness(spire, the camera's middle)): a built spire whose far face comes round to the
          //  front somewhere along the stage. 4-9's falls are there, not in a falls row: #794, the lead's ruling 12-21 5:20 PM)
          const sp = (st as { spire?: SpireSpec }).spire;
          if (sp?.far && Array.from({ length: Math.ceil(st.config.levelWidth / 50) + 1 }, (_, i) => i * 50).some((x) => farness(sp, x) > 0.02)) {
            hazards.add('w4-falls');
            withFalls.add(l.id);
          }
          for (const k of hazards) if (!list.has(k)) misses.push(`${l.id} roll ${v} ${d}: ${k} (a painted hazard)`);
          // (World 3's caps sheet, w3CapsArt.ts: a cap over a 'fungus_shelf' piece (protoArt.ts), the snapped trunk top where a down
          //  tower's trunk goes through a floor (engine.ts wayDownTrunks, throughFloor))
          if (l.worldIndex === 3 && !l.secret && drawsCapsSheet(st, levelConfig(l.id).travel)) {
            withCaps.add(l.id);
            if (!list.has('w3-caps')) misses.push(`${l.id} roll ${v} ${d}: w3-caps`);
          }
          // (World 6 on gen2 on asks for its world's whole set, stageSheets.ts: its animals change from roll to roll)
          // (and a listed stage: its row is its preload, stageSheets.ts `built`; 1-7's props2 was never asked for while listed stages
          // took the old generator's whole set, and 1-4's row named sheets its rolls never draw, BUILD-17b)
          if (!l.secret && (HAND_STAGES[l.id] || W2_STAGES[l.id] || (isGen2Stage(l) && l.worldIndex < 6) || listedRoll(l))) {
            const set = drawn.get(l.id) ?? new Set<string>();
            for (const k of keys) set.add(k);
            drawn.set(l.id, set);
          }
        }
      }
    }
  } finally {
    setLayoutVariant(null);
    if (!had) delete g.location;
  }
  assert.deepEqual(misses, []);
  assert.deepEqual([...W1_ROOMS].sort(), [...w1Rooms].sort(), "W1_ROOMS: World 1's stages that build puzzle rooms or draw kit decor");
  // (and the waterfall set is asked for by no stage without falls)
  assert.deepEqual([...W4_FALL_STAGES].sort(), [...withFalls].sort(), 'W4_FALL_STAGES: the stages with falls');
  // (and the caps sheet by no World 3 stage that draws nothing from it, and by every one that does)
  assert.deepEqual([...W3_CAP_STAGES].sort(), [...withCaps].sort(), "W3_CAP_STAGES: World 3's stages that draw a cap or a trunk top");
  for (const l of levels) if (!W3_CAP_STAGES.has(l.id) || l.secret) assert.ok(!stageSheets(l, on).includes('w3-caps'), `${l.id} asks for the caps sheet and draws nothing from it`);
  for (const [id, set] of drawn) assert.deepEqual([...(STAGE_DRAWS[id] ?? [])].sort(), [...set].sort(), `${id}: STAGE_DRAWS lists more than it draws`);
  // every creature named has painted-pose sheets the preload knows how to ask for
  for (const keys of [...Object.values(STAGE_DRAWS), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((w) => genFoes(w).map((f) => `foe:${f}`))]) {
    for (const k of keys) if (k.startsWith('foe:')) assert.ok(SPRITES[k.slice(4)], k);
  }
});

/** just enough of an <img> for trackAtlas */
const fakeImage = () => ({ onload: null as null | (() => void), onerror: null as null | (() => void), src: '', naturalWidth: 2048, naturalHeight: 1024 }) as unknown as HTMLImageElement;

test('a stage waits for its sheets, then each is drawn once at its own size into a corner', async () => {
  releaseWorldArt();
  enterWorld(4);
  const img = fakeImage();
  trackAtlas(img, 'w4-props.webp', () => {}, () => {}, () => {});
  const wait = whenSheetsReady(['w4-props.webp', 'never-asked.webp'], 5000);
  assert.equal(sheetReady('w4-props.webp'), false);
  img.onload!.call(img, {} as Event); // (no decode() on the fake: ready at once)
  assert.equal(await wait, 1);
  const draws: number[][] = [];
  const clears: number[][] = [];
  const ctx = { drawImage: (...a: unknown[]) => draws.push(a.slice(1) as number[]), clearRect: (...a: number[]) => clears.push(a) } as unknown as CanvasRenderingContext2D;
  assert.equal(warmSheets(['w4-props.webp'], ctx), 1);
  assert.deepEqual(draws, [[0, 0, 4, 4, 0, 0, 4, 4]], '1:1, a few pixels');
  assert.deepEqual(clears, [[0, 0, 4, 4]]);
  assert.equal(warmSheets(['w4-props.webp'], ctx), 0, 'only the first time');
  // let go with its world: no longer counted as ready
  enterWorld(5);
  assert.equal(sheetReady('w4-props.webp'), false);
});

test('waiting gives up after its time', async () => {
  releaseWorldArt();
  trackAtlas(fakeImage(), 'slow.webp', () => {}, () => {}, () => {});
  const t0 = Date.now();
  assert.equal(await whenSheetsReady(['slow.webp'], 60), 0);
  assert.ok(Date.now() - t0 < 1000);
  releaseWorldArt();
});

// ENG-38B follow-up (3): the grotto's sheet (hum-grotto, 10-46 MB) only for a 'grotto' backdrop; a 'shaft' backdrop (3-8's, beadRoomArt.ts,
// baked when the backdrop piece starts) keys nothing: a stage with only a shaft backdrop is never sent to preload the grotto
test("a 'shaft' backdrop keys no hum-grotto sheet; a 'grotto' backdrop still does", async () => {
  const { buildThreadFixtureStage, threadFixtureLevel } = await import('./threadFixtureStage.ts');
  const st = buildThreadFixtureStage(threadFixtureLevel('3-82'), 'normal');
  assert.deepEqual(st.backdrops?.map((b) => b.kind), ['shaft'], 'the shaft hall stands one shaft backdrop');
  assert.ok(!stageDrawKeys(st).includes('hum-grotto'), `the shaft hall keys no grotto sheet (${stageDrawKeys(st).join(', ')})`);
  const withGrotto = { ...st, backdrops: [...(st.backdrops ?? []), { kind: 'grotto' as const, x: 900, floor: 1800 }] };
  assert.ok(stageDrawKeys(withGrotto).includes('hum-grotto'), 'a grotto backdrop keys its sheet');
});
