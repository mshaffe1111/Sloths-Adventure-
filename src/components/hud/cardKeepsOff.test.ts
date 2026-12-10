/**
 * ENG-36K, the rule: no HUD piece is ever drawn over Dot's card. The score's pill and its "+N" (and the lives medallion) bloom on a
 * change, in the band her card is placed in; kept off only while they showed, a card placed while the score was hidden sat under its
 * place, the pill and its "+500" bloomed over it at a find, and it was placed again clear of it in one frame (the find strip, upright).
 * Swept: her card placed beside her at every spot across the screen while the score is hidden (bloom.ts cardKeepsOff decides what the
 * page hands her guide as keep-outs: DotGuide.tsx safeNow reads [data-hud-keepout]), then the pill blooms: never over the card. A planted
 * fault (the old rule: kept off only while shown) is caught.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardKeepsOff, type PieceState } from './bloom.ts';
import { dotRoom } from './hudLayout.ts';
import { placeBubble, BUBBLE_TAG_H, type Rect, type SafeArea } from '../../game/dotGuidePerch.ts';

// (the score's pill with its +N, the page's own boxes at 390x844 and 844x390: page36k.mjs strip-*.json, the find's frames; +6 px as the
// guide reads a keep-out)
// (her card: the dew line's two-line card as measured there, 275 x 94 upright and 271 x 81 sideways with its name tag; the tag is added
// back by `meets`)
const SIZES = [
  { w: 390, h: 844, pill: { x0: 281, y0: 67, x1: 393, y1: 130 }, card: { w: 275, h: 94 - BUBBLE_TAG_H } },
  { w: 844, h: 390, pill: { x0: 735, y0: 60, x1: 847, y1: 123 }, card: { w: 271, h: 81 - BUBBLE_TAG_H } },
];
const meets = (x: number, y: number, w: number, h: number, r: Rect) => x < r.x1 && x + w > r.x0 && y - BUBBLE_TAG_H < r.y1 && y + h > r.y0;

function overThePill(rule: (s: PieceState) => boolean): string[] {
  const bad: string[] = [];
  for (const { w, h, pill, card } of SIZES) {
    const room = dotRoom(w, h);
    // (the score hidden as the card is placed: a keep-out only if the rule keeps it so)
    const never = rule('hidden') ? [pill] : [];
    const safe: SafeArea = { rect: room.rect, keepOut: [...room.keepOut, ...never], never };
    for (let sx = 10; sx <= w - 10; sx += 10)
      for (const sy of [room.rect.y0 + 40, h * 0.5, h * 0.75]) {
        const b = placeBubble(sx, sy, card.w, card.h, safe, [], ['above', 'left', 'right', 'below']);
        // (then the find: the pill and its +500 bloom; kept off now on both rules)
        if (rule('bloom') && meets(b.x, b.y, card.w, card.h, pill)) bad.push(`${w}x${h}: Dot at (${sx}, ${Math.round(sy)}), her card at (${Math.round(b.x)}, ${Math.round(b.y)}) under the score's pill`);
      }
  }
  return bad;
}

test("her card is never under the score's pill or its +N when it blooms: its place is kept off while it is hidden too", () => {
  assert.equal(cardKeepsOff('score', 'hidden'), true);
  assert.equal(cardKeepsOff('lives', 'small'), true);
  assert.deepEqual(overThePill((s) => cardKeepsOff('score', s)), []);
});

test('the check catches a planted fault: the old rule, kept off only while it shows', () => {
  assert.ok(overThePill((s) => s !== 'hidden').length > 0);
});
