/**
 * 5-2 "Manners" (World 5's second stage; the lead's page for it and his GO of 12-22, and his HARDER bar of the same day): the whole level,
 * hand-made. One idea: "the chairs creep up when you're not looking. Never sit down!" The seats are soft (he sits till he wiggles); wood, bark
 * and stone are safe for ever. On Normal a fall costs one heart and he is back on the ledge he left (fallPrice.ts), from the dining room on;
 * on Easy it is the same level with a floor under every drop. Left to right, in the design's order:
 *
 *   1 THE SET TABLE       he starts on the stump 5-1 ended on. A chair stands just before the table: it bows as he steps down, and it is
 *                         behind him if he stops to read the card (the first of the two rests)
 *   2 ONE CHAIR           on the road, its seat toward him: hop it, or walk in, sit and wiggle: the lesson
 *   2b OVER OR UNDER      two roads: the boughs, or the dell under them with a moss bed
 *   2c                    among the flower pots one with its back to him: the wooden back is a step, the seat is behind it
 *   3 RED LIGHT, GREEN    three chairs, their wooden backs to him: he hops them, they come after him and queue up at the foot of the steps.
 *     LIGHT               A stump sparkles there: he stands still for it with his back to them. A bough runs back over it: a dead end to look down from
 *   3b                    the first cushion, safe, over a dry ditch
 *   4 THE STUMP AND THE   two roads: three boughs from the lip on, or the hollow where a sparkling stump gives its petal only while he stands still FACING
 *     CHAIR               the chair that is after him
 *   5 THE DINING ROOM     upstairs, by a vine: tabletops and wooden backs at three heights, a seat waiting in every gap, and from here on real
 *                         drops between them. THE BRAVE WAY: up off the backs by two small boughs to the last tabletop: a whole heart, and petals round it
 *   5d                    red light, green light again, on boughs over the drop; the second pair can carry him back to where they started
 *   6 THE CUSHION         over the water, and one waiting politely on the far bank
 *   7 BRING A CHAIR       a ledge too high to jump and one chair. Petals hang where its wooden back will stand and climb on from there: a
 *                         stair with no stair in it, till the chair walks into it. Upstairs the one that comes to the edge when he is not looking
 *                         (far back, over plain ground: a look at it before it counts), then another that only bows
 *   7b                    the long way down, over the drop, with two more after him
 *   8 THE FULL ASK        the tables again with wider gaps; a cushion onto an island with a chair on it, a cushion off it
 *   8c THE CRUX           its flag; a bough, one that crumbles, an island over the drop; bring a chair, with one up on the ledge that comes to
 *                         the edge the moment he looks back; and straight on (8d) off the ledge onto a bough with two of them after
 *                         him, and up from there by a small one: two jumps each, where a leaf is no help
 *   9 THE CURTAIN CALL    four chairs beside the path bow one after another as he goes by (the second rest); the last chair of all holds out a card
 *
 * Every piece is ENG-W5A/B/C's, FROZEN (w5Chairs.ts, w5Kit.ts; the rows' faults functions throw on a bad placement). A bough over a road
 * stands at most FORK_UP over it: low enough that both roads are on one screen, and a chair's room (194 px and the bough) still fits under.
 *
 * Easy (never harder in any number): a floor under every drop, both ledges low enough for a good double jump, narrower water, a chair fewer
 * where they come in pairs, a heart by every flag; the chairs hop on every second beat and never carry him (the pieces' own).
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_52); the pieces' first-time lines are W5_TEACH's (w5Kit.ts), never laid here.
 * directLevel52.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { CHAIRS, DINING, LADDER, ladderStop, type DiningTier } from '../w5Chairs.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_52 = {
  start: 'say.5-2.start', start2: 'say.5-2.start.dot', look: 'say.5-2.look', wait: 'say.5-2.wait', ladder: 'say.5-2.ladder', lip: 'say.5-2.lip', two: 'say.5-2.two', rules: 'say.5-2.rules', card: 'say.5-2.card',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-2: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_52 = Object.fromEntries(Object.entries(LINE_IDS_52).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_52, string>;
/** the table's card, and the one the last chair holds out */
export const CARD_52 = 'Do sit. The pot is warm. It is always warm.', NAPKIN_52 = 'The cakes are fresh.';

/** the room over the house (px): every height below is written from the road's own, and the whole level is laid this much lower, so upright the
 *  camera (never past the world's top) frames him upstairs as it does on the road */
export const SKY = 300;
/** the ponds' water and the world's height, as laid; and the most a bough stands over the road under it (px) */
export const Y52 = { water: 990 + SKY, height: 1300 + SKY } as const;
export const FORK_UP = 220;
/** a table's card shows while he is this near it (px, w5Play.ts; directLevel52.test.ts holds it to the engine) */
const TABLE_CARD = 320;
/** a line that answers another is laid this far after it (px): nearer than 660, the first one's reading time makes it late and it is dropped
 *  (dotGuide.ts); this far, it is still heard by one who sat down in the first chair with the first line up */
const PAIR = 1110;
/** a petal floats this far over its floor (lay.ts PETAL_UP): a row's `floor` is its height plus this */
const PETAL = 34;

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number };
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
const lamp = (x: number, floor: number) => ({ kind: 'lamp' as const, x, floor });
/** one petal at walking height, or `up` px over the floor */
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x: Math.round(x), floor: floor - (up - PETAL), n: 1 });
/** petals along a hop over what stands at x: up, over, down (the good line) */
const arc = (x: number, floor: number, half = 85, top = 116): Row[] => [petal(x - half, floor, 66), petal(x, floor, top), petal(x + half, floor, 66)];
const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>, petals: readonly Row[]) => flags.map((q) => ({ x: q.x + (petals.some((p) => Math.abs(p.x - q.x - 60) < 70) ? -60 : 60), floor: q.floor }));

/** wooden backs in a row, a trap seat in each gap between them: the first back's middle at x, one height each */
const NEXT = DINING.backW + DINING.seatW;
const backs = (x: number, floor: number, ...tiers: DiningTier[]) => tiers.flatMap((tier, i) => [
  { kind: 'back' as const, x: x + i * NEXT, floor, tier },
  ...(i < tiers.length - 1 ? [{ kind: 'seat' as const, x: x + i * NEXT + NEXT / 2, floor }] : []),
]);
const table = (x0: number, w: number, floor: number, tier: DiningTier) => ({ kind: 'table' as const, x0, x1: x0 + w, floor, tier });
const overBacks = (x: number, floor: number, ...tiers: DiningTier[]): Row[] => tiers.map((t, i) => petal(x + i * NEXT, floor - DINING.tops[t - 1], 60));

/** what the tests and the stills read: every place, by name */
export interface Marks52 {
  stump: { x0: number; x1: number; y: number }; table: Pt; /** the brave way's prize, on the last tabletop */ prize: Pt; find: Pt; exit: Pt; napkin: number;
  ponds: Array<{ x0: number; x1: number; y: number }>; brave: Array<{ x0: number; x1: number; y: number }>; ledges: Array<{ x: number; y: number; top: number }>;
  /** the two-road places: the boughs' span, their heights and the road's under them */
  forks: Array<{ name: string; x0: number; x1: number; tops: number[]; low: number }>;
  /** the sparkling stump past the three chairs: where they queue up behind him */
  queue: Pt;
  /** the crux's flag: from here on the lamps are lit */
  lamps: number;
  /** the crux's climb (Normal): the small bough, and the long one over it */
  climb: Array<{ x0: number; x1: number; y: number }>;
  /** the first gap that wants two jumps: its edges, the tabletop's height he leaves by, and the soft bed's floor under it */
  two: { x0: number; x1: number; y: number; bed: number };
  /** beat 3's dead end: the bough back over the three chairs, and the step he sees it from */
  deadEnd: { x0: number; x1: number; y: number; step: Pt }; rules: number;
}

export function build52(s: Setting): { layout: DirectLayout; marks: Marks52 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { ponds: [], ledges: [], forks: [], climb: [] } as unknown as Marks52;
  let x = 0;
  const f = (at: number, floor: number) => ({ x: at, floor });
  /** a stretch of the level, `len` long: its floors and things at offsets from its start */
  const beat = (name: string, len: number, make: (at: (dx: number) => number) => Partial<Beat>) => {
    const x0 = x, b = make((dx) => x0 + dx);
    beats.push({ name, x0, x1: x0 + len, ...b, hearts: [...(b.hearts ?? []), ...(easy ? heartsBy(b.flags ?? [], b.petals ?? []) : [])] });
    x = x0 + len;
  };
  const fork = (name: string, low: number, over: Floor[]): Floor[] => {
    m.forks.push({ name, x0: over[0].x0, x1: over[over.length - 1].x1, tops: over.map((q) => q.y), low });
    return over;
  };
  /** things only Normal has */
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);

  // 1 THE SET TABLE
  beat('1 the set table', 1400, (at) => {
    m.stump = { x0: at(240), x1: at(600), y: 845 };
    m.table = { x: at(1010), y: 900 };
    return {
      floors: [ground(at(0), at(240), 900), ground(m.stump.x0, m.stump.x1, m.stump.y), ground(at(600), at(1290), 900), ground(at(1290), at(1400), 870)],
      tables: [{ x: m.table.x, floor: 900, card: CARD_52 }],
      chairs: [{ x0: at(712), x1: at(1170), floor: 900, at: [at(755)], id: 'table' }],
      // (the table's own card first: it shows within TABLE_CARD of the table; their two lines once it has gone, hers as he passes the one chair)
      says: [{ x: m.table.x + TABLE_CARD + 10, text: LINES_52.start, story: 'Pokey' }, { x: m.table.x + TABLE_CARD + 10 + PAIR, text: LINES_52.start2, story: 'Dot' }],
      petals: [petal(at(680), 900, 66)],
    };
  });

  // 2 ONE CHAIR, on the road
  beat('2 one chair', 820, (at) => ({
    floors: [ground(at(0), at(730), 850), ground(at(730), at(820), 805)], flags: [f(at(50), 850)],
    chairs: [{ x0: at(170), x1: at(615), floor: 850, at: [at(430)], lane: 'left', id: 'one' }],
    petals: [petal(at(230), 850), ...arc(at(430), 850, 100, 150)],
  }));
  // 2b OVER OR UNDER
  beat('2b over or under', 1250, (at) => ({
    floors: [ground(at(0), at(130), 760), ground(at(130), at(250), 715), ...fork('2b', 870, [bough(at(310), at(700), 680), bough(at(810), at(1030), 655)]), ground(at(250), at(1130), 870), ground(at(1130), at(1250), 810)],
    softBeds: [{ kind: 'mossBed', x: at(640), floor: 870 }],
    petals: [petal(at(65), 760), petal(at(190), 715, 70), petal(at(755), 680, 125), petal(at(920), 655), petal(at(1190), 810), petal(at(610), 870, 70), petal(at(700), 870, 70)],
  }));

  // 2c ITS BACK TO HIM: the wooden back is a step, and behind it the seat
  beat('2c among the flower pots', 760, (at) => ({
    floors: [ground(at(0), at(760), 745)], flags: [f(at(60), 745)], shyOrchids: [f(at(110), 745), f(at(715), 745)],
    chairs: [{ x0: at(130), x1: at(500), floor: 745, at: [at(255)], lane: 'right', id: 'pots' }], props: [{ kind: 'pot', x: at(665), floor: 745 }],
    petals: [petal(at(255), 745, 150), petal(at(665), 745, 116)],
  }));

  // 3 RED LIGHT, GREEN LIGHT
  beat('3 red light, green light', 1440, (at) => {
    m.deadEnd = { x0: at(640), x1: at(1180), y: 520, step: { x: at(1375), y: 596 } };
    m.queue = { x: at(1142), y: 740 };
    return {
      floors: [ground(at(0), at(1200), 740), ground(at(1200), at(1310), 668), ground(at(1310), at(1440), 596), bough(m.deadEnd.x0, m.deadEnd.x1, m.deadEnd.y)],
      flags: [f(at(60), 740)],
      chairs: [{ x0: at(170), x1: at(1060), floor: 740, at: [at(330), at(560), at(820)], lane: 'right', id: 'three' }],
      // (past their stretch: he stands still for its petal with his back to them, and they queue up behind him)
      stumps: [{ x: m.queue.x, floor: 740, id: 'queue' }], hearts: [f(at(690), 520)],
      says: [{ x: at(1330), text: LINES_52.look, story: 'Pokey' }],
      petals: [petal(at(330), 740, 150), petal(at(820), 740, 150), petal(at(1375), 596), petal(at(1040), 520), petal(at(890), 520, 60)],
    };
  });
  // 3b THE FIRST CUSHION, safe: over a dry ditch a hop deep
  beat('3b over the ditch', 460, (at) => ({
    floors: [ground(at(0), at(120), 650), ground(at(120), at(355), 740), ground(at(355), at(460), 660)], flags: [f(at(32), 650)],
    cushions: [{ x: at(245), y: 690 }],
    petals: [petal(at(168), 650, 100), petal(at(245), 650, 150), petal(at(340), 650, 110)],
  }));

  // 4 THE STUMP AND THE CHAIR, down in the hollow; the road goes over it
  beat('4 the stump and the chair', 1110, (at) => {
    m.find = { x: at(620), y: 900 };
    return {
      floors: [...fork('4', 900, [bough(at(0), at(345), 680), bough(at(450), at(700), 680), bough(at(805), at(920), 680)]), ground(at(0), at(75), 790), ground(at(75), at(975), 900), ground(at(975), at(1040), 830), ground(at(1040), at(1110), 760)],
      chairs: [{ x0: at(190), x1: at(800), floor: 900, at: [at(260)], id: 'stump' }], stumps: [{ x: m.find.x, floor: 900, id: 'watched' }],
      petals: [petal(at(397), 670, 125), petal(at(752), 680, 125), petal(m.find.x - 92, 900, 66), petal(m.find.x + 92, 900, 66)],
    };
  });
  beat('4b up to the dining room', 200, (at) => ({
    floors: [ground(at(0), at(200), 690)], flags: [f(at(70), 690)], climbs: [{ x: at(176), top: 420, bottom: 690 }],
    petals: [petal(at(176), 690, 130), petal(at(176), 690, 230)],
  }));

  /** a piece of the house over the drop: on Normal its own thin floor and nothing under it; on Easy one floor runs under them all */
  const islands = (y: number, x0: number, x1: number, pieces: Array<ReturnType<typeof backs> | [ReturnType<typeof table>]>): Pick<Beat, 'floors' | 'dining'> => ({
    floors: easy ? [ground(x0, x1, y)] : pieces.map((q) => {
      const span = q.flatMap((d) => (d.kind === 'table' ? [d.x0, d.x1] : d.kind === 'back' ? [d.x - DINING.backW / 2, d.x + DINING.backW / 2] : []));
      return bough(Math.min(...span), Math.max(...span), y);
    }),
    dining: pieces.flat(),
  });

  // 5 THE DINING ROOM: tables and wooden backs, a seat waiting in every gap between two backs. Off its second table the first gap that wants two
  // jumps (Dot says so on the way to it), a soft bed under it, one hop deep; then the next backs and the first real drop
  beat('5 the dining room', 1655, (at) => {
    const y = 420, far = at(1110), chain = [...backs(at(500), y, 1, 2), table(at(690), 190, y, 1), ...backs(at(1195), y, 2, 3, 1)], end = at(1195) + 2 * NEXT + DINING.backW / 2;
    m.two = { x0: at(880), x1: far, y: y - DINING.tops[0], bed: 530 };
    return {
      floors: [ground(at(0), at(880), y), ground(at(880), far, m.two.bed), easy ? ground(far, at(1565), y) : ground(far, end, y), ...hard(ground(end + 95, at(1565), y)), ground(at(1565), at(1655), 360)],
      softBeds: [{ kind: 'mossBed', x: at(995), floor: m.two.bed, take: 'A' }], says: [{ x: at(690), text: LINES_52.two, teach: true, passX: far + 16 }],
      dining: [table(at(140), 250, y, 1), ...chain],
      petals: [petal(at(265), y - 56), ...overBacks(at(500), y, 1, 2), petal(at(935), y - 56, 120), petal(at(1020), y - 56, 150), ...overBacks(at(1195), y, 2, 3, 1)],
    };
  });
  // 5b UP THE BACKS, and THE BRAVE WAY over them: two small boughs up in the air to the last tabletop: a whole heart just before the boughs that
  // cost him one, and petals round it (Pell's note is 5-7's)
  beat('5b up the backs', 1490, (at) => {
    const y = 360, high = 106, top = high - DINING.tops[0];
    const row = [...backs(at(310), y, 1, 2, 3), table(at(595), 180, y, 2)], middle = [...backs(at(868), y, 2, 1), table(at(1015), 145, y, 2)], last = table(at(1235), 190, y, 1);
    const floors = easy ? [ground(at(0), at(1490), y)] : [ground(at(0), at(200), y), bough(at(200), at(775), y), bough(at(853), at(1425), y)];
    m.prize = { x: at(1300), y: top };
    m.brave = [{ x0: at(805), x1: at(885), y: 112 }, { x0: at(1015), x1: at(1085), y: 100 }];
    return {
      floors: [...floors, ...m.brave.map((q) => bough(q.x0, q.x1, q.y)), bough(at(1210), at(1370), high)], flags: [f(at(80), y)],
      dining: [...row, ...middle, last, table(at(1210), 160, high, 1)], hearts: [f(m.prize.x, top)],
      petals: [...overBacks(at(310), y, 1, 2, 3), petal(at(845), 112, 60), petal(at(1050), 100, 60), petal(at(1226), top), petal(at(1300), top, 100), petal(at(1080), y - 84, 60)],
    };
  });
  beat('5c the back stairs', 620, (at) => ({
    floors: [ground(at(0), at(170), 460), ground(at(170), at(340), 540), ground(at(340), at(620), 620)], flags: [f(at(500), 620)],
    petals: [petal(at(95), 460), petal(at(255), 540), petal(at(420), 620)],
  }));

  /** a bough over the drop (Normal), or the same road with a floor under it (Easy): `pit` is the floor's height, a step under the bough */
  const over = (x0: number, x1: number, y: number): Floor => (easy ? ground(x0, x1, y) : bough(x0, x1, y));
  const pit = (x0: number, x1: number, y: number): Floor[] => (easy ? [ground(x0, x1, y + 60)] : []);

  // 5d RED LIGHT, GREEN LIGHT, for real: chairs on the boughs, the drop at each end
  beat('5d chairs on the boughs', 1450, (at) => ({
    floors: [...pit(at(0), at(75), 615), over(at(75), at(685), 615), ...pit(at(685), at(800), 600), over(at(800), at(1390), 600), ground(at(1390), at(1450), 600)],
    chairs: [{ x0: at(220), x1: at(570), floor: 615, at: [at(370)], lane: 'right', id: 'bough' }, { x0: at(910), x1: at(1330), floor: 600, at: [at(1020), ...hard(at(1220))], lane: 'left', carry: true, id: 'boughs' }],
    petals: [petal(at(45), 615, 110), petal(at(370), 615, 150), petal(at(740), 610, 115), petal(at(1020), 600, 150), petal(at(1220), 600, 150)],
  }));

  // 6 THE CUSHION, for real, and who waits on the far bank
  const pond = (name: string, w: number, y: number) => {
    m.ponds.push({ x0: x, x1: x + w, y });
    beat(name, w, (at) => ({
      cushions: [{ x: at(w / 2), y: y + 30 }],
      petals: [petal(at(w / 2 - 110), y, 100), petal(at(w / 2), y, 150), petal(at(w / 2 + 110), y, 130)],
    }));
  };
  beat('6 the bank', 265, (at) => ({ floors: [ground(at(0), at(60), 710), ground(at(60), at(265), 820)], flags: [f(at(155), 820)], petals: [petal(at(30), 710)] }));
  pond('6 the cushion, and who waits', easy ? 350 : 380, 820);
  beat('6c one waiting', 490, (at) => ({
    floors: [ground(at(0), at(490), 820)], chairs: [{ x0: at(120), x1: at(375), floor: 820, at: [at(230)], lane: 'left', id: 'far' }],
    petals: [petal(at(230), 820, 150)],
  }));

  // 7 BRING A CHAIR. The step that is not there yet: petals hang over the spot its wooden back will take, and climb on to the ledge
  const ladder = (face: number, y: number, up: number, x0: number, chair: number, id: string, more: { lane?: 'left'; say?: string; thanks?: string } = {}) => {
    const { lane, ...said } = more, L = { x: face, floor: y - up, ...said };
    const stop = ladderStop({ x0, x1: face, y, at: [chair], ladder: { x: face, y: y - up } }), wood = stop - CHAIRS.w / 2 + CHAIRS.backW / 2;
    m.ledges.push({ x: face, y, top: y - up });
    return {
      row: { x0, x1: face - LADDER.clear, floor: y, at: [chair], ladder: L, id, ...(lane ? { lane } : {}) },
      stair: [petal(wood, y, CHAIRS.backUp + 56), petal(wood + 45, y, up + 30), petal(face + 40, y - up, 110)],
    };
  };
  beat('7 bring a chair', 1480, (at) => {
    const y = 890, up = easy ? 170 : 220, top = y - up;
    const L = ladder(at(600), y, up, at(210), at(410), 'ladder', { say: LINES_52.wait, thanks: LINES_52.ladder });
    return {
      floors: [ground(at(0), at(95), 815), ground(at(95), at(600), y), ground(at(600), at(1480), top)],
      flags: [f(at(48), 815), f(at(1395), top)],
      // (on the ledge the one that comes to the edge when he is not looking at it, far enough back to be a look and a laugh here; then one that bows)
      chairs: [L.row, { x0: at(600), x1: at(985), floor: top, at: [at(939)], lane: 'left', lip: true, say: LINES_52.lip, id: 'above' }, { x0: at(1100), x1: at(1320), floor: top, at: [at(1200)], id: 'upstairs' }],
      petals: [...L.stair, petal(at(1130), top)],
    };
  });
  // 7b THE LONG WAY DOWN: no road under it any more
  beat('7b the long way down', 1390, (at) => ({
    floors: [...pit(at(0), at(95), easy ? 715 : 665), over(at(95), at(420), easy ? 715 : 665), ...pit(at(420), at(535), 655), over(at(535), at(1105), 655), ground(at(1105), at(1165), 655), ground(at(1165), at(1390), 700)],
    chairs: [{ x0: at(645), x1: at(1045), floor: 655, at: [at(745), ...hard(at(945))], lane: 'right', carry: true, id: 'down' }],
    petals: [petal(at(47), 665, 110), petal(at(270), easy ? 715 : 665), petal(at(482), 660, 110), petal(at(745), 655, 150), ...hard(petal(at(945), 655, 150))],
  }));

  // 8 THE FULL ASK: the tables over the drop; a cushion onto an island with a chair on it, and a cushion off it; and bring a chair once more
  beat('8 the full ask: the tables', 1240, (at) => {
    const y = 740, I = islands(y, at(250), at(1050), [[table(at(302), 213, y, 1)], [...backs(at(610), y, 2, 3, 2), table(at(900), 150, y, 2)] as ReturnType<typeof backs>]);
    m.rules = at(20);
    return {
      floors: [ground(at(0), at(250), y), ...I.floors!, ...pit(at(1050), at(1165), 700), ground(at(1165), at(1240), y - 86)], flags: [f(at(110), y)], says: [{ x: m.rules, text: LINES_52.rules, story: 'Dot' }], dining: I.dining,
      petals: [petal(at(420), y - 56), ...overBacks(at(610), y, 2, 3, 2), petal(at(975), y - 84), petal(at(1105), y - 84, 90)],
    };
  });
  beat('8b the bank', 275, (at) => ({ floors: [ground(at(0), at(70), 654), ground(at(70), at(275), 760)], flags: [f(at(150), 760)], petals: [petal(at(235), 760)] }));
  pond('8b the cushion out', easy ? 340 : 342, 760);
  beat('8b the island', 560, (at) => ({
    floors: [ground(at(0), at(560), 760)], flags: [f(at(55), 760)], chairs: [{ x0: at(120), x1: at(430), floor: 760, at: [at(290)], lane: 'left', id: 'island' }],
    petals: [petal(at(290), 760, 150)],
  }));
  pond('8b the cushion off', easy ? 350 : 385, 760);
  // 8c THE CRUX: the flag; boughs that crumble under him, out to an island over the drop; a chair to bring to the ledge, and one up on it that
  // comes to the edge the moment he looks back for the first
  beat('8c bring another, quickly', 1770, (at) => {
    const y = 890, up = easy ? 160 : 210, top = y - up, face = at(1340);
    const L = ladder(face, y, up, at(1000), at(1130), 'quick', { lane: 'left' });
    m.lamps = at(200);
    const crumb = (x0: number, x1: number): Floor => ({ ...bough(x0, x1, y), crumble: true });
    return {
      floors: [ground(at(0), at(110), 830), ground(at(110), easy ? face : at(330), y), ...hard(bough(at(388), at(548), y), crumb(at(606), at(766)), bough(at(812), face, y)), ground(face, at(1770), top)],
      flags: [f(at(200), y), f(at(1715), top)], lights: [lamp(at(285), y), lamp(at(880), y), lamp(at(1748), top)], chairs: [L.row, { x0: face, x1: at(1600), floor: top, at: [face + CHAIRS.w / 2 + 60], lane: 'left', lip: true, say: LINES_52.lip, id: 'lip' }],
      petals: [petal(at(55), 830), petal(at(468), y), petal(at(686), y), petal(at(1130), y, 150), ...L.stair.slice(0, 2), petal(at(1655), top)],
    };
  });
  // 8d and straight on, out over the drop: a hop onto their boughs, two of them coming after him; and there (Normal) the way goes UP, by one
  // small bough to the last long one, each a clear second jump over the one before: a leaf only goes down, so here it is the jumps and the
  // landing that count, with the chairs at his back; then two easy steps down. (The ledge's flag stands just before it)
  const RISE = 114, ISLE = 92, HOPS = [120, 120], CLIMB = 720 + HOPS[0] + ISLE + HOPS[1];
  beat('8d and out over the drop', easy ? 1435 : CLIMB + 455 + 180, (at) => {
    const y = easy ? 730 : 680;
    const first = { x0: at(225), x1: at(610), floor: y, at: [at(330), ...hard(at(480))], lane: 'left' as const, carry: true as const, id: 'edge' };
    if (easy) return {
      floors: [...pit(at(0), at(115), y), over(at(115), at(720), y), ...pit(at(720), at(852), y), over(at(852), at(1305), y), ...pit(at(1305), at(1435), y)],
      chairs: [first, { x0: at(962), x1: at(1195), floor: y, at: [at(1060)], lane: 'right', id: 'edge2' }],
      lights: [lamp(at(170), y), lamp(at(680), y), lamp(at(905), y), lamp(at(1262), y)],
      petals: [petal(at(55), y, 120), petal(at(330), y, 150), petal(at(780), y, 125), petal(at(1060), y, 150), petal(at(1360), y, 120)],
    };
    const top = CLIMB, up = y - 2 * RISE, down = top + 455;
    m.climb = [{ x0: at(720 + HOPS[0]), x1: at(720 + HOPS[0] + ISLE), y: y - RISE }, { x0: at(top), x1: at(down), y: up }];
    const [isle] = m.climb;
    return {
      floors: [bough(at(115), at(720), y), bough(isle.x0, isle.x1, isle.y), bough(at(top), at(down - 140), up), ground(at(down - 140), at(down), up), ground(at(down), at(down + 90), up + 110), ground(at(down + 90), at(down + 180), up + 215)],
      chairs: [first, { x0: at(top + 110), x1: at(top + 345), floor: up, at: [at(top + 210)], lane: 'right', id: 'edge2' }],
      lights: [lamp(at(170), y), lamp(at(680), y), lamp(at(top + 55), up), lamp(at(down + 62), up + 110)],
      petals: [petal(at(55), y, 120), petal(at(330), y, 150), petal((isle.x0 + isle.x1) / 2, isle.y), petal(at(top + 110), up), petal(at(top + 210), up, 150)],
    };
  });

  // 9 THE CURTAIN CALL: four of them beside the path bow one after another as he goes by; then the napkin
  beat('9 the curtain call', 860, (at) => ({
    floors: [ground(at(0), at(80), easy ? 725 : 675), ground(at(80), at(130), 740), ground(at(130), at(860), 800)], flags: [f(at(40), easy ? 725 : 675)],
    lights: [lamp(at(180), 800), lamp(at(760), 800)],
    // (evenly spaced: the bows come in a rhythm)
    chairs: [{ x0: at(245), x1: at(690), floor: 800, at: [at(285), at(405), at(525), at(645)], id: 'bows' }],
    petals: [petal(at(345), 800, 66), petal(at(585), 800, 66)],
  }));
  beat('9 the napkin', 1120, (at) => {
    m.napkin = at(470);
    m.exit = { x: at(800), y: 800 };
    return {
      floors: [ground(at(0), at(210), 830), ground(at(210), at(690), 860), ground(at(690), at(1120), 800)], props: [{ kind: 'pot', x: at(105), floor: 830 }], lights: [lamp(at(272), 860), lamp(at(650), 860)],
      chairs: [{ x0: at(325), x1: at(575), floor: 860, at: [m.napkin], card: NAPKIN_52, id: 'napkin' }],
      says: [{ x: at(190), text: LINES_52.card, story: 'Dot' }],
      petals: [petal(at(105), 830, 116)],
    };
  });

  const layout: DirectLayout = { width: x, height: Y52.height, spawn: f(565, 845), exit: f(m.exit.x, m.exit.y), waterY: Y52.water, // (the warm evening to past its middle, then dusk: the lamps are lit from the crux's flag on)
    light: [{ x: 0, mood: 'dusk' }, { x: m.lamps, mood: 'lamps', over: 4400 }], beats };
  const HEIGHTS = new Set(['y', 'floor', 'top', 'bottom', 'low', 'tops', 'bed']);
  /** every height in a row, SKY lower (a fresh copy: the constants above are shared by both settings) */
  const lower = <T>(q: T): T => (Array.isArray(q) ? q.map(lower) : q && typeof q === 'object'
    ? Object.fromEntries(Object.entries(q).map(([k, v]) => [k, HEIGHTS.has(k) ? (Array.isArray(v) ? v.map((n: number) => n + SKY) : (v as number) + SKY) : lower(v)])) : q) as T;
  const { width, height, waterY, light, ...rows } = layout;
  return { layout: { width, height, waterY, light, ...lower(rows) }, marks: lower(m) };
}
const N = build52('normal'), E = build52('easy');
export const MARKS_52: Record<Setting, Marks52> = { normal: N.marks, easy: E.marks };
export const LEVEL_52: DirectLevel = { id: '5-2', layouts: [{ normal: N.layout, easy: E.layout }] };
