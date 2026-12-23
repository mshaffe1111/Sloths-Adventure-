/** STAND-INS, made by tools/art/neighbours/standins.mjs (ENG-W6HERD): the neighbours' one sheet. Everybody looks right but the heron, who looks left.
 *  x, y, w, h: the frame on the sheet; gw: how wide it is drawn (game px, Pokey stands 89); (ax, ay): the point of it, in game px, on the middle of the back's floor */
export const NEIGHBOUR_FRAMES = {
  'manatee-calm': {x: 212, y: 0, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'awake, kind'},
  'manatee-blink': {x: 888, y: 0, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'eyes shut (a blink, asleep, going under)'},
  'manatee-half': {x: 0, y: 404, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'the yawn beginning'},
  'manatee-wide': {x: 676, y: 404, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'the yawn, wide'},
  'manatee-chew': {x: 1352, y: 404, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'chewing'},
  'calf-calm': {x: 366, y: 760, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'awake, kind'},
  'calf-blink': {x: 812, y: 760, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'eyes shut (a blink, asleep, going under)'},
  'calf-half': {x: 1258, y: 760, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'the yawn beginning'},
  'calf-wide': {x: 0, y: 1062, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'the yawn, wide'},
  'turtle-calm': {x: 446, y: 1062, w: 320, h: 220, gw: 160, ax: 80, ay: 10, what: 'asleep in the sun, its shell flat enough to stand on'},
  'turtle-wide': {x: 0, y: 760, w: 362, h: 298, gw: 181, ax: 72, ay: 31, what: 'the yawn, wide'},
  'caiman-calm': {x: 0, y: 1292, w: 516, h: 188, gw: 258, ax: 120, ay: 44, what: 'asleep, its mouth shut: all of it is a floor'},
  'caiman-half': {x: 770, y: 1062, w: 524, h: 192, gw: 262, ax: 120, ay: 40, what: 'its mouth opening'},
  'caiman-wide': {x: 1298, y: 1062, w: 524, h: 192, gw: 262, ax: 120, ay: 40, what: 'the yawn: its upper jaw straight up, nothing there to stand on'},
  'heron-body': {x: 0, y: 0, w: 208, h: 400, gw: 104, ax: 14, ay: 14, what: 'its body and legs, no neck: (ax, ay) is where the neck begins'},
  'heron-calm': {x: 696, y: 1292, w: 172, h: 80, gw: 86, ax: 42, ay: 8, what: 'its head and bill, seen from the side, looking left; the crown is the floor'},
  'heron-wide': {x: 520, y: 1292, w: 172, h: 92, gw: 86, ax: 42, ay: 8, what: 'its yawn'},
} as const;
export type NeighbourFrame = keyof typeof NEIGHBOUR_FRAMES;
