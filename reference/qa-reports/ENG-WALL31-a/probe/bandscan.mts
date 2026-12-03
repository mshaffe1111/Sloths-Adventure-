// ENG-WALL31-a (R-165.672, the lead's ask (2)): on a tree with the fix (the kit scratch merge), every listed 3-1 layout 1-100 x both
// settings, built as Play builds it: every end of every solid run, read by the fix's walledEnd (HANG.fall), by the same with Easy's hang
// (HANG.off: the wrong-OPEN band, an end the engine may hold him at though read open), and by the base's walledEnd (the tree given as
// the second argument): how many ends sit in the band, and how many readings moved each way.
// usage: npx tsx probe/bandscan.mts <fix tree> <base tree> [layouts] [stage id, default 3-1]
import path from 'node:path';
const fix = path.resolve(process.argv[2]), base = path.resolve(process.argv[3]), n = Number(process.argv[4] ?? 100), id = process.argv[5] ?? '3-1';
await import(path.join(fix, 'src/game/headlessDom.ts'));
const { generateAllLevels } = await import(path.join(fix, 'src/game/worldsData.ts'));
const { generateStage, setLayoutVariant } = await import(path.join(fix, 'src/game/stageGenerator.ts'));
const SL = await import(path.join(fix, 'src/game/gen2/seedList.ts'));
const playSeedFor = (SL.playSeedFor ?? ((i: string, v: number) => (SL.seedListReady(i) ? SL.provenSeedFor(i, v) : v))) as (i: string, v: number) => number;
const { walledEnd, HANG } = await import(path.join(fix, 'src/game/gen2/tower.ts'));
const { walledEnd: baseWalled } = await import(path.join(base, 'src/game/gen2/tower.ts'));
const cfg = generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === id && !c.secret);
const tally = { ends: 0, band: 0, wallBand: 0, toOpen: 0, toWalled: 0, refused: 0 }, lines: string[] = [];
const seedOf = (v: number) => { try { return playSeedFor(id, v); } catch { return '?'; } };
const seen = new Set<string>();
for (let v = 1; v <= n; v++) for (const d of ['normal', 'easy'] as const) {
  // (a list shorter than n repeats its seeds: each seed and setting once)
  if (seen.has(`${seedOf(v)} ${d}`)) continue;
  seen.add(`${seedOf(v)} ${d}`);
  setLayoutVariant(v);
  let st;
  try { st = generateStage({ ...cfg, unlocked: true }, d); } catch (e) { tally.refused++; lines.push(`REFUSED layout ${v} seed ${seedOf(v)} ${d}: ${String((e as Error).message).slice(0, 220)}`); continue; } finally { setLayoutVariant(null); }
  const P = st.platforms as Array<{ x: number; y: number; width: number; height: number; type: string }>;
  const solid = P.filter((p) => p.type === 'solid');
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width;
    // (a run's end only: no level solid wood carries on past it)
    if (solid.some((q) => q !== p && Math.abs(q.y - p.y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    if (end < 30 || end > (st.config?.levelWidth ?? 1280) - 30) continue;
    tally.ends++;
    const f = walledEnd(P, end, dir, p.y), wide = walledEnd(P, end, dir, p.y, HANG.off), b = baseWalled(P, end, dir, p.y);
    if (wide && !f) {
      // (which band: a >= 50 px wall held only by a wider hang, or the step on's falling-frame reach)
      const wall = walledEnd(P.filter((q) => q.type === 'solid' && q.height >= 50), end, dir, p.y, HANG.off);
      tally.band++; if (wall) tally.wallBand++;
      lines.push(`BAND (${wall ? 'wall 30.4-34.8 px' : 'step on'}) layout ${v} seed ${seedOf(v)} ${d}: end x ${end} y ${p.y} dir ${dir}`);
    }
    if (b && !f) { tally.toOpen++; lines.push(`MOVED walled->OPEN layout ${v} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
    if (!b && f) { tally.toWalled++; lines.push(`MOVED open->WALLED layout ${v} ${d}: end x ${end} y ${p.y} dir ${dir}`); }
  }
}
for (const l of lines) console.log(l);
console.log(`${id} layouts 1-${n} (${seen.size} seed x setting rolls) x normal, easy: builds refused ${tally.refused} (REFUSED lines); run ends ${tally.ends}; in the wrong-OPEN band ${tally.band} (of them the wall band ${tally.wallBand}); base->fix moved: walled->OPEN ${tally.toOpen}, open->WALLED ${tally.toWalled}`);
