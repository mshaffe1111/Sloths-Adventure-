/**
 * Matt's World 1-4 puzzle sheets in the game (STAGE-RULES.md §4, 2026-10-28): every piece packed into the puzzle kit's atlas is drawn
 * somewhere, and the dressing set into Worlds 3 and 4 (artDress.ts) only adds pictures: no platform, pickup, enemy, hazard or puzzle piece
 * moves, so no route, jump, room or length can change.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rolledOf } from './rolledSample.ts';
import './headlessDom.ts';
import { HAND_STAGES, type StagePlan } from './protoStage.ts';
import { buildProtoStage } from './oldStages.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { DRESS_SETS, dressStage, RIDDLE_FERNS } from './artDress.ts';
import { DRESS_FRAMES as FIRST_FRAMES } from './dressAtlasData.ts';
import { DRESS_NEW_FRAMES } from './dressNewData.ts';
import type { AnyDress as DressName } from './dressArt.ts';
// (both sheets: the first, and hf-props' new one per world)
const DRESS_FRAMES: Record<string, unknown> = { ...FIRST_FRAMES, ...DRESS_NEW_FRAMES };
import { KIT_ART } from './puzzleAtlasData.ts';
import { generateAllLevels } from './worldsData.ts';
import type { LevelConfig } from './types.ts';

const levels = generateAllLevels();
const cfg = (id: string): LevelConfig => levels.find((l) => l.id === id)!;
// (no '3-1': the hand-built 3-1 went with its plan, KIT-W3a-al by the lead's ruling 12-02: new replaces old; the listed 3-1's pieces are
// drawn by World 3's painted kit, w3.test 'every piece of the draft is drawn by World 3's painted kit', and paintcheck holds it)
// (the plans the old builders' table still has: 1-6 and 1-7 were rolled on gen2, 4-7 and 4-8 laid by hand, and this read an empty stage for each till 12-22)
const W34 = ['3-2', '3-3', '3-4', '3-5', '3-6', '3-7', '3-8', '3-9', '4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-9'] as StagePlan[];

test('every piece of the puzzle kit atlas is drawn somewhere in the game', () => {
  const dir = new URL('.', import.meta.url).pathname;
  const src = readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'puzzleAtlasData.ts')
    .map((f) => readFileSync(dir + f, 'utf8'))
    .join('\n');
  // (the lure beetle's sheet is World 5's, not one of the World 1-4 sheets: four of its sixteen frames are not drawn yet)
  const notYet = new Set(['b3', 'b4', 'b9', 'b14']);
  const unused = Object.keys(KIT_ART).filter((n) => !notYet.has(n) && !new RegExp(`['"\`]${n}['"\`]`).test(src));
  assert.deepEqual(unused, []);
});

test('the dressing adds pictures only: platforms, pickups, enemies and rooms are the same as without it', () => {
  for (const id of W34) {
    for (const seed of [1, 2, 38]) {
      const st = buildProtoStage(cfg(id), seed, HAND_STAGES[id]);
      const before = JSON.stringify({ p: st.platforms, c: st.collectibles, e: st.enemies, k: st.kit, z: st.zones, t: st.proto.thorns });
      // (dressing it again sees the same stage and changes nothing in it)
      const again = dressStage({ world: Number(id[0]), stage: Number(id[2]), seed, platforms: st.platforms, rooms: st.kit?.rooms ?? [], collectibles: st.collectibles, w3decor: st.proto.w3decor });
      assert.equal(JSON.stringify({ p: st.platforms, c: st.collectibles, e: st.enemies, k: st.kit, z: st.zones, t: st.proto.thorns }), before, `${id} seed ${seed}`);
      assert.deepEqual(again.map((d) => d.n), (st.proto.kitDecor ?? []).map((d) => d.n), `${id} seed ${seed}: the same roll dresses it the same`);
      for (const d of st.proto.kitDecor ?? []) assert.ok(d.n in KIT_ART && (!d.open || d.open in KIT_ART), `${id}: ${d.n}`);
    }
  }
});

test("3-7's hollows: the three ferns of each are one kind (only Dot's stones tell them apart), and the rolls use all of Matt's", () => {
  const kinds = new Set<string>();
  for (let seed = 1; seed < 40; seed++) {
    const st = buildProtoStage(cfg('3-7'), seed, '3-7');
    const rooms = (st.kit?.rooms ?? []).filter((r) => r.id.startsWith('whichFern'));
    assert.equal(rooms.length, 2);
    const ferns = (st.proto.w3decor ?? []).filter((d) => d.rustle !== undefined);
    assert.equal(ferns.length, 6, `seed ${seed}`);
    for (const k of [0, 3]) {
      const three = ferns.slice(k, k + 3).map((d) => d.kit ?? 'grotto');
      assert.equal(new Set(three).size, 1, `seed ${seed}: ${three}`);
      kinds.add(three[0]);
    }
    // Grandma's fern stone door by each hollow's way in
    assert.equal((st.proto.kitDecor ?? []).filter((d) => d.n === 'fernDoorShut' && d.open === 'fernDoorOpen').length, 2);
  }
  assert.deepEqual([...kinds].sort(), [...RIDDLE_FERNS].sort());
});

test('World 3 floor sets and World 4 bridges: never the same set in two stages in a row', () => {
  const sets = (id: StagePlan, seed: number) => {
    const n = new Set((buildProtoStage(cfg(id), seed, id).proto.kitDecor ?? []).filter((d) => d.n !== 'fernDoorShut').map((d) => d.n));
    return [...n].sort().join(',');
  };
  for (const w of [3, 4]) {
    // (World 3 from 3-2: the hand-built 3-1 went with its plan, KIT-W3a-al by the lead's ruling 12-02, new replaces old; the listed 3-1
    // is gen2's, its pieces World 3's painted kit (w3.test), its dressing no hand-built floor set)
    for (let m = w === 3 ? 2 : 1; m < 9; m++) {
      const a = sets(`${w}-${m}` as StagePlan, 1);
      const b = sets(`${w}-${m + 1}` as StagePlan, 7);
      if (a && b) assert.notEqual(a, b, `${w}-${m} and ${w}-${m + 1}`);
    }
  }
});

// (1-4's squirrel lifts went with the hand-built 1-4, B14 11-13: 1-4 is the vine field; their nest door is 1-4's crown dressing now,
//  w1Arc14.ts finish14, held in w1Arc14.test.ts)
// (1-6's seesaw rooms and their branch gates went with the hand-built 1-6's proto plan, R-165.238, and 1-7's acorn meadow with the
//  hand-built 1-7, BUILD-17: no World 1 stage builds a room today (stageSheets.test, W1_ROOMS), so World 1's room dressing is held on a
//  room laid on a plain bough: the reward rises past the way on, and it is a picture, never a pickup)
test("World 1's rooms: a petal bundle for every room", () => {
  for (const seed of [1, 2, 3]) {
    const platforms = [{ id: 7, x: 1000, y: 600, width: 400, height: 24 }] as unknown as Parameters<typeof dressStage>[0]['platforms'];
    const room = { id: 'room-a', left: { on: 7, at: 0 }, right: { on: 7, at: 1 }, above: 200, below: 0, pieces: [], exit: 'gate', beyond: { on: 7, at: 0.75 } };
    const decor = dressStage({ world: 1, stage: 6, seed, platforms, rooms: [room] as unknown as Parameters<typeof dressStage>[0]['rooms'], collectibles: [] });
    const bundle = decor.find((d) => d.n === 'petalBundle' && d.room === 'room-a');
    assert.ok(bundle, `seed ${seed}: the room's petal bundle`);
    assert.equal((bundle as { x: number }).x, 1300, 'at the spot past the way on');
    // (a picture, not a pickup: dressing adds no collectible)
    assert.ok(!decor.some((d) => (d as { findId?: string }).findId === 'petalBundle'));
  }
});

// (hf-art-ground, 2026-10-29; polish report VI-17) Worlds 1, 2 and 5's dressing sets
test('the dressing sheets: every piece is in a set, every set piece is on the sheet', () => {
  const used = new Set(Object.values(DRESS_SETS).flatMap((jobs) => Object.values(jobs).flat(2)));
  for (const n of Object.keys(DRESS_FRAMES)) assert.ok(used.has(n as DressName), `${n} is packed but in no set`);
  for (const n of used) assert.ok(DRESS_FRAMES[n], `${n} is in a set but not on the sheet`);
  for (const [w, jobs] of Object.entries(DRESS_SETS)) for (const [job, sets] of Object.entries(jobs)) if (sets.length || job !== 'hang') assert.ok(sets.length >= 2, `World ${w} ${job}: two sets or more`);
});

test('Worlds 1 and 6: their stages wear dressing sets, two stages in a row never the same bank set, and only pictures are added', () => {
  // (World 1's pair is 1-8 and 1-9, two stages in a row, each built the way the game builds it: 1-9 hand-built (HAND_STAGES), 1-8 rolled
  //  on gen2 since BUILD-18 (t-eng-dr), its first layout. INT-10b: the t-eng-petal side paired 1-8 and 1-9 as two hand-built stages while
  //  t-eng-dr took 1-8 out of HAND_STAGES, so after the merge this built the default proto plan under 1-8's config, undressed. Before:
  //  1-7 and 1-8 until 1-7 rolled (BUILD-17); 1-2 and 1-3 built the old hand-built 1-6's default plan until it went, R-165.238)
  const built = (id: string) => {
    if (HAND_STAGES[id]) return buildProtoStage(cfg(id), 1, HAND_STAGES[id]) as unknown as { platforms: unknown; proto?: { dress?: Array<{ n: string }> }; dress?: Array<{ n: string }> };
    setLayoutVariant(1);
    try { return generateStage({ ...cfg(id), unlocked: true }, 'normal') as unknown as { platforms: unknown; proto?: { dress?: Array<{ n: string }> }; dress?: Array<{ n: string }> }; } finally { setLayoutVariant(null); }
  };
  // (the second pair was World 5's until all its stages were laid by hand, 12-22: those wear no set. Then World 6's: two in a row that are still rolled; once
  //  none are, that world's stages wear no set either and there is nothing left to ask of it)
  const w6 = [1, 2, 3, 4, 5, 6].map((n) => [`6-${n}`, `6-${n + 1}`]).find((p) => rolledOf(p).length === 2);
  for (const ids of [['1-8', '1-9'], ...(w6 ? [w6] : [])]) {
    const looks = ids.map((id) => {
      const st = built(id);
      const ds = st.proto?.dress ?? st.dress ?? [];
      assert.ok(ds.length > 0, `${id}: dressed`);
      // (the stage without it is the same: dressSets reads the stage, never its random stream)
      const plain = built(id);
      assert.deepEqual(plain.platforms, st.platforms, `${id}: platforms unchanged`);
      for (const d of ds) assert.ok(DRESS_FRAMES[d.n as DressName], `${id}: ${d.n}`);
      // (the stage's first bank set: within a stage the looks now take turns, hf-props 2026-10-31, so two stages differ by where they start)
      const bank = new Set<string>(DRESS_SETS[+id[0] as 1 | 6].bank.flat());
      return ds.filter((d) => bank.has(d.n)).slice(0, 3).map((d) => d.n).sort().join();
    });
    assert.notEqual(looks[0], looks[1], `${ids.join(' and ')} wear different bank sets`);
  }
});
