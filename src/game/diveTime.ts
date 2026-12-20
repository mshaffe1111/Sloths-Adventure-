/**
 * diveTime — HOW LONG HER DIVES HOLD HIM (dive.ts, the Sovereign's dives: World 4's rides): the one definition the quick route model reads
 * (tools/inspect/eraRoll.ts variantRoute), as gaitTime.ts is for a walking giant, railTime.ts for a roof-rail head and wantTime.ts for a
 * want's wall. A model that walks a stage's floor knows nothing of her clock (ENG-46A fault job C, the lead 12-17: the roll guard gave 4-6
 * 76 s for a quick player; the quickest bots take 92 s on Easy, 109 s on Normal).
 *
 * A RIDE is a wake that carries him higher than any jump does (its height over maxRise), on his route (eraRoll ownX reaches it). At each
 * ride, in the order his route meets them: the rise (its height at the open leaf's rise, GLIDE.liftMax), plus the wait her clock FORCES
 * on any arrival, less his route's own time across the wake. A dive on a cycle forces no wait: a player can come to its lip just as it
 * blows (the arrival-phase wait was tried, 12-17: 104.8 s on 4-6, over the quickest real runs, 96.6 s, so not a floor). A great dive
 * (`once`), armed as he passes its mark, forces its tell and dive from then: a usable blow is the first one after his arrival. Each hold
 * pushes every later arrival back by itself. Two dives over one column (the twist) are one ride. A wake his route does not cross, or a
 * once-dive blown too far by his arrival (his route climbs past it), holds him nothing.
 *
 * A FLOOR: the step to the lip, a feather's wait, a missed blow and a let-go are left out, and the rise is counted without the ride's
 * spare (DIVE.rideSpare), so the model can only come in under a real quick run, never over it. Pure; no stage id, world number, seed or x.
 */
import { GLIDE } from './glide.ts';
import { divePhase, type DiveRow } from './dive.ts';
import { maxRise } from './protoCheck.ts';

/** what of a built stage the model reads: its dives (direct/lay.ts Beat.dives -> GeneratedStage.dives) */
export interface DiveTimeStage { dives?: readonly DiveRow[] }

/** his route's own seconds between two x on it (eraRoll.ts ownX): NaN where his route does not reach */
export type OwnTime = (x0: number, x1: number) => number;

/** one ride the model counts: its wake's span, when he reaches it, the wait for a usable blow, the rise, and what it adds */
export interface DiveHold { x0: number; x1: number; arrive: number; wait: number; rise: number; seconds: number }

/** a wake is a ride when it carries him higher than any jump does */
export const isRide = (d: DiveRow) => d.wake.bottom - d.wake.top > maxRise();
/** a ride's rise: its height at the open leaf's rise (without the ride's spare, DIVE.rideSpare: a floor) */
export const rideRise = (d: DiveRow) => (d.wake.bottom - d.wake.top) / GLIDE.liftMax;

/**
 * Her dives' seconds from the pieces' own times, as stageTime.ts playedKnotSeconds reads Dot's knots (ENG-45B): every ride's rise once
 * per column, and a great dive's tell and dive from his mark, less his walk from the mark to its lip at `walk` px/s. No route: the time
 * model's (stageTime.ts modelStage) walk already crosses each basin's span
 */
export function diveSeconds(dives: readonly DiveRow[], walk: number): number {
  const seen = new Set<string>();
  let t = 0;
  for (const d of dives) {
    if (!isRide(d)) continue;
    const k = `${d.wake.x0},${d.wake.x1},${d.wake.top},${d.wake.bottom}`;
    if (seen.has(k)) continue;
    seen.add(k);
    t += rideRise(d) + (d.once ? Math.max(0, d.tell + d.dive - Math.abs(Math.min(d.wake.x0, d.wake.x1) - d.once.at) / walk) : 0);
  }
  return t;
}

/** how far ahead the expected wait is reckoned (s): many of any cycle, so where the horizon cuts a gap off is lost in the mean */
const WAIT_HORIZON = 3600;

/**
 * HIS WAIT FOR HER TO COME ROUND (ENG-46E: 4-6 read typical 119 s against a kid's 135.7 s; the kid stood 37.6 s at the seven cycling
 * rides' lips, 3.3-7.4 s each, the time model none). At a ride on her cycle he arrives at no particular point of it, so he waits, on
 * average, for its next USABLE blow: a wake that still has its rise to blow (`wake.time - rideRise` of it left: patience.ts-style, her
 * clock not his thumb, the same for every player). The mean over arrivals spread evenly over her cycle: each gap between usable windows
 * g waited g/2 on average, so the sum of g^2 / 2 over a long horizon, divided by it. One per column (two dives over one column, the twist,
 * are one ride: either one's blow will do). A great dive (`once`) is diveSeconds' (its forced tell and dive), never here; a wake that
 * cannot carry him its rise at all holds him nothing here (the level check refuses such a ride). Not the quick floor (diveFloor): a player
 * can arrive just as it blows. Pure
 */
export function diveWaitSeconds(dives: readonly DiveRow[]): number {
  const cols = new Map<string, DiveRow[]>();
  for (const d of dives) {
    if (!isRide(d) || d.once || !(d.period > 0)) continue;
    const k = `${d.wake.x0},${d.wake.x1},${d.wake.top},${d.wake.bottom}`;
    cols.set(k, [...(cols.get(k) ?? []), d]);
  }
  let t = 0;
  for (const ds of cols.values()) {
    // (every usable window [start, start + wake.time - rise] of every dive over the column, in [0, WAIT_HORIZON))
    const wins: Array<[number, number]> = [];
    for (const d of ds) {
      const use = d.wake.time - rideRise(d);
      if (use < 0) continue;
      for (let s = d.offset + d.tell + d.dive; s < WAIT_HORIZON; s += d.period) wins.push([s, s + use]);
    }
    if (!wins.length) continue;
    wins.sort((a, b) => a[0] - b[0]);
    let sq = 0, at = 0;
    for (const [a, b] of wins) {
      if (a > at) sq += (a - at) ** 2;
      at = Math.max(at, b);
    }
    t += sq / 2 / WAIT_HORIZON;
  }
  return t;
}

/** the first time at or after `t` that great dive d (armed at `armedAt`) blows with at least `need` s left (Infinity: blown too far) */
function nextBlow(d: DiveRow, t: number, need: number, armedAt: number): number {
  const ph = divePhase(d, t, armedAt);
  if (ph.phase === 'wake' && d.wake.time * (1 - ph.u) >= need) return t;
  const start = armedAt + d.tell + d.dive;
  return d.wake.time >= need && start >= t ? start : Infinity;
}

/** each ride on his route, in the order he meets them; `startX`: where his route starts */
export function diveHolds(st: DiveTimeStage, own: OwnTime, startX: number): DiveHold[] {
  const rows = (st.dives ?? []).filter(isRide);
  // (one ride per column: dives that share a wake's box)
  const cols = new Map<string, DiveRow[]>();
  for (const d of rows) {
    const k = `${d.wake.x0},${d.wake.x1},${d.wake.top},${d.wake.bottom}`;
    cols.set(k, [...(cols.get(k) ?? []), d]);
  }
  const rides = [...cols.values()]
    .map((ds) => ({ ds, w: ds[0].wake, at: own(startX, Math.min(ds[0].wake.x0, ds[0].wake.x1)) }))
    .filter((r) => Number.isFinite(r.at))
    .sort((a, b) => a.at - b.at);
  const out: DiveHold[] = [];
  let late = 0;
  for (const { ds, w, at } of rides) {
    const arrive = at + late;
    const rise = rideRise(ds[0]);
    let blow = Infinity;
    for (const d of ds) {
      // (a dive on a cycle: he can arrive as it blows; a great dive: its first blow after he arms it)
      if (!d.once) { if (d.wake.time >= rise) blow = arrive; continue; }
      blow = Math.min(blow, nextBlow(d, arrive, rise, own(startX, d.once.at) + late));
    }
    if (!Number.isFinite(blow)) continue;
    const across = own(w.x0, w.x1);
    const seconds = Math.max(0, blow - arrive + rise - (Number.isFinite(across) ? across : 0));
    out.push({ x0: w.x0, x1: w.x1, arrive, wait: blow - arrive, rise, seconds });
    late += seconds;
  }
  return out;
}

/** the seconds her dives add to his route: every ride's hold */
export function diveFloor(st: DiveTimeStage, own: OwnTime, startX: number): number {
  return diveHolds(st, own, startX).reduce((sum, h) => sum + h.seconds, 0);
}
