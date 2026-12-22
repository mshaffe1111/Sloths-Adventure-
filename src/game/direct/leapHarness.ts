/**
 * THE FULL LEAP on toy rows (ENG-W5H 12-22; tools/inspect/firsttimer.ts LEAP_SKILL): one gap that no jump and no second jump crosses, only a second
 * jump at the top of the first and the leaf held to the far side. Under it a hollow with a way back up at its near side (`pit`: a one-screen
 * room instead, a miss is its door). Toy HARNESS (generalitycheck.ts exempts *Harness.ts). The shapes are 5-9's and 5-5's (DIRECT-59 and DIRECT-55, 12-22).
 *
 * Read by leap.test.ts, tools/engine/w5hleap.ts.
 */
import type { DirectLayout, Floor } from './lay.ts';

/** across (px), up (px, minus is down), the ledge he leaves from (px long); a one-screen room, or a valley with no floor (a miss is a life) */
export interface LeapShape { gap: number; up: number; ledge: number; room?: true; valley?: true }
export const LEAPS: Record<string, LeapShape> = {
  "5-9's last room": { gap: 274, up: 125, ledge: 80, room: true },
  "5-9's last room, Easy": { gap: 274, up: 24, ledge: 80, room: true },
  "5-9's leap, learned": { gap: 330, up: 60, ledge: 160 },
  "5-5's first": { gap: 605, up: -146, ledge: 245, valley: true },
  "5-5's crux": { gap: 640, up: -146, ledge: 210, valley: true },
};
export function leapToy({ gap, up, ledge, room, valley }: LeapShape): DirectLayout {
  const F = 1400, X = 900, far = X + ledge + gap, g = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const width = far + 900, bed = F + 215;
  return {
    width, height: 2000, spawn: { x: 160, floor: F }, exit: { x: far + 650, floor: F - up },
    beats: [
      { name: 'the way to it', x0: 0, x1: X, floors: [g(0, X, F)], flags: [{ x: 600, floor: F }] },
      {
        name: 'the leap', x0: X, x1: far,
        floors: room || valley ? [g(X, X + ledge, F, 150)] : [g(X, X + ledge, F), g(X + ledge, X + ledge + 70, F + 75), g(X + ledge + 70, X + ledge + 140, F + 145), g(X + ledge + 140, far, bed)],
        ...(room ? { rooms: [{ id: 'leap', x0: X, x1: far + 80, top: F - 330, bottom: F + 40, door: { x: X + 8, floor: F }, out: { x: far + 40, floor: F - up } }] } : {}),
      },
      { name: 'the far side', x0: far, x1: width, floors: [g(far, width, F - up, room ? 150 : undefined)], flags: [{ x: far + 260, floor: F - up }] },
    ],
  };
}
