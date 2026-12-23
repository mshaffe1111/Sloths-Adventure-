/**
 * 7-1 THE OPEN DOOR, ONE ROAD, START TO DOOR, STILL IN GRAY (DIRECT-64; DIRECT-62's plan, reference/design/v2/w7-1-plan.md; the nine beats are ENG-STEPFOOT's, laid in
 * openDoorHarness.ts and crackHarness.ts and only moved here). Ask, then go. And a cracked tile does one of two things, and his feet decide which: he goes ON from it, and it was
 * a road; he steps on it and BACK, and it is a weight. Nothing here costs a heart.
 *
 *   1 to 7   along the floor: the first door, a wait, a crack, the shaft, along the light, which one first, by accident
 *   J        THE LONG RUN. A face, and its gate so far on that the light has gone out under his feet before he is there: on, or back and ask again? The one place where an ordinary
 *            hand has to judge
 *   8        the gate nobody reaches: seven ledges up; a weight, on purpose
 *   K        ONE TILE RIGHT AGAINST A GATE. Who waits on it for the gate goes down with it, and comes up again where it is whole; who steps BACK has the gate. The hard room's one
 *            trick, by itself, before the room asks for it
 *   9        the hard place: ON, BACK, BACK, ON
 *   10       a short stair, quiet; the voice; a window; the door. Back to the left, over all he has climbed
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { FaceRow } from '../faceStone.ts';
import { openDoorLayout, SEVEN } from './openDoorHarness.ts';
import { crackToyLayout, EIGHT, NINE } from './crackHarness.ts';

/** px. The ground's y; the top road's (beat 8's seventh ledge, K, the hard room's floor); where J, 8, K and the hard room begin */
const G = EIGHT.floor, TOP = G - 7 * EIGHT.step, JX = SEVEN.width, EX = JX + 1800, KX = EX + 1400, RX = KX + 900;
export const Y71 = { ground: G, top: TOP, height: G + 420, j: JX, eight: EX, k: KX, room: RX, width: RX + NINE.under.wall + 200, /** the quiet end's floor and its door */ last: TOP - NINE.high - 120, door: EX + 940 } as const;
/** J: px from its start */
export const LONG_71 = { flag: 60, face: 220, hops: [620, 1200], tiles: [820, 940, 1060], step: 40, gate: 1500, tall: 200 } as const;
/** K: px from its start; the tile lies right up against the gate, as T2 does in the hard room */
export const BACK_71 = { home: 160, tile: [400, 520], deep: 180, ledge: 95, gate: 533, w: 26, tall: 200 } as const;

/** its name as a gray toy (threadFixtureStage.ts): it takes 7-1's own place in the game when it is painted */
export const LEVEL71_TOY = '7-89';

const stone = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin === undefined ? {} : { thin }) });
/** a beat as it was laid elsewhere, moved */
function moved(b: Beat, dx: number, dy: number): Beat {
  const at = <T extends { x: number; floor: number }>(q: T): T => ({ ...q, x: q.x + dx, floor: q.floor + dy });
  return {
    ...b, x0: b.x0 + dx, x1: b.x1 + dx,
    ...(b.floors ? { floors: b.floors.map((f) => ({ ...f, x0: f.x0 + dx, x1: f.x1 + dx, y: f.y + dy })) } : {}),
    ...(b.flags ? { flags: b.flags.map(at) } : {}), ...(b.petals ? { petals: b.petals.map(at) } : {}),
    ...(b.greatDoor ? { greatDoor: { ...at(b.greatDoor), toe: b.greatDoor.toe + dx } } : {}),
    ...(b.faces ? { faces: b.faces.map((f) => ({ ...at(f), ...(f.answer ? { answer: at(f.answer) } : {}), ...(f.groove ? { groove: f.groove.map((q) => ({ x: q.x + dx, y: q.y + dy })) } : {}) })) } : {}),
    ...(b.cracks ? { cracks: b.cracks.map((c) => ({ ...c, x0: c.x0 + dx, x1: c.x1 + dx, y: c.y + dy, lands: c.lands + dy, ...(c.home ? { home: { x: c.home.x + dx, y: c.home.y + dy } } : {}) })) } : {}),
    ...(b.whole ? { whole: { x0: b.whole.x0 + dx, x1: b.whole.x1 + dx, y0: b.whole.y0 + dy, y1: b.whole.y1 + dy } } : {}),
  };
}

export function build71(s: Setting): DirectLayout {
  const low = openDoorLayout(s).beats.map((b) => moved(b, 0, G - SEVEN.floor)), [b8, b9] = crackToyLayout(s).beats;
  const L = LONG_71, K = BACK_71, roof = TOP - NINE.high + 60;
  // 8: its road goes on to K, not to the room; the stone over its gate ends under the quiet end's floor; and its ground ends at a wall
  const eight = moved(b8, EX, 0);
  eight.floors = eight.floors!.map((f) => (f.y === TOP && f.x0 === EX + EIGHT.way.x0 ? { ...f, x1: KX } : f.thin === 400 ? { ...f, y: roof, thin: TOP - EIGHT.tall - roof } : f.y === G ? { ...f, x1: Y71.width } : f));
  eight.floors.push(stone(EX + EIGHT.way.x1 + 60, EX + EIGHT.way.x1 + 90, TOP + 24, G - TOP - 24));
  const nine = moved(b9, RX - NINE.x, 0);
  const longFace: FaceRow = { x: JX + L.face, floor: G, rise: L.tall - 26, answer: { x: JX + L.gate, floor: G, gate: L.tall }, groove: [{ x: JX + L.face + 60, y: G + 100 }, { x: JX + L.gate, y: G + 100 }, { x: JX + L.gate, y: G + 4 }] };
  const [t0, t1] = [KX + K.tile[0], KX + K.tile[1]], home = { x: KX + K.home, y: TOP };
  const step = (k: number): Floor => stone(RX - 300 - 120 * (k + 1), RX - 300 - 120 * k, TOP - NINE.high - 40 * (k + 1), 40 * (k + 1));
  const quiet: Floor[] = [stone(EX + 800, RX, TOP - NINE.high, 60), step(0), step(1), stone(EX + 800, RX - 540, Y71.last, 120), stone(EX + 760, EX + 800, Y71.last - 260, 260 + 120 + 60)];
  return {
    width: Y71.width, height: Y71.height, spawn: { x: SEVEN.spawn, floor: G }, exit: { x: Y71.door, floor: Y71.last }, gray: true, flagsMet: true,
    beats: [
      ...low,
      {
        name: 'J the long run', x0: JX, x1: EX, flags: [{ x: JX + L.flag, floor: G }],
        floors: [
          stone(JX, JX + L.tiles[0], G), stone(JX + L.tiles[0], JX + L.tiles[2], G + L.step), stone(JX + L.tiles[2], EX, G), ...L.hops.map((x) => stone(JX + x - 20, JX + x + 20, G - 56, 56)),
          stone(JX + L.gate - 18, JX + L.gate + 18, G - L.tall - 420, 420),
        ],
        cracks: [0, 1].map((k) => ({ x0: JX + L.tiles[k], x1: JX + L.tiles[k + 1], y: G, lands: G + L.step, home: { x: JX + L.face, y: G } })), faces: [longFace],
      },
      eight,
      {
        name: 'K step back', x0: KX - 20, x1: RX, flags: [{ x: home.x, floor: TOP }],
        floors: [
          // (the pit under the road: a wall on its left, a ledge up through the road where it is thin, and the gate's own foot on its right)
          stone(KX, t0, TOP, 24), stone(KX - 24, KX, TOP + 24, K.deep), stone(KX, t1, TOP + K.deep, 40), stone(KX, KX + 90, TOP + K.deep - K.ledge, 24), stone(t1, t1 + 40, TOP, K.deep + 40), stone(t1 + 40, RX, TOP, 24),
          stone(KX + K.gate - K.w / 2, KX + K.gate + K.w / 2, roof, TOP - K.tall - roof),
        ],
        faces: [{ x: (t0 + t1) / 2, floor: TOP + K.deep, w: 110, rise: K.tall - 26, answer: { x: KX + K.gate, floor: TOP, w: K.w, gate: K.tall }, groove: [{ x: t1 + 13, y: TOP + K.deep + 20 }, { x: t1 + 13, y: TOP + 4 }] }],
        cracks: [{ x0: t0, x1: t1, y: TOP, lands: TOP + K.deep, home }],
      },
      nine,
      { name: '10 the quiet end', x0: EX + 760, x1: RX, floors: quiet },
    ],
  };
}
