// ENG-WALL31-a (R-165.672, the lead's ask (2)): on a tree with the fix (the kit scratch merge), every listed 3-1 layout 1-100 x both
// settings, built as Play builds it: every end of every solid run, read by the fix's walledEnd (HANG.fall), by the same with Easy's hang
// (HANG.off: the wrong-OPEN band, an end the engine may hold him at though read open), and by the base's walledEnd (the tree given as
// the second argument): how many ends sit in the band, and how many readings moved each way.
// usage: npx tsx probe/bandscan.mts <fix tree> <base tree> [layouts]
import path from 'node:path';
const fix = path.resolve(process.argv[2]), base = path.resolve(process.argv[3]), n = Number(process.argv[4] ?? 100);
await import(path.join(fix, 'src/game/headlessDom.ts'));
const { generateAllLevels } = await import(path.join(fix, 'src/game/worldsData.ts'));
const { generateStage, setLayoutVariant } = await import(path.join(fix, 'src/game/stageGenerator.ts'));
const { walledEnd, HANG } = await import(path.join(fix, 'src/game/gen2/tower.ts'));
const { walledEnd: baseWalled } = await import(path.join(base, 'src/game/gen2/tower.ts'));
const cfg = generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === '3-1' && !c.secret);
const tally = { ends: 0, band: 0, toOpen: 0, toWalled: 0, refused: 0 }, lines: string[] = [];
for (let v = 1; v <= n; v++) for (const d of ['normal', 'easy'] as const) {
  setLayoutVariant(v);
  let st;
  try { st = generateStage({ ...cfg, unlocked: true }, d); } catch (e) { tally.refused++; lines.push(`REFUSED layout ${v} ${d}: ${String((e as Error).message).slice(0, 220)}`); continue; } finally { setLayoutVariant(null); }
  const P = st.platforms as Array<{ x: number; y: number; width: number; height: number; type: string }>;
  const solid = P.filter((p) => p.type === 'solid');
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width;
    // (a run's end only: no level solid wood carries on past it)
    if (solid.some((q) => q !== p && Math.abs(q.y - p.y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    if (end < 30 || end > (st.config?.levelWidth ?? 1280) - 30) continue;
    tally.ends++;
    const f = walledEnd(P, end, dir, p.y), wide = walledEnd(P, end, dir, p.y, HANG.off), b = baseWalled(P, end, dir, p.y);
    if (wide && !f) { tally.band++; lines.push(`BAND layout ${v} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
    if (b && !f) { tally.toOpen++; lines.push(`MOVED walled->OPEN layout ${v} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
    if (!b && f) { tally.toWalled++; lines.push(`MOVED open->WALLED layout ${v} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
  }
}
for (const l of lines) console.log(l);
console.log(`3-1 layouts 1-${n} x normal, easy: builds refused ${tally.refused} (REFUSED lines); run ends ${tally.ends}; in the wrong-OPEN band ${tally.band}; base->fix moved: walled->OPEN ${tally.toOpen}, open->WALLED ${tally.toWalled}`);
