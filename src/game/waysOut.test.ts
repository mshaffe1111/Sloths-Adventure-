/**
 * A BRIGHT CLAW MARK LEADS OUT (READ-2 climbed bright ones to a closed roof, 12-23; dugFinds.ts waysOut, ENG-W7DIG), and in a carved picture the drawn pad is told that it goes four ways.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { waysOut } from './dugFinds.ts';
import { nodeKey, SILL, type DugHall } from './dugHall.ts';
import { InputEngine } from './inputEngine.ts';
import { FourWay, type ThumbReader } from './thumbs.ts';

/** from the sill down a shaft, along to the door; and a chimney up off the tunnel that ends under rock */
const hall = (rows: string[], door: { c: number; r: number }) => ({ x0: 0, y: 0, rows, out: door.r, falls: { door } }) as unknown as DugHall;

test('a chimney that ends under rock has no bright mark in it; the way out of a pit has', () => {
  const C = SILL, w = C + 6, row = (open: number[]) => Array.from({ length: w }, (_, c) => (open.includes(c) ? '.' : '#')).join('');
  const all = (from: number) => Array.from({ length: w - from }, (_, k) => from + k);
  // row 0 the hall; the shaft at the sill; the tunnel on row 4; a chimney at C + 2 up to row 2; a pit at C + 4, rows 5 and 6
  const h = hall([row(all(0)), row([C]), row([C, C + 2]), row([C, C + 2]), row(all(C)), row([C + 4]), row([C + 4]), row([])], { c: w - 1, r: 4 });
  const out = waysOut(h);
  for (const r of [2, 3]) for (const s of ['L', 'R', 'C'] as const) assert.ok(!out.has(nodeKey({ c: C + 2, r, s })), `the chimney, row ${r} ${s}`);
  assert.ok(['L', 'R'].some((s) => [5, 6].every((r) => out.has(`${C + 4},${r},${s}`))), 'one wall of the pit is bright all the way up');
  assert.ok([...out].some((k) => k.startsWith(`${w},4,`)), 'and it goes to the way out');
});

test('the pad is told as a picture takes the thumbs and as it gives them back, and that it reads four ways; another owner does not say so', () => {
  const inp = new InputEngine(), said: Array<boolean | null> = [];
  inp.onThumbs = (r) => said.push(r ? !!r.four : null);
  const four = new FourWay(), other: ThumbReader = { down() {}, move() {}, up() {}, reset() {} };
  inp.takeThumbs(four); inp.takeThumbs(four); inp.takeThumbs(null); inp.takeThumbs(other); inp.takeThumbs(null);
  assert.deepEqual(said, [true, null, false, null]);
  // a tap beside the Jump button is the picture's tap
  inp.takeThumbs(four); inp.thumbs!.down(3, 40, 500, 1000); inp.thumbs!.up(3, 1100);
  assert.equal(inp.pictureTap(four), true); assert.equal(inp.pictureWay(four), null);
  inp.destroy?.();
});

test('a door over the floor beside it: the wall under the way out is the bright one', () => {
  // (READ-2's shape, from the page: the shaft at 6 comes down beside the door, two rows deep; out on row 4)
  const h = hall(['.........', '#......##', '####.#.##', '####...##', '####.#...', '####.#...', '#########'], { c: 7, r: 4 }), out = waysOut(h);
  assert.ok(out.has('8,5,R'), 'up the wall under the way out'); assert.ok(!out.has('6,5,L') && !out.has('7,4,C'), 'not up the far wall and along under the roof');
});
