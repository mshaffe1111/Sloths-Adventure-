/**
 * direct/level81 — 8-1 "AS THE LIGHT GOES" (ENG-W5T; reference/design/v2/w8-1-level.md): the hill's shadow comes after him through the treetops, and a great leaf is a floor only while the sun is on it.
 * What ends it: the shrine on the last bough, which wakes when he comes with his lights. Nothing is counted, nothing hurts him, and no clock runs behind it: who falls is back at his last tree.
 * What the third star is for: he has stood by the leaf somebody tied back. No leap gets there, only the throw off a leaf that is folding: it is for who has understood that the thing that drops him lifts him
 * (pieces/sunPiece.ts `star`).
 * The layout is the painted one (sunHarness.ts sunPaintLayout: the fork list, the way in, the climb and the way out are there, each with what it asks).
 */
import type { DirectLevel } from './lay.ts';
import { sunPaintLayout } from './sunHarness.ts';

export const LEVEL_81: DirectLevel = { id: '8-1', layouts: [{ normal: sunPaintLayout('normal'), easy: sunPaintLayout('easy') }] };
