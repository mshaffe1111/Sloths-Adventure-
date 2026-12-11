/**
 * The HUD's progress bar measured ALONG THE ROUTE (ENG-HUD27): on a stage laid as more than one leg (gen2/legs.ts: out right, down a
 * column, back left; any stage that lays a leg back), his x alone stalls or runs backward (2-7's way out goes right from a start that
 * lies right of its exit: the leftward run's bar sat at 0 for the whole way out), so the bar reads the px of route he has come, out of
 * the route's whole length (gen2/tower.ts routeOf, routeAt: the route the lay itself measures its flags by), from the spawn to the
 * totem. It never goes back (the best so far, like a climb's), it counts only where he stands or climbs (a fall past the leg laid under
 * this one is no progress: a frame in the air could sit nearer the leg below), and it reads 1 at the totem.
 *
 * A stage of ONE leg (every run, every tower, a run laid left) has no route bar: the travel mode's own measure stands (stageModes.ts),
 * exactly as before.
 */
import { routeAt, type Route } from './gen2/tower.ts';
import type { Mark } from './stageKit.types.ts';

const span = (a: Mark, b: Mark): number => Math.abs(b.x - a.x) + Math.abs(b.y - a.y);

/**
 * How far along the route a place is (px from the spawn), the tail to the totem included: routeAt ends at the last section's end, so a
 * place past it (on the walk to the totem) adds how much nearer the totem he stands than that end, never more than the tail itself
 */
export function routeDone(route: Route, at: Mark): number {
  const s = routeAt(route, at.x, at.y);
  const last = route.legs[route.legs.length - 1];
  if (!last) return s;
  const end = last.s0 + last.len;
  if (s < end) return s;
  const tail = route.length - end;
  return end + Math.max(0, Math.min(tail, tail - span(at, route.exit)));
}

/** the bar on a stage of legs: the best route px so far over the whole route (0 at the spawn, 1 at the totem) */
export class RouteBar {
  private best = 0;
  constructor(readonly route: Route) {}
  /** a step where he stands or climbs at `at`: the bar takes it if it is further on than any before */
  stood(at: Mark) {
    this.best = Math.max(this.best, routeDone(this.route, at));
  }
  ratio(): number {
    return Math.max(0, Math.min(1, this.best / Math.max(1, this.route.length)));
  }
}

/** the stage's route bar, when it is laid as more than one leg (gen2 tower flow 'legs'); none on every other stage */
export function routeBarOf(stage: object): RouteBar | null {
  const T = (stage as { gen2?: { tower?: { flow?: string; legs?: readonly unknown[]; route?: Route } } }).gen2?.tower;
  if (!T || T.flow !== 'legs' || (T.legs?.length ?? 0) < 2 || !T.route?.legs.length) return null;
  return new RouteBar(T.route);
}

/**
 * THE BAR ON A LOOP (ENG-37A, P5b; the lead's ruling 12-11): on a stage whose flags carry the order he meets them in (direct/lay.ts
 * DirectLayout.flagsMet: 3-7 goes west from its start, up, east over it and down), x runs both ways, so the bar reads the MET ORDER: the
 * legs spawn -> first flag -> ... -> last flag -> totem, each as long as its straight line, and his place on the leg he is on (the leg
 * after the furthest flag he has reached in that order) measured ALONG that leg (his place projected onto it, 0 at its start, 1 at its
 * end), never by x. Like the route bar it never goes back and counts only where he stands or climbs; it reads 1 at the totem.
 * A stage whose flags carry no order has none: its travel mode's measure stands, exactly as before.
 */
export class MetBar {
  private best = 0;
  /** each leg's start and end, and the length laid before it (px) */
  private readonly legs: Array<{ a: Mark; b: Mark; s0: number; len: number }> = [];
  private readonly total: number;
  constructor(spawn: Mark, private readonly flags: ReadonlyArray<{ x: number; y: number; reached: boolean; order?: number }>, exit: Mark) {
    const pts = [spawn, ...[...flags].sort((p, q) => (p.order ?? 0) - (q.order ?? 0)), exit];
    let s = 0;
    for (let i = 1; i < pts.length; i++) {
      const len = Math.max(1, Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      this.legs.push({ a: { x: pts[i - 1].x, y: pts[i - 1].y }, b: { x: pts[i].x, y: pts[i].y }, s0: s, len });
      s += len;
    }
    this.total = s;
  }
  /** the leg he is on: the one after the furthest flag reached in the met order (the first leg before any) */
  private leg(): number {
    let k = 0;
    for (const f of this.flags) if (f.reached && f.order !== undefined) k = Math.max(k, f.order + 1);
    return Math.min(k, this.legs.length - 1);
  }
  stood(at: Mark) {
    const g = this.legs[this.leg()];
    const dx = g.b.x - g.a.x, dy = g.b.y - g.a.y;
    const t = Math.max(0, Math.min(1, ((at.x - g.a.x) * dx + (at.y - g.a.y) * dy) / (g.len * g.len)));
    this.best = Math.max(this.best, g.s0 + t * g.len);
  }
  ratio(): number {
    return Math.max(0, Math.min(1, this.best / Math.max(1, this.total)));
  }
}

/** the stage's bar in the met order, when its flags carry one (a loop: DirectLayout.flagsMet); none on every other stage */
export function metBarOf(stage: { spawnX: number; spawnY: number; exitTotemX: number; exitTotemY: number; checkpoints?: ReadonlyArray<{ x: number; y: number; reached: boolean; order?: number }> }): MetBar | null {
  const cps = stage.checkpoints ?? [];
  if (!cps.length || !cps.every((c) => c.order !== undefined)) return null;
  return new MetBar({ x: stage.spawnX, y: stage.spawnY }, cps, { x: stage.exitTotemX, y: stage.exitTotemY });
}
