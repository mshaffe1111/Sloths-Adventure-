/** The snail's picture is asked for as the stage that has him is made, once, and never for a stage without him (findArt.ts warmSnail) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const asked: string[] = [];
(globalThis as Record<string, unknown>).Image = class { complete = false; naturalWidth = 0; set src(v: string) { asked.push(v.split('/').pop()!); } };
const { drawSnail, warmSnail } = await import('./findArt.ts');

test('asked for with the stage, not when he comes into view', () => {
  assert.equal(warmSnail({}), false); assert.equal(warmSnail({ collectibles: [{}, { findId: 'w4_note' }] }), false); assert.deepEqual(asked, []);
  assert.equal(warmSnail({ collectibles: [{}, { findId: 'w4_snail' }] }), true); assert.deepEqual(asked, ['snail.webp']);
  warmSnail({ collectibles: [{ findId: 'w5_snail' }] }); drawSnail({} as CanvasRenderingContext2D, { id: 1, findId: 'w4_snail' } as never, 0); assert.equal(asked.length, 1, 'once; and nothing is drawn before it is in');
  assert.match(readFileSync(new URL('./stageReady.ts', import.meta.url), 'utf8'), /warmSnail\(stage[^\n]*\);[\s\S]*await waitAll\(urls\);/, 'before the wait, so the card holds for it');
});
