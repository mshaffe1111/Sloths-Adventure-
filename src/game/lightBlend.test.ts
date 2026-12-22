/** By height the strip that is passing is one picture while the mix stands still (scenery.ts blendFits, ENG-LIGHT 12-22), the same two draws laid
 *  together once; while it moves, or where the two do not lie column on column, it is drawn twice as before. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

interface Cv { width: number; height: number; drew: Array<[string, number]>; name: string; getContext(): unknown }
let made = 0;
const canvas = (name = `made ${++made}`, width = 0, height = 0): Cv => {
  const cv: Cv = { name, width, height, drew: [], getContext: () => g }, g = { globalAlpha: 1, isContextLost: () => false, drawImage: (q: Cv) => void cv.drew.push([q.name, g.globalAlpha]) };
  return cv;
};
(globalThis as unknown as { document: object }).document = { createElement: () => canvas(), addEventListener() {} };
const { blendFits } = await import('./scenery.ts');
type Fit = Parameters<typeof blendFits>[0];
const fit = (name: string, w = 2036, h = 900, oy = 0): Fit => ({ cv: canvas(name, w, h), foot: canvas(`${name} foot`, 48, 48), oy, d: h }) as unknown as Fit;

test('the mix stands still: after a few frames the two are one picture, the first and then the second at its share, and it is kept', () => {
  const a = fit('dusk'), b = fit('evening');
  let frame = 0;
  const at = (t: number) => blendFits(a, b, t, ++frame) as unknown as { cv: Cv; foot: Cv } | null;
  assert.deepEqual([at(0.4), at(0.4), at(0.4)], [null, null, null]);
  const one = at(0.4)!;
  assert.deepEqual([one.cv.drew, one.foot.drew], [[['dusk', 1], ['evening', 0.4]], [['dusk foot', 1], ['evening foot', 0.4]]]);
  assert.deepEqual([one.cv.width, one.cv.height, one.foot.width], [2036, 900, 48]);
  for (let i = 0; i < 50; i++) at(0.4);
  assert.equal(one.cv.drew.length, 2, 'made once');
  // (he climbs: the mix moves a little every frame, and nothing is made)
  for (let i = 1; i <= 60; i++) assert.equal(at(0.4 + i / 200), null);
  assert.equal(one.cv.drew.length, 2);
  const foot = one.foot, two = [at(0.7), at(0.7), at(0.7)].pop();
  assert.ok(two, 'and stands again (the last step was at this very mix)');
  assert.notEqual(two!.foot, foot, 'a new foot, so the old one is not stamped for it');
});

test('two paintings of other sizes, or one with no foot, are never laid together', () => {
  const a = fit('dusk');
  for (const b of [fit('night', 2100), fit('night', 2036, 880), fit('night', 2036, 900, 12), { ...fit('night'), foot: null }, undefined]) for (let i = 0; i < 9; i++) assert.equal(blendFits(a, b, 0.5, i), null);
});
