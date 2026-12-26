/** THE LEVEL CHECK WALKS BOTH WORLDS OF 8-2 (dreamCheck.ts; DIRECT-65, 12-25): green as it is laid, and red, by name, for each thing that would leave somebody stuck. The general check took it for one world and found no way to the door */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { DreamLaid } from './dream.ts';
import { validateStage } from './levelCheck.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import type { Collectible, Platform } from './types.ts';
import { generateAllLevels } from './worldsData.ts';
import { WALK_AT } from './direct/level82.ts';

const cfg = generateAllLevels().find((q) => q.id === '8-2')!, laid = (s: 'normal' | 'easy' = 'normal') => generateStage(cfg, s) as GeneratedStage & { dream: DreamLaid }, faults = (st: GeneratedStage) => validateStage(st).errors;
const without = (k: number) => { const st = laid(); return { ...st, dream: { ...st.dream, blooms: st.dream.blooms.map((q, i) => (i === k ? { ...q, y: -9000 } : q)) } }; };

test('as it is laid, on both settings: from every floor of both worlds there is a way to the door, and he comes to every petal, every flag and the bell', () => {
  for (const s of ['normal', 'easy'] as const) { const st = laid(s), r = validateStage(st); assert.deepEqual(r.errors, [], s); const door = st.platforms.find((p) => st.exitTotemX > p.x && st.exitTotemX < p.x + p.width && Math.abs(p.y - st.exitTotemY) < 6)!; assert.ok(r.reachableIds.includes(door.id)); }
});
test('take away a flower with no way round it, and it is red: he does not come to the door, or a floor has no way on', () => {
  for (const k of [0, 1, 6, 8, 10, 11, 12, 13, 14, 15, 16, 17, 23, 24]) assert.ok(faults(without(k)).some((e) => /^exit platform/.test(e)), `flower ${k}`);
  for (const k of [3, 9, 19]) assert.ok(faults(without(k)).some((e) => /there is no way on from floor/.test(e)), `flower ${k}`);
  // (where two ways go, one is enough)
  for (const k of [4, 5]) assert.deepEqual(faults(without(k)), [], `flower ${k}`);
});
test('without the tapir there is no way: its back is a step', () => { const st = laid(); assert.ok(faults({ ...st, dream: { ...st.dream, tapirId: null } }).some((e) => /^exit platform/.test(e))); });
test('without his own eyelid nobody wakes up, and without a bough of the tree nobody gets up it', () => {
  const st = laid(), drop = (id: number) => faults({ ...st, platforms: st.platforms.filter((p) => p.id !== id) });
  assert.ok(drop(st.dream.lidId!).some((e) => /^exit platform/.test(e)));
  for (const id of st.dream.ids.dream.filter((i) => { const p = st.platforms.find((q) => q.id === i)!; return p.x > WALK_AT[1] + 155 && p.x < WALK_AT[1] + 555; })) assert.ok(drop(id).some((e) => /^exit platform|there is nothing under him/.test(e)), `bough ${id}`);
});
test('a pit he can fall into and not get out of is named, in the world it is in', () => {
  const st = laid(), pit: Platform = { ...st.platforms.find((p) => p.id === st.dream.ids.awake[1])!, id: 99001, x: 4400, y: 4000, width: 700, height: 30, broken: false };
  for (const w of ['awake', 'dream'] as const) {
    const ids = { ...st.dream.ids, [w]: [...st.dream.ids[w], pit.id] }, bad = faults({ ...st, platforms: [...st.platforms, pit], dream: { ...st.dream, ids } }).filter((e) => /floor 99001 /.test(e));
    assert.ok(bad.length && bad.every((e) => e.startsWith(w === 'awake' ? 'awake' : 'asleep')), `${w}: ${bad[0]}`);
  }
});
test('a petal is right only in its own world: one of the dream asked for awake is out of reach, and so is one in the rock', () => {
  const st = laid(), at = (x: number) => st.dream.petals!.findIndex((q) => q[0] === x), i = at(3643); assert.equal(st.dream.petals![i][2], 'dream');
  const awake = { ...st, dream: { ...st.dream, petals: st.dream.petals!.map((q, k) => (k === i ? ([q[0], q[1], 'awake'] as const) : q)) } }; assert.ok(faults(awake).some((e) => /out of reach/.test(e)));
  const rock: Collectible = { ...st.collectibles.find((c) => c.type === 'flower')!, id: 99002, x: 3000, y: 3900 }; assert.ok(faults({ ...st, collectibles: [...st.collectibles, rock] }).some((e) => /99002/.test(e)));
});
