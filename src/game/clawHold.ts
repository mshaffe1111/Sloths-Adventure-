/**
 * clawHold — DOT ON HIS CLAW (ENG-41A P3; World 4's mix, 4-1 "Out of the Gorge": "Pokey climbs out of the gorge with Dot hanging on to
 * his claw"; any stage may lay it): over a stretch the stage lays (direct/lay.ts Beat.claw), Dot holds his front claw: on the ground, up a
 * climb, hanging from a root or a rope. She is drawn at his paw in her painted perch (dotSprite.ts, the 'perch' frame: the lead, 12-12),
 * and the guide draws no second Dot (dotLight.ts DotLight.held: its words still come from her place).
 *
 * THE TUG (her one way to point, here): at a spot the stage lays (Beat.tug: the first loose rock), the first time he reaches it, she pulls
 * his claw toward the overhang, once: a lean of TUG.lean px that way and back over TUG.s, her frame tipped TUG.tilt. It never moves him.
 *
 * Pure: no canvas, no DOM, no stage id, world number, seed or x of its own. World px in, world px out.
 */

/**
 * where his front claw is, by what he is doing (from his middle x and his feet y; px): her FEET are on it (the lead, 12-12: "her toes on
 * the claw's top edge, his claw drawn over her toes, her body leaning back against the pull"). Up a climb and on a root it is his raised
 * hand, so she stands over it, never over his face (at his shoulder her perch sat on his face, ENG-41A still 2-vine)
 */
export const CLAW = {
  // (on the ground his front paw hangs at his hip, at his side's edge: she shows beside him, not hidden behind his shoulder)
  ground: { dx: 30, dy: -30 },
  climb: { dx: 10, dy: -104 },
  hang: { dx: 8, dy: -88 },
  /** her drawn size: her perch frame at this scale (about 0.45 of his height) */
  k: 0.42,
  /** her toes stand this far down into his claw (px): his claw, drawn over her, covers them */
  toes: 4,
  /** her lean back against the pull, away from him (rad, the way he faces) */
  lean: 0.22,
} as const;

export const TUG = {
  /** how long the tug lasts (s), how far his claw gives her way (px: a little; her feet stay on it, so it is her body that leans, never
   *  her place: at 26 px her feet left his paw and she hovered, ENG-41A still 3-tug) and how far further she leans (rad) */
  s: 0.9,
  lean: 6,
  tilt: 0.4,
  /** he is at a tug's spot within this far of its x (px) */
  reach: 60,
} as const;

export interface ClawStretch {
  x0: number;
  x1: number;
}

export interface Tug {
  x: number;
  /** the x she pulls toward (the overhang's middle) */
  toward: number;
}

/** what the stage lays (GeneratedStage.claw) */
export interface ClawRow {
  stretches: ClawStretch[];
  tugs: Tug[];
}

export interface ClawState {
  /** his claw's place now as she holds it (world px: her feet; the tug moves it her way) and which way she faces; `tilt` her lean as
   *  the world sees it (rad, + clockwise) */
  x: number;
  y: number;
  face: 1 | -1;
  tilt: number;
  /** she holds his claw now (he is inside a stretch) */
  on: boolean;
  /** the tugs done (by index) and the one playing: its index and how far through (s) */
  done: Set<number>;
  tug: { i: number; t: number } | null;
}

export function newClaw(): ClawState {
  return { x: NaN, y: NaN, face: 1, tilt: 0, on: false, done: new Set(), tug: null };
}

/** his claw's place (world px) for what he is doing, facing `facing` */
export function clawSpot(p: { x: number; y: number; facing: 1 | -1; climbing: boolean; hanging?: boolean }): { x: number; y: number } {
  const c = p.hanging ? CLAW.hang : p.climbing ? CLAW.climb : CLAW.ground;
  return { x: p.x + c.dx * p.facing, y: p.y + c.dy };
}

/** one step: she holds his claw in a stretch; at a tug's spot, the first time, she pulls toward its overhang */
export function stepClaw(s: ClawState, row: ClawRow, p: { x: number; y: number; facing: 1 | -1; climbing: boolean; hanging?: boolean }, dt: number): void {
  s.on = row.stretches.some((q) => p.x >= q.x0 && p.x <= q.x1);
  const at = clawSpot(p);
  // (she faces him, her body leaning back away from him: the pull)
  s.face = -p.facing as 1 | -1;
  s.tilt = CLAW.lean * p.facing;
  if (!s.on) {
    s.tug = null;
    s.x = at.x;
    s.y = at.y;
    return;
  }
  if (!s.tug) {
    const i = row.tugs.findIndex((t, k) => !s.done.has(k) && Math.abs(p.x - t.x) <= TUG.reach);
    if (i >= 0) {
      s.done.add(i);
      s.tug = { i, t: 0 };
    }
  }
  let dx = 0;
  if (s.tug) {
    s.tug.t += dt;
    const u = Math.min(1, s.tug.t / TUG.s);
    const dir = Math.sign(row.tugs[s.tug.i].toward - p.x) || p.facing;
    const k = Math.sin(Math.PI * u);
    dx = dir * TUG.lean * k;
    // (the tug: she leans further, toward the overhang, still facing his claw)
    s.face = -dir as 1 | -1;
    s.tilt = (CLAW.lean + TUG.tilt * k) * dir;
    if (u >= 1) s.tug = null;
  }
  s.x = at.x + dx;
  s.y = at.y;
}

/** the builder's check: each tug inside a stretch, a falling rock just ahead of it, and its `toward` under an overhang (a shelf over a floor) */
export function clawFaults(
  row: ClawRow,
  g: { platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number }>; rocks: ReadonlyArray<{ x: number; land: number }> },
): string[] {
  const out: string[] = [];
  for (const s of row.stretches) if (!(s.x1 > s.x0)) out.push(`claw stretch ${s.x0}..${s.x1}: empty`);
  for (const t of row.tugs) {
    const at = `tug at x ${t.x}`;
    if (!row.stretches.some((s) => t.x >= s.x0 && t.x <= s.x1)) out.push(`${at}: outside every claw stretch`);
    if (!g.rocks.some((r) => Math.abs(r.x - t.x) <= 400)) out.push(`${at}: no falling rock within 400 px (she tugs at the first loose rock)`);
    const shelf = g.platforms.find((q) => q.x <= t.toward && q.x + q.width >= t.toward && q.height <= 60 && g.platforms.some((f) => f !== q && f.x <= t.toward && f.x + f.width >= t.toward && f.y > q.y + 90 && f.y < q.y + 360));
    if (!shelf) out.push(`${at}: no overhang over x ${t.toward} (a thin shelf with a floor under it)`);
  }
  return out;
}
