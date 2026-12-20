/**
 * net — the CLIMBABLE NET (4-5 "Together" in World 4's mix: "the soldiers' rope nets strung across a cascade: knotted rope ... The mesh
 * is a ladder, climbed any way, slow; taught over solid ground"). A stage piece any world may lay (GeneratedStage.nets): no stage id here.
 *
 * Unlike a trunk (up and down only, engine.ts the climb) or a rope (along only, rope.ts), a net is a SURFACE: he holds it by his hands
 * anywhere inside its box and climbs up, down and sideways at once, slowly, and stops wherever his thumb stops. A hole torn in it is not
 * held (he climbs round it). A net tied up out of reach (`off`) is not there to hold until Dot picks its knot (w4Kit.ts DotKnot).
 *
 * Pure: the engine (engine.ts updateNet) calls these with its own state; tests call them straight (net.test.ts).
 */

export interface NetHole { x0: number; x1: number; y0: number; y1: number }

export interface Net {
  id: number;
  /** the mesh's box (world px): his hands hold anywhere inside it, his feet never below `bottom` */
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  /** torn places, each a painted patch's box on the net's cell lines (NET_HOLES: 128, 160 or 192 world square): the torn middle of it
   *  is not held (his hands never go there), the cords round it are */
  holes?: NetHole[];
  /** boxes where the mesh is not drawn because a piece draws its own patch there (a slit's: w4Play.ts drawSlit); still held */
  cutouts?: NetHole[];
  /** tied up out of reach (a bundle under its knot): not held until a knot frees it (w4Play.ts) */
  off?: boolean;
  /** the holds Dot scouts for him, in order (his hands' points): she sits on the next one he needs (w4Net.ts stepScout) */
  scout?: Array<{ x: number; y: number }>;
}

export const NET = {
  /** his speeds on it (px/s): slow, a trunk is 220 (CLIMB_SPEED), a rope 120 (rope.ts ROPE_SPEED) */
  up: 110,
  down: 130,
  side: 90,
  /** his hands are this far over his feet (as on a rope, rope.ts HAND_REACH) */
  hands: 70,
  /** a grab this far past the net's side still takes it (he is slid onto it) */
  grabSide: 18,
  /** how far into a hole's edge his hands may not go (px) */
  holeMargin: 6,
  /** seconds of no movement on it before he counts as holding still (for Dot: a knot, a slit) */
  still: 0.1,
} as const;

/** his hands' point for feet at (x, y) */
export const handsOf = (x: number, y: number): { x: number; y: number } => ({ x, y: y - NET.hands });

/** the painted hole patches (netArt.ts): each box's size and the torn hole in its middle (world px) */
export const NET_HOLES: ReadonlyArray<{ box: number; hole: number }> = [{ box: 128, hole: 80 }, { box: 160, hole: 120 }, { box: 192, hole: 160 }];
/** the part of a hole's box he cannot hold: the torn middle of its patch (the whole box when it is no patch's size) */
export function holeTorn(h: NetHole): NetHole {
  const p = NET_HOLES.find((q) => Math.abs(h.x1 - h.x0 - q.box) < 1 && Math.abs(h.y1 - h.y0 - q.box) < 1);
  if (!p) return h;
  const m = (p.box - p.hole) / 2;
  return { x0: h.x0 + m, x1: h.x1 - m, y0: h.y0 + m, y1: h.y1 - m };
}
const inHole = (n: Net, hx: number, hy: number): boolean =>
  (n.holes ?? []).map(holeTorn).some((h) => hx > h.x0 - NET.holeMargin && hx < h.x1 + NET.holeMargin && hy > h.y0 - NET.holeMargin && hy < h.y1 + NET.holeMargin);

/** can his hands hold the net here (feet at x, y)? Inside its box, his feet not under its bottom, not in a hole, not tied up */
export function holdable(n: Net, x: number, y: number): boolean {
  if (n.off) return false;
  const h = handsOf(x, y);
  return h.x >= n.x0 && h.x <= n.x1 && h.y >= n.top && y <= n.bottom && !inHole(n, h.x, h.y);
}

/** the net he takes with a grab from feet at (x, y), and where it puts him (slid onto it from just past a side), or null */
export function netGrab(nets: readonly Net[], x: number, y: number): { net: Net; x: number } | null {
  for (const n of nets) {
    if (n.off || x < n.x0 - NET.grabSide || x > n.x1 + NET.grabSide) continue;
    const sx = Math.max(n.x0, Math.min(n.x1, x));
    if (holdable(n, sx, y)) return { net: n, x: sx };
  }
  return null;
}

export interface NetStep {
  x: number;
  y: number;
  /** how far he moved this frame (px; the climb clip's cycle runs on it, heroClips.ts climbU) */
  moved: number;
  /** pressing up at the top, down at the bottom, or sideways at a side (where an exit may take him: engine.ts updateNet) */
  atTop: boolean;
  atBottom: boolean;
  atSide: -1 | 0 | 1;
}

/**
 * one frame on the net: `dx` -1/0/1 (left/right) and `dy` -1/0/1 (up/down) held. Each way is taken on its own, so a push into a hole or
 * past an edge stops that way only (up and across a hole's side, he still goes up). Never leaves the box or enters a hole.
 */
export function stepOnNet(n: Net, x: number, y: number, dx: number, dy: number, dt: number): NetStep {
  let nx = x;
  let ny = y;
  let atSide: -1 | 0 | 1 = 0;
  let atTop = false;
  let atBottom = false;
  if (dy !== 0) {
    const want = y + dy * (dy < 0 ? NET.up : NET.down) * dt;
    // (his feet between the top his hands allow and the bottom)
    const lo = n.top + NET.hands;
    const cl = Math.max(lo, Math.min(n.bottom, want));
    if (cl !== want) {
      if (dy < 0) atTop = true;
      else atBottom = true;
    }
    if (holdable(n, nx, cl)) ny = cl;
    else {
      // into a hole: as close to its edge as he can get
      let s = y;
      const stepPx = dy;
      while (Math.abs(s - y) < Math.abs(cl - y) && holdable(n, nx, s + stepPx)) s += stepPx;
      ny = s;
    }
    if (dy < 0 && ny <= lo + 0.01) atTop = true;
    if (dy > 0 && ny >= n.bottom - 0.01) atBottom = true;
  }
  if (dx !== 0) {
    const want = x + dx * NET.side * dt;
    const cl = Math.max(n.x0, Math.min(n.x1, want));
    if (cl !== want || cl === (dx < 0 ? n.x0 : n.x1)) atSide = dx < 0 ? -1 : 1;
    if (holdable(n, cl, ny)) nx = cl;
    else {
      let s = x;
      while (Math.abs(s - x) < Math.abs(cl - x) && holdable(n, s + dx, ny)) s += dx;
      nx = s;
    }
  }
  return { x: nx, y: ny, moved: Math.abs(nx - x) + Math.abs(ny - y), atTop, atBottom, atSide };
}

/** a net hung beside `from` that his hands reach across its side this way (dir), at feet (x, y): he takes it, or null */
export function netBeside(nets: readonly Net[], from: Net, x: number, y: number, dir: -1 | 1 | number): Net | null {
  for (const n of nets) {
    if (n === from || n.off) continue;
    const nx = x + dir * 2;
    if (nx >= n.x0 - 2 && nx <= n.x1 + 2 && holdable(n, Math.max(n.x0, Math.min(n.x1, nx)), y)) return n;
  }
  return null;
}

/** his seconds of holding still on a net (engine.ts keeps it on PlayerState.netStill): 0 the moment he moves or lets go */
export const stepNetStill = (heldFor: number, onNet: boolean, moved: number, dt: number): number => (onNet && moved < 0.01 ? heldFor + dt : 0);

/** is he holding still on a net (for Dot: a knot, a slit, a caught Dot)? */
export const stillOnNet = (p: { climbing: boolean; netId?: number; netStill?: number }): boolean =>
  p.climbing && p.netId !== undefined && (p.netStill ?? 0) >= NET.still;

/**
 * the ledge a climb up off the net's top vaults him onto (feet at x, y at the top): a standable floor whose top is between his hands
 * and a little under his feet, within reach of his side. Null: there is none, he stays at the top.
 */
export function netVault<P extends { x: number; y: number; width: number; broken?: boolean }>(platforms: readonly P[], x: number, y: number): P | null {
  let best: P | null = null;
  let bd = Infinity;
  for (const p of platforms) {
    if (p.broken) continue;
    if (p.y < y - NET.hands - 24 || p.y > y + 12) continue;
    const d = x < p.x ? p.x - x : x > p.x + p.width ? x - (p.x + p.width) : 0;
    if (d > 44) continue;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** nets in groups: nets whose sides meet, hung over the same rows, are one group (he climbs across from one to the next) */
function netGroups(nets: readonly Net[]): Net[][] {
  const group = nets.map((_, i) => i);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i])));
  nets.forEach((a, i) => nets.forEach((b, j) => {
    if (j <= i) return;
    const meet = Math.abs(a.x1 - b.x0) <= 4 || Math.abs(b.x1 - a.x0) <= 4 || (a.x0 < b.x1 && b.x0 < a.x1);
    const rows = a.top < b.bottom - NET.hands && b.top < a.bottom - NET.hands;
    if (meet && rows) group[root(i)] = root(j);
  }));
  const groups = new Map<number, Net[]>();
  nets.forEach((n, i) => groups.set(root(i), [...(groups.get(root(i)) ?? []), n]));
  return [...groups.values()];
}

/** can he take net `n` standing on `p` (his hands inside the net, the ledge beside or under it)? */
const takesFrom = (n: Net, p: { x: number; y: number; width: number; broken?: boolean }): boolean =>
  !p.broken && p.x + p.width > n.x0 - NET.grabSide && p.x < n.x1 + NET.grabSide && p.y >= n.top + NET.hands && p.y <= n.bottom + 2;

/**
 * the ledges a net joins, for the level check (levelCheck.ts 3c) and the bots' route: from a ledge he can take the net from (its top
 * between his hands' reach and the net's bottom, beside or under the net) he can reach every ledge he can leave a net of the same group
 * onto: up at its top (the vault, netVault's reach) or down at its foot. Nets hung side by side are one group (he climbs across).
 * A net still tied up (`off`) counts as the net it will be: a knot unties it in play (w4Kit.ts DotKnot), and the bots prove that.
 * Pairs [from, to], each way it goes.
 */
export function netJoins<P extends { x: number; y: number; width: number; broken?: boolean }>(nets: readonly Net[], plats: readonly P[]): Array<[P, P]> {
  const out: Array<[P, P]> = [];
  for (const g of netGroups(nets)) {
    const from = new Set<P>();
    const to = new Set<P>();
    for (const n of g) {
      for (const p of plats) {
        if (p.broken) continue;
        const near = (pad: number) => p.x + p.width > n.x0 - pad && p.x < n.x1 + pad;
        // take it: standing there, his hands inside the net
        if (takesFrom(n, p)) from.add(p);
        // leave it: the vault at its top, or down at its foot
        if (near(44) && p.y >= n.top - 24 && p.y <= n.top + NET.hands + 12) to.add(p);
        if (near(0) && Math.abs(p.y - n.bottom) <= 12) to.add(p);
      }
    }
    for (const a of from) for (const b of to) if (a !== b) out.push([a, b]);
  }
  return out;
}

/** the nets he gets onto, for the level check's pickups (levelCheck.ts nearReachable): every net of a group he can take one of from a
 *  ledge he can reach (`reached`), as netJoins counts it (a tied-up net as the net it will be) */
export function netsHeld<P extends { x: number; y: number; width: number; broken?: boolean }>(nets: readonly Net[], plats: readonly P[], reached: (p: P) => boolean): Net[] {
  return netGroups(nets).filter((g) => g.some((n) => plats.some((p) => takesFrom(n, p) && reached(p)))).flat();
}

/** a pickup at (x, y) he touches while holding net `n` somewhere: inside its box, as high as his body reaches with his hands at its top
 *  (his hands NET.hands over his feet, his body some 60 over them) and as low as his feet go */
export const netTouches = (n: Net, x: number, y: number): boolean => x >= n.x0 - 24 && x <= n.x1 + 24 && y >= n.top - 20 && y <= n.bottom + 10;
