/**
 * The NET rows of a direct level (ENG-45A; net.ts): a beat's climbable nets, laid onto the stage as GeneratedStage.nets. Kept out of
 * lay.ts's body (one call there, withNets) so a level is still data only.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import { NET, type Net, type NetHole } from '../net.ts';
import type { DotKnot } from '../w4Kit.ts';

/** a net in a beat: its box (world px), its torn holes, and whether it starts tied up out of reach (a knot frees it) */
export interface NetRow { x0: number; x1: number; top: number; bottom: number; holes?: NetHole[]; off?: true }

/**
 * a knot Dot picks (w4Kit.ts DotKnot) that frees a net of THIS beat tied up out of reach (`frees`: its index in the beat's nets, which
 * must be laid `off`). `spot`: where he waits, his middle within x0..x1 and his feet near `feet`; `mesh` when that spot is on a net (he
 * hangs still there) rather than on ground
 */
export interface KnotRow { x: number; y: number; spot: { x0: number; x1: number; feet: number }; frees: number; mesh?: true; /** old netting snags her as she picks it: he frees her (w4Kit.ts DotKnot.snag) */ snag?: true }

/** the stage with its beats' nets laid (ids from 1, in beat order); checked: a box with height and width, holes inside it */
export function withNets(st: GeneratedStage, beats: ReadonlyArray<{ name: string; nets?: NetRow[]; knots?: KnotRow[] }>): GeneratedStage {
  const nets: Net[] = [];
  const knots: DotKnot[] = [];
  for (const b of beats) {
    const first = nets.length + 1;
    for (const r of b.nets ?? []) {
      if (!(r.x1 - r.x0 >= 40 && r.bottom - r.top >= 120)) throw new Error(`beat ${b.name}: a net ${r.x0}..${r.x1} x ${r.top}..${r.bottom} is too small to climb`);
      for (const h of r.holes ?? []) if (h.x0 < r.x0 || h.x1 > r.x1 || h.y0 < r.top || h.y1 > r.bottom) throw new Error(`beat ${b.name}: a hole outside its net`);
      nets.push({ id: nets.length + 1, x0: r.x0, x1: r.x1, top: r.top, bottom: r.bottom, ...(r.holes ? { holes: r.holes.map((h) => ({ ...h })) } : {}), ...(r.off ? { off: true } : {}) });
    }
    for (const k of b.knots ?? []) {
      const row = (b.nets ?? [])[k.frees];
      if (!row) throw new Error(`beat ${b.name}: a knot at ${k.x} frees no net of its beat (${k.frees})`);
      if (!row.off) throw new Error(`beat ${b.name}: the knot at ${k.x} frees a net that is not tied up (lay it off: true)`);
      if (k.mesh) {
        // (his spot on a net: some net of the stage holds him there, his feet on the spot's line, untied from the start)
        const holds = nets.some((n) => !n.off && k.spot.x0 <= n.x1 && k.spot.x1 >= n.x0 && k.spot.feet >= n.top + NET.hands && k.spot.feet <= n.bottom);
        if (!holds) throw new Error(`beat ${b.name}: the knot at ${k.x}: no net he can hold at its spot`);
      }
      knots.push({ x: k.x, y: k.y, x0: k.spot.x0, x1: k.spot.x1, ground: k.spot.feet, releases: { kind: 'net', id: first + k.frees }, ...(k.mesh ? { mesh: true } : {}), ...(k.snag ? { snag: true } : {}) });
    }
  }
  if (!nets.length) return st;
  const out = { ...st, nets } as GeneratedStage & { proto?: { w4?: { knots?: DotKnot[] } } };
  if (knots.length) {
    const proto = (out.proto ??= {} as never);
    proto.w4 = { ...(proto.w4 ?? {}), knots: [...(proto.w4?.knots ?? []), ...knots] };
  }
  return out;
}
