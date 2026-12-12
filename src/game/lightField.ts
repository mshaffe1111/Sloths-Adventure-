/**
 * lightField — THE LIGHT QUERY (ENG-36L): how lit any point of the dark is, as the veil shows it. One answer the engine and every piece
 * read (PieceHost.lightAt; 3-6's ferns glint in it, ENG-36F), and the dark veil itself (zoneArt.ts drawDarkness) cuts its holes by the
 * same profiles and the same placement, so a thing that asks "am I lit?" can never disagree with the picture.
 *
 * The veil: ink over the whole view; each light cuts a hole (destination-out: the veil left is multiplied by 1 - a x profile); a woken
 * sky's shade lays ink back under its y and his own ring and the footings' keeps are cut again; the whole veil is drawn at `strength`
 * (depth x the dark's fade). So the light at a point is 1 - strength x the veil left there: 1 outside the dark or wholly lit, 1 - strength
 * at its darkest (0.15 in Dot's lamp's stretch: never fully black).
 *
 * Pure: no canvas, no DOM. Screen or world px alike (the caller hands lights and the point in one space).
 */

/** a hole's fall-off: 'soft' from a hot middle (a glowworm, a flower), 'ring' clear to near its edge (his own light, 8-4's jar),
 *  'lamp' clear to its SHAPE and gone a quarter further out (Dot's carried lamp: dotLamp.ts) */
export type HoleEdge = 'soft' | 'ring' | 'lamp';

/** one light in the veil: its middle, its radius across (and `ry` up and down: an oval; default round), its strength (default 0.97) */
export interface VeilLight {
  x: number;
  y: number;
  r: number;
  ry?: number;
  a?: number;
  edge?: HoleEdge;
  /** drawn exactly where it is (his own light, a footing's keep): a soft light otherwise drifts and breathes a little */
  still?: boolean;
  /** a FLOOR under it (Dot's lamp: his feet): this far under its middle (px) its light starts to fall off fast (FLOOR_FALL), so the
   *  ground he stands on never outshines the way on */
  fall?: number;
}

/** under a light's floor (VeilLight.fall): its share left `half` px under it, and gone by `gone` px (straight lines between) */
export const FLOOR_FALL = { half: 60, at: 0.35, gone: 160 } as const;
/** the share of a light left `d` px under its floor (1 at and over it) */
export function floorFall(d: number): number {
  if (d <= 0) return 1;
  if (d <= FLOOR_FALL.half) return 1 - ((1 - FLOOR_FALL.at) * d) / FLOOR_FALL.half;
  return Math.max(0, FLOOR_FALL.at * (1 - (d - FLOOR_FALL.half) / (FLOOR_FALL.gone - FLOOR_FALL.half)));
}

/** the lamp's hole is clear out to this share of its radius: the hole is drawn 1 / this times the lamp's shape, so the shape is full light */
export const LAMP_FULL = 0.8;

/** each profile's radial stops [at, alpha] (at: share of the hole's radius) and where its gradient starts (share of the radius) */
export const HOLE_STOPS: Record<HoleEdge, { from: number; stops: ReadonlyArray<readonly [number, number]> }> = {
  soft: { from: 0.1, stops: [[0, 1], [0.55, 0.75], [1, 0]] },
  ring: { from: 0, stops: [[0, 1], [0.72, 1], [0.86, 0.55], [1, 0]] },
  lamp: { from: 0, stops: [[0, 1], [LAMP_FULL, 1], [1, 0]] },
};
/** a profile's alpha at `n` (distance over the hole's radius): the baked picture's gradient, as math */
export function holeProfile(edge: HoleEdge, n: number): number {
  if (n >= 1) return 0;
  const { from, stops } = HOLE_STOPS[edge];
  const u = from > 0 ? (n - from) / (1 - from) : n;
  if (u <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [b, bv] = stops[i];
    if (u <= b) {
      const [a, av] = stops[i - 1];
      return av + ((bv - av) * (u - a)) / (b - a);
    }
  }
  return 0;
}

/**
 * Where light i of the veil's list is drawn at game time t (a soft light breathes and drifts a little, by its place in the list: the
 * veil's old look, unchanged); a ring or a lamp is drawn where it is. Written into `out` (nothing allocated).
 */
export function placeHole(l: VeilLight, i: number, t: number, out: { x: number; y: number; r: number; ry: number }): void {
  const edge = l.edge ?? 'soft';
  if (edge !== 'soft' || l.still) {
    out.x = l.x;
    out.y = l.y;
    out.r = l.r;
    out.ry = l.ry ?? l.r;
    return;
  }
  const k = 0.94 + 0.06 * Math.sin(t * 4 + i);
  out.x = l.x + Math.cos(t * 0.9 + i) * 8;
  out.y = l.y + Math.sin(t * 1.7 + i * 2.1) * 6;
  out.r = l.r * k;
  out.ry = (l.ry ?? l.r) * k;
}

/** a lamp's hole is drawn this many times its shape (its clear part is the shape) */
export const lampHoleScale = 1 / LAMP_FULL;

const at = { x: 0, y: 0, r: 0, ry: 0 };
/** how much of the veil light i takes away at (x, y), 0..1 (its alpha x its profile there) */
export function holeAt(l: VeilLight, i: number, t: number, x: number, y: number): number {
  placeHole(l, i, t, at);
  if (at.r <= 0 || at.ry <= 0) return 0;
  const dx = (x - at.x) / at.r, dy = (y - at.y) / at.ry;
  const n = Math.sqrt(dx * dx + dy * dy);
  const fall = l.fall === undefined ? 1 : floorFall(y - (at.y + l.fall));
  return (l.a ?? 0.97) * holeProfile(l.edge ?? 'soft', n) * fall;
}

/** a woken sky's shade (glowSky.ts skyShade, zoneArt.ts drawDarkness `shade`): ink back under `y` (soft over `edge` px above it) at `a`,
 *  then his own ring and the footings' keeps cut again */
export interface VeilShade {
  y: number;
  a: number;
  edge: number;
  recut: readonly VeilLight[];
}

/** the smoothstep the shade's soft top edge is baked with (zoneArt.ts shadeEdge) */
function shadeAt(s: VeilShade, y: number): number {
  if (y >= s.y) return s.a;
  if (y <= s.y - s.edge) return 0;
  const u = (y - (s.y - s.edge)) / s.edge;
  return s.a * u * u * (3 - 2 * u);
}

/**
 * THE LIGHT QUERY: how lit (x, y) is, 0..1, under a veil of `strength` (its depth x the dark's fade; 0: no dark) cut by `lights` (in the
 * veil's own order: a soft light's drift is by its place; the first `n` of them) at game time t, with an optional sky shade and his own
 * light (`hero`: heroLight). 1 - strength at its darkest.
 */
export function lightAt(x: number, y: number, lights: readonly VeilLight[], strength: number, t = 0, shade?: VeilShade, hero?: VeilLight, n = lights.length): number {
  if (strength <= 0) return 1;
  let left = hero ? 1 - holeAt(hero, 0, t, x, y) : 1;
  for (let i = 0; i < n; i++) left *= 1 - holeAt(lights[i], i, t, x, y);
  if (shade && shade.a > 0) {
    const s = shadeAt(shade, y);
    left = s + left * (1 - s);
    for (let i = 0; i < shade.recut.length; i++) left *= 1 - holeAt(shade.recut[i], i, t, x, y);
  }
  return 1 - strength * Math.max(0, Math.min(1, left));
}

/** his own light in the veil (zoneArt.ts drawDarkness cuts it first, and again after a sky's shade): `r` breathing a little */
export function heroLight(x: number, y: number, r: number, ring: boolean, t: number, out: VeilLight = { x: 0, y: 0, r: 0 }): VeilLight {
  out.x = x;
  out.y = y;
  out.r = r + Math.sin(t * 3) * 6;
  out.ry = undefined;
  out.a = 1;
  out.edge = ring ? 'ring' : 'soft';
  out.still = true;
  return out;
}
