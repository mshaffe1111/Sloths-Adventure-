/** THE LEVEL CHECK KNOWS WHAT LETS HIM ON WHERE HE CARRIES A THING IN EACH HAND (hoardView.ts; ENG-W6MUD): with its doors open and its ropes down 9-9 has a way to its door, its flags and every petal; with a room's doors shut or any one rope up, none. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { hoardView } from './hoardView.ts';
import { validateStage } from './levelCheck.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';

const level = generateAllLevels().find((l) => l.id === '9-9')!;
for (const d of ['normal', 'easy'] as const) test(`${d}: there is a way to its door, its flags and every petal; and none past a room whose doors stay shut, or any one rope that stays up`, () => {
  const stage = generateStage(level, d), h = stage.hoards!; assert.deepEqual(validateStage(stage).errors, []);
  const v = { ...hoardView(stage), hoards: undefined }; assert.deepEqual(validateStage(v).errors, [], 'the view is what the check walks');
  const stuck = (q: typeof stage) => validateStage(q).errors.some((e) => /exit/.test(e)), as = (id: number) => stage.platforms.find((p) => p.id === id)!;
  const doors = [...h.flatMap((q) => q.doors), stage.visit!.door], ropes = h.flatMap((q) => q.ropes ?? []); assert.ok(doors.length > 10 && ropes.length === 4, `${doors.length} doors, ${ropes.length} ropes`);
  // (room by room: the check itself stands him on the far side of three of the inner ones; that nobody gets by a single shut one is played, hoardRooms.test.ts)
  for (const [i, q] of [...h.map((k) => k.doors), [stage.visit!.door]].entries()) assert.ok(stuck({ ...v, platforms: v.platforms.map((p) => (q.includes(p.id) ? as(p.id) : p)) } as typeof stage), `the doors of room ${i + 1} stay shut`);
  for (const id of ropes) assert.ok(stuck({ ...v, vines: v.vines.map((q) => (q.id === id ? { ...q, off: true } : q)) } as typeof stage), `rope ${id} stays up`);
});
