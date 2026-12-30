/** THE LEVEL CHECK KNOWS WHAT LETS HIM ON WHERE SOMETHING DOES WHAT HE DID (behindView.ts; ENG-W5D): with its gates, seesaws and buds at work 9-8 has a way to its door and to every petal; without any one kind it has none. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { behindView } from './behindView.ts';
import { validateStage } from './levelCheck.ts';
import { ownFloors } from './behindHim.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';

const stage = generateStage(generateAllLevels().find((l) => l.id === '9-8')!);

test('there is a way to its door, its flags, its album and every petal', () => { assert.deepEqual(validateStage(stage).errors, []); });

test('a gate that never opens, a seesaw that throws too low, a bud that is not there: no way', () => {
  const b = stage.behind!, own = ownFloors(b.row).length, boards = b.row.boards!;
  assert.ok(own && b.gates.length > own);
  const bad = (q: typeof stage) => validateStage(q).errors.some((e) => /exit|checkpoint|out of reach/.test(e));
  // (the ids handed on: a gate or a bud it is not told of stays as it is laid)
  const buds = own - 2 * boards.length;
  assert.ok(buds > 0);
  assert.ok(bad({ ...stage, behind: { ...b, row: { ...b.row, boards: boards.map((q) => ({ ...q, throws: 200 })) } } }), 'thrown too low');
  const v = behindView(stage), shut = v.platforms.map((p) => (b.gates.slice(0, b.gates.length - own).includes(p.id) ? stage.platforms.find((q) => q.id === p.id)! : p));
  assert.ok(bad({ ...v, behind: undefined, platforms: shut }), 'every gate shut');
  assert.ok(bad({ ...v, behind: undefined, platforms: v.platforms.map((p) => (b.gates.slice(b.gates.length - buds).includes(p.id) ? { ...p, broken: true } : p)) }), 'no bud');
});
