/** materials — WHAT A PICTURE IS MADE OF (ENG-W7DIG): colours by what they are for, so any rule can be drawn in any of them. A row names one
 *  (pieces/picturePiece.ts PictureRow.material); a new one is one line here. Flat and code-drawn, until each has its paint */
export interface Material {
  /** the solid ground, a fleck in it, ground that can never be dug, and its lit edge */
  ground: string; fleck: string; hard: string; hardTop: string;
  /** open space, and the line round it */
  open: string; edge: string;
  /** a loose thing (a stone), its outline; a beast; what shines; a thing to pick up */
  loose: string; looseEdge: string; beast: string; /** the marks on a beast: its shut eyes, its teeth */ mark: string; light: string; pick: string; ink: string;
  /** what stands on the hall it is a picture of */
  petal: string; heart: string;
  /** water, and the light on it */
  water: string; ripple: string;
  /** round the picture, on the screen */
  round: string;
}
export const MATERIALS = {
  // carved stone, lit from the side (World 7)
  stone: { petal: '#d9688c', heart: '#d8323c', ground: '#85858e', fleck: '#767680', hard: '#4c4c54', hardTop: '#5d5d66', open: '#dcdce1', edge: '#5f5f68', loose: '#b9b9c1', looseEdge: '#3a3a41', beast: '#3f3f47', mark: '#fffbe8', light: '#fffbe8', pick: '#fff0b0', ink: '#26262b', water: '#6c7f8d', ripple: '#a9bac6', round: '#34343a' },
  // fireflies on black (World 8)
  fireflies: { petal: '#ff9ec4', heart: '#ff5c66', ground: '#10141c', fleck: '#1c2432', hard: '#05070b', hardTop: '#26303f', open: '#2c3a4e', edge: '#8fd6a0', loose: '#d8e6c8', looseEdge: '#56715a', beast: '#b7f0a0', mark: '#1d3a26', light: '#f4ffd2', pick: '#ffe98a', ink: '#0a0d12', water: '#0b1d33', ripple: '#3f6f96', round: '#05070b' },
} as const satisfies Record<string, Material>;
export type MaterialId = keyof typeof MATERIALS;
