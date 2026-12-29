/**
 * direct/level81 — 8-1 "AS THE LIGHT GOES" (ENG-W5T; reference/design/v2/w8-1-level.md): the hill's shadow comes after him through the treetops, and a great leaf is a floor only while the sun is on it.
 * What ends it: the shrine on the last bough, which wakes when he comes with his lights. Nothing is counted, nothing hurts him, and no clock runs behind it: who falls is back at his last tree.
 * What the third star is for: he has stood by the leaf somebody tied back. No leap gets there, only the throw off a leaf that is folding: it is for who has understood that the thing that drops him lifts him
 * (pieces/sunPiece.ts `star`).
 * The layout is the painted one (sunHarness.ts sunPaintLayout: the fork list, the way in, the climb and the way out are there, each with what it asks).
 */
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { sunPaintLayout } from './sunHarness.ts';
import { dotLine } from '../dotLines.ts';

/** Pokey's one line: as he comes on to the long bough before the first great trunk, a run and a breath with all of its leaves in the sun; gone when he is past the trunk */
export const WALK_81 = dotLine('say.8-1.walk')!.text!;
function laid(s: Setting): DirectLayout {
  const l = sunPaintLayout(s), b = l.beats[0], T = b.sun!.trees, t = T.findIndex((q) => q.trunk && q.vine), from = b.floors!.find((f) => f.y === T[t].y && f.x1 === T[t].x + 75)!.x0;
  return { ...l, beats: [{ ...b, says: [{ x: from + 40, text: WALK_81, story: 'Pokey', passX: T[t + 1].x - 75 }] }] };
}
export const LEVEL_81: DirectLevel = { id: '8-1', layouts: [{ normal: laid('normal'), easy: laid('easy') }] };
