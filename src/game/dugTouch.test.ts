/** HIS OWN WALLS BY THUMB (dugHall.ts, touchGestures.ts sidePush, ENG-W6LIGHTS; ENG-W7DIG): the whole touch chain (touchRig.ts) on a hall he dug. A trunk takes a slide to the side only when it is quick (CT-4: a climbing thumb drifts); on
 *  a wall he dug, round its foot and along its roof is the way on, and a slow slide there did nothing for as long as the finger lay still, till a push was told by its way (7-6 played by the finger, sideways, twice in four, 12-24) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DUG_ROW, DUG_TOY, dugLayout } from './direct/dugHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BAY, DUG, leftOf, topOf, type DugHall, type DugHold } from './dugHall.ts';
import { HANG_DROP } from './rope.ts';

/** a shaft in column 2, a tunnel to the left of its foot, and a roof that goes on to the right of it */
const ROWS = ['......', '##.###', '##.###', '......', '......'];
function onWall<T>(width: number, d: -1 | 1, below: number, r0: number, c: number, fn: (r: TouchRig, h: DugHall, hold: () => DugHold | null) => T): T {
  const lay = dugLayout(ROWS), h = { x0: DUG_ROW.x0, y: DUG_ROW.y, rows: ROWS } as DugHall;
  DIRECT_LEVELS[DUG_TOY] = { id: DUG_TOY, layouts: [{ normal: lay, easy: lay }] };
  try {
    return withFixtureConfig(threadFixtureLevel(DUG_TOY), () => {
      const r = new TouchRig(DUG_TOY, 1, width), e = r.r.e as unknown as { dugHold: DugHold | null; dugFrom: unknown };
      const s: DugHold = { on: 'wall', d, hx: d > 0 ? leftOf(h, c) + BAY.w : leftOf(h, c), hy: topOf(h, r0) + below, fresh: true };
      r.r.stand(leftOf(h, c) + 160, h.y); r.run(200); r.clear();
      e.dugHold = s; Object.assign(r.p, { x: s.hx - d * DUG.body, y: s.hy + HANG_DROP, vx: 0, vy: 0, grounded: false, climbing: true, hanging: false }); e.dugFrom = { x: r.p.x, y: r.p.y };
      r.input.source = 'gesture'; r.run(100);
      return fn(r, h, () => e.dugHold);
    });
  } finally { delete DIRECT_LEVELS[DUG_TOY]; }
}
/** a thumb that slides 60 px to the side in `ms`, and then lies still */
const slide = (r: TouchRig, side: -1 | 1, ms: number, still: number) => { r.push(stroke(1, [[0, 200, 500], [ms, 200 + side * 60, 500]], false)); r.run(ms + still); };

test('at the foot of a wall he dug, his thumb toward the rock takes him round it, slid quickly or slowly, both ways up', () => {
  for (const width of [390, 844]) for (const ms of [80, 300, 700]) onWall(width, -1, BAY.h - 4, 2, 2, (r, h, hold) => {
    assert.equal(hold()?.on, 'wall');
    slide(r, -1, ms, 900);
    assert.ok(hold()?.on === 'roof' && r.p.x < leftOf(h, 2) - 40, `${width}, ${ms} ms: ${hold()?.on ?? 'let go'} at ${(r.p.x - leftOf(h, 2)).toFixed(0)}`);
  });
});
test('straight up a wall he still climbs straight up it, a thumb that drifts a little to the side as thumbs do; and a quick flick up and over still leaps', () => {
  for (const width of [390, 844]) {
    onWall(width, -1, BAY.h - 10, 2, 2, (r, _h, hold) => {
      const y = r.p.y, x = r.p.x; r.push(stroke(1, [[0, 200, 500], [250, 210, 440]], false)); r.run(1000);
      assert.ok(hold()?.on === 'wall' && r.p.y < y - 80 && Math.abs(r.p.x - x) < 1, `${width}: up ${(y - r.p.y).toFixed(0)}, ${hold()?.on}`);
    });
    onWall(width, -1, BAY.h - 10, 2, 2, (r, _h, hold) => { let off = false; r.push(stroke(1, [[0, 200, 500], [90, 250, 430]])); for (let k = 0; k < 12; k++) { r.run(34); off ||= !hold(); } assert.ok(off, `${width}: a flick up and over lets go`); });
  }
});
