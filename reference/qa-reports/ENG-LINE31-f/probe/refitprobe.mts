// ENG-LINE31-f: towerMend.test.ts's lay() on a toy, with optional extra toy pieces, on the tree under test. Where that tree's tower.ts
// carries the local probe hook (__mendDbg, never committed), it prints the misses of the FIRST lay (before the mend) and that lay.
// usage: npx tsx probe/refitprobe.mts <tree root> <toy> '<extra P rows JSON>'
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2]);
const I = (p: string) => import(path.join(root, p));
await I('src/game/headlessDom.ts');
const T = await I('src/game/gen2/tower.ts');
const { clearClimbs } = await I('src/game/gen2/pipeline.ts');
const { withSetting } = await I('src/game/settingDials.ts');
const src = fs.readFileSync(path.join(root, 'src/game/gen2/towerMend.test.ts'), 'utf8');
const name = process.argv[3];
const t = JSON.parse(src.match(new RegExp(`'${name}': (\\{.*\\}),\\n`))![1]);
t.P.push(...JSON.parse(process.argv[4] ?? '[]'));
(globalThis as any).__mendDbg = (n: number, f: any[], m: string[]) => console.log('FIRST lay misses', n, JSON.stringify(m), '\nFIRST', JSON.stringify(f.map((c) => [c.x, c.y, c.w, c.level])));
const P = t.P.map((r: any[]) => ({ id: r[0], x: r[1], y: r[2], width: r[3], height: r[4], type: r[5] || 'solid' }));
const lv = new Map(t.P.map((r: any[]) => [r[0], r[6]])), sealed = new Set(t.P.filter((r: any[]) => r[7]).map((r: any[]) => r[0]));
const V = t.V.map((r: any[]) => ({ id: r[0], x: r[1], topY: r[2], bottomY: r[3], swaySpeed: 1, swayPhase: 0, vineType: r[4] }));
const turns = t.turns.map((r: number[]) => ({ id: r[0], from: r[1], to: r[2] }));
withSetting(t.roll[0] === 'e' ? 'easy' : 'normal', () => {
  try {
    const out = T.towerCatches('down', P, V, t.floorY, t.W, t.Gp.map((g: number[]) => ({ x0: g[0], x1: g[1], y: g[2] })), (q: any) => lv.get(q.id) ?? 0, (q: any) => sealed.has(q.id), t.keepOut.map((k: number[]) => ({ x0: k[0], x1: k[1], y0: k[2], y1: k[3] })), turns);
    const all = [...P, ...out.map((o: any, k: number) => ({ id: 90000 + k, x: o.x, y: o.y, width: o.w, height: 24, type: 'solid' }))];
    clearClimbs(V, all); T.stopVines(V, all);
    const hung = turns.map((q: any) => ({ x: V.find((v: any) => v.id === q.id)!.x, from: q.from, to: q.to }));
    const errs = [...T.towerFalls('down', all, t.floorY, t.W), ...T.towerVineCuts(V, all), ...T.towerLids(V, all), ...T.towerHandOns(hung, all, t.W)];
    console.log('OUT', JSON.stringify(out.map((c: any) => [c.x, c.y, c.w, c.level])), '\nERRS', JSON.stringify(errs));
  } catch (e: any) { console.log('REFUSED', e.message); }
});
