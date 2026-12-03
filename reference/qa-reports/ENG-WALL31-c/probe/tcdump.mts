// ENG-WALL31-c (R-165.684): capture every towerCatches call on a tree whose tower.ts records them (globalThis.__tcDump), keep the calls
// whose OUTPUT leaves a run end in the wrong-OPEN band (the property, found by property, D151), and write their inputs as a fixture.
// usage: npx tsx probe/tcdump.mts <tree> <stage> <layouts n> <out.json>
import path from 'node:path';
import fs from 'node:fs';
const [r, id, n, outFile] = process.argv.slice(2);
const T = path.resolve(r);
await import(path.join(T, 'src/game/headlessDom.ts'));
const W = await import(path.join(T, 'src/game/worldsData.ts'));
const G = await import(path.join(T, 'src/game/stageGenerator.ts'));
const P = await import(path.join(T, 'src/game/physics.ts'));
const TW = await import(path.join(T, 'src/game/gen2/tower.ts'));
const L = await import(path.join(T, 'src/game/gen2/landings.ts'));
const SINK = Math.max(...P.SIM_DTS.map((dt: number) => P.PHYS.gravDown * dt * dt)); // walledEnd's WALL_SINK
const FRAME = P.PHYS.maxRun / 30, WALL_EDGE = L.WALL_HALF.px + TW.HANG.off + FRAME, STEP_EDGE = 2 * TW.HANG.off + FRAME;
type Pl = { id: number; x: number; y: number; width: number; height: number; type: string; broken?: boolean };
// the band, by property: an end not walled at HANG.fall with a wall face within WALL_EDGE over his body or step-on wood within STEP_EDGE
const causes = (B: Pl[], end: number, dir: -1 | 1, y: number, self: Pl) => (TW.walledEnd(B, end, dir, y) ? [] : B.filter((q) => q !== self && !q.broken && q.y < y - 8
  && (dir < 0 ? q.x < end && q.x + q.width > end - (q.height >= P.WALL_H ? WALL_EDGE : STEP_EDGE) : q.x < end + (q.height >= P.WALL_H ? WALL_EDGE : STEP_EDGE) && q.x + q.width > end)
  && (q.height >= P.WALL_H ? (q.type === 'solid' && q.y + q.height > y + SINK - 48) : (q.type !== 'fragile' && q.type !== 'bouncy' && q.y >= y - 14))));
const bandEnds = (plats: Pl[], cs: Array<{ x: number; y: number; w: number; into?: number[] }>, width: number) => {
  const merged = new Set(cs.flatMap((c) => c.into ?? []));
  const mine = cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Pl);
  const B = [...plats.filter((p) => !merged.has(p.id)), ...mine];
  const out: string[] = [];
  const solid = B.filter((p) => p.type === 'solid');
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width;
    if (end <= 0 || end >= width) continue;
    if (solid.some((q) => q !== p && Math.abs(q.y - p.y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    const cs2 = causes(B, end, dir, p.y, p);
    const c = cs2.find((q) => mine.includes(p) || mine.includes(q));
    if (c) out.push(`end x ${Math.round(end)} @${Math.round(p.y)} dir ${dir} (${mine.includes(p) ? 'a bough' : 'section wood'}; ${mine.includes(c) ? 'bough' : 'section'} x ${Math.round(c.x)}-${Math.round(c.x + c.width)} @${Math.round(c.y)} h ${c.height})`);
  }
  return out;
};
const cfg = W.generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === id && !c.secret);
const keep: unknown[] = [];
let calls = 0;
for (let v = 1; v <= Number(n); v++) for (const d of ['normal', 'easy'] as const) {
  const g = globalThis as { __tcDump?: Array<{ a: unknown[]; level: number[]; sealed: boolean[]; out: Array<{ x: number; y: number; w: number; into?: number[] }> }> };
  g.__tcDump = [];
  G.setLayoutVariant(v);
  try { G.generateStage({ ...cfg, unlocked: true }, d); } catch (e) { console.log(`L${v} ${d}: refused ${String((e as Error).message).slice(0, 100)}`); }
  G.setLayoutVariant(null);
  for (const { a, out, level, sealed } of g.__tcDump) {
    calls++;
    const [flow, plats, vines, floorY, width, gaps, , , keepOut, turns] = a as [string, Pl[], unknown[], number, number, unknown[], unknown, unknown, unknown[], unknown[]];
    const ends = bandEnds(plats, out, width);
    if (!ends.length) continue;
    console.log(`L${v} ${d} ${flow}: ${ends.join('; ')}`);
    keep.push({ from: `${id} layout ${v} ${d} (found by the band property)`, flow, platforms: plats, vines, floorY, width, gaps: gaps ?? [],
      level, sealed, keepOut: keepOut ?? [], turns: turns ?? [], ends });
  }
}
fs.writeFileSync(outFile, JSON.stringify(keep));
console.log(`${id}: ${calls} towerCatches calls, ${keep.length} leave a run end in the band`);
