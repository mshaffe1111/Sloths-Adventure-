/**
 * A PHOTOGRAPH IS WHOLE, ITS PENCILLED LINE TOO, OVER THE WORDS (photoFit.ts; READ-1, 12-24: with the phone sideways the box covered "Grandpa has not put her down since", the line 7-10's scene turns on).
 *   npx tsx --test src/game/photoFit.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { photoFit, photoInk } from './photoFit.ts';
import { sceneSpace } from './storyFaces.ts';
import { ENDING_PANELS } from './story.ts';
import { MEMORIES } from './storyChapters.ts';

/** phones held sideways, and the words box on them (css px): its height with one, two and three lines (measured on the page: 114, 118, and a line of 24 more), 10 off the foot, its name tag 13 over it */
const SIDE = [[740, 360], [844, 390], [932, 430], [667, 375], [568, 320]] as const, BOXES = [114, 118, 142], FOOT = 10, TAG = 13;
const UP = [[390, 844], [360, 640], [320, 568], [412, 915]] as const, UPRIGHT_WORDS = 250;
const PHOTOS = [...Object.values(MEMORIES).flatMap((m) => m.panels), ...ENDING_PANELS].flatMap((p) => (p.scene.photo ? [p.scene.photo] : []));
/** the card of a photograph `w` units of a scene wide: its size as drawPhotoCard builds it, and how far its corners reach at the last of its drift */
const card = (ph: (typeof PHOTOS)[number], w: number, shape: number) => { const pw = w * (ph.size ?? 0.46), cw = pw + 32, ch = pw * shape + 16 + (ph.caption ? 54 : 22), a = Math.abs(ph.tilt ?? -0.025); return { cw, ch, tilt: ph.tilt ?? -0.025, half: ((ch * Math.cos(a) + cw * Math.sin(a)) / 2) * 1.05 }; };
/** the photographs' own shape, 624 x 294, and the plain card's before one is in */
const SHAPES = [294 / 624, 1 / 2.1];

test('sideways every photograph of the story lies whole between the top of the screen and the box, whatever the phone, the lines and the name tag', () => {
  assert.ok(PHOTOS.length >= 6, `${PHOTOS.length} photographs`); let smaller = 0, least = 1;
  for (const [W, H] of SIDE) for (const box of BOXES) for (const tag of [0, TAG]) for (const ph of PHOTOS) for (const shape of SHAPES) {
    const { w, h, top, k: css } = sceneSpace(W, H), vh = h + top, bottom = (H - FOOT - box - tag) / css, c = card(ph, w, shape), at = photoFit(c.cw, c.ch, c.tilt, vh, bottom), say = `${W}x${H}, box ${box}, tag ${tag}, ${ph.caption}`;
    assert.ok(at.y + c.half * at.k <= bottom - 5.99, `${say}: ${(at.y + c.half * at.k - bottom).toFixed(1)} under the box`);
    assert.ok(at.y - c.half * at.k >= 0, `${say}: its top is off the screen`);
    if (at.k < 1) smaller++; least = Math.min(least, at.k);
    // (its line is read, no smaller on the glass than the game's smallest words, and it stays on the card: a letter of it is 0.44 of its height wide on the page, asked with 0.5)
    const ink = photoInk(at.k); assert.ok(ink * at.k * css >= 11, `${say}: the caption is ${(ink * at.k * css).toFixed(1)} px`); assert.ok((ph.caption?.length ?? 0) * ink * 0.5 < c.cw - 20, `${say}: its line is wider than the card`);
  }
  assert.ok(smaller > 0 && least > 0.6, `the smallest is ${least.toFixed(2)} of its size`);
});

test('upright, and wherever it fitted, it is where it was and as large', () => {
  for (const [W, H] of UP) for (const ph of PHOTOS) for (const shape of SHAPES) { const { w, h, top, k: css } = sceneSpace(W, H), vh = h + top, c = card(ph, w, shape); assert.deepEqual(photoFit(c.cw, c.ch, c.tilt, vh, (H - UPRIGHT_WORDS) / css), { y: vh * 0.4, k: 1 }, `${W}x${H} ${ph.caption}`); }
  assert.deepEqual(photoFit(600, 300, 0, 540), { y: 216, k: 1 }, 'no box: as ever'); assert.equal(photoInk(1), 24);
});

test('it is wired: the photograph asks where the words begin', () => {
  assert.match(readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), /drawPhotoCard\(ctx, scene\.photo, w, vh, t, plan\.o\.free\?\.bottom\)/);
});
