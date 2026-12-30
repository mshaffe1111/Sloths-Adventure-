/** made by tools/art/w4-410/puppet.py: her pieces, all facing right, each with the place it turns about (2 px of picture to one of 4-6's frames) */
export const HER = {
  wing: { x: 0, y: 0, w: 443, h: 497, ax: 416, ay: 472 },
  far: { x: 447, y: 0, w: 443, h: 497, ax: 27, ay: 472 },
  body: { x: 0, y: 501, w: 502, h: 307, ax: 410, ay: 31 },
  egg: { x: 506, y: 501, w: 179, h: 228, ax: 90, ay: 114 },
  rim: { x: 0, y: 812, w: 456, h: 178, ax: 235, ay: 65 },
  shell: { x: 460, y: 812, w: 183, h: 141, ax: 91, ay: 27 },
  chick: { x: 647, y: 812, w: 133, h: 138, ax: 72, ay: 127 },
  cap: { x: 784, y: 812, w: 183, h: 131, ax: 91, ay: 114 },
  nest: { x: 0, y: 994, w: 346, h: 120, ax: 177, ay: 71 },
  head: { x: 350, y: 994, w: 167, h: 113, ax: 24, ay: 65 },
  shut: { x: 521, y: 994, w: 167, h: 112, ax: 24, ay: 65 },
  crest: { x: 692, y: 994, w: 103, h: 101, ax: 66, ay: 80 },
} as const;
