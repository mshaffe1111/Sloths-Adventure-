/**
 * THE FERN HALL, 3-6's pieces 2-5 on one toy row (ENG-36F; fernPiece.ts): `?fixture=ferns` or `window.__play('3-88')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Laid only with the lay rows a level uses
 * (direct/lay.ts searchFerns, hollows, curtains, dark), a relic hunt of one thing (the path's), with the count's own words:
 *
 *   A 'the fern hall'    a trail of glowing mushrooms in the dark before Dot's light (ENG-36G: they show on their own light), then
 *                        three ferns alike, each under a sleeping glowworm, in DOT'S LIGHT (ENG-36L's lamp from `lampFrom` to the
 *                        end; the join, ENG-36Z): the wrong one's and the rude one's dew flashes as her light (or a woken glowworm's)
 *                        comes over it; the right one GLINTS while her light is on it and not before: a FERN DOOR on the path
 *   B 'the door hollow'  the low passage behind the door fern into a hollow under the rock (its cover fades as he goes in): the way on;
 *                        its back wall the glowworm grotto (ENG-36G, `back: 'grotto'`; hollow C keeps the small hollow's)
 *   C 'the curtain'      a stair up onto a hollow's roof; its mouth, behind a moss curtain, faces back the way he came: an optional
 *                        hollow with a second thing in a fern (the count's "2")
 *
 * Read by fernPiece.test.ts, tools/inspect/fernBots.ts (the bots), tools/engine/fernshoot.mjs (the stills) and drawcheck.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const FERN_TOY = '3-88';
/** the toy's floor (y) and where each piece stands (x): the tests and the stills read them here */
export const FERNS = {
  y: 770, width: 4400, spawn: 160, exit: 4150,
  wrong: 780, rude: 1010, door: 1236,
  /** Dot carries the light from here to the end (dotLamp.ts; past the spawn's glowworm, before the hall's first fern) */
  lampFrom: 400,
  /** the door's hollow: its mouth (x0), its end, its ceiling and the rock over it */
  hollowA: { x0: 1300, x1: 1900, top: 580, roof: 330 },
  /** the optional hollow: a step up onto its roof; its mouth at x1, behind the curtain */
  hollowB: { x0: 2600, x1: 3200, top: 628, roof: 610 },
  curtain: 3262, inner: 2860,
  /** the glowing mushrooms' trail (ENG-36G): on the hall's floor past the spawn glowworm's light (x 300) and short of Dot's lamp and the
   *  wrong fern's heart (their lights reach none: lay.ts refuses one that lights a search fern) */
  mushrooms: [470, 532, 590, 652, 706],
  /** the stair up to its roof: two steps of 55 and 50 px, then 55 onto the roof (each in a single press's worst reach, 84 px: flight.ts
   *  rise, both settings; the roof's 160 px in one step wanted a double jump) */
  stair: [{ x0: 2380, x1: 2490, y: 715 }, { x0: 2490, x1: 2600, y: 665 }],
} as const;

/** the rude fern's line and the wrong fern's (test words: the level's words are Matt's) */
export const FERN_TOY_SAYS = { wrong: 'Not that one.', rude: 'Bless you, fern.' } as const;

export function fernToyLayout(_setting: Setting): DirectLayout {
  const T = FERNS, y = T.y, A = T.hollowA, B = T.hollowB;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y },
    count: { one: "Grandma's thing", many: "Grandma's things" },
    beats: [
      {
        name: 'A the fern hall', x0: 0, x1: A.x0,
        floors: [{ x0: 0, x1: T.width, y, style: 'moss_stone' }],
        lamp: { x0: T.lampFrom },
        dark: [{
          x0: 0, x1: T.width, floor: y,
          mushrooms: [...T.mushrooms],
          glows: [{ x: 300, y: y - 150, awake: true }, { x: T.wrong, y: y - 130 }, { x: T.rude, y: y - 130 }, { x: T.door, y: y - 130 }, { x: 2200, y: y - 150, awake: true }, { x: T.inner, y: B.top - 10, awake: true }, { x: 3700, y: y - 150, awake: true }],
        }],
        searchFerns: [
          { x: T.wrong, floor: y, holds: 'wrong', say: FERN_TOY_SAYS.wrong },
          { x: T.rude, floor: y, holds: 'rude', say: FERN_TOY_SAYS.rude },
          { x: T.door, floor: y, holds: 'thing', thing: 'locket', name: 'locket', door: true },
        ],
      },
      {
        name: 'B the door hollow', x0: A.x0, x1: A.x1,
        hollows: [{ x0: A.x0, x1: A.x1, floor: y, top: A.top, roof: A.roof, way: 'fern', back: 'grotto' }],
      },
      {
        name: 'C the curtain', x0: A.x1, x1: T.width,
        floors: T.stair.map((q) => ({ ...q, style: 'moss_stone' as const })),
        hollows: [{ x0: B.x0, x1: B.x1, floor: y, top: B.top, roof: B.roof, way: 'curtain', shut: true, mouth: 'right' }],
        curtains: [{ x: T.curtain, floor: y }],
        searchFerns: [{ x: T.inner, floor: y, holds: 'thing', thing: 'thimble', name: 'thimble' }],
      },
    ],
  };
}

/**
 * THE WALL HALL (ENG-36G, the lead 2:16 PM): the hollows' painted back walls at the boxes the levels lay, `window.__play('3-87')`, DEV only,
 * in no world's list. In the dark under Dot's lamp, three hollows behind moss curtains (walk in: the cover fades), each with an awake
 * glowworm of its own: A 3-6's last hollow's box (t-direct-36 level36.ts hollow3: 1700 x 300) with the grotto, B the fern toy's door
 * hollow's box (600 x 190) with the grotto, C the same box with the small hollow. Read by the wall stills (qa-reports/ENG-36G) only.
 */
export const WALL_TOY = '3-87';
export const WALLS = {
  y: 770, width: 4700, spawn: 120, exit: 4600,
  a: { x0: 400, x1: 2100, top: 470, roof: 220, back: 'grotto' as const },
  b: { x0: 2500, x1: 3100, top: 580, roof: 330, back: 'grotto' as const },
  c: { x0: 3600, x1: 4200, top: 580, roof: 330 },
} as const;

export function wallToyLayout(_setting: Setting): DirectLayout {
  const T = WALLS, y = T.y;
  const rooms = [T.a, T.b, T.c] as const;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y },
    beats: [{
      name: 'the wall hall', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y, style: 'moss_stone' }],
      lamp: { x0: 0 },
      dark: [{ x0: 0, x1: T.width, floor: y, glows: rooms.map((h) => ({ x: (h.x0 + h.x1) / 2, y: h.top + 40, awake: true })) }],
      hollows: rooms.map((h) => ({ x0: h.x0, x1: h.x1, floor: y, top: h.top, roof: h.roof, way: 'curtain' as const, ...('back' in h ? { back: h.back } : {}) })),
      curtains: rooms.map((h) => ({ x: h.x0, floor: y })),
    }],
  };
}
