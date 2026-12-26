/**
 * World 4's pieces for Pokey and Dot on the soldiers' nets (4-5 "Together"; ENG-45A), beside w4Kit.ts's knots:
 *
 *   timed trips   a knot whose trip is timed (DotKnot.timed): send her between the rocks, or after the chimes go quiet. A gust blowing
 *                 over her path, or a rock warning or falling across it, turns her back to him (tripHazard): she is never struck and never
 *                 shown hurt, she flaps back startled (a beat early for a rock, on its warning), and the knot stays tied.
 *
 *   hold it open  a torn SLIT in a net, too tight for her: he hangs still on the net at the slit and holds it wide; she slips through to a
 *                 far knot (one with no place under it for him) and picks it from her side. He lets go before she is through: she backs
 *                 out, unhurt, and waits (only time is lost). Easy: the slit is wider (a shorter hold, a wider place to hold it from).
 *   she scouts   on a net with a marked way (Net.scout), Dot sits on the next hold he needs and hops on to the one after as his hands
 *                 reach it (stepScout, scoutAt). Never while she is out on a knot or slipping through a slit.
 *
 * Pure (no canvas, no engine): w4Play.ts runs it, the tests call it straight.
 */
import { ROCK, rockAt, type RockDrop } from './rockfall.ts';
import { zoneState, type Zone } from './zones.ts';
import { KNOT_MARK_FADE, dotBeside, knotSpotX, type DotKnot, type HimAt } from './w4Kit.ts';
import { DOT_LINES } from './dotLinesData.ts';

/** the box her trip crosses (from where she sets off: beside him on the spot, `him` (w4Kit.ts dotBeside, ENG-W4MID: as dotAtKnot draws
 *  her), else by the spot's head, or her `from`; to the knot), with room for her wings */
export function tripBox(k: DotKnot, him?: HimAt): { x0: number; x1: number; y0: number; y1: number } {
  const sx = knotSpotX(k);
  const face = k.x <= sx ? -1 : 1;
  const b = him && !k.from ? dotBeside(him.x, him.feet, (-face) as -1 | 1) : null;
  const hx = k.from ? k.from.x : b ? b.x : sx + face * 22;
  const hy = k.from ? k.from.y : b ? b.y : k.ground - 92;
  const px = k.x - face * 26;
  const py = k.y + 4;
  return { x0: Math.min(hx, px) - 24, x1: Math.max(hx, px) + 24, y0: Math.min(hy, py) - 40, y1: Math.max(hy, py) + 24 };
}

/** what would turn her back on a timed trip now: a wind zone BLOWING over her path, or a rock warning or falling across it; else null */
export function tripHazard(k: DotKnot, zones: readonly Zone[], rocks: readonly RockDrop[], t: number, him?: HimAt): 'gust' | 'rock' | null {
  if (!k.timed) return null;
  const b = tripBox(k, him);
  for (const r of rocks) {
    if (r.x + ROCK.radius < b.x0 || r.x - ROCK.radius > b.x1 || r.land < b.y0 || r.top > b.y1) continue;
    const ph = rockAt(r, t).phase;
    if (ph === 'warn' || ph === 'fall') return 'rock';
  }
  for (const z of zones) {
    if (z.kind !== 'wind' || z.x1 < b.x0 || z.x0 > b.x1 || z.bottom < b.y0 || z.top > b.y1) continue;
    if (zoneState(z, t).phase === 'active') return 'gust';
  }
  return null;
}

export interface Slit {
  /** the slit's middle (world px), on a net */
  x: number;
  y: number;
  /** the edge he holds it from (-1 its left, 1 its right: the side he comes from), so its middle is clear for Dot */
  side: -1 | 1;
  /** where he holds it from: his middle within x0..x1 (at that edge), his feet near `feet` (on the net) */
  x0: number;
  x1: number;
  feet: number;
  /** the far knot she slips through to (an index into the stage's w4 knots) */
  knot: number;
}

/** Normal: he holds still this long before it is wide enough; she takes `through` to slip through; `wider` px each side of his place */
export const SLIT = { hold: 1.2, through: 0.8, wider: 0, reach: 40 } as const;
/** Easy: the slit is wider (World 4's mix, 4-5): held open sooner, from a wider place */
export const SLIT_EASY = { hold: 0.6, through: 0.8, wider: 14, reach: 40 } as const;
/**
 * where he holds a slit from (the lead 12-15: no new pose; he holds it from its EDGE, his hand on the near edge, his body beside it, the
 * middle clear for Dot): his middle at the patch box's edge on his side (`edge` from the slit's middle), `half` either way, his hands at
 * the slit's middle height. Pokey is 38 wide, so his body stays clear of the opening (~76 wide held)
 */
export const SLIT_HOLD = { edge: 64, half: 20 } as const;
export function slitSpot(x: number, y: number, side: -1 | 1, hands: number): { x0: number; x1: number; feet: number } {
  const cx = x + side * SLIT_HOLD.edge;
  return { x0: cx - SLIT_HOLD.half, x1: cx + SLIT_HOLD.half, feet: y + hands };
}
export type SlitTimes = { readonly hold: number; readonly through: number; readonly wider: number; readonly reach: number };
export const slitTimes = (easy: boolean): SlitTimes => (easy ? SLIT_EASY : SLIT);

export type SlitPhase = 'shut' | 'through' | 'done';
export interface SlitState { phase: SlitPhase; t: number }
export const newSlit = (): SlitState => ({ phase: 'shut', t: 0 });

/** is he in the slit's place (his middle, his feet)? */
export const atSlit = (s: Slit, px: number, feetY: number, T: SlitTimes = SLIT): boolean =>
  px >= s.x0 - T.wider && px <= s.x1 + T.wider && Math.abs(feetY - s.feet) <= T.reach;

/** one frame: `holding` = he hangs still in its place on the net */
export function stepSlit(st: SlitState, holding: boolean, dt: number, T: SlitTimes = SLIT): SlitState {
  if (st.phase === 'done') return st;
  if (st.phase === 'shut') {
    const t = holding ? st.t + dt : 0;
    return t >= T.hold ? { phase: 'through', t: 0 } : { phase: 'shut', t };
  }
  // slipping through: he lets go, she backs out (and it starts again from shut)
  if (!holding) return { phase: 'shut', t: 0 };
  const t = st.t + dt;
  return t >= T.through ? { phase: 'done', t: 0 } : { phase: 'through', t };
}

/** how wide it is drawn (0 shut .. 1 held wide): opening as he holds, wide while she slips through, falling shut once she is past */
export function slitOpen(st: SlitState, T: SlitTimes = SLIT, since = 0): number {
  if (st.phase === 'shut') return Math.min(1, st.t / T.hold);
  if (st.phase === 'through') return 1;
  return Math.max(0, 1 - since / 0.5);
}

/**
 * SHOWING AND SAYING THE PLACE (ENG-SLITCUE; Matt 12-19 on 4-5: "There is nothing to signal dot to drop the additional netting"): a shut
 * slit shows the knot spot's own glowing mark at its hold place (w4Play.ts drawSpotMark, the mark a knot's spot has), fading once she is
 * through (slitMark); while he is on its net (or hangs by its far knot) Dot waits at the tear's near edge, facing him (dotAtSlit `waiting`);
 * and hanging still there anywhere but the place for `stuck` seconds, she says where (SLIT_WHERE), ONCE a stage (the page says the same
 * words once a stage, dotSay.ts REPEAT.plain: Matt 10-29; the lead's ruling 12-20), and it comes down once the far knot is free (W4Host.unsay).
 * `frame`: seconds of that still before the view has eased over to frame the tear with him (w4Play.ts look). `far`: how near (px) his hands come to a far knot that only a slit frees to count as hanging by it ("hang still by the bundle")
 */
export const SLIT_CUE = { stuck: 2, far: 200, edge: 40, glide: 0.3, frame: 1 } as const;

/** how bright a slit's mark at its hold place is (0 = gone): lit while it is shut or she is in it, fading once she is through (as a
 *  freed knot's mark does, w4Kit.ts KNOT_MARK_FADE) */
export function slitMark(st: SlitState, sinceDone: number): number {
  if (st.phase === 'done') return Math.max(0, 1 - sinceDone / KNOT_MARK_FADE);
  return 1;
}

/** where Dot waits for him at a shut slit: at the tear's near edge (his side), at its middle's height */
export const slitWaitAt = (s: Pick<Slit, 'x' | 'y' | 'side'>): { x: number; y: number } => ({ x: s.x + s.side * SLIT_CUE.edge, y: s.y - 10 });

/** is he hanging by a far knot (his hands within SLIT_CUE.far of it)? */
export const byFarKnot = (k: { x: number; y: number }, px: number, feetY: number, hands: number): boolean =>
  Math.abs(px - k.x) <= SLIT_CUE.far && Math.abs(feetY - hands - k.y) <= SLIT_CUE.far;

/** the row of Dot's line when he hangs still in the wrong place (dotLinesData.ts: a change is a text edit in that one row) */
export const SLIT_WHERE_ID = 'w4.slit.where';
export const SLIT_WHERE: string = DOT_LINES.find((q) => q[0] === SLIT_WHERE_ID)?.[5] ?? '';

export interface SlitCue {
  /** seconds he has hung still in the wrong place */
  t: number;
  /** the clock when she said where (-Infinity: not yet; she says it once) */
  at: number;
}
export const newSlitCue = (): SlitCue => ({ t: 0, at: -Infinity });

/** one frame: `stuck` = he hangs still on the slit's net (or by its far knot), not in its place, while it is shut. `say`: she says it now
 *  (once: never again once said) */
export function stepSlitCue(c: SlitCue, stuck: boolean, dt: number, clock: number): SlitCue & { say: boolean } {
  const t = stuck ? c.t + dt : 0;
  const say = stuck && t >= SLIT_CUE.stuck && c.at === -Infinity;
  return { t, at: say ? clock : c.at, say };
}

/** where Dot is while she slips through (null when she is not at it): from by his head, into the slit, and out of sight beyond it.
 *  `waiting`: he is on its net (or by its far knot) and it is shut: she waits at its near edge for him (slitWaitAt), facing him */
export function dotAtSlit(s: Slit, st: SlitState, t: number, T: SlitTimes = SLIT, waiting = false): { x: number; y: number; alpha: number; face?: -1 | 1 } | null {
  // (in the slit's open middle, away from his side, never behind his head: the lead 12-15; w4Play.ts draws her in front of him)
  if (st.phase === 'shut') {
    const w = slitWaitAt(s);
    const bob = Math.sin(t * 6) * 3;
    if (st.t <= 0) return waiting ? { x: w.x, y: w.y + bob, alpha: 1, face: s.side } : null;
    // she waits in the slit's middle while he opens it (gliding in from its near edge when she was waiting there)
    const u = waiting ? Math.min(1, st.t / SLIT_CUE.glide) : 1;
    return { x: w.x + (s.x - w.x) * u, y: s.y - 10 + bob, alpha: 1 };
  }
  if (st.phase !== 'through') return null;
  const u = Math.min(1, st.t / T.through);
  // through the opening, away from him, fading as she goes past the net
  return { x: s.x - s.side * 30 * u, y: s.y - 10 + 10 * Math.sin(u * Math.PI), alpha: 1 - 0.7 * u };
}

// ───────────────────────────── she scouts ─────────────────────────────

/** how near his hands must come to a hold to have reached it (px), and how long her hop to the next takes (s) */
export const SCOUT = { reach: 44, hop: 0.6 } as const;

export interface ScoutState {
  /** the next hold he needs (holds.length: the way is done) */
  i: number;
  /** where her hop to it set off from, and how far into it she is (s) */
  from: { x: number; y: number } | null;
  t: number;
  /** he held this net the frame before */
  on: boolean;
}
export const newScout = (): ScoutState => ({ i: 0, from: null, t: 0, on: false });

/** one frame: `hands` his hands' point, `onNet` he holds this net now */
export function stepScout(holds: ReadonlyArray<{ x: number; y: number }>, st: ScoutState, hands: { x: number; y: number }, onNet: boolean, dt: number): ScoutState {
  if (!onNet) return { ...st, on: false };
  let { i, from, t } = st;
  // (taking hold of the net: she flies out from by him to the hold he needs)
  if (!st.on) {
    from = { x: hands.x - 20, y: hands.y - 30 };
    t = 0;
  }
  while (i < holds.length && Math.hypot(hands.x - holds[i].x, hands.y - holds[i].y) < SCOUT.reach) {
    from = { x: holds[i].x, y: holds[i].y };
    i++;
    t = 0;
  }
  return { i, from, t: t + dt, on: true };
}

/** where she is (null: not scouting): hopping in an arc from `from` to the next hold, then sitting on it */
export function scoutAt(holds: ReadonlyArray<{ x: number; y: number }>, st: ScoutState): { x: number; y: number; sitting: boolean } | null {
  if (!st.on || st.i >= holds.length) return null;
  const to = holds[st.i];
  if (!st.from || st.t >= SCOUT.hop) return { x: to.x, y: to.y - 6, sitting: true };
  const u = st.t / SCOUT.hop;
  const e = u * u * (3 - 2 * u);
  return { x: st.from.x + (to.x - st.from.x) * e, y: st.from.y + (to.y - 6 - st.from.y) * e - 30 * Math.sin(e * Math.PI), sitting: false };
}
