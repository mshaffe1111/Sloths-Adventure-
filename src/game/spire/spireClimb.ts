/**
 * THE WAY UP ON A TURNING SPIRE (ENG-SPIREFOOT 2; Matt on the live 4-9, 12-22: "Dont know where to climb"): every climb of a spire stage
 * (a vine of kind 'tree_climb': the way to the next ring, and the back-up ways after a miss) drawn as the braided VINE LADDER, our own
 * painting (tools/art/spire/climb-ladder.py: w4-49/climb-ladder.webp). A flat stage's climb is a pillar of rock with the kit's thin dull
 * vine on it (protoArt.ts drawProtoScene, which a spire never runs: no climb was drawn at all); on the mossy round wall that vine is one more
 * root. The ladder is brighter than the wall, its rungs are the only red wood on it, its foot stands on the ledge and its rails end over the
 * next one's lip. It leans on the ledges' fronts, not on the rock, so toward the tower's side it stands out against the sky.
 *
 * Drawn in flat world px through the projecting context (spireCtx.ts, which lays it round); one picture a height, baked once.
 */
import { canvas, drop, pic, type Pic } from './bake.ts';
import type { Vine } from '../types.ts';

/** the ladder (world px): its width, and how far its rails stand over the ledge it leads to and under the one it stands on (its lip) */
export const LADDER = { w: 84, over: 30, under: 3 } as const;
/** what Dot says of the first one (dotLinesData.ts; the lead, 12-22): on her spire the way up is a ladder, never a trunk */
export const CLIMB_TIP = { tip: 'lesson.climb.grab.ladder', pad: 'Jump at the ladder, hold Pad up.', keys: 'Jump at the ladder, hold W.' } as const;
/** the painting's rows (px at 2x: 168 x 517): a rung every 78, the cuts midway between two; the foot from its last cut to the rails' curled
 *  ends (its twin upside down is the top) */
const ROWS = { pitch: 78, cuts: [117, 195, 273, 351], foot: 429, end: 517 } as const;
const PX = 2;

let im: HTMLImageElement | null = null, started = false;
export function warmSpireClimb(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  const i = new Image();
  i.onload = () => { im = i; };
  i.src = new URL('../../assets/w4-49/climb-ladder.webp', import.meta.url).href;
}

const bakes = new Map<number, Pic>();
/** the whole ladder, `h` world px tall: the top (the foot upside down), as many rungs as fit, a little closer or wider to fit whole, the foot */
function ladder(h: number): Pic | null {
  const had = bakes.get(h);
  if (had || !im) return had ?? null;
  const w = LADDER.w * PX, H = Math.round(h * PX), end = ROWS.end - ROWS.foot, cv = canvas(w, H), g = cv.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  const mid = H - 2 * end, n = Math.max(1, Math.round(mid / ROWS.pitch));
  for (let i = 0; i < n; i++) {
    const y0 = end + Math.round((i * mid) / n), y1 = end + Math.round(((i + 1) * mid) / n);
    g.drawImage(im, 0, ROWS.cuts[i % ROWS.cuts.length], w, ROWS.pitch, 0, y0, w, y1 - y0);
  }
  g.drawImage(im, 0, ROWS.foot, w, end, 0, H - end, w, end);
  g.scale(1, -1);
  g.drawImage(im, 0, ROWS.foot, w, end, 0, -end, w, end);
  const p = pic(cv);
  bakes.set(h, p);
  return p;
}

/** let the baked ladders go (the stage is left) */
export function spireClimbRelease(): void {
  for (const p of bakes.values()) drop(p);
  bakes.clear();
}

/** the climbs a spire draws: every way up that is there to take */
export const spireClimbs = (vines: readonly Vine[]): Vine[] => vines.filter((v) => v.vineType === 'tree_climb' && !v.off);

/** every climb in view (y0..y1, world px), in flat world px */
export function drawSpireClimbs(ctx: CanvasRenderingContext2D, vines: readonly Vine[], view: { y0: number; y1: number }): void {
  warmSpireClimb();
  // (baked at near its own size: the cheap smoothing, PERFORMANCE-RULES §2.8)
  const was = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  for (const v of vines) {
    if (v.vineType !== 'tree_climb' || v.off) continue;
    const top = v.topY - LADDER.over, bottom = (v.bottomY ?? v.topY + 300) + LADDER.under;
    if (bottom < view.y0 || top - 60 > view.y1) continue;
    const p = ladder(bottom - top);
    if (p) ctx.drawImage(p, v.x - LADDER.w / 2, top, LADDER.w, bottom - top);
  }
  ctx.imageSmoothingQuality = was;
}
