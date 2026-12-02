import { towerCatches, walkOff, runX, openEnds } from '../../../../src/game/gen2/tower.ts';
const solid = (x: number, y: number, w: number, id: number) => ({ id, x, y, width: w, height: 24, type: 'solid' }) as any;
const W = 1280, FLOOR = 1600;
for (const [name, base, ko] of [
  [':1076', [solid(0, 1000, 700, 1), solid(0, 1350, 800, 2), solid(0, FLOOR, W, 3)], [{ x0: 802, x1: W, y0: 1100, y1: 1590 }]],
  [':1088', [solid(0, 1000, 700, 1), solid(0, 1200, 700, 2), solid(0, 1400, 830, 3), solid(0, FLOOR, W, 4)], [{ x0: 832, x1: W, y0: 1210, y1: 1590 }]],
] as any) {
  console.log(name, 'arc off the shelf end x 700 y 1000: d->x', [50, 100, 150, 200, 250, 300, 350, 400].map((d) => `${d}:${Math.round(runX(700, 1, d, W))}`).join(' '));
  console.log('  walkOff off the shelf alone lands', JSON.stringify(walkOff(base, base[0], 1, W)));
  let cs: any[] = [];
  try { cs = towerCatches('down', base, [], FLOOR, W, [], () => 0, () => false, ko); console.log('  lay', JSON.stringify(cs)); } catch (e) { console.log('  lay REFUSED:', (e as Error).message); }
  if (process.env.NORUN) {
    const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
    console.log('  with the NORUN lay, the shelf run lands', JSON.stringify(walkOff(all, base[0], 1, W)));
    for (const c of all.slice(base.length)) for (const s of [-1, 1] as const) console.log(`   catch ${c.x}-${c.x + c.width}@${c.y} side ${s} run lands`, JSON.stringify(walkOff(all, c, s, W)));
  }
}
