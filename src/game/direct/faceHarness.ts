/**
 * THREE FACE STONES AND ONE BREATH on one toy row (ENG-W7FACE; faceStone.ts, pieces/facePiece.ts, direct/lay.ts Beat.faces):
 * `window.__play('7-80')` or `?fixture=faces`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it
 * names its id. On World 7's own config, drawn flat gray (pieces/grayPiece.ts). Plain floor under all of it, no fall, no words.
 * px from the middle of the face he treads on:
 *
 *   1 'under his feet'       the slab he stands on has the face: a breath, and it lifts him 230 (his double jump is 184) to a ledge
 *   2 'here, and there'      the face is on the floor, its lift's middle 240 on, up 280 (the whole face in an upright view from
 *                            the ask), two small stones between to hop
 *   3 'two faces, one trip'  face A at 0; face B at 120, up on a 60 px block, ASLEEP till A hears him; A's lift at 240, up 280; past a
 *                            wall as high as that, B's, up 510, to the way out. Too early or too late over the wall he drops on to B's lift:
 *                            a step behind it (`back`) takes him up over the wall again. That jump brings him down on B: asleep, it asks nothing
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const FACE_TOY = '7-80';
const F = 1000, W = 120;
export const FACE_ROW = {
  width: 3760, height: 1400, spawn: 200, floor: F, rise: 230, ledge: 300,
  /** 2's ledge and 3's wall are higher: off a small stone or off B's block his double jump got him up 230 (flown on Easy: 249, and the lip takes him the last 26) */
  tall: 280,
  /** where each one's (first) face is */
  one: 640, two: 1500, three: 2620,
  /** 2: its lift, and the small stones between (their middles, width and height) */
  lift: 240, hops: [104, 146], hopW: 24, hopH: 52,
  /** 3: B, how wide it and the two lifts are, how fast they go (slower than the others: at 160, 28 of 100 child's hands let B's go past them), its block's height; the wall past A's lift; B's lift and how far it rises; the step back up, its width and height */
  b: 120, w: 100, speed: 120, up: 60, wall: 20, high: 510, back: { w: 80, h: 140 },
  exit: 3560,
} as const;
/** 3's x's: A's lift, the wall, B's lift, its far edge */
export const THREE = (() => {
  const T = FACE_ROW, a = T.three + T.lift, wall = a + T.w / 2, b = wall + T.wall + T.w / 2;
  return { a, wall, b, far: b + T.w / 2 };
})();

const plain = (x0: number, x1: number, up: number, thin?: number): Floor => ({ x0, x1, y: F - up, style: 'moss_stone', thin: thin ?? up });

export function faceToyLayout(_s: Setting): DirectLayout {
  const T = FACE_ROW, X = THREE, twoLift = T.two + T.lift, deep = F + 118;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F - T.high }, gray: true,
    beats: [
      {
        name: '1 under his feet', x0: 0, x1: 1300,
        floors: [{ x0: 0, x1: T.width, y: F, style: 'moss_stone' }, plain(T.one + W / 2, T.one + W / 2 + T.ledge, T.rise)],
        faces: [{ x: T.one, floor: F, rise: T.rise }],
      },
      {
        name: '2 here, and there', x0: 1300, x1: 2400,
        floors: [...T.hops.map((x) => plain(T.two + x - T.hopW / 2, T.two + x + T.hopW / 2, T.hopH)), plain(twoLift + W / 2, twoLift + W / 2 + T.ledge, T.tall)],
        faces: [{ x: T.two, floor: F, rise: T.tall, answer: { x: twoLift, floor: F } }],
      },
      {
        name: '3 two faces, one trip', x0: 2400, x1: T.width,
        floors: [plain(X.wall, X.wall + T.wall, T.tall), plain(X.far, X.far + T.back.w, T.back.h), plain(X.far + T.back.w, T.width, T.high), plain(X.far, X.far + T.back.w, T.high, 60)],
        faces: [
          { x: T.three, floor: F, rise: T.tall, speed: T.speed, answer: { x: X.a, floor: F, w: T.w }, id: 'A' },
          {
            x: T.three + T.b, floor: F, w: T.w, up: T.up, rise: T.high, speed: T.speed, answer: { x: X.b, floor: F, w: T.w }, after: 'A',
            // (out of its block, down between it and A's lift, under that and up into its own)
            groove: [{ x: T.three + T.b + T.w / 2, y: F + 18 }, { x: X.a - T.w / 2 - 10, y: F + 18 }, { x: X.a - T.w / 2 - 10, y: deep }, { x: X.b, y: deep }, { x: X.b, y: F + 92 }],
          },
        ],
      },
    ],
  };
}
