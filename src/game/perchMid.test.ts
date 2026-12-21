/**
 * ENG-W4MID (the lead 12-20): the page reads Pokey's box from GuideView with px as his MIDDLE (the engine fills it from his x, which is
 * his middle: heroPoint.ts), never px + pw / 2. Dot's perch (dotGuidePerch.ts: his box on screen, the ledge under his feet, the zone
 * ahead of him) and the HUD's see-through (seeThrough.ts) took px as his left edge, so they sat 22 px ahead of him. A view with him at
 * px 1000 (pw 44, the view at 0, zoom 1): his box is 978..1022 and centred on 1000. No new export: RED on a base without the change.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { aheadZone, landingRects, pokeyRect, type Rect } from './dotGuidePerch.ts';
import { needsUnder } from '../components/hud/seeThrough.ts';

function view(): GuideView {
  const v = emptyGuideView();
  Object.assign(v, { live: true, px: 1000, py: 500, pw: 44, ph: 48, zoom: 1, camX: 0, camY: 0, cssW: 412, cssH: 915, facing: 1, grounded: true, travel: 'right' });
  return v;
}

test("Dot's perch keeps off his box, centred on his middle (pokeyRect)", () => {
  const r = pokeyRect(view(), 0);
  assert.equal(r.x0, 978);
  assert.equal(r.x1, 1022);
});

test('the zone ahead of him on a vine reaches as far each side of his middle (aheadZone)', () => {
  // (the view from 800, so he is at 200 on a 412-wide screen and the zone is not cut by its edges)
  const a = aheadZone({ ...view(), camX: 800, climbing: true, grounded: false });
  // (up the vine: the stretch above him and the leap off it either side of his hands, centred on him)
  assert.equal(a.x0 + a.x1, 2 * 200, `${a.x0}..${a.x1}`);
});

test('the ledge under his feet is the one his box stands on: a ledge ending 10 px left of his middle is under him (landingRects)', () => {
  const v = view();
  v.facing = -1;
  // (facing left, the way the ledge he stands on runs: it ends at 990, under the left half of his box, so it is not a landing ahead)
  v.platforms = [{ x: 600, y: 500, width: 390, height: 40, type: 'solid' } as never, { x: 300, y: 560, width: 200, height: 40, type: 'solid' } as never];
  const out: Rect[] = [];
  landingRects(v, out);
  const under = out.filter((r) => r.x0 <= 990 && r.x1 >= 600 && r.y0 <= 500 && r.y1 >= 500);
  assert.equal(under.length, 0, `the ledge he stands on is not a landing (${JSON.stringify(out)})`);
});

test('the HUD goes see-through over him only where his box is (needsUnder)', () => {
  const v = view();
  // (a HUD piece over 1030..1060 at his height: clear of his box, 978..1022)
  assert.equal(needsUnder(v, 1030, 460, 1060, 490), false, 'a piece just right of his box is not over him');
  assert.equal(needsUnder(v, 960, 460, 985, 490), true, 'a piece over his left side is');
});
