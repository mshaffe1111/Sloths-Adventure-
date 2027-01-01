/** No dark band over a story picture on a tall sharp phone: where the painting ends its top part is drawn that much taller (storyArt.ts drawPlate, storyFaces.ts plateBare; ART-W6 12-31: 217 pictures had one at 412 by 915, 15 to 45 px). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bent } from './livePlates.ts';
import { plateBare } from './storyFaces.ts';

const seen = (d: number, f: number) => ({ getTransform: () => ({ d, f }) }) as unknown as CanvasRenderingContext2D;
test('as much of the canvas as lies over the painting, no more than the room above, and nothing where the painting reaches', () => {
  assert.equal(plateBare(seen(2, 1100), -490, 1059), 60); // (the canvas's top edge is at -550: 60 over the painting)
  assert.equal(plateBare(seen(2, 900), -490, 1059), 0); // (at -450: all painting)
  assert.equal(plateBare(seen(2, 9000), -490, 1059), 569);
  assert.equal(plateBare(seen(2, 1100), -490, 0), 0); // (sideways there is no room above)
});
test('a painted plate asks for it before anybody stands on it', () => {
  const s = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), a = s.indexOf('function drawPlate('), b = s.indexOf('\n}\n', a);
  assert.match(s.slice(a, b), /plateBare\(ctx, oy, top\)[\s\S]*drawImage[\s\S]*drawLivePlate/);
});
test('what moves in the painting (a storm\'s clouds) is taller where the painting is: it lay in its old place over it, with a second tower in it', () => {
  assert.deepEqual(bent(-100, 300), [[0, 1, -100, 300]]);
  const [up, low] = bent(-400, 500, { at: -200, k: 1.25 });
  assert.deepEqual(up, [0, 0.4, -450, 250]); // (its lower edge lies on the join, and its top as far over it as the painting's own)
  assert.deepEqual(low, [0.4, 1, -200, 300]);
  assert.deepEqual(bent(-150, 500, { at: -200, k: 1.25 }), [[0, 1, -150, 500]]);
  assert.equal(bent(-400, 100, { at: -200, k: 1.25 }).length, 1);
  assert.match(readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), /drawLivePlate\(ctx, key, ox, 0, [^;]*, t, bend\);/);
});
