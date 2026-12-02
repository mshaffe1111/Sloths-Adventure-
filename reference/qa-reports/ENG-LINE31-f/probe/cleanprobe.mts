// ENG-LINE31-f: a towerMend.test.ts toy's lay as 0cf2f2622 laid it (PIN), judged by the tree under test's downInvariant
// (as towerCatches' `left` judges a lay). usage: npx tsx probe/cleanprobe.mts <tree root> [clean|runon-n2]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const T = await import(path.join(root, 'src/game/gen2/tower.ts'));
const { withSetting } = await import(path.join(root, 'src/game/settingDials.ts'));
const src = fs.readFileSync(path.join(root, 'src/game/gen2/towerMend.test.ts'), 'utf8');
const toy = process.argv[3] ?? 'clean';
const t = JSON.parse(src.match(new RegExp(`'${toy}': (\\{.*\\}),\\n`))![1]);
const PINS: Record<string, number[][]> = { clean: [[166, 1344, 180, 19], [874, 1230, 180, 19], [346, 1344, 233, 19], [581, 1300, 180, 19], [739, 1525, 361, 20], [500, 1658, 353, 20], [52, 1631, 180, 19], [853, 1658, 361, 20]],
  // (runon-n2 as 0cf2f2622 lays it: mendprobe.mts on that tree)
  'runon-n2': [[240, 1403, 180, 13], [904, 1331, 180, 13], [1084, 1331, 129, 13], [708, 1331, 196, 13], [549, 1300, 128, 13], [126, 1581, 182, 14], [1213, 1331, 67, 13]] };
const PIN = PINS[toy];
const P = t.P.map((r: any[]) => ({ id: r[0], x: r[1], y: r[2], width: r[3], height: r[4], type: r[5] || 'solid' }));
const V = t.V.map((r: any[]) => ({ id: r[0], x: r[1], topY: r[2], bottomY: r[3], swaySpeed: 1, swayPhase: 0, vineType: r[4] }));
const turns = t.turns.map((r: number[]) => ({ id: r[0], from: r[1], to: r[2] }));
withSetting(t.roll[0] === 'e' ? 'easy' : 'normal', () => {
  const cs = PIN.map(([x, y, w, level]) => ({ x, y, w, level }));
  const all = [...T.withoutMerged(P, cs), ...cs.map((c: any, k: number) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }))];
  const m = T.downInvariant(all, V, turns, t.floorY, t.W);
  console.log(toy, '0cf2f2622 lay misses under this tree:', m.length);
  for (const q of m) console.log('  ', q.what, q.line);
});
