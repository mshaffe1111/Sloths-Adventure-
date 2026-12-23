import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { SOCKET_SETS, painted, placeOfPaint, wholeSets } from './paintSockets.ts';
import { paintOf } from './sneezeArt.ts';
import { NOSE, newNoseRun, stepNose } from './sneeze.ts';
import { STONE } from './climbStones.ts';

const FOUR = ['noseface', 'noseopen', 'nosebreath', 'nosesneeze'];
test('a set of paint is used only when it is whole; with none in, the stand-ins draw', () => {
  assert.deepEqual(wholeSets(new Set(FOUR)), ['nose']);
  assert.deepEqual(wholeSets(new Set(FOUR.slice(0, 3))), []);
  assert.deepEqual(wholeSets(new Set([...FOUR, ...Object.keys(SOCKET_SETS.ledges)])), ['nose', 'ledges']);
  assert.equal(painted('nose'), false);
});

test('each picture has its place: the nose\'s tip and the ledge\'s top lie on the game\'s own, and faces.json may move one', () => {
  assert.deepEqual(placeOfPaint('noseface', {}), { w: NOSE.face.w, h: NOSE.face.h, x: NOSE.face.w / 2, y: NOSE.face.top });
  assert.equal(placeOfPaint('ledge2', {})!.w, STONE.w);
  assert.deepEqual(placeOfPaint('noseface', { noseface: { w: 380, y: 204 } }), { w: 380, h: 270, x: 185, y: 204 });
  assert.equal(placeOfPaint('nobody', {}), null);
});

test('its four paintings come in their order through one sneeze: asleep, woken the step he treads on it, the breath, the sneeze, asleep again', () => {
  for (const breath of [2, 2.5]) {
    const r = newNoseRun(), seen: string[] = [];
    for (let k = 0; k < 130; k++) { const n = paintOf(r); if (seen.at(-1) !== n) seen.push(n); stepNose(r, 1 / 30, k > 3 && k < 40, breath); }
    assert.deepEqual(seen, [...FOUR, 'noseface']);
  }
});
