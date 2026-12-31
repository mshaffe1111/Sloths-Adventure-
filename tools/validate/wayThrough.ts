/**
 * WAYS THROUGH A FLOOR: the moves of a found way (tools/inspect/route.ts findRoute) that the game cannot make, because they go down through wood. Two kinds:
 *   own      he goes straight down through the floor he stands on, away from its ends (there is no dropping through a piece: he leaves it by an end);
 *   between  he comes down past a floor that lies right over the place he lands on (he would stand on that one first).
 * A fault of the way-finder, never of a level. It is cured where a stage falls (a tower down, a spire: route.ts `falls`), and known everywhere else: wayThrough.known.json.
 */
import type { Route } from '../inspect/route.ts';
import type { Stage } from '../inspect/stages.ts';

/** he stands on a piece this far in from its end, or further (px): nearer, he has walked off it */
const IN = 14;
/** a way down is this deep, or deeper; a floor this near to either end of it is that end (px) */
const DEEP = 40, NEAR = 20;
export interface Through { kind: 'own' | 'between'; x: number; y: number; to: number }

export function throughFloors(stage: Pick<Stage, 'platforms'>, segs: Route['segs']): Through[] {
  const floors = stage.platforms.filter((q) => !q.broken && q.type !== 'bouncy');
  const over = (x: number, q: { x: number; width: number }) => x > q.x + IN && x < q.x + q.width - IN;
  const out: Through[] = [];
  for (const g of segs) {
    if (!['drop', 'hop', 'jump'].includes(g.kind) || g.y1 < g.y0 + DEEP) continue;
    const at = { x: Math.round(g.x0), y: Math.round(g.y0), to: Math.round(g.y1) };
    if (g.kind === 'drop' && Math.abs(g.x1 - g.x0) < NEAR && floors.some((q) => Math.abs(q.y - g.y0) < 3 && over(g.x0, q))) out.push({ kind: 'own', ...at });
    if (floors.some((q) => q.y > g.y0 + NEAR && q.y < g.y1 - NEAR && over(g.x1, q))) out.push({ kind: 'between', ...at });
  }
  return out;
}
