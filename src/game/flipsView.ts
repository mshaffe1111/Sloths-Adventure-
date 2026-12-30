/**
 * THE LEVEL CHECK ON A TOWER THAT FLIPS (flipStep.ts, plateRoad.ts; levelCheck.ts validateStage hands it over; ENG-W5H, as behindView.ts): between one road's end and the next road's head he is on the walls, which are no
 * floors of the stage. So the way is told: from the floor he steps on a wall by to the floor it sets him down on, and from the last one to the ledge at the top, which the piece draws.
 * What it does not judge: that each wall can be done (flipStep.test.ts, tools/engine/flipwall.mjs), and that the hands get there (plateRoad.test.ts plays it).
 */
import type { FlipRow } from './flipStep.ts';
import type { Platform } from './types.ts';

interface Laid { flips?: FlipRow[]; platforms: Platform[]; links?: Array<{ from: number; to: number }> }
export function flipsView<S extends Laid>(stage: S): S {
  const F = stage.flips; if (!F?.length) return stage;
  const at = (x: number, y: number) => stage.platforms.find((p) => Math.abs(p.y - y) < 2 && x >= p.x && x <= p.x + p.width)?.id, links: Array<{ from: number; to: number }> = [];
  // (the rock under the lava is nobody's floor: who goes in is set back, plateRoad.test.ts)
  const deep = Math.max(...F.flatMap((r) => (r.road ? [r.road.lava] : []))), platforms = stage.platforms.filter((p) => !(p.y > deep));
  // (the walls that stand where they are laid, by their roads: their steps are floors while he is on them, and a petal hangs there)
  const steps = F.map((r) => (r.road ? r.steps.flatMap((q, i) => (r.far?.includes(i) ? [] : [platforms.push({ id: 1 + Math.max(...platforms.map((p) => p.id)), x: q.x - 47, y: q.y, width: 94, height: 24, type: 'solid', art: 'kit' } as Platform) && platforms[platforms.length - 1].id])) : []));
  // (the floor he goes up by)
  let on = F[0].road?.lift ? at(F[0].road.lift.x, F[0].road.lift.floor) : at(F[0].foot.x, F[0].foot.y);
  if (on !== undefined) for (const id of steps[0]) links.push({ from: on, to: id });
  F.forEach((r, k) => { const l = r.road?.lift && at(r.road.lift.x, r.road.lift.floor); if (l !== undefined) for (const id of steps[k]) links.push({ from: l, to: id }); });
  for (const r of F.slice(1)) { const q = r.road; if (!q?.from || !q.lift) continue; const to = at(q.from.x, q.from.floor); if (on !== undefined && to !== undefined) links.push({ from: on, to }); on = at(q.lift.x, q.lift.floor); }
  const o = F[F.length - 1].out;
  if (o && on !== undefined) { const id = 1 + Math.max(...platforms.map((p) => p.id)); platforms.push({ id, x: o.x - 60, y: o.y, width: 120, height: 24, type: 'solid', art: 'kit' } as Platform); links.push({ from: on, to: id }); }
  return { ...stage, platforms, links: [...(stage.links ?? []), ...links] };
}
