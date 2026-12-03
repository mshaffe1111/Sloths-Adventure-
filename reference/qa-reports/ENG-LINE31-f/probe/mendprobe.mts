// ENG-LINE31-f: lay towerMend.test.ts's toys (read from the test file of the tree under test) with that tree's tower.ts, and print the
// first verdict lines BEFORE the mend (towerFalls on the toy + no catches is not the lay; we print the lay and the refusal / downInvariant).
// usage: npx tsx probe/mendprobe.mts <tree root> <toy> [<toy>...]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const T = await import(path.join(root, 'src/game/gen2/tower.ts'));
const { withSetting } = await import(path.join(root, 'src/game/settingDials.ts'));
const src = fs.readFileSync(path.join(root, 'src/game/gen2/towerMend.test.ts'), 'utf8');
for (const name of process.argv.slice(3)) {
  const m = src.match(new RegExp(`'${name}': (\\{.*\\}),\\n`));
  if (!m) { console.log(name, 'NOT FOUND'); continue; }
  const t = JSON.parse(m[1]);
  const P = t.P.map((r: any[]) => ({ id: r[0], x: r[1], y: r[2], width: r[3], height: r[4], type: r[5] || 'solid' }));
  const lv = new Map(t.P.map((r: any[]) => [r[0], r[6]])), sealed = new Set(t.P.filter((r: any[]) => r[7]).map((r: any[]) => r[0]));
  const V = t.V.map((r: any[]) => ({ id: r[0], x: r[1], topY: r[2], bottomY: r[3], swaySpeed: 1, swayPhase: 0, vineType: r[4] }));
  const turns = t.turns.map((r: number[]) => ({ id: r[0], from: r[1], to: r[2] }));
  withSetting(t.roll[0] === 'e' ? 'easy' : 'normal', () => {
    try {
      const out = T.towerCatches('down', P, V, t.floorY, t.W, t.Gp.map((g: number[]) => ({ x0: g[0], x1: g[1], y: g[2] })), (q: any) => lv.get(q.id) ?? 0, (q: any) => sealed.has(q.id), t.keepOut.map((k: number[]) => ({ x0: k[0], x1: k[1], y0: k[2], y1: k[3] })), turns);
      console.log(name, 'LAY', JSON.stringify(out.map((c: any) => [c.x, c.y, c.w, c.level])));
    } catch (e: any) { console.log(name, 'REFUSED', e.message); }
    console.log(name, 'ends of the toy alone:', JSON.stringify(T.openEnds(P, t.floorY, 300, t.W).map((o: any) => ({ p: [o.p.x, o.p.x + o.p.width, o.p.y], x: o.x, drop: o.drop, run: o.run }))));
    console.log(name, 'overlapRefused', JSON.stringify(T.overlapRefused), 'trimSeams', JSON.stringify(T.trimSeams));
  });
}
