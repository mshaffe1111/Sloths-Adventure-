/**
 * THE FULL LEAP's reach (ENG-W5H 12-22): a running jump, a second jump at the top of it, the leaf held to the far side. FLOWN on the real engine
 * (Normal; tools/engine/w5hleap.ts's toy, 20 px steps of the gap): the widest gap (px, lip to lip) that is crossed with the second press 0.30, 0.40 and
 * 0.47 s after the first, by how far the far side is over the near one (px; minus is under). Past the table's ends it is not claimed.
 */
const FLOWN: ReadonlyArray<readonly [up: number, gap: number]> = [[-200, 660], [-146, 640], [-100, 640], [-50, 620], [0, 580], [30, 520], [60, 460], [80, 420], [100, 360], [125, 320], [140, 280]];
export function leapReach(up: number): number {
  if (up < FLOWN[0][0] || up > FLOWN[FLOWN.length - 1][0]) return 0;
  const i = Math.max(1, FLOWN.findIndex(([u]) => u >= up)), [u0, g0] = FLOWN[i - 1], [u1, g1] = FLOWN[i];
  return g0 + ((g1 - g0) * (up - u0)) / (u1 - u0);
}
export const leapable = (gap: number, up: number): boolean => gap <= leapReach(up);
