/** No dark band over a story picture on a tall sharp phone: where the painting ends its top part is drawn that much taller (storyArt.ts drawPlate, storyFaces.ts plateBare; ART-W6 12-31: 217 pictures had one at 412 by 915, 15 to 45 px). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
