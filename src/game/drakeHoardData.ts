/** made by reference/art/w9-drake/pack.py; never by hand: each picture's place in w9-drake.webp (x, y, w, h: dots, 2.5 a px of the world, the lava 1.5), and where its own 0, 0 lies in it (px of the world) */
export const DRAKE_DOTS = 2.5, LAVA_DOTS = 1.5;
export const DRAKE_PAINT = {
  'lava': [0, 0, 720, 630, 0.00, 14.00],
  'shore0': [726, 0, 133, 1102, 23.67, 2.00],
  'shore1': [863, 0, 150, 1102, 23.67, 2.00],
  'blanket': [0, 634, 205, 49, 41.67, 9.67],
  'cushion': [209, 634, 238, 49, 43.67, 9.67],
  'box': [451, 634, 218, 48, 43.33, 9.33],
  'blue': [0, 687, 185, 48, 38.00, 9.00],
  'flag': [189, 687, 220, 48, 43.33, 9.67],
  'frame': [413, 687, 227, 48, 44.33, 9.33],
  'drawer': [0, 739, 202, 48, 40.33, 9.33],
  'pan': [206, 739, 273, 48, 44.33, 9.33],
  'crate': [483, 739, 219, 48, 35.33, 9.33],
  'brown': [0, 791, 195, 46, 39.00, 9.00],
  'green': [199, 791, 200, 46, 36.00, 9.00],
  'plates': [403, 791, 189, 45, 37.67, 9.00],
} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;
