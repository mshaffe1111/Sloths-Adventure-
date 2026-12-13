/**
 * THE FALLS' INNER SEAM (ENG-42A P10; w4FallsArt.ts drawFallBodies, fallBodyRect): a fall wider than one painted body is two or more
 * bodies side by side. Each picture has a ragged spray edge (FALL_EDGE of its width at each side). The fall's two OUTER sides keep theirs;
 * where two bodies meet INSIDE the fall, neither one's spray edge shows (it read as a pale twisted rope down the middle: 4-86, 4-3): what
 * shows of each body stops at its own slot, the next one's starts there, and the spray edge lies outside it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FALL_EDGE, fallBodies, fallBodyRect, fallFade } from './w4FallsArt.ts';

for (const [x, width] of [[1080, 340], [2550, 300], [600, 520], [0, 900], [4000, 160]] as const) {
  test(`a fall ${width} px wide: no spray edge inside it, its outer edges as painted`, () => {
    const all = fallBodies(x, width);
    const rects = all.map((b) => fallBodyRect(b, b.w, all.length));
    // (the outer sides: the body's own width about its middle, as painted)
    assert.equal(rects[0].x0, all[0].cx - all[0].w / 2);
    const L = all.length - 1;
    assert.equal(rects[L].x1, all[L].cx + all[L].w / 2);
    for (let k = 0; k < L; k++) {
      const a = rects[k], b = rects[k + 1], WA = a.x1 - a.x0, WB = b.x1 - b.x0, edge = all[k].x1;
      assert.ok(Math.abs(edge - all[k + 1].x0) < 1e-6, `bodies ${k} and ${k + 1} share a slot edge`);
      // (each one's spray edge is clear, FALL_EDGE of its picture, and its fade's middle is the shared slot edge: the two fades cross
      //  there and sum to about one, so no spray and no hard line shows inside the fall)
      const FA = fallFade(k === 0 ? 1 : 2), FB = fallFade(k + 1 === L ? 1 : 2);
      assert.equal(FA.e0, FALL_EDGE);
      assert.ok(Math.abs(a.x1 - FA.mid * WA - edge) < 0.5, `body ${k}'s fade is centred on the edge (${a.x1 - FA.mid * WA} vs ${edge})`);
      assert.ok(Math.abs(b.x0 + FB.mid * WB - edge) < 0.5, `body ${k + 1}'s fade is centred on the edge`);
      assert.ok(FA.e1 > FA.mid && FA.mid > FA.e0 && FB.e1 > FB.mid && FB.mid > FB.e0, 'each fade runs from its spray edge, through the edge, to whole');
    }
  });
}
