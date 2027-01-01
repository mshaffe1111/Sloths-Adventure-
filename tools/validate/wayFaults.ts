/**
 * WAYS THE GAME DOES NOT ALLOW: the moves of a found way (tools/inspect/route.ts) that no player can make, or that would cost him what a way must not cost. Four kinds:
 *   own      straight down through the floor he stands on, away from its ends (there is no dropping through a piece: he leaves it by an end);
 *   between  down past a floor that lies over the place he lands on (he would stand on that one first);
 *   hurt     down onto a floor that hurts (Stage.heartFalls, engine.ts HURT_LINE_DEPTH), or on along it;
 *   rotten   on over breaking wood for longer than it holds.
 * A fault of the way-finder, never of a level. The first two are cured where a stage falls (a tower down, a spire: route.ts `falls`) and known elsewhere, level by level:
 * wayFaults.known.json (wayFaults.test.ts; the ruling and what the cure takes: reference/qa-reports/ENG-W5T/old-reds/WAY-FINDER.md).
 */
import { HURT_LINE_DEPTH } from '../../src/game/engine.ts';
import { CRUMBLE_HOLD } from '../../src/game/regrow.ts';
import type { Route } from '../inspect/route.ts';
import type { Stage } from '../inspect/stages.ts';

/** he stands on a piece this far in from its end, or further (px): nearer, he has walked off it */
const IN = 14;
/** a way down is this deep, or deeper; a floor this near to either end of it is that end (px) */
const DEEP = 40, NEAR = 20;
export const KINDS = ['own', 'between', 'hurt', 'rotten'] as const;
export interface WayFault { kind: (typeof KINDS)[number]; x: number; y: number; to: number }

export function wayFaults(stage: Pick<Stage, 'platforms'> & { heartFalls?: Stage['heartFalls'] }, segs: Route['segs']): WayFault[] {
  const floors = stage.platforms.filter((q) => !q.broken && q.type !== 'bouncy');
  const over = (x: number, q: { x: number; width: number }) => x > q.x + IN && x < q.x + q.width - IN;
  const out: WayFault[] = [];
  let on: object | undefined, walked = 0;
  for (const g of segs) {
    const add = (kind: WayFault['kind']) => out.push({ kind, x: Math.round(g.x0), y: Math.round(g.y0), to: Math.round(g.y1) });
    if (['drop', 'hop', 'jump'].includes(g.kind) && g.y1 >= g.y0 + DEEP) {
      if (g.kind === 'drop' && Math.abs(g.x1 - g.x0) < NEAR && floors.some((q) => Math.abs(q.y - g.y0) < 3 && over(g.x0, q))) add('own');
      if (floors.some((q) => q.y > g.y0 + NEAR && q.y < g.y1 - NEAR && over(g.x1, q))) add('between');
    }
    if ((stage.heartFalls ?? []).some((h) => !h.soft && h.y !== undefined && over(g.x1, { x: h.x0, width: h.x1 - h.x0 }) && g.y1 >= h.y - 1 && g.y1 <= h.y + HURT_LINE_DEPTH)) add('hurt');
    // (one piece walked in several bits is one walk; anything else but a walk, and he has left it)
    const p = g.kind === 'walk' && g.plat?.type === 'fragile' ? g.plat : undefined, hold = p && (p.crumbleAfter ?? p.creak ?? p.hold ?? CRUMBLE_HOLD);
    // (only what he walks ON it: a walk to a draft is drawn on past the piece's end, 5-5)
    const long = Math.abs(g.x1 - g.x0), dt = p && long > 0 ? g.dt * Math.max(0, Math.min(Math.max(g.x0, g.x1), p.x + p.width) - Math.max(Math.min(g.x0, g.x1), p.x)) / long : 0;
    walked = p === on ? walked + dt : dt; on = p;
    if (p && walked > hold! && walked - dt <= hold!) add('rotten');
  }
  return out;
}
