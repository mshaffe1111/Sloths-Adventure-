/**
 * THE TURNING SPIRE (4-9's piece, ENG-49A): the game stays flat and only the draw is round (the lead's ruling, 12-15 8:14 PM).
 *
 * A spire is a rock column of radius R. Its rings are written once in TURN SPACE (0 to C, C = 2 pi R, its circumference in world px) and
 * the kit lays `turns` copies of every ring side by side, so the flat stage repeats every C. Collision, physics, flags, respawn, the
 * bots and the level check see an ordinary flat stage: nothing in the engine wraps, and x never jumps.
 *
 * The camera's centre is locked to Pokey's x (spireCamX), so walking turns the spire and he stays at its front. A point at flat x sits
 * at the angle (x - centre) / R (0 = facing the camera); only the front half is drawn, plus the outer lip of a piece that sticks out past
 * the rock's edge (it is drawn before the rock, which hides its inner part). The draw is a straight side view: y is not changed.
 *
 * Pure numbers only: the drawing is spireArt.ts, the engine's hooks are engine.ts updateCamera and render (the spire branch).
 */

/** a spire as the stage lays it (world px; y down) */
export interface SpireSpec {
  /** the rock's radius */
  r: number;
  /** one ring's height: the rock strip's tile, ring over ring */
  ringH: number;
  /** a floor of the rings (any of them): the rock strip's tiling is anchored to it, so every ring's floor meets the same row of stone */
  ringY: number;
  /** the flat x of turn 0's angle 0 (the strip's u = 0) */
  x0: number;
  /** how many copies of the rings are laid side by side */
  turns: number;
  /** how far a ledge's front sticks out of the rock */
  depth: number;
  /** the rock's top and foot (y): above and below it, the backdrop */
  top: number;
  foot: number;
  /** its doors through to the far face, and its dead ends (spireDoor.ts) */
  doors?: import('./spireDoor.ts').SpireDoor[];
  /** the exit's own door (4-9: hers, at the top): its painted mouth drawn round behind the exit (spireDoorArt.ts) */
  exitDoor?: { x: number; y: number };
  /** THE FAR FACE (4-9: where the doors come out, the falls pour past and the light and the wind change): the middle of it round the
   *  spire (turn space, 0..C). As it turns to the front, the falls show behind the spire and its own light comes in (farness) */
  far?: { at: number };
  /** HER LEDGE at the top (4-9; the painting src/assets/w4-49/her-ledge.webp): its floor's two ends and its walking line (y). It is drawn
   *  round from the painting in slices (spireArt.ts drawHerLedge), not as a stone ledge */
  herLedge?: { x0: number; x1: number; y: number };
  /** what is set in its wall (spireArt.ts drawFaces; the art, spireFacesData.ts): its middle round the spire (turn space, 0..C) and its
   *  middle's y. To look at only: over his head, never by a way up or a door */
  faces?: SpireFace[];
}
export interface SpireFace { art: keyof typeof import('./spireFacesData.ts').FACES; u: number; y: number }

/** a ledge written once in turn space: its two ends (px round from turn 0's angle 0, 0..C, a1 > a0; a ledge may run past C) and its floor */
export interface RingLedge { a0: number; a1: number; y: number }

/** the spire's circumference: one turn of the flat strip (px) */
export const circ = (s: SpireSpec): number => 2 * Math.PI * s.r;

/** where the strip's picture is at flat x: 0..C (it repeats every turn) */
export function stripU(s: SpireSpec, x: number): number {
  const c = circ(s);
  return (((x - s.x0) % c) + c) % c;
}

/** a flat x's angle on the spire seen from a camera centred at `centre` (radians; 0 faces the camera, + to the right). The strip is flat,
 *  so there is no wrap: a copy one turn round is the same picture at the same angle only because the rings repeat */
export const angleAt = (s: SpireSpec, x: number, centre: number): number => (x - centre) / s.r;

/** the screen x (px from the spire's axis) of a point at angle `a` that stands `out` px off the rock */
export const sideX = (s: SpireSpec, a: number, out = 0): number => (s.r + out) * Math.sin(a);

/** the furthest angle a point `out` px off the rock still shows past the rock's edge (radians): past this it is behind the rock */
export const lipLimit = (s: SpireSpec, out: number): number => (out > 0 ? Math.PI - Math.asin(s.r / (s.r + out)) : Math.PI / 2);

/** the camera's left edge that puts the spire's axis, and Pokey on it, at the middle of the view */
export const spireCamX = (heroX: number, viewW: number): number => heroX - viewW / 2;

/** the rings laid flat: every ledge of turn space once per turn, `turns` times side by side, left to right */
export function unroll(s: SpireSpec, ledges: readonly RingLedge[]): Array<{ x0: number; x1: number; y: number; turn: number }> {
  const c = circ(s), out: Array<{ x0: number; x1: number; y: number; turn: number }> = [];
  for (let t = 0; t < s.turns; t++) for (const l of ledges) out.push({ x0: s.x0 + t * c + l.a0, x1: s.x0 + t * c + l.a1, y: l.y, turn: t });
  return out;
}

/**
 * How wide the slice at angle `a` may be (radians) for a surface `rad` px from the axis, seen with the look down `tiltSin` (sin of the
 * tilt) at `k` device px per world px. Every slice is SHEARED to the curve at its two sides (spireArt.ts shearStamp: the lead's send-back
 * 12-19 replaced ENG-49A's square slices, whose tops stepped), so a slice is a straight chord of the true curve: it may be as wide as keeps
 * that chord within SLICE.tol device px of the curve, across (the screen x goes as sin) and up (the look down's rise goes as 1 - cos):
 * the chord's error is the curve's bend times width squared over 8. Never under SLICE.px device px on the screen (toward the edge the face
 * turns away: a thinner slice is a draw call for less than a pixel; drawcheck's 400 calls a frame, PERFORMANCE-RULES §8.1).
 */
export function sliceWidth(a: number, rad: number, tiltSin: number, k: number): number {
  const at = (b: number) => {
    const bend = rad * k * Math.max(Math.abs(Math.sin(b)), tiltSin * Math.abs(Math.cos(b)), 1e-6);
    const wide = SLICE.px / (rad * k * Math.max(Math.abs(Math.cos(b)), 0.03));
    return Math.max(SLICE.min, Math.min(SLICE.max, Math.max(Math.sqrt((8 * SLICE.tol) / bend), wide)));
  };
  // (judged at both ends: toward the edge the curve bends harder along the slice)
  const w = at(a);
  return Math.min(w, at(a + Math.sign(a || 1) * w));
}

/** the slices' bounds: the most a sheared slice's straight edge may stray from the true curve (device px), the narrowest a slice is drawn on
 *  the screen (device px), and the narrowest and widest slice (radians) */
export const SLICE = { tol: 0.5, px: 3, min: 0.012, max: 0.35 } as const;

/** the rings laid flat with the ledges that meet (end to end, within a px, on the same floor) joined into one: a ring all the way round is
 *  one floor the whole way, never a floor a turn long with a seam at every turn (the bots' route landed a drop off a ring's end on the
 *  next turn's copy of the foot, 330 px on, and called it a glide: 4-97, ENG-49B) */
export function joinLedges<T extends { x0: number; x1: number; y: number }>(ledges: readonly T[]): T[] {
  const out: T[] = [];
  for (const l of [...ledges].sort((a, b) => a.y - b.y || a.x0 - b.x0)) {
    const last = out[out.length - 1];
    if (last && last.y === l.y && l.x0 <= last.x1 + 1) last.x1 = Math.max(last.x1, l.x1);
    else out.push({ ...l });
  }
  return out;
}

/** how much the view faces the far face (0..1): 1 with its middle at the front, falling off with the angle round to 0 a quarter turn
 *  away and on round the near side (0 with no far face) */
export function farness(s: SpireSpec, centre: number): number {
  if (!s.far) return 0;
  const c = circ(s);
  let a = ((stripU(s, centre) - s.far.at) / c) * 2 * Math.PI;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.max(0, Math.cos(a));
}
