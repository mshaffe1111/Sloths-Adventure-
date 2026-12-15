/**
 * The NET rows of a direct level (ENG-45A; net.ts): a beat's climbable nets, laid onto the stage as GeneratedStage.nets. Kept out of
 * lay.ts's body (one call there, withNets) so a level is still data only.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import { NET, type Net, type NetHole } from '../net.ts';
import type { DotKnot } from '../w4Kit.ts';
import type { Slit } from '../w4Net.ts';

/** a net in a beat: its box (world px), its torn holes, and whether it starts tied up out of reach (a knot frees it) */
export interface NetRow { x0: number; x1: number; top: number; bottom: number; holes?: NetHole[]; off?: true; /** the holds Dot scouts for him, in order (his hands' points; net.ts Net.scout) */ scout?: Array<{ x: number; y: number }> }

/**
 * a knot Dot picks (w4Kit.ts DotKnot) that frees a net of THIS beat tied up out of reach (`frees`: its index in the beat's nets, which
 * must be laid `off`). `spot`: where he waits, his middle within x0..x1 and his feet near `feet`; `mesh` when that spot is on a net (he
 * hangs still there) rather than on ground
 */
export interface KnotRow { x: number; y: number; /** where he asks from; a far knot (`via`) has none */ spot?: { x0: number; x1: number; feet: number }; /** a FAR knot: reached only through this slit of the beat (its index), which he holds open */ via?: number; frees: number; mesh?: true; /** old netting snags her as she picks it: he frees her (w4Kit.ts DotKnot.snag) */ snag?: true; /** her trip is timed: a gust over her path or a rock across it turns her back (DotKnot.timed) */ timed?: true }

/** a slit torn in a net of the beat (w4Net.ts Slit): its middle, where he holds it from (on the net), and the far knot (its index in the
 *  beat's knots, laid with `via` this slit) she slips through to */
export interface SlitRow { x: number; y: number; spot: { x0: number; x1: number; feet: number }; knot: number }

/** the stage with its beats' nets laid (ids from 1, in beat order); checked: a box with height and width, holes inside it */
export function withNets(st: GeneratedStage, beats: ReadonlyArray<{ name: string; nets?: NetRow[]; knots?: KnotRow[]; slits?: SlitRow[] }>): GeneratedStage {
  const nets: Net[] = [];
  const knots: DotKnot[] = [];
  const slits: Slit[] = [];
  // (the stage's knots laid before these rows: a slit's far knot is counted after them)
  const before = ((st as GeneratedStage & { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? []).length;
  for (const b of beats) {
    const first = nets.length + 1;
    for (const r of b.nets ?? []) {
      if (!(r.x1 - r.x0 >= 40 && r.bottom - r.top >= 120)) throw new Error(`beat ${b.name}: a net ${r.x0}..${r.x1} x ${r.top}..${r.bottom} is too small to climb`);
      for (const h of r.holes ?? []) if (h.x0 < r.x0 || h.x1 > r.x1 || h.y0 < r.top || h.y1 > r.bottom) throw new Error(`beat ${b.name}: a hole outside its net`);
      for (const q of r.scout ?? []) if (q.x < r.x0 || q.x > r.x1 || q.y < r.top || q.y > r.bottom - NET.hands) throw new Error(`beat ${b.name}: a scouted hold (${q.x}, ${q.y}) he cannot hold`);
      nets.push({ id: nets.length + 1, x0: r.x0, x1: r.x1, top: r.top, bottom: r.bottom, ...(r.holes ? { holes: r.holes.map((h) => ({ ...h })) } : {}), ...(r.off ? { off: true } : {}), ...(r.scout ? { scout: r.scout.map((q) => ({ ...q })) } : {}) });
    }
    const firstKnot = before + knots.length;
    for (const k of b.knots ?? []) {
      const row = (b.nets ?? [])[k.frees];
      if (!row) throw new Error(`beat ${b.name}: a knot at ${k.x} frees no net of its beat (${k.frees})`);
      if (!row.off) throw new Error(`beat ${b.name}: the knot at ${k.x} frees a net that is not tied up (lay it off: true)`);
      const via = k.via !== undefined ? (b.slits ?? [])[k.via] : undefined;
      if (k.via !== undefined && !via) throw new Error(`beat ${b.name}: the knot at ${k.x} is through slit ${k.via}, which the beat does not lay`);
      if (!via && !k.spot) throw new Error(`beat ${b.name}: the knot at ${k.x} has no spot to ask it from`);
      if (via) {
        // (a far knot: no place under it for him; she sets off from the slit)
        knots.push({ x: k.x, y: k.y, x0: via.x, x1: via.x, ground: -1e6, releases: { kind: 'net', id: first + k.frees }, from: { x: via.x, y: via.y }, ...(k.snag ? { snag: true } : {}), ...(k.timed ? { timed: true } : {}) });
        continue;
      }
      const spot = k.spot!;
      if (k.mesh) {
        // (his spot on a net: some net of the stage holds him there, his feet on the spot's line, untied from the start)
        const holds = nets.some((n) => !n.off && spot.x0 <= n.x1 && spot.x1 >= n.x0 && spot.feet >= n.top + NET.hands && spot.feet <= n.bottom);
        if (!holds) throw new Error(`beat ${b.name}: the knot at ${k.x}: no net he can hold at its spot`);
      }
      knots.push({ x: k.x, y: k.y, x0: spot.x0, x1: spot.x1, ground: spot.feet, releases: { kind: 'net', id: first + k.frees }, ...(k.mesh ? { mesh: true } : {}), ...(k.snag ? { snag: true } : {}), ...(k.timed ? { timed: true } : {}) });
    }
    for (const sl of b.slits ?? []) {
      const far = (b.knots ?? [])[sl.knot];
      if (!far || far.via === undefined || (b.slits ?? [])[far.via] !== sl) throw new Error(`beat ${b.name}: the slit at ${sl.x} leads to no far knot laid through it`);
      const onNet = nets.some((n) => !n.off && sl.x >= n.x0 && sl.x <= n.x1 && sl.spot.feet >= n.top + NET.hands && sl.spot.feet <= n.bottom);
      if (!onNet) throw new Error(`beat ${b.name}: the slit at ${sl.x}: no net he can hold it from`);
      slits.push({ x: sl.x, y: sl.y, x0: sl.spot.x0, x1: sl.spot.x1, feet: sl.spot.feet, knot: firstKnot + sl.knot });
    }
  }
  if (!nets.length) return st;
  const out = { ...st, nets } as GeneratedStage & { proto?: { w4?: { knots?: DotKnot[] } } };
  if (knots.length) {
    const proto = (out.proto ??= {} as never);
    proto.w4 = { ...(proto.w4 ?? {}), knots: [...(proto.w4?.knots ?? []), ...knots] };
  }
  if (nets.some((n) => n.scout?.length)) {
    // (Dot's scouting is World 4's play: it runs where the stage has its pieces, w4Play.ts)
    const proto = (out.proto ??= {} as never) as { w4?: object };
    proto.w4 = { ...(proto.w4 ?? {}) };
  }
  if (slits.length) {
    const proto = (out.proto ??= {} as never) as { w4?: { slits?: Slit[] } };
    proto.w4 = { ...(proto.w4 ?? {}), slits: [...(proto.w4?.slits ?? []), ...slits] };
  }
  return out;
}
