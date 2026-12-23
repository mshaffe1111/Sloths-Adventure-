/**
 * netPaws — HIS PAWS CLOSE ON THE NET (ENG-W5T, the lead 12-23; READ-2, 5-7: "both paws are above the top rope, holding air"). A net holds him by a
 * point 70 px over his feet (net.ts NET.hands) and lets that rise to its top edge, while the climbing clip's upper paw is 98 to 115 px over them: at the
 * top row of any net he held the air 28 to 45 px over the rope. This moves only the PICTURE: how far down he is drawn so his upper paw closes on
 * the top rope, and lower down, as he goes across or hangs still, on the cord nearest it. His body, his reach and every route are as they were.
 */
import type { Net } from './net.ts';

/** his upper paw's top over his feet in each frame of the climb clip (move-climb.webp, world px, measured on its alpha) */
export const CLIMB_PAW: readonly number[] = [112.4, 109.7, 107.9, 105.3, 101.3, 98.1, 107.1, 111.5, 115.5, 115.1, 113.7, 112.4, 111.5, 110.6, 110.2, 108.8, 107.1, 105.3, 104.4, 103.9, 103.5];
/** from its top down to where it closes round a cord */
const GRIP = 10;
const N = CLIMB_PAW.length;
/** the clip shows a frame at a time; his body follows the paw's line through it, not its steps */
const EVEN = CLIMB_PAW.map((_, i) => (CLIMB_PAW[(i + N - 1) % N] + CLIMB_PAW[i] + CLIMB_PAW[(i + 1) % N]) / 3);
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
/** ... one frame on: eased, and never over the top rope meanwhile */
const EASE_S = 0.07;
export function easePaws(cur: number, to: number, dt: number): number {
  const next = cur + (to - cur) * (1 - Math.exp(-dt / EASE_S));
  return Math.abs(to - next) < 0.2 ? to : next;
}
