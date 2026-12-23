/** A CARD AND POKEY (dotGuidePerch.ts, DotGuide.tsx; DIRECT-61's find on 6-1, sideways: a line slid over him on his second leap; ENG-W6BASKET): it goes before he is under it, on its own side of him
 *  where it can, and where it cannot it is faint till it is off him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { besideHim, BUBBLE_TAG_H, cardCrosses, cardHidesHim, cardOnHim, cardSoonOnHim, CARD_SOON, pokeyRect } from './dotGuidePerch.ts';

/** a phone held sideways, him in the middle of it */
function view(): GuideView { const v = emptyGuideView(); Object.assign(v, { cssW: 844, cssH: 390, zoom: 1, camX: 0, camY: 0, pw: 36, ph: 84 }); v.px = 400; v.py = 250; return v; }
const W = 270, H = 70;

test('it goes before he is under it: he falls on it, or the stage carries it to him, within 0.3 s; not one that goes by over his head, nor one he leaves behind', () => {
  const v = view(), p = pokeyRect(v, 0), under = p.y1 + 60; assert.ok(!cardOnHim(v, p.x0 - 100, under, W, H));
  assert.ok(cardSoonOnHim(v, p.x0 - 100, under, W, H, 0, -300), 'he falls at 300 px/s'); assert.ok(!cardSoonOnHim(v, p.x0 - 100, under, W, H, 0, -40)); assert.ok(!cardSoonOnHim(v, p.x0 - 100, under, W, H, 0, 300), 'he goes up from it');
  const ahead = p.x1 + 50; assert.ok(cardSoonOnHim(v, ahead, p.y0, W, H, -285, 0), 'he runs at it'); assert.ok(!cardSoonOnHim(v, ahead, p.y0, W, H, 285, 0)); assert.ok(!cardSoonOnHim(v, ahead, p.y0 - 130, W, H, -285, 0), 'it goes by over him'); assert.equal(CARD_SOON, 0.3);
});

test('a way that does not cross him: from his left to his left, from under him to the side it is on; not through him, nor on across him', () => {
  const v = view(), p = pokeyRect(v, 0), l = p.x0 - W - 20, r = p.x1 + 20, y = p.y0;
  assert.ok(cardCrosses(v, l, y, r, y, W, H)); assert.ok(!cardCrosses(v, l, y, l - 40, y + 60, W, H)); assert.ok(!cardCrosses(v, l, p.y0 - 140, r, p.y0 - 140, W, H), 'over his head');
  const on = p.x0 - W + 14; assert.ok(cardOnHim(v, on, y, W, H)); assert.ok(!cardCrosses(v, on, y, l - 10, y, W, H), 'back out the way it came'); assert.ok(cardCrosses(v, on, y, r, y, W, H), 'not on across him'); assert.ok(cardCrosses(v, l, y, on, y, W, H), 'nor to a place on him');
});

test('the four parts of the screen beside him, none of them on him', () => {
  const v = view(), him = pokeyRect(v, 4), safe = { rect: { x0: 16, y0: 60, x1: 828, y1: 374 }, keepOut: [] } as unknown as Parameters<typeof besideHim>[1];
  const L = besideHim(him, safe).map((q) => q.rect); assert.equal(L.length, 4); for (const q of L) assert.ok(q.x1 <= him.x0 || q.x0 >= him.x1 || q.y1 <= him.y0 || q.y0 - BUBBLE_TAG_H >= him.y1, JSON.stringify(q)); assert.deepEqual(safe.rect, { x0: 16, y0: 60, x1: 828, y1: 374 });
});

test('faint while it lies over his body; not for a corner, nor beside him', () => {
  const v = view(), p = pokeyRect(v, 0); assert.ok(cardHidesHim(v, p.x0 - 100, p.y0 + 10, W, H)); assert.ok(!cardHidesHim(v, p.x1 + 1, p.y0, W, H)); assert.ok(!cardHidesHim(v, p.x0 - W + 5, p.y1 - 12, W, H), 'a corner'); assert.ok(!cardHidesHim(v, p.x0 - 100, p.y0 - H - 1, W, H), 'over his head');
});
