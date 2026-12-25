/**
 * HOW NEAR DO YOU LET HER COME? THE THREE ROUNDS OF 8-10, each as a stage of its own (level810.ts has the woods; monarch.ts, pieces/monarchPiece.ts; DIRECT-65): `window.__play('8-70')`, `?fixture=monarch`, `monarch2`,
 * `monarch3`, or their own page (tools/testlink/build.py --toy w810); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import type { DirectLayout, Setting } from './lay.ts';
import { F, ROUND_ROW, TWO, TWO_ROW, W, W2, W3, wood, WOOD_ROW, Y } from './level810.ts';

export const MONARCH_TOY = '8-70', MONARCH_TWO = '8-71', MONARCH_THREE = '8-72';
export { ROUND_ROW, TWO_ROW, WOOD_ROW };
export function monarchLayout(_s: Setting): DirectLayout {
  return { width: W, height: F + 420, spawn: { x: WOOD_ROW.start, floor: F }, exit: { x: W - 20, floor: 100 }, gray: 'night', ownLight: true, beats: [{ name: 'come here', x0: 0, x1: W, floors: wood(WOOD_ROW, W), monarch: WOOD_ROW }] };
}
export function monarchTwoLayout(_s: Setting): DirectLayout {
  return { width: W2, height: Y + 920, spawn: { x: TWO_ROW.start, floor: Y }, exit: { x: W2 - 30, floor: 100 }, gray: 'night', ownLight: true, beats: [{ name: 'the way over is only there for a sleeper', x0: 0, x1: W2, floors: [], dreams: TWO, monarch: TWO_ROW }] };
}
export function monarchThreeLayout(_s: Setting): DirectLayout {
  return { width: W3, height: F + 420, spawn: { x: ROUND_ROW.start, floor: F }, exit: { x: W3 - 20, floor: 100 }, gray: 'night', ownLight: true, beats: [{ name: 'be there first', x0: 0, x1: W3, floors: wood(ROUND_ROW, W3), monarch: ROUND_ROW }] };
}
/** THE SAME ROUND IN PAINT (DIRECT-62): its rows only told so, and an old tree behind each place she hangs at in round two. No rule, place or time is another */
export const monarchPainted = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map((b) => ({ ...b, ...(b.monarch ? { monarch: { ...b.monarch, painted: true } } : {}), ...(b.dreams ? { dreams: { ...b.dreams, painted: true, trunks: (b.monarch?.perches ?? []).map((q) => [q.x - 80, q.y - 1100, 160, 2400] as const) } } : {}) })) });
