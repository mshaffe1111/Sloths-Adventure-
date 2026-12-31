/**
 * WHERE THE WAY ON NEEDS A HOP (the lead, 12-31): he walks on in thought, his thumb to that side and nothing else, over the floors as they are, and the first place that stops him or drops him is told: a step he cannot
 * walk up, or a gap with nothing below to walk on over. What he can step down from and simply go on is neither. "Flick up to hop up or over" was said of the room between two low rocks with the ground running through
 * below, in 1-1 to every new child on some layouts (reference/qa-reports/gap-lesson/REPORT.md).
 */
import { DOUBLE_RISE, PHYS, WALL_H, blockBeside } from './physics.ts';

export interface HopFloor { x: number; y: number; width: number; height?: number; type: string; broken?: boolean }
export interface HopWater { x0: number; x1: number; surfaceY: number }
export const HOP = {
  /** half as wide as he is, and how tall (px) */ half: 19, tall: 48,
  /** he goes up a face no higher over his feet than this by himself (px): physics.ts forgive.mantle, 26, less what his own weight takes in the step he walks into it; and coming down past an edge, all of the 26 */ steps: 23, lip: 26,
  /** his feet no further over the floor than this: he stands on it (px) */ near: 24,
  /** and he is helped onto one that is so little over his feet as he comes down (px: physics.ts forgive.landPx) */ helps: 8,
  /** he stands on a floor till his middle is so far past its end (px) */ over: 5,
  /** a floor so far below still counts as one he steps down to (px): further down it is a drop, and that is no way on for a small child */ down: 170,
  /** a gap has a far side: so near at the furthest, no higher than so much and no lower than `down` (px). With none it is the way down a trunk, or the end of the world, and no hop's */ far: 460, up: 130,
  /** one step of the walk in thought (s) */ dt: 1 / 60,
} as const;

/** from (x, y), a floor's top he stands on, going `dir`, no further than `far` px: where he needs the hop, or undefined (nothing does, or something else takes him on: a springy cap) */
export function hopAhead(floors: readonly HopFloor[], waters: readonly HopWater[] | undefined, x: number, y: number, far: number, dir: 1 | -1 = 1): number | undefined {
  // (to the left it is the same way, seen in a mirror)
  const lo = Math.min(x, x + dir * far) - 40, hi = Math.max(x, x + dir * far) + 40, F = floors.filter((p) => !p.broken && p.type !== 'drift' && p.x < hi && p.x + p.width > lo && p.y < y + 400).map((p) => ({ a: dir > 0 ? p.x : -(p.x + p.width), b: dir > 0 ? p.x + p.width : -p.x, y: p.y, h: p.height ?? 0, wall: p.type === 'solid' && (p.height ?? 0) >= WALL_H, springs: p.type === 'bouncy' }));
  const end = x * dir + far; let at = x * dir, feet = y, vy = 0, left = at, top = y, stood = false;
  const under = (u: number, v: number) => { let on: (typeof F)[number] | undefined; for (const f of F) if (f.y >= v - 8 && f.y <= v + 8 && u > f.a - HOP.over && u < f.b + HOP.over && (!on || f.y < on.y)) on = f; return on; };
  // (who is in the air is on his way over something already: it is asked of who stands)
  { let on: (typeof F)[number] | undefined; for (const f of F) if (f.y >= feet - 8 && f.y <= feet + HOP.near && at > f.a - HOP.over && at < f.b + HOP.over && (!on || f.y < on.y)) on = f; if (!on) return undefined; feet = top = on.y; }
  const wide = floors.filter((p) => !p.broken).map((p) => ({ a: dir > 0 ? p.x : -(p.x + p.width), y: p.y })), gap = () => (wide.some((f) => f.a > left + 24 && f.a < left + HOP.far && f.y > top - HOP.up && f.y < top + HOP.down) ? left * dir : undefined);
  for (let n = 0; n < 200 + far && at < end; n++) {
    if (F.some((f) => f.springs && at + HOP.half > f.a && at - HOP.half < f.b && f.y >= feet - 40 && f.y <= feet + 8)) return undefined; // (he walks into a springy cap, and it throws him)
    const on = vy === 0 ? under(at, feet) : undefined;
    if (on) { stood = true; feet = on.y; left = on.b; top = feet; if (on.springs) return undefined; } else { const was = feet; vy += PHYS.gravDown * HOP.dt; feet += vy * HOP.dt; let land: (typeof F)[number] | undefined; for (const f of F) if (f.y >= was - HOP.helps && f.y <= feet && at > f.a - HOP.over && at < f.b + HOP.over && (!land || f.y < land.y)) land = f; if (land) { feet = land.y; vy = 0; if (land.springs) return undefined; if (waters?.some((w) => at * dir > w.x0 && at * dir < w.x1 && w.surfaceY > top - 40 && w.surfaceY < feet - 20)) return gap(); continue; } if (feet > top + HOP.down) return stood ? gap() : undefined; }
    const next = at + PHYS.maxRun * HOP.dt; let face: (typeof F)[number] | undefined;
    for (const f of F) if (f.wall && f.a >= at + HOP.half - 2 && f.a < next + HOP.half && blockBeside(feet, HOP.tall, { y: f.y, height: f.h }) && (!face || f.y < face.y)) face = f;
    if (face) { if (feet - face.y > (on ? HOP.steps : HOP.lip)) return feet - face.y <= DOUBLE_RISE ? face.a * dir : undefined; feet = face.y; vy = 0; at = face.a + 1; continue; }
    at = next;
  }
  return undefined;
}
