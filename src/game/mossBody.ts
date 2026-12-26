/**
 * mossBody — THE ROCK UNDER A MOSS RUN IS ROCK TO HIM (ENG-MOSSBODY; found by DIRECT-47's bots on 4-7, the lead's brief 12-19).
 *
 * A run's rock body is drawn (pieces/mossPiece.ts drawBody) under its whole surface down to the view's foot: at a GROUND end it goes
 * straight down from the end; at a LIP end it breaks off in a rough undercut face (breakFace), set in further the deeper it goes. Until
 * now only the surface was anything to him (the slide): from the side or from below the body was air, so walking off a catch ledge that
 * starts under a lip, he fell inside the painted rock to the world's foot (4-7 lips D and E, 12 deaths a run).
 *
 * Here each run's two SIDE FACES, exactly where they are drawn: the end's own x straight down at a ground end; at a lip end the face's
 * polyline (MOSS_FACE, the numbers the drawing reads: mossPiece.ts MOSS_LAY.face is this object). The engine (engine.ts, after the walls)
 * holds his body out of each face as out of a wall; nothing he already overlaps as he comes down past a lip's corner may grow (the
 * grace: he is not snapped sideways off the corner, he slides down it as the undercut falls away). And a floor that MEETS a lip's
 * undercut (its near end under the lip, between the drawn face and the lip's x) is carried to the face at its own top: he stands on it
 * against the rock, never in a slot between the floor and the rock. Nothing here is drawn; the drawing is unchanged.
 * Pure: no canvas, no engine, no stage id, world, seed or x of its own.
 */
import { MOSS, type MossPath } from './mossSlide.ts';
import type { Platform } from './types.ts';

/**
 * A lip end's undercut face, as drawn (mossPiece.ts breakFace) and as solid:
 *   top    the face starts this far under the end's surface (px): the crust's half height, MOSS_ART.crust.h / 2 (mossBody.test.ts)
 *   step   every `step` px down it steps in by the `jag` profile plus `slant` a step, `max` at most
 *   clear  the faces are solid only this far under the end's own surface and deeper (MOSS.step): his feet at the end's height (a
 *          ground end's floor, a lip he is thrown from) never meet them
 */
export const MOSS_FACE = { top: 24, step: 46, jag: [0, 16, 6, 24, 10, 30, 14, 4], slant: 5, max: 90, clear: MOSS.step } as const;

/** one side of a run's rock body: the end's point, which way is OUT of the rock (+1: the run's right end, open to the right) */
export interface MossFace {
  run: number;
  x: number;
  y: number;
  out: 1 | -1;
  lip: boolean;
}

/** each run's two side faces */
export function mossFaces(paths: readonly MossPath[]): MossFace[] {
  const out: MossFace[] = [];
  paths.forEach((m, run) => {
    const P = m.run.pts, a = P[0], b = P[P.length - 1];
    out.push({ run, x: a.x, y: a.y, out: -1, lip: m.run.ends[0] === 'lip' });
    out.push({ run, x: b.x, y: b.y, out: 1, lip: m.run.ends[1] === 'lip' });
  });
  return out;
}

/** how far a lip's drawn face is set in at its i-th point (breakFace's own sum) */
const inset = (i: number) => Math.min(MOSS_FACE.max, MOSS_FACE.jag[i % MOSS_FACE.jag.length] + i * MOSS_FACE.slant);

/** the face's x at height y (null above where it is solid); a lip's face straight between its drawn points */
export function mossFaceX(f: MossFace, y: number): number | null {
  if (y < f.y + MOSS_FACE.clear) return null;
  if (!f.lip) return f.x;
  const d = (y - f.y - MOSS_FACE.top) / MOSS_FACE.step;
  if (d <= 0) return f.x;
  const i = Math.floor(d), t = d - i;
  return f.x - f.out * (inset(i) + (inset(i + 1) - inset(i)) * t);
}

/** the face's furthest-out x over the heights y0..y1 (null: no part of it there); it is straight between its points, so the furthest
 *  out is at a point or at the band's ends */
export function mossFaceOut(f: MossFace, y0: number, y1: number): number | null {
  const lo = Math.max(y0, f.y + MOSS_FACE.clear);
  if (lo > y1) return null;
  let best = mossFaceX(f, lo)!;
  const take = (x: number) => { best = f.out > 0 ? Math.max(best, x) : Math.min(best, x); };
  take(mossFaceX(f, y1)!);
  if (f.lip) {
    const base = f.y + MOSS_FACE.top;
    for (let i = Math.max(0, Math.ceil((lo - base) / MOSS_FACE.step)), y = base + i * MOSS_FACE.step; y < y1; i++, y += MOSS_FACE.step) take(f.x - f.out * inset(i));
  }
  return best;
}

/** a floor that meets a lip's undercut, carried to the face at its top (the floor's own id: standing on it is standing on that floor) */
export interface MossFill { floor: Platform; fill: Platform }

/**
 * The floors that MEET a lip's undercut: a solid floor whose top is under the lip (deeper than the face's clear) and whose near end lies
 * between the drawn face at that height and the lip's own x (1 px either side). Each is carried to the face at its top: a footing the
 * engine stands him on (engine.ts, the floors), never drawn.
 */
export function mossFills(faces: readonly MossFace[], platforms: readonly Platform[]): MossFill[] {
  const out: MossFill[] = [];
  for (const f of faces) {
    if (!f.lip) continue;
    for (const q of platforms) {
      if (q.type !== 'solid' || q.width <= 0) continue;
      const fx = mossFaceX(f, q.y);
      if (fx === null) continue;
      const near = f.out > 0 ? q.x : q.x + q.width;
      if (f.out > 0 ? near < fx - 1 || near > f.x + 1 : near > fx + 1 || near < f.x - 1) continue;
      const x0 = f.out > 0 ? fx : q.x, x1 = f.out > 0 ? q.x + q.width : fx;
      if (x1 - x0 <= q.width) continue;
      out.push({ floor: q, fill: { ...q, x: x0, width: x1 - x0 } });
    }
  }
  return out;
}

/** how far his body is into a face (px, along `out`), his body `half` either side of x and from `top` down to his feet */
export function mossFaceIn(f: MossFace, x: number, half: number, top: number, feet: number): number {
  const F = mossFaceOut(f, top, feet);
  if (F === null) return 0;
  return f.out > 0 ? F - (x - half) : x + half - F;
}
