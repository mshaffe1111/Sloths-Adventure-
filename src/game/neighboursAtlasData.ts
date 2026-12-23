/** STAND-INS, made by tools/art/neighbours/standins.mjs (ENG-W6HERD): the neighbours' one sheet. Everybody looks right but the heron, who looks left.
 *  x, y, w, h: the frame on the sheet; gw: how wide it is drawn (game px, Pokey stands 89); (ax, ay): the point of it, in game px, on the middle of the back's floor */
export const NEIGHBOUR_FRAMES = {
  'manatee-calm': {x: 1056, y: 0, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'awake, kind'},
  'manatee-blink': {x: 0, y: 504, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'eyes shut (a blink, asleep, going under)'},
  'manatee-half': {x: 676, y: 504, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'the yawn beginning'},
  'manatee-wide': {x: 1352, y: 504, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'the yawn, wide'},
  'manatee-chew': {x: 0, y: 860, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'chewing'},
  'manatee-in': {x: 676, y: 860, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'a deep slow breath in, her cheeks full'},
  'manatee-out': {x: 1352, y: 860, w: 672, h: 352, gw: 336, ax: 168, ay: 40, what: 'the great breath out, her lips a round o'},
  'calf-calm': {x: 366, y: 1216, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'awake, kind'},
  'calf-blink': {x: 812, y: 1216, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'eyes shut (a blink, asleep, going under)'},
  'calf-half': {x: 1258, y: 1216, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'the yawn beginning'},
  'calf-wide': {x: 0, y: 1518, w: 442, h: 226, gw: 221, ax: 107.5, ay: 25.6, what: 'the yawn, wide'},
  'turtle-calm': {x: 446, y: 1518, w: 320, h: 220, gw: 160, ax: 80, ay: 10, what: 'asleep in the sun, its shell flat enough to stand on'},
  'turtle-wide': {x: 0, y: 1216, w: 362, h: 298, gw: 181, ax: 72, ay: 31, what: 'the yawn, wide'},
  'caiman-calm': {x: 0, y: 1748, w: 516, h: 188, gw: 258, ax: 120, ay: 44, what: 'asleep, its mouth shut: all of it is a floor'},
  'caiman-half': {x: 770, y: 1518, w: 524, h: 192, gw: 262, ax: 120, ay: 40, what: 'its mouth opening'},
  'caiman-wide': {x: 1298, y: 1518, w: 524, h: 192, gw: 262, ax: 120, ay: 40, what: 'the yawn: its upper jaw straight up, nothing there to stand on'},
  'heron-body': {x: 844, y: 0, w: 208, h: 400, gw: 104, ax: 14, ay: 14, what: 'its body and legs, no neck: (ax, ay) is where the neck begins'},
  'heron-calm': {x: 696, y: 1748, w: 172, h: 80, gw: 86, ax: 42, ay: 8, what: 'its head and bill, seen from the side, looking left; the crown is the floor'},
  'heron-wide': {x: 520, y: 1748, w: 172, h: 92, gw: 86, ax: 42, ay: 8, what: 'its yawn'},
  'lap': {x: 1080, y: 1748, w: 92, h: 24, gw: 46, ax: 23, ay: 5, what: 'the water lapping where a body meets it: short flat dashes, never a ring'},
  'wake': {x: 936, y: 1748, w: 108, h: 28, gw: 54, ax: 27, ay: 6, what: 'behind one that swims: two long dashes, drifting back'},
  'bubble': {x: 1048, y: 1748, w: 28, h: 28, gw: 14, ax: 7, ay: 7, what: 'a bubble at its nose, before it goes under'},
  'puff': {x: 872, y: 1748, w: 60, h: 52, gw: 30, ax: 15, ay: 13, what: 'her breath: two short curls of air going up'},
  'arch': {x: 0, y: 0, w: 840, h: 500, gw: 420, ax: 210, ay: 30, what: 'a pale claw-worn mangrove root bending over the water on its prop roots: his hands go on its underside'},
} as const;
export type NeighbourFrame = keyof typeof NEIGHBOUR_FRAMES;
