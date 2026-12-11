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
  assert.equal(walkUnderSlotsAll(st).length, 2, '4-1 layout 1 has two known slots');
  assert.ok(!validateStage(st).errors.some((e) => e.includes('walk-under slot')), 'known: not refused');
  assert.equal(walkUnderSlots(st, new Set()).length, 2, 'unlisted: refused');
});

test('the known list: exactly the live slots (layouts 1-16, as the release lock builds them, both settings); a listed slot that is gone fails as FIXED, still listed; never 3-6, 3-7 or 3-8', () => {
  const ids = (KNOWN.known as Array<{ id: string }>).map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length, 'no entry twice');
  assert.deepEqual([...SLOT_KNOWN].sort(), [...ids].sort());
  for (const id of ids) assert.ok(!/^3-[678]\|/.test(id), `${id}: 3-6, 3-7 and 3-8 must never be on the known list`);
  const found = new Set<string>();
  for (const c of generateAllLevels().filter((q) => !q.secret)) for (const s of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
    setLayoutVariant(v);
    try {
      const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      for (const q of walkUnderSlotsAll(st)) found.add(q.id);
    } finally { setLayoutVariant(null); }
  }
  const fixed = ids.filter((id) => !found.has(id));
  const added = [...found].filter((id) => !SLOT_KNOWN.has(id));
  assert.deepEqual(fixed, [], `FIXED, still listed (take them off walkUnderSlot.known.json): ${fixed.join('; ')}`);
  assert.deepEqual(added, [], `NEW walk-under slots on live stages: ${added.join('; ')}`);
});
