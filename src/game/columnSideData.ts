/** made by reference/art/w9-pepper/columnside.py, never by hand: the side of World 9's hanging rock, in basalt columns (src/assets/ground/w9side.webp, px of it; the left side, the right one is its mirror
 *  image). `edge`: how far in the rock begins at each height (in, down). `strip` meets itself; a foot takes over from it at `phase` px down it; `in`, `wide`: its last column */
export const COLUMN_SIDE = {
  w: 176, scale: 600 / 1024,
  strip: { x: 0, y: 0, h: 720, edge: [[0, 0], [0, 45], [4, 49], [4, 171], [18, 187], [26, 188], [26, 266], [20, 273], [8, 298], [8, 395], [22, 411], [42, 412], [40, 420], [40, 493], [35, 495], [21, 509], [20, 512], [16, 531], [16, 621], [5, 629], [0, 645], [0, 719]] },
  feet: [
    { x: 192, y: 0, h: 336, phase: 686, in: 26, wide: 122, edge: [[0, 0], [0, 79], [4, 83], [4, 205], [18, 221], [26, 222], [26, 319], [40, 335]] },
    { x: 384, y: 0, h: 319, phase: 332, in: 16, wide: 107, edge: [[8, 0], [8, 63], [22, 79], [42, 80], [40, 88], [40, 161], [35, 163], [21, 177], [16, 199], [16, 302], [30, 318]] },
  ],
} as const;
