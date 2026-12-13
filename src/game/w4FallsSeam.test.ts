/**
 * THE FALLS' INNER SEAM (ENG-42A P10; w4FallsArt.ts drawFallBodies, fallBodyRect): a fall wider than one painted body is two or more
 * bodies side by side. Each picture has a ragged spray edge (FALL_EDGE of its width at each side). The fall's two OUTER sides keep theirs;
 * where two bodies meet INSIDE the fall, neither one's spray edge shows (it read as a pale twisted rope down the middle: 4-86, 4-3): what
 * shows of each body stops at its own slot, the next one's starts there, and the spray edge lies outside it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FALL_EDGE, fallBodies, fallBodyRect } from './w4FallsArt.ts';

for (const [x, width] of [[1080, 340], [2550, 300], [600, 520], [0, 900], [4000, 160]] as const) {
  test(`a fall ${width} px wide: no spray edge inside it, its outer edges as painted`, () => {
    const all = fallBodies(x, width);
    const rects = all.map((b) => fallBodyRect(b, b.w, all.length));
    // (the outer sides: the body's own width about its middle, nothing cut)
    assert.equal(rects[0].x0, all[0].cx - all[0].w / 2);
    assert.ok(rects[0].clip0 < rects[0].x0, 'the left side shows whole');
    const L = all.length - 1;
    assert.equal(rects[L].x1, all[L].cx + all[L].w / 2);
    assert.ok(rects[L].clip1 > rects[L].x1, 'the right side shows whole');
    for (let k = 0; k < L; k++) {
      const a = rects[k], b = rects[k + 1];
      assert.ok(Math.abs(a.clip1 - b.clip0) < 1e-6, `bodies ${k} and ${k + 1} meet at one line`);
      assert.ok(a.x1 - FALL_EDGE * (a.x1 - a.x0) >= a.clip1, `body ${k}'s right spray edge is outside what shows`);
      assert.ok(b.x0 + FALL_EDGE * (b.x1 - b.x0) <= b.clip0, `body ${k + 1}'s left spray edge is outside what shows`);
    }
  });
}
