/** THE TOP LINE OF THE HERON'S HEAD, measured off the sheet by tools/art/neighbours/headTop.py (ENG-W6HERD), never by hand. From the middle of its floor, looking left as it is painted:
 *  `x0` the first px of paint (the bill's tip), then one number every `step` px: how far the paint's top lies under the crown (px). `sheet`: the picture it was measured on */
export const HERON_TOP = {
  sheet: 'ceebea5aaae362d6', step: 2,
  calm: { x0: -40, y: [15.5, 14.5, 14, 13.5, 13, 12.5, 12, 11.5, 11.5, 11, 10.5, 10, 9.5, 9, 9, 8.5, 6.5, 5, 4, 4, 3, 1.5, 1, 0.5, 0, 0.5, 0.5, 0.5, 1, 2, 3, 4.5, 6.5, 8.5, 11, 13.5, 16.5, 19, 23] },
  wide: { x0: -40, y: [6, 5.5, 5.5, 5.5, 5.5, 5.5, 5.5, 5, 5, 5.5, 5, 5, 5.5, 5.5, 5.5, 5.5, 5.5, 4.5, 3.5, 2.5, 2.5, 2.5, 1.5, 1, 1, 1.5, 1.5, 2.5, 3, 4, 5, 6.5, 8.5, 11.5, 15.5, 19.5, 24.5] },
} as const;
