/**
 * dropArcs.data: a single flick DOWN a drop, FLOWN on the real engine (ENG-DROP-a). Written by `npx tsx tools/engine/droptable.ts --write`,
 * never by hand; dropArcs.test.ts flies each row's least drop again. Normal flown on 3-5 (the first stage with no early-stage
 * help); Easy keeps the first stage's help on every stage. A row (from, to]: `flick`, the widest gap (px, lip to lip) a flick lands EVERY
 * TIME (every press from the band's take-off spot to the lip, at 30 and 25 fps) at its least over every whole drop from `from` to `to`
 * px, and `at`, the drop it was least at. `level`: the same over 0..20 px.
 */
import type { Difficulty } from '../difficulty.ts';

export interface DropRow { from: number; to: number; at: number; flick: number }

export const DROP_FLOWN: Readonly<Record<Difficulty, { level: DropRow; rows: readonly DropRow[] }>> = {
  easy: {
    level: { from: 0, to: 20, at: 1, flick: 112 },
    rows: [
      { from: 20, to: 40, at: 20, flick: 121 },
      { from: 40, to: 60, at: 47, flick: 131 },
      { from: 60, to: 80, at: 65, flick: 134 },
      { from: 80, to: 100, at: 80, flick: 140 },
      { from: 100, to: 120, at: 103, flick: 145 },
      { from: 120, to: 140, at: 140, flick: 158 },
      { from: 140, to: 160, at: 141, flick: 156 },
      { from: 160, to: 180, at: 179, flick: 167 },
      { from: 180, to: 200, at: 180, flick: 167 },
      { from: 200, to: 220, at: 204, flick: 177 },
      { from: 220, to: 240, at: 220, flick: 178 },
      { from: 240, to: 260, at: 240, flick: 186 },
      { from: 260, to: 280, at: 260, flick: 189 },
      { from: 280, to: 300, at: 293, flick: 200 },
    ],
  },
  normal: {
    level: { from: 0, to: 20, at: 1, flick: 126 },
    rows: [
      { from: 20, to: 40, at: 20, flick: 136 },
      { from: 40, to: 60, at: 47, flick: 146 },
      { from: 60, to: 80, at: 65, flick: 148 },
      { from: 80, to: 100, at: 80, flick: 155 },
      { from: 100, to: 120, at: 103, flick: 160 },
      { from: 120, to: 140, at: 120, flick: 173 },
      { from: 140, to: 160, at: 141, flick: 170 },
      { from: 160, to: 180, at: 179, flick: 182 },
      { from: 180, to: 200, at: 180, flick: 182 },
      { from: 200, to: 220, at: 204, flick: 192 },
      { from: 220, to: 240, at: 220, flick: 192 },
      { from: 240, to: 260, at: 240, flick: 201 },
      { from: 260, to: 280, at: 260, flick: 203 },
      { from: 280, to: 300, at: 293, flick: 214 },
    ],
  },
};
