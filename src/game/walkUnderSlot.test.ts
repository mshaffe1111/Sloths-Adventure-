/**
 * WALK-UNDER SLOTS (ENG-SLOT, the lead 12-11; levelCheck.ts walkUnderSlots): a solid shelf too shallow to be his wall (under WALL_H)
 * whose bottom is level with a floor running up to its side, nothing under it: he walks out under it and falls. 3-7's roof walk at
 * 09c55760f (shelves 40 thick, ditches 40 deep) had twelve; the toy below copies it. The live ones found the day the rule landed are in
 * walkUnderSlot.known.json, which only shrinks.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLOT_KNOWN, validateStage, walkUnderSlots, walkUnderSlotsAll } from './levelCheck.ts';
import { WALL_H } from './physics.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { easyStage } from './easyMode.ts';
import { withGoals } from './goals.ts';
import KNOWN from './walkUnderSlot.known.json' with { type: 'json' };

let pid = 1;
const P = (x0: number, x1: number, y: number, height: number): Platform => ({ id: pid++, x: x0, y, width: x1 - x0, height, type: 'solid' } as Platform);
const stageOf = (id: string, platforms: Platform[]) => ({ config: { id }, platforms } as unknown as GeneratedStage);

/** 3-7's roof walk at 09c55760f (level37 THIN 40, DITCH.deep 40): seven dark shelves cut by six ditches 80 wide, their floors 40 down */
const SHELVES = [[524, 1660], [1740, 2660], [2740, 3660], [3740, 5160], [5240, 5860], [5940, 7160], [7240, 7900]] as const;
const roof = (deep: number) => {
  // (the shelves' bottoms stay level with the ditch floors' top, 890, however deep: only the depth changes)
  const plats = SHELVES.map(([a, b]) => P(a, b, 890 - deep, deep));
  for (let i = 0; i < SHELVES.length - 1; i++) plats.push(P(SHELVES[i][1], SHELVES[i + 1][0], 890, 40));
  return stageOf('toy-roof', plats);
};

test('3-7\'s roof walk (shelves 40 deep, ditches 40 deep) is RED with exactly its 12 slots: every ditch, both ways', () => {
  const got = walkUnderSlotsAll(roof(40)).map((q) => q.id.split('|').slice(1, 3).join(' '));
  const want = SHELVES.slice(0, -1).flatMap(([, end], i) => [`x${end} left`, `x${SHELVES[i + 1][0]} right`]);
  assert.deepEqual(got.sort(), want.sort());
  assert.equal(walkUnderSlots(roof(40)).length, 12);
  assert.match(walkUnderSlots(roof(40))[0], /^toy-roof: walk-under slot at x=\d+: walking (left|right) on the floor x\d+-\d+ y890, he passes under the shelf x\d+-\d+ y850 \(40 deep, no wall under 50\) and falls$/);
});

test('the same roof with shelves 80 deep (or anything WALL_H and over) is green: the shelf is his wall, he stops in the ditch', () => {
  assert.equal(WALL_H, 50);
  assert.deepEqual(walkUnderSlots(roof(80)), []);
  assert.deepEqual(walkUnderSlots(roof(WALL_H)), []);
  assert.equal(walkUnderSlots(roof(WALL_H - 1)).length, 12, 'one under the wall height is a slot again');
});

test('a short block over a short gap is walked across (SLOT.walk 60, measured): green at 60, a slot at 70', () => {
  const at = (gap: number) => walkUnderSlots(stageOf('toy-gap', [P(0, 500, 836, 24), P(500, 500 + gap, 812, 24), P(500 + gap, 900, 836, 24)]));
  assert.deepEqual(at(54), [], '1-1 layout 4\'s own: 54 over 54, walked across in RealPlay');
  assert.deepEqual(at(60), []);
  assert.equal(at(70).length, 2, 'both ways');
});

test('a shallow shelf capping a taller column is the column\'s top: the column walls him at the joint (World 8\'s step columns)', () => {
  const floor = P(4364, 4515, 518, 160), cap = P(4515, 4600, 496, 24), column = P(4515, 4600, 504, 246);
  assert.deepEqual(walkUnderSlots(stageOf('8-2', [floor, cap, column])), []);
  assert.equal(walkUnderSlots(stageOf('8-2', [floor, cap])).length, 1, 'planted: the column taken away, a slot');
});

test('1-3\'s 25 px bump (a copy, as laid): the floor runs on under it at the same height, so he walks on and never falls: green; without that floor it is a slot', () => {
  // (1-3 layout 1, x 2984-3915: the floor in pieces, a bump 25 deep standing on the piece under it)
  const floor = [P(2984, 3223, 628, 152), P(3223, 3377, 628, 152), P(3377, 3530, 628, 152), P(3530, 3682, 628, 152), P(3682, 3915, 628, 152)];
  const bump = P(3377, 3530, 603, 25);
  assert.deepEqual(walkUnderSlots(stageOf('1-3', [...floor, bump])), []);
  // (planted: the piece under the bump taken away, it is a slot both ways)
  assert.equal(walkUnderSlots(stageOf('1-3', [...floor.filter((p) => p.x !== 3377), bump])).length, 2);
});

test('validateStage carries the slot errors (once, from its top call); a known live slot is not refused, an unlisted one is', () => {
  setLayoutVariant(1);
  const c = generateAllLevels().find((q) => q.id === '4-1')!;
  const st = withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  // (ENG-FALL, the lead 12-11: 4-1 layout 1's two live slots are fixed where they were made (protoStage closeGap): none now, none refused)
  assert.equal(walkUnderSlotsAll(st).length, 0, '4-1 layout 1: its two slots fixed (ENG-FALL)');
  assert.ok(!validateStage(st).errors.some((e) => e.includes('walk-under slot')), 'fixed: nothing refused');
  // (planted: a shelf laid with its bottom level with a plank's top, at its end, nothing past it: refused unlisted, passed when listed.
  //  On World 4's old climb builder's 24 px planks, found BY PROPERTY: the first World 4 stage whose layout 1 has no slot and a 24 px
  //  plank with room past its end (4-1 became a direct level, DIRECT-41, then 4-6, DIRECT-46: neither lays one); none is a failure)
  const end = (p: Platform) => p.x + p.width;
  const roomy = (st: ReturnType<typeof generateStage>) => st.platforms.find((p) => p.height === 24 && p.type === 'solid' && !st.platforms.some((q) => q !== p && q.x < end(p) + 300 && q.x + q.width > end(p) && Math.abs(q.y - p.y) < 160));
  let st6: ReturnType<typeof generateStage> | undefined;
  let plank: Platform | undefined;
  setLayoutVariant(1);
  try {
    for (const l of generateAllLevels().filter((q) => q.worldIndex === 4 && !q.secret)) {
      const st = withGoals(generateStage({ ...l, unlocked: true }, 'normal'));
      const pl = walkUnderSlotsAll(st).length === 0 ? roomy(st) : undefined;
      if (pl) { st6 = st; plank = pl; break; }
    }
  } finally {
    setLayoutVariant(null);
  }
  if (!st6 || !plank) throw new Error('no World 4 stage on layout 1 lays a 24 px plank with room past its end and no slot: the planting has nowhere to go');
  assert.ok(plank, 'a plank with room past its end');
  const planted = { ...st6, platforms: [...st6.platforms, { id: 99999, x: end(plank), y: plank.y - 24, width: 200, height: 24, type: 'solid' as const, style: 'branch' as const }] };
  const ids = walkUnderSlotsAll(planted).map((q) => q.id);
  assert.equal(ids.length, 1, 'the planted slot is found');
  assert.equal(validateStage(planted).errors.filter((e) => e.includes('walk-under slot')).length, 1, 'unlisted: refused (validateStage)');
  assert.equal(walkUnderSlots(planted, new Set(ids)).length, 0, 'known: not refused');
});

test('the known list: exact on layouts 1-2 of every live stage (a NEW slot and a listed one gone both fail); never 3-6, 3-7 or 3-8. Layouts 1-16: tools/engine/slotcheck.ts (CI)', () => {
  const known = KNOWN.known as Array<{ id: string; layouts: string[] }>;
  const ids = known.map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length, 'no entry twice');
  assert.deepEqual([...SLOT_KNOWN].sort(), [...ids].sort());
  for (const id of ids) assert.ok(!/^3-[678]\|/.test(id), `${id}: 3-6, 3-7 and 3-8 must never be on the known list`);
  const found = new Set<string>();
  for (const c of generateAllLevels().filter((q) => !q.secret)) for (const s of ['normal', 'easy'] as const) for (let v = 1; v <= 2; v++) {
    setLayoutVariant(v);
    try {
      const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      for (const q of walkUnderSlotsAll(st)) found.add(`${q.id} ${s} L${v}`);
    } finally { setLayoutVariant(null); }
  }
  const want = new Set(known.flatMap((k) => k.layouts.filter((l) => /L[12]$/.test(l)).map((l) => `${k.id} ${l}`)));
  const fixed = [...want].filter((k) => !found.has(k));
  const added = [...found].filter((k) => !want.has(k));
  assert.deepEqual(fixed, [], `FIXED, still listed (take them off walkUnderSlot.known.json): ${fixed.join('; ')}`);
  assert.deepEqual(added, [], `NEW walk-under slots on live stages: ${added.join('; ')}`);
});
