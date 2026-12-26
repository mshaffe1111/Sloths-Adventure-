/** A CARD AND POKEY (dotGuidePerch.ts cardHidesHim, DotGuide.tsx; DIRECT-61's find on 6-1, sideways: a line slid over him on his second leap; ENG-W6BASKET). A card goes off him in the
 *  same frame (dotGuidePlace.test.ts); on a wide phone, as he leaps, there may be nowhere clear on the screen, and then it is faint till it is off him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { cardHidesHim, pokeyRect } from './dotGuidePerch.ts';

/** a phone held sideways, him in the middle of it */
function view(): GuideView { const v = emptyGuideView(); Object.assign(v, { cssW: 844, cssH: 390, zoom: 1, camX: 0, camY: 0, pw: 36, ph: 84 }); v.px = 400; v.py = 250; return v; }
const W = 270, H = 70;

test('faint while it lies over his body; not for a corner, nor beside him', () => {
  const v = view(), p = pokeyRect(v, 0); assert.ok(cardHidesHim(v, p.x0 - 100, p.y0 + 10, W, H)); assert.ok(!cardHidesHim(v, p.x1 + 1, p.y0, W, H)); assert.ok(!cardHidesHim(v, p.x0 - W + 5, p.y1 - 12, W, H), 'a corner'); assert.ok(!cardHidesHim(v, p.x0 - 100, p.y0 - H - 1, W, H), 'over his head');
});
