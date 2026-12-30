/**
 * heatGround — HOT GROUND WITH SHADE (ENG-W9HEAT, 12-25; direct/lay.ts Beat.hot and Beat.cools lay it, pieces/heatPiece.ts plays it, heatArt.ts draws it): World 9's first rule, for any level.
 *
 *   HEAT COSTS TIME, NEVER A HEART. Hot ground warms him while his feet are on it: he goes pink and hops from foot to foot (HEAT.hops), then he is slower (HEAT.slow on), and at the top he plops
 *   down and fans himself (HEAT.sit s, his thumb does nothing), gets up less hot (HEAT.up) and goes on. Running warms him faster than standing. No gauge: it is on the ground, and on him.
 *   ANYTHING COOL ENDS IT AT ONCE: shade, a puddle, ground that is not hot, water, a vine he holds. In the air he gets neither hotter nor cooler and has his whole pace, so A HOP IS
 *   THE WAY OVER: on the toy (31.1 s with no heat) who only runs loses about a second, who hops when his feet are hot less than half of one (tested).
 *   NOBODY IS STUCK: he gets up with enough left for the longest hot stretch a level may lay (tested), at his full pace. Who stands still sits, gets up, sits again, and loses time only.
 *   SHADE IS A THING IN THE WORLD, and may move: there and back (`goes.back`), or over him one way and gone for a while. Where it is comes from the game's time alone.
 *   Easy: HEAT.easy times as long to get hot. Nothing else changes.
 *
 * Pure: no drawing, no engine. A level lays hot strips and cool things as data; heatFaults says in words what is wrong with them: above all, from EVERY hot place a cool one is in an upright view, now
 * and at any time of a shade that moves.
 */

export const HEAT = {
  /** on hot ground: so long (s) from cool to the top, running, and standing still */
  run: 2.3, stand: 6,
  /** Easy: so many times as long */
  easy: 1.5,
  /** from here he hops from foot to foot; from here he is slower, more and more, down to this share of his pace at the top */
  hops: 0.2, slow: 0.2, least: 0.4,
  /** at the top he sits and fans himself this long (s), and gets up this hot */
  sit: 1.5, up: 0,
  /** the lead, 12-25: he sat so many times and nothing cooled him between: the next cool place shimmers, once, this long (s) */
  shows: 2, shimmer: 1.4,
  /** he counts as running over this (px/s) */
  runs: 60,
  /** his feet are on a strip this near its height; shade reaches this high over the ground it lies on */
  foot: 6, tall: 260,
  /** upright he sees so far ahead, standing (faceStone.ts FACE.ahead, measured), and so far behind; a cool place is in sight when this much of it is */
  ahead: 308, behind: 125, seen: 40,
  /** the least a hot strip and a cool place may be wide; the fastest a shade may go (px/s: he runs 285, so he can keep up with it, hopping too) */
  minHot: 100, minCool: 90, pace: 190,
  /** a cool place counts as in sight up to this much higher or lower than the hot one */
  level: 200,
} as const;

/** a strip of hot ground: from x0 to x1, on top of the floor at y */
export interface HotRow { x0: number; x1: number; y: number; /** (9-6; the lead, 12-29) whoever stays on it till he sits down has burnt himself: a heart, on Normal. Unset: time only */ burns?: true }
/** what is cool: a big leaf, a rock that leans over, a cloud, a wing going over, a puddle. `earth`: soft ground where he can MAKE a shade (9-1's planted stick): it is not cool and this piece draws
 *  nothing there, but it counts as a cool place in sight: ONLY where he can make the shade himself and has LEARNED it by then (the lead, 12-25; the level's own to keep). And the piece that lets a shade grow there asks for it (HeatDoor.coolNow) */
export type CoolKind = 'leaf' | 'rock' | 'cloud' | 'wing' | 'puddle' | 'earth';

/**
 * WHAT OTHER PIECES SAY AND ASK (PieceHost.heat): heat and shade that come, go and move as he plays: a look that slides over the ground, a crown that opens, a sleeper, a coat of mud. What is said holds
 * for ONE step and is said again each step it is wanted: stop saying it and it is gone, so a put-back needs nothing. Cool always wins. A level with nothing hot laid says `hot: []` in a beat, and has it.
 */
export interface HeatDoor {
  /** this stretch of ground is hot this step; its glow is drawn here */
  hotNow(x0: number, x1: number, y: number): void;
  /** this stretch is in shade this step (all of him in it is cool); a plain dark patch is drawn on the ground here, the thing that makes it by whoever says so; `own`: he draws the
   *  shadow himself too, in its own shape */
  coolNow(x0: number, x1: number, y: number, own?: boolean): void;
  /** nothing warms him this step, wherever he stands (a coat of wet mud); and he is drawn as ever, or by whoever says so */
  coolHim(): void;
  /** he is this much hotter (0 to 1), at once: once for one landing. Everywhere a hop is the way over hot ground, but where a level's own piece says otherwise (the lead, 12-25: 9-1, where only the
   *  stick is). Lost when something cool has him, or he sits */
  warmHim(by: number): void;
  /** (ENG-W6LEAF) at the top he does not rest here: he sits without a leaf, looks back over his shoulder this way, and whoever says it takes him there (stickPiece.ts) */
  turns(way: -1 | 1): void;
  /** is the ground at (x, y) hot now: laid or said, and nothing cool on it? (a stick's foot, a thing put down) */
  isHot(x: number, y: number): boolean;
  /** how hot he is, 0 to 1; he sits and fans himself */
  readonly heat: number;
  readonly sits: boolean;
}
/** a cool place: its middle x, how wide it is on the ground, the ground's y; `goes`: it moves to `to` in `s` seconds. `back`: rests `rest` s, and comes back the same way, and so on; without it, it is
 *  gone for `rest` s and then comes over from its x again. `from`: so many seconds into its round when the level starts */
export interface CoolRow { kind: CoolKind; x: number; w: number; y: number; goes?: { to: number; s: number; rest: number; back?: true; from?: number } }

/** how long a moving shade's whole round is (s); 0: it stands */
export const roundOf = (c: CoolRow): number => (!c.goes ? 0 : c.goes.back ? 2 * (c.goes.s + c.goes.rest) : c.goes.s + c.goes.rest);
/** where its middle is at t; NaN while it is gone */
export function coolX(c: CoolRow, t: number): number {
  const g = c.goes;
  if (!g) return c.x;
  const all = roundOf(c), u = (((t + (g.from ?? 0)) % all) + all) % all;
  if (u < g.s) return c.x + ((g.to - c.x) * u) / g.s;
  if (!g.back) return NaN;
  if (u < g.s + g.rest) return g.to;
  return u < 2 * g.s + g.rest ? g.to + ((c.x - g.to) * (u - g.s - g.rest)) / g.s : c.x;
}
/** is he (x, feet y) in this cool place at t? */
export function inCool(c: CoolRow, x: number, y: number, t: number): boolean {
  if (c.kind === 'earth') return false;
  const at = coolX(c, t);
  // (a puddle is cool to the feet, shade to all of him)
  return Math.abs(x - at) <= c.w / 2 && y <= c.y + HEAT.foot && y >= c.y - (c.kind === 'puddle' ? HEAT.foot : HEAT.tall);
}
export const onHot = (h: HotRow, x: number, y: number): boolean => x >= h.x0 && x <= h.x1 && Math.abs(y - h.y) <= HEAT.foot;

/** how he is: `heat` 0 to 1; `sits`: seconds of fanning still to go; `since`: how long ago he was cooled, and how hot he was then (for the look) */
/** how hot ground feels: what a level may have its own way (9-2 is a climb of a few steps on each floor, 9-1 a long way over it) */
export type HeatFeel = { readonly [K in 'run' | 'stand' | 'hops' | 'slow' | 'least' | 'up']: number };
export interface HeatRun { heat: number; sits: number; since: number; was: number; /** how often he sat since something cooled him */ sat: number; /** a level's own numbers (9-2's); unset: HEAT's */ feel?: HeatFeel }
export type HeatEvent = 'hops' | 'sits' | 'up' | 'cooled' | null;
export const newHeatRun = (feel?: HeatFeel): HeatRun => ({ heat: 0, sits: 0, since: Infinity, was: 0, sat: 0, ...(feel ? { feel } : {}) });

/** one step. `cool`: something cool has him; `hot`: his feet are on hot ground (cool wins); neither: he is in the air */
export function stepHeat(r: HeatRun, dt: number, him: { hot: boolean; cool: boolean; runs: boolean; /** hotter by this much, now (HeatDoor.warmHim) */ adds?: number }, easy: boolean): HeatEvent {
  const N = r.feel ?? HEAT;
  r.since += dt;
  if (him.cool) {
    const was = r.heat, sat = r.sits > 0;
    r.heat = 0; r.sits = 0; r.sat = 0;
    if (was < N.hops && !sat) return null;
    r.since = 0; r.was = was;
    return 'cooled';
  }
  if (r.sits > 0) {
    // (a jump that came in the same step: he drops back down first, and fans himself then)
    if (!him.hot) return null;
    r.sits -= dt;
    r.heat = N.up + (1 - N.up) * Math.max(0, r.sits / HEAT.sit);
    if (r.sits > 0) return null;
    r.sits = 0; r.heat = N.up;
    return 'up';
  }
  if (!him.hot && !him.adds) return null;
  const was = r.heat;
  r.heat = Math.min(1, r.heat + (him.adds ?? 0) + (him.hot ? dt / ((him.runs ? N.run : N.stand) * (easy ? HEAT.easy : 1)) : 0));
  // (he sits down on the ground, never in the air)
  if (r.heat >= 1 && him.hot) { r.sits = HEAT.sit; r.sat++; return 'sits'; }
  return was < N.hops && r.heat >= N.hops ? 'hops' : null;
}
/** the share of his pace he has */
export const paceOf = (r: HeatRun): number => { const N = r.feel ?? HEAT; return r.heat <= N.slow ? 1 : 1 - (1 - N.least) * ((r.heat - N.slow) / (1 - N.slow)); };

/** the names of its moments (Say.on): he sat down for the first time; something cool ended it for the first time */
export const HEAT_MOMENTS = { sat: 'heat:sat', cooled: 'heat:cooled' } as const;

/** the floor under a stretch, all of it, at this height? (floors may lie side by side) */
function floored(x0: number, x1: number, y: number, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): boolean {
  let at = x0;
  for (let go = true; go && at < x1; ) { go = false; for (const f of floors) if (Math.abs(f.y - y) < 1 && f.x0 <= at + 0.5 && f.x1 > at + 0.5) { at = f.x1; go = true; } }
  return at >= x1 - 0.5;
}
/** the stretches of floor that are not hot, as cool places that stand (each with its two ends) */
export function coolFloors(hot: readonly HotRow[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): HotRow[] {
  const out: HotRow[] = [];
  for (const f of floors) {
    let at = f.x0;
    for (const h of hot.filter((q) => Math.abs(q.y - f.y) < 1 && q.x1 > f.x0 && q.x0 < f.x1).sort((a, b) => a.x0 - b.x0)) { if (h.x0 - at >= HEAT.minCool / 2) out.push({ x0: at, x1: h.x0, y: f.y }); at = Math.max(at, h.x1); }
    if (f.x1 - at >= HEAT.minCool / 2) out.push({ x0: at, x1: f.x1, y: f.y });
  }
  return out;
}
/** is some of a stretch x0..x1 in an upright view from x, whichever way he looks? (how far to its near edge, and enough of it) */
const seenFrom = (x: number, way: 1 | -1, x0: number, x1: number): boolean => {
  const off = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, ahead = way > 0 ? x < x0 : x > x1;
  return off === 0 || off + HEAT.seen <= (ahead ? HEAT.ahead : HEAT.behind);
};

/** the cool place he should be shown from x: the nearest the way he looks, else the nearest behind him (each a stretch) */
export function nextCool(places: ReadonlyArray<HotRow>, x: number, y: number, way: 1 | -1): HotRow | null {
  let best: HotRow | null = null, least = Infinity;
  for (const c of places) {
    if (Math.abs(c.y - y) > HEAT.level) continue;
    const off = Math.max(c.x0 - x, x - c.x1, 0), behind = way > 0 ? c.x1 < x : c.x0 > x, d = off + (behind ? 1e5 : 0);
    if (d < least) { least = d; best = c; }
  }
  return best;
}
/** what is wrong with a level's hot ground, in words; none: it can be played as the rule says */
export function heatFaults(hot: readonly HotRow[], cools: readonly CoolRow[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, /** where he starts, and every flag */ stands: ReadonlyArray<{ x: number; y: number }> = []): string[] {
  const out: string[] = [];
  for (const h of hot) {
    const at = `hot ground ${h.x0}..${h.x1}`;
    if (h.x1 - h.x0 < HEAT.minHot) out.push(`${at}: ${h.x1 - h.x0} px wide, under ${HEAT.minHot}: he is over it before he knows`);
    if (!floored(h.x0, h.x1, h.y, floors)) out.push(`${at}: no floor under all of it at ${h.y}`);
    for (const s of stands) if (onHot(h, s.x, s.y) && !cools.some((c) => !c.goes && inCool(c, s.x, s.y, 0))) out.push(`${at}: he starts, or comes back, on it at ${s.x}`);
  }
  for (const c of cools) {
    const at = `the ${c.kind} at ${c.x}`, g = c.goes, lo = Math.min(c.x, g?.to ?? c.x) - c.w / 2, hi = Math.max(c.x, g?.to ?? c.x) + c.w / 2;
    if (c.w < HEAT.minCool) out.push(`${at}: ${c.w} px of cool, under ${HEAT.minCool}: he does not fit`);
    // (one that comes over and goes may begin and end past the floor: a wing over a gorge)
    if (g && !g.back ? !floors.some((f) => Math.abs(f.y - c.y) < 1 && f.x1 > lo && f.x0 < hi) : !floored(lo, hi, c.y, floors)) out.push(`${at}: no floor under its cool at ${c.y}`);
    if (!g) continue;
    if (c.kind === 'puddle' || c.kind === 'rock' || c.kind === 'earth') out.push(`${at}: ${c.kind === 'earth' ? 'earth' : `a ${c.kind}`} does not move`);
    const v = Math.abs(g.to - c.x) / g.s;
    if (!(v <= HEAT.pace)) out.push(`${at}: it goes ${Math.round(v)} px/s, over ${HEAT.pace}: he cannot walk in it`);
    if (g.rest < 0.5) out.push(`${at}: it rests ${g.rest} s, under 0.5: he does not see it turn`);
  }
  // FROM EVERY HOT PLACE A COOL ONE IS IN SIGHT, whichever way he looks, at any time
  const still = [...coolFloors(hot, floors), ...cools.filter((c) => !c.goes).map((c) => ({ x0: c.x - c.w / 2, x1: c.x + c.w / 2, y: c.y }))], movers = cools.filter((c) => c.goes);
  const longest = movers.reduce((a, c) => Math.max(a, roundOf(c)), 0), until = movers.length > 1 ? Math.max(60, longest) : longest;
  for (const h of hot) {
    let from = NaN, to = NaN, when = 0;
    for (let x = h.x0; x <= h.x1; x += 10) for (const way of [1, -1] as const) {
      if (still.some((c) => Math.abs(c.y - h.y) <= HEAT.level && seenFrom(x, way, c.x0, c.x1))) continue;
      let dark = -1;
      for (let t = 0; t <= until && dark < 0; t += 0.25) if (!movers.some((c) => { const m = coolX(c, t); return m === m && Math.abs(c.y - h.y) <= HEAT.level && seenFrom(x, way, m - c.w / 2, m + c.w / 2); })) dark = t;
      if (dark >= 0) { if (from !== from) { from = x; when = dark; } to = x; }
    }
    if (from === from) out.push(`hot ground ${h.x0}..${h.x1}: from ${from} to ${to} nothing cool is in an upright view${movers.length ? ` (at ${when.toFixed(1)} s)` : ''}: he sees ${HEAT.ahead} px ahead and ${HEAT.behind} behind`);
  }
  return out;
}
