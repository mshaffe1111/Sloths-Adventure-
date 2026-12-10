/**
 * ENG-36H, the lead's rule (b): no HUD box ever covers Dot's card. The count's box under the counter ("Grandma's things 1 of 5" and its
 * pictures, VineHud.tsx) shows for a moment after a find; while it shows, Dot's room (hudLayout.ts dotRoom, what VineHud hands Dot:
 * setGuideSafeArea) starts under it, so her card, which is placed inside that room, never meets it. Checked at clipcheck's phone sizes
 * and the dot-box ones, upright and sideways, with their insets; a planted overlap (the box left out of her room) is caught.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { centreGeo, centrePlace, chipRect, chipW, counterW, dotRoom, hudMode, type Insets, type LaneRect } from './hudLayout.ts';
import { BUBBLE_TAG_H, type Rect } from '../../game/dotGuidePerch.ts';

const SIZES: Array<{ w: number; h: number; ins: Insets }> = [
  // (clipcheck: tools/perf/clipcheck.mjs)
  { w: 390, h: 844, ins: { top: 47, bottom: 34, left: 0, right: 0 } },
  { w: 844, h: 390, ins: { top: 0, bottom: 21, left: 47, right: 47 } },
  { w: 412, h: 915, ins: { top: 48, bottom: 24, left: 0, right: 0 } },
  { w: 915, h: 412, ins: { top: 0, bottom: 21, left: 48, right: 48 } },
  // (dotBox.test.ts: a small phone, the Fold's cover and open screens)
  { w: 360, h: 740, ins: { top: 24, bottom: 24, left: 0, right: 0 } },
  { w: 740, h: 360, ins: { top: 0, bottom: 16, left: 24, right: 24 } },
  { w: 344, h: 882, ins: { top: 24, bottom: 24, left: 0, right: 0 } },
  { w: 673, h: 841, ins: { top: 24, bottom: 24, left: 0, right: 0 } },
];
// (the counts a fern-things stage shows: 1 to 7 things, a goal of 1 to 5 slots; the longest words today)
const WORDS = ["Grandma's thing", "Grandma's things"];

// (her card goes inside the room, its name tag BUBBLE_TAG_H over its top: the tag is part of the card)
const meets = (a: LaneRect, r: Rect) => a.x < r.x1 && a.x + a.w > r.x0 && a.y < r.y1 && a.y + a.h > r.y0 - BUBBLE_TAG_H;

/** every count box at every size, against Dot's room as the HUD gives it with the box (shown) or without it (`planted`) */
function overlaps(planted: boolean): string[] {
  const bad: string[] = [];
  for (const { w, h, ins } of SIZES) {
    const cg = centreGeo(hudMode(w, h), h);
    for (let goal = 1; goal <= 5; goal++)
      for (let of = goal; of <= 7; of++)
        for (const words of WORDS) {
          const cw = counterW(cg, 'slots', goal);
          const box = chipW(`${words} ${goal} of ${of}`, of);
          const place = centrePlace(w, h, cw, { hearts: 5, insets: ins });
          const chip = chipRect(place, cg, box);
          const room = dotRoom(w, h, { hearts: 5, counter: cw, insets: ins, chip: planted ? 0 : box });
          if (meets(chip, room.rect)) bad.push(`${w}x${h} goal ${goal} of ${of}: box y ${chip.y}..${chip.y + chip.h}, Dot's room from ${room.rect.y0}`);
        }
  }
  return bad;
}

test("the count's box never meets Dot's room (her card) at any phone size, upright or sideways", () => {
  const bad = overlaps(false);
  assert.deepEqual(bad, []);
});

test('the check catches a planted overlap: the box left out of her room', () => {
  const bad = overlaps(true);
  // (every size: the box hangs under the counter, inside the room she had before ENG-36H)
  for (const { w, h } of SIZES) assert.ok(bad.some((b) => b.startsWith(`${w}x${h} `)), `${w}x${h} not caught`);
});

test("the box's rect is where VineHud puts it: centred under the counter, under its \"+1\"", () => {
  const cg = centreGeo('port', 844);
  const c = chipRect({ cx: 195, y: 47 }, cg, 200);
  assert.deepEqual(c, { x: 95, y: 47 + cg.height + 8 + Math.round(cg.num * 0.6), w: 200, h: 45 });
});
