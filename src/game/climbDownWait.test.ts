// R-165.664 part 2 (the lead's ruling A, 12-02): 3-1 list index 4 (layout 3), the first trunk-down is on the START floor and the start's
// own teach ('Stand still. Glowworms wake for still sloths!') held the climb-down about 13 s on the phone (a teach card stays till tapped
// or 3x its reading time, and a lesson cut in only over an info or story line). The way on from where he stands (GuideLine.wayOn) now
// comes in over a stage teach line once that line has been up its reading time. The REAL engine, lessons and GuideQueue (readDone,
// FADE_K), every orientation and setting: the climb-down is in the bubble by arrival + the card up's reading time + 1 s.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { climbDownWait } from '../../tools/engine/climbDownWait.ts';

for (const setting of ['normal', 'easy'] as const) for (const orient of ['up', 'side'] as const) {
  test(`3-1 list index 4 ${setting} ${orient}: the climb-down is in Dot's bubble within the card up's reading time + 1 s`, async () => {
    const w = await climbDownWait('3-1', 3, setting, orient);
    assert.ok(w, 'a way-down trunk with a floor at its top');
    assert.ok(w.shownMs !== null && w.shownMs <= w.boundMs, `shown +${w.shownMs} ms, bound ${w.boundMs} ms (asked +${w.askedMs} ms; held by ${w.holders.join(' | ') || 'nothing'})`);
  });
}
