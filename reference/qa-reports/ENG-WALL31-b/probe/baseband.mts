// ENG-WALL31-b (R-165.684 step 2a, the honest before): on a tree built with the BASE walledEnd (the kit 70878980), every listed layout
// 1-n x both settings, built as Play builds it: every end of every solid run read by the base walledEnd (the one the lay used), and by
// the fix's walledEnd (tree 2) with Easy's hang (HANG.off: the engine may hold him there) and with HANG.fall (the fix's reading).
// BASE BAND = base reads OPEN, fix-HANG.off reads WALLED (the base's own wrong-OPEN band, walls 22-34.8 px); FIX BAND on the same ends =
// fix-HANG.fall OPEN, fix-HANG.off WALLED. Each BAND end names its kind (a >= 50 px wall, or the step on) and the wall's face distance.
// usage: npx tsx probe/baseband.mts <base tree> <fix tree> [layouts] [stage id, default 3-1]
import path from 'node:path';
const base = path.resolve(process.argv[2]), fix = path.resolve(process.argv[3]), n = Number(process.argv[4] ?? 100), id = process.argv[5] ?? '3-1';
await import(path.join(base, 'src/game/headlessDom.ts'));
const { generateAllLevels } = await import(path.join(base, 'src/game/worldsData.ts'));
const { generateStage, setLayoutVariant } = await import(path.join(base, 'src/game/stageGenerator.ts'));
const SL = await import(path.join(base, 'src/game/gen2/seedList.ts'));
const playSeedFor = (SL.playSeedFor ?? ((i: string, v: number) => (SL.seedListReady(i) ? SL.provenSeedFor(i, v) : v))) as (i: string, v: number) => number;
const { walledEnd: baseWalled } = await import(path.join(base, 'src/game/gen2/tower.ts'));
const { walledEnd, HANG } = await import(path.join(fix, 'src/game/gen2/tower.ts'));
const cfg = generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === id && !c.secret);
const t = { ends: 0, baseBand: 0, baseWall: 0, baseStep: 0, fixBand: 0, fixWall: 0, refused: 0 };
const rollsBase = new Set<string>(), rollsFix = new Set<string>(), lines: string[] = [];
const seedOf = (v: number) => { try { return playSeedFor(id, v); } catch { return '?'; } };
const seen = new Set<string>();
type P = { x: number; y: number; width: number; height: number; type: string };
for (let v = 1; v <= n; v++) for (const d of ['normal', 'easy'] as const) {
  const key = `${seedOf(v)} ${d}`;
  if (seen.has(key)) continue;
  seen.add(key);
  setLayoutVariant(v);
  let st;
  try { st = generateStage({ ...cfg, unlocked: true }, d); } catch (e) { t.refused++; lines.push(`REFUSED layout ${v} seed ${seedOf(v)} ${d}: ${String((e as Error).message).slice(0, 220)}`); continue; } finally { setLayoutVariant(null); }
  const Ps = st.platforms as P[];
  const solid = Ps.filter((p) => p.type === 'solid');
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width;
    if (solid.some((q) => q !== p && Math.abs(q.y - p.y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    if (end < 30 || end > (st.config?.levelWidth ?? 1280) - 30) continue;
    t.ends++;
    const b = baseWalled(Ps, end, dir, p.y), wide = walledEnd(Ps, end, dir, p.y, HANG.off), f = walledEnd(Ps, end, dir, p.y);
    const walls = Ps.filter((q) => q.type === 'solid' && q.height >= 50);
    const wallWide = walledEnd(walls, end, dir, p.y, HANG.off);
    // the nearest >= 50 px wall face past the end over his head (for the distance named)
    const faces = walls.filter((q) => q.y < p.y - 8 && q.y + q.height > p.y + 2.8 - 44).map((q) => (dir < 0 ? end - (q.x + q.width) : q.x - end)).filter((g) => g > -1 && g < 60);
    const face = faces.length ? Math.min(...faces).toFixed(1) : '-';
    if (wide && !b) { t.baseBand++; wallWide ? t.baseWall++ : t.baseStep++; rollsBase.add(key); lines.push(`BASE BAND (${wallWide ? `wall, face ${face} px` : 'step on'}) layout ${v} seed ${seedOf(v)} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
    if (wide && !f) { t.fixBand++; if (wallWide) t.fixWall++; rollsFix.add(key); lines.push(`FIX BAND (${wallWide ? `wall, face ${face} px` : 'step on'}) layout ${v} seed ${seedOf(v)} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
  }
}
for (const l of lines) console.log(l);
console.log(`${id} layouts 1-${n} (${seen.size} seed x setting rolls) on the BASE-built tree: builds refused ${t.refused}; run ends ${t.ends}; BASE walledEnd wrong-OPEN band ${t.baseBand} (wall ${t.baseWall}, step on ${t.baseStep}) in ${rollsBase.size} rolls; the FIX's walledEnd band on the same ends ${t.fixBand} (wall ${t.fixWall}) in ${rollsFix.size} rolls`);
