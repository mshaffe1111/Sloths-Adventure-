/**
 * netPaws — HIS PAWS CLOSE ON THE NET (ENG-W5T, the lead 12-23; READ-2, 5-7: "both paws are above the top rope, holding air"). A net holds him by a
 * point 70 px over his feet (net.ts NET.hands) and lets that rise to its top edge, while the climbing clip's upper paw is 98 to 115 px over them: at the
 * top row of any net he held the air 28 to 45 px over the rope. This moves only the PICTURE: how far down he is drawn so his upper paw closes on
 * the top rope, and lower down, as he goes across or hangs still, on the cord nearest it. His body, his reach and every route are as they were.
 */
import { NET, type Net } from './net.ts';

/** his upper paw's top over his feet in each frame of the climb clip (move-climb.webp, world px, measured on its alpha) */
export const CLIMB_PAW: readonly number[] = [112.4, 109.7, 107.9, 105.3, 101.3, 98.1, 107.1, 111.5, 115.5, 115.1, 113.7, 112.4, 111.5, 110.6, 110.2, 108.8, 107.1, 105.3, 104.4, 103.9, 103.5];
/** from its top down to where it closes round a cord */
const GRIP = 10;
const N = CLIMB_PAW.length;
/** the clip shows a frame at a time; his body follows the paw's line through it, smoothed, not its steps (the paw stays within 5 px of the cord) */
const EVEN = CLIMB_PAW.map((_, i) => [-3, -2, -1, 0, 1, 2, 3].reduce((a, k) => a + CLIMB_PAW[(i + k + N) % N], 0) / 7);
/** where the paw closes, px over his feet, at `u` (0..1) of the climb's cycle (heroClips.ts climbU) */
export function pawOver(u: number): number {
  const f = (((u % 1) + 1) % 1) * N - 0.5, i = Math.floor(f), k = f - i;
  return EVEN[(i + N) % N] * (1 - k) + EVEN[(i + 1 + N) % N] * k - GRIP;
}
const MID = EVEN.reduce((a, b) => a + b, 0) / N - GRIP;
/** the cords across the mesh (netArt.ts: the first half a cell under the top, then one a cell) */
const CELL = 32;
/** the cord he takes at this height: the top rope, or the nearest under it */
export function cordAt(n: Pick<Net, 'top'>, y: number): number {
  const paw = y - MID, k = Math.round((paw - n.top - CELL / 2) / CELL);
  return k < 0 || paw < n.top + CELL / 4 ? n.top : n.top + CELL / 2 + k * CELL;
}
/** how far down (px; up a little, on to a cord just over it) he is drawn, held there: `across`: going sideways or hanging still */
export function pawsTo(n: Pick<Net, 'top' | 'bottom'>, y: number, u: number, across: boolean): number {
  const paw = y - pawOver(u), over = Math.max(0, n.top - paw);
  // (a net no taller than he is: his feet are never drawn far under it)
  const most = Math.max(0, n.bottom + 10 - y);
  return Math.min(most, across ? cordAt(n, y) - paw : over);
}
/**
 * HE NEVER JUMPS (the lead, 12-23): coming to the top row, leaving it, catching a net out of a leap, his picture closes on it and lets go no faster than
 * he climbs down a net (NET.down). And over the top on to a ledge, where the engine sets him on it in one frame (netVault), his picture starts from
 * where it was and is drawn up over it: a pull up, a third of a second.
 */
export interface NetPic { paw: number; lift: number; t: number; /** his feet at the last frame, and whether he held a net then */ y: number; held: boolean }
export const newNetPic = (): NetPic => ({ paw: 0, lift: 0, t: 0, y: NaN, held: false });
export const PULL_UP = 0.36;
/** one frame on. `on`: the net he holds now; `vault`: this frame it set him over its top on to a ledge; his feet at `y`, `u` of the climb's cycle */
export function stepNetPic(s: NetPic, on: Pick<Net, 'top' | 'bottom'> | undefined, vault: boolean, y: number, u: number, dt: number): NetPic {
  const held = s.held, moved = Number.isFinite(s.y) ? y - s.y : 0, most = NET.down * dt;
  s.y = y;
  s.held = !!on;
  // (or a ledge beside the net set his feet on its top: more than a climbing step in one frame)
  if (vault || (held && on && Math.abs(moved) > most + 0.5)) {
    s.lift = drawnBy(s) - moved;
    s.paw = 0;
    s.t = 0;
    return s;
  }
  s.t += dt;
  if (s.t >= PULL_UP) s.lift = 0;
  if (!on && s.paw === 0) return s;
  const to = on ? pawsTo(on, y, u, Math.abs(moved) < 0.01) : 0;
  let d = Math.max(-most, Math.min(most, to - s.paw));
  // (on the net: his climbing and this together no faster than that either)
  if (on && Math.abs(moved) <= most + 0.01) d = Math.max(-most, Math.min(most, moved + d)) - moved;
  s.paw += d;
  return s;
}
/** how far down from his place he is drawn now (px) */
export function drawnBy(s: NetPic): number {
  const v = Math.min(1, s.t / PULL_UP);
  return s.paw + s.lift * (1 - v * v * (3 - 2 * v));
}
