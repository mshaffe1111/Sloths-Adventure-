/**
 * 5-2 "Manners" (World 5's second stage; the lead's page for it and his GO of 12-22): the whole level, hand-made. One idea: "the chairs
 * creep up when you're not looking. Never sit down!" The seats are soft (he sits till he wiggles, and it costs nothing); wood, bark and
 * stone are safe for ever. Only the second and third ponds can cost him. Left to right, in the design's order:
 *
 *   1 THE SET TABLE       he starts on the stump 5-1 ended on. A chair stands just before the table: it bows as he steps down, and it is
 *                         behind him if he stops to read the card
 *   2 ONE CHAIR           on the road, its seat toward him: hop it, or walk in, sit and wiggle: the lesson
 *   2b OVER OR UNDER      two roads: the boughs, or the dell under them with a moss bed
 *   2c                    a walk between the flower pots
 *   3 RED LIGHT, GREEN    three chairs, their wooden backs to him: he hops them, they come after him and queue up at the foot of the steps.
 *     LIGHT               A stump sparkles there: he stands still for it with his back to them. A bough runs back over it: a dead end only there to look down at them from
 *   4 THE STUMP AND THE   two roads: the boughs, or the hollow where a sparkling stump gives its petal only while he stands still FACING
 *     CHAIR               the chair that is after him
 *   5 THE DINING ROOM     upstairs, by a vine: tabletops and wooden backs at three heights, a seat waiting in every gap; Pell's note on the last tabletop. Down
 *                         the back stairs, and two roads on: the boughs, or the polite trolley under them
 *   6 CUSHION HOPS        one over a teaching pool, one with a chair waiting politely on the far bank
 *   7 BRING A CHAIR       a ledge too high to jump and one chair. Petals hang where its wooden back will stand and climb on from there: a
 *                         stair with no stair in it, till the chair walks into it. Upstairs another one is waiting, and bows
 *   7b                    two roads down: the boughs, or under them with two chairs
 *   8 THE FULL ASK        tables, two chairs behind him, a cushion hop, and bring a chair again, a quick one
 *   9 THE CURTAIN CALL    four chairs beside the path bow one after another as he goes by; the last chair of all holds out a card
 *
 * Every piece is ENG-W5A/B/C's, FROZEN (w5Chairs.ts, w5Kit.ts; the rows' faults functions throw on a bad placement). A bough over a road
 * stands at most FORK_UP over it: low enough that both roads are on one screen, and a chair's room (194 px and the bough) still fits under.
 *
 * Easy (never harder in any number): both ledges low enough for a good double jump, narrower water, a chair fewer where they come in pairs, more
 * bark at the trolley's ends, a heart by every flag; the chairs hop on every second beat (the piece's own).
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_52); the pieces' first-time lines are W5_TEACH's (w5Kit.ts), never laid here.
 * directLevel52.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { CHAIRS, DINING, LADDER, ladderStop, type DiningTier } from '../w5Chairs.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_52 = {
  start: 'say.5-2.start', start2: 'say.5-2.start.dot', look: 'say.5-2.look', wait: 'say.5-2.wait', ladder: 'say.5-2.ladder', rules: 'say.5-2.rules', card: 'say.5-2.card',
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
/** a line that answers another is laid this far after it (px): nearer, the first one's reading time makes it late and it is dropped (dotGuide.ts) */
const PAIR = 660;
/** a petal floats this far over its floor (lay.ts PETAL_UP): a row's `floor` is its height plus this */
const PETAL = 34;

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number };
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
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
  stump: { x0: number; x1: number; y: number }; table: Pt; note: Pt; find: Pt; exit: Pt; napkin: number;
  ponds: Array<{ x0: number; x1: number; y: number; pool: boolean }>; ledges: Array<{ x: number; y: number; top: number }>;
  /** the two-road places: the boughs' span, their heights and the road's under them */
  forks: Array<{ name: string; x0: number; x1: number; tops: number[]; low: number }>;
  /** the sparkling stump past the three chairs: where they queue up behind him */
  queue: Pt;
  /** beat 3's dead end: the bough back over the three chairs, and the step he sees it from */
  deadEnd: { x0: number; x1: number; y: number; step: Pt }; rules: number;
}

export function build52(s: Setting): { layout: DirectLayout; marks: Marks52 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { ponds: [], ledges: [], forks: [] } as unknown as Marks52;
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
      petals: [petal(at(680), 900, 66), petal(at(1340), 870, 60)],
    };
  });

  // 2 ONE CHAIR, on the road
  beat('2 one chair', 890, (at) => ({
    floors: [ground(at(0), at(730), 850), ground(at(730), at(890), 805)], flags: [f(at(50), 850)],
    chairs: [{ x0: at(170), x1: at(615), floor: 850, at: [at(430)], lane: 'left', id: 'one' }],
    petals: [petal(at(230), 850), ...arc(at(430), 850, 100, 150), petal(at(810), 805)],
  }));
  // 2b OVER OR UNDER
  beat('2b over or under', 1250, (at) => ({
    floors: [ground(at(0), at(130), 760), ground(at(130), at(250), 715), ...fork('2b', 870, [bough(at(310), at(700), 680), bough(at(810), at(1030), 655)]), ground(at(250), at(1130), 870), ground(at(1130), at(1250), 810)],
    softBeds: [{ kind: 'mossBed', x: at(640), floor: 870 }],
    petals: [petal(at(65), 760), petal(at(190), 715, 70), petal(at(755), 680, 125), petal(at(920), 655), petal(at(1190), 810), petal(at(610), 870, 70), petal(at(700), 870, 70)],
  }));

  beat('2c the flower pots', 760, (at) => ({
    floors: [ground(at(0), at(420), 760), ground(at(420), at(760), 700)], flags: [f(at(60), 760)], shyOrchids: [f(at(330), 760), f(at(700), 700)],
    props: [{ kind: 'pot', x: at(200), floor: 760 }, ...hard({ kind: 'cup' as const, x: at(560), floor: 700 })],
    petals: [petal(at(200), 760, 116), petal(at(560), 700, 116)],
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
  beat('3b down the bank', 1100, (at) => ({
    floors: [ground(at(0), at(400), 650), ground(at(400), at(760), 700), ground(at(760), at(1100), 670)], flags: [f(at(300), 650)],
    props: [{ kind: 'cup', x: at(590), floor: 700 }],
    petals: [petal(at(130), 650, 60), petal(at(590), 700, 116), petal(at(930), 670)],
  }));

  // 4 THE STUMP AND THE CHAIR, down in the hollow; the road goes over it
  beat('4 the stump and the chair', 1140, (at) => {
    m.find = { x: at(620), y: 900 };
    return {
      floors: [...fork('4', 900, [bough(at(140), at(560), 680), bough(at(680), at(1030), 680)]), ground(at(0), at(920), 900), ground(at(920), at(1030), 830), ground(at(1030), at(1140), 760)],
      chairs: [{ x0: at(110), x1: at(800), floor: 900, at: [at(260)], id: 'stump' }], stumps: [{ x: m.find.x, floor: 900, id: 'watched' }],
      petals: [petal(at(70), 670, 125), petal(at(620), 680, 125), petal(m.find.x - 92, 900, 66), petal(m.find.x + 92, 900, 66), petal(at(975), 830)],
    };
  });
  beat('4b up to the dining room', 560, (at) => ({
    floors: [ground(at(0), at(270), 720), ground(at(270), at(560), 690)], flags: [f(at(120), 720)], climbs: [{ x: at(536), top: 420, bottom: 690 }],
    petals: [petal(at(200), 720), petal(at(400), 690, 70), petal(at(536), 690, 130), petal(at(536), 690, 230)],
  }));

  // 5 THE DINING ROOM
  beat('5 the dining room', 1500, (at) => {
    const y = 420;
    return {
      floors: [ground(at(0), at(1500), y)],
      dining: [table(at(140), 250, y, 1), ...backs(at(460), y, 1, 2), table(at(630), 200, y, 2), ...backs(at(910), y, 2, 3), table(at(1080), 220, y, 2)],
      petals: [petal(at(265), y - 56), ...overBacks(at(460), y, 1, 2), petal(at(730), y - 84), ...overBacks(at(910), y, 2, 3), petal(at(1190), y - 84)],
    };
  });
  beat('5b up the backs', 1600, (at) => {
    const y = 380, top = y - DINING.tops[2];
    m.note = { x: at(1210), y: top };
    return {
      floors: [ground(at(0), at(1600), y)], flags: [f(at(60), y)],
      dining: [...backs(at(200), y, 1, 2, 3, 3), table(at(540), 190, y, 2), ...backs(at(815), y, 3, 2, 3), table(at(1075), 240, y, 3), ...backs(at(1385), y, 2, 1)],
      petals: [...overBacks(at(200), y, 1, 2, 3), ...overBacks(at(815), y, 3, 2, 3), petal(at(1120), top)], finds: [{ x: m.note.x, floor: top, id: 'w5_note' }],
    };
  });
  beat('5c the back stairs', 760, (at) => ({
    floors: [ground(at(0), at(210), 460), ground(at(210), at(480), 540), ground(at(480), at(760), 620)], flags: [f(at(330), 540)],
    petals: [petal(at(110), 460), petal(at(390), 540), petal(at(560), 620)],
  }));
  // 5c two roads down: the boughs, or the polite trolley under them
  beat('5c down past the trolley', 1900, (at) => ({
    floors: [ground(at(0), at(420), 700), ...fork('5c', 890, [bough(at(500), at(930), 690), bough(at(1050), at(1330), 682), bough(at(1430), at(1640), 698)]), ground(at(420), at(1720), 890), ground(at(1720), at(1900), 840)],
    flags: [f(at(200), 700)], hearts: [f(at(1580), 890)],
    trolleys: [{ x0: at(690) + (easy ? 40 : 0), x1: at(1390) - (easy ? 40 : 0), floor: 890, id: 'low' }],
    petals: [petal(at(620), 690), petal(at(990), 690, 125), petal(at(1190), 682), petal(at(1380), 682, 120), petal(at(1540), 698), petal(at(890), 890, 66), petal(at(1190), 890, 66), petal(at(1810), 840)],
  }));

  // 6 CUSHION HOPS
  const pond = (name: string, w: number, y: number, pool: boolean) => {
    m.ponds.push({ x0: x, x1: x + w, y, pool });
    beat(name, w, (at) => ({
      cushions: [{ x: at(w / 2), y: y + 30 }], ...(pool ? { softWater: [{ x0: at(0), x1: at(w), back: f(at(-80), y) }] } : {}),
      petals: [petal(at(w / 2 - 110), y, 100), petal(at(w / 2), y, 150), petal(at(w / 2 + 110), y, 130)],
    }));
  };
  beat('6 the bank', 700, (at) => ({
    floors: [ground(at(0), at(330), 900), ground(at(330), at(700), 870)], flags: [f(at(420), 870)], props: [{ kind: 'pot', x: at(200), floor: 900 }],
    petals: [petal(at(200), 900, 116), petal(at(560), 870)],
  }));
  pond('6 the cushion', easy ? 330 : 350, 870, true);
  beat('6b between', 1000, (at) => ({
    floors: [ground(at(0), at(330), 870), ground(at(330), at(690), 910), ground(at(690), at(1000), 850)], flags: [f(at(780), 850)], props: [{ kind: 'cup', x: at(520), floor: 910 }],
    petals: [petal(at(520), 910, 116), petal(at(880), 850)],
  }));
  pond('6 the cushion, and who waits', easy ? 350 : 380, 850, false);
  beat('6c one waiting', 640, (at) => ({
    floors: [ground(at(0), at(640), 850)], chairs: [{ x0: at(220), x1: at(520), floor: 850, at: [at(380)], lane: 'left', id: 'far' }],
    petals: [petal(at(110), 850), petal(at(380), 850, 150)],
  }));

  // 7 BRING A CHAIR. The step that is not there yet: petals hang over the spot its wooden back will take, and climb on to the ledge
  const ladder = (face: number, y: number, up: number, x0: number, chair: number, id: string, more: { lane?: 'left'; say?: string; thanks?: string } = {}) => {
    const { lane, ...said } = more, L = { x: face, floor: y - up, ...said };
    const stop = ladderStop({ x0, x1: face, y, at: [chair], ladder: { x: face, y: y - up } }), wood = stop - CHAIRS.w / 2 + CHAIRS.backW / 2;
    m.ledges.push({ x: face, y, top: y - up });
    return {
      row: { x0, x1: face - LADDER.clear, floor: y, at: [chair], ladder: L, id, ...(lane ? { lane } : {}) },
      stair: [petal(wood, y, CHAIRS.backUp + 56), petal(wood + 45, y, up + 30), petal(face + 40, y - up, 80)],
    };
  };
  beat('7 bring a chair', 1700, (at) => {
    const y = 900, up = easy ? 170 : 220, top = y - up;
    const L = ladder(at(880), y, up, at(480), at(690), 'ladder', { say: LINES_52.wait, thanks: LINES_52.ladder });
    return {
      floors: [ground(at(0), at(120), 790), ground(at(120), at(360), 850), ground(at(360), at(880), y), ground(at(880), at(1480), top), ground(at(1480), at(1700), top + 40)],
      flags: [f(at(230), 850), f(at(1620), top + 40)],
      chairs: [L.row, { x0: at(1020), x1: at(1360), floor: top, at: [at(1160)], id: 'upstairs' }],
      petals: [petal(at(60), 790, 70), petal(at(310), 850), ...L.stair, petal(at(1390), top)],
    };
  });
  // 7b two roads down: the boughs, or under them with two chairs
  beat('7b the long way down', 1500, (at) => ({
    floors: [ground(at(0), at(120), 750), ...fork('7b', 890, [bough(at(200), at(560), 670), bough(at(680), at(900), 672), bough(at(1000), at(1290), 670)]), ground(at(120), at(1400), 890), ground(at(1400), at(1500), 815)],
    chairs: [{ x0: at(330), x1: at(1190), floor: 890, at: [at(560), ...hard(at(850))], lane: 'right', id: 'under' }],
    petals: [petal(at(60), 750), petal(at(620), 670, 125), petal(at(790), 672), petal(at(950), 672, 120), petal(at(1150), 670), petal(at(230), 890), petal(at(560), 890, 150), petal(at(850), 890, 150), petal(at(1450), 815)],
  }));

  // 8 THE FULL ASK
  beat('8 the full ask: the tables', 1500, (at) => {
    const y = 740;
    m.rules = at(40);
    return {
      floors: [ground(at(0), at(1500), y)], flags: [f(at(100), y), f(at(1450), y)], says: [{ x: m.rules, text: LINES_52.rules, story: 'Dot' }],
      dining: [table(at(380), 180, y, 1), ...backs(at(630), y, 2, 3), table(at(800), 130, y, 2), ...backs(at(1010), y, 2, 1, 2), table(at(1270), 120, y, 1)],
      petals: [petal(at(470), y - 56), ...overBacks(at(630), y, 2, 3), ...overBacks(at(1010), y, 2, 1, 2), petal(at(1330), y - 56)],
    };
  });
  beat('8b two behind him', 760, (at) => ({
    floors: [ground(at(0), at(670), 800), ground(at(670), at(760), 830)], chairs: [{ x0: at(130), x1: at(560), floor: 800, at: [at(230), ...hard(at(440))], lane: 'right', id: 'two' }],
    petals: [petal(at(230), 800, 150), ...hard(petal(at(440), 800, 150)), petal(at(715), 830)],
  }));
  beat('8c the last bank', 420, (at) => ({ floors: [ground(at(0), at(420), 860)], flags: [f(at(120), 860)] }));
  pond('8c the cushion', easy ? 340 : 365, 860, false);
  beat('8d bring another, quickly', 1650, (at) => {
    const y = 900, up = easy ? 160 : 210, top = y - up;
    const L = ladder(at(1000), y, up, at(420), at(740), 'quick', { lane: 'left' });
    return {
      floors: [ground(at(0), at(300), 860), ground(at(300), at(1000), y), ground(at(1000), at(1420), top), ground(at(1420), at(1650), top + 40)], flags: [f(at(230), 860)], chairs: [L.row],
      petals: [petal(at(130), 860), petal(at(480), y), petal(at(740), y, 150), ...L.stair, petal(at(1280), top)],
    };
  });

  // 9 THE CURTAIN CALL: four of them beside the path bow one after another as he goes by; then the napkin
  beat('9 the curtain call', 1000, (at) => ({
    floors: [ground(at(0), at(200), 780), ground(at(200), at(870), 830), ground(at(870), at(1000), 800)], flags: [f(at(90), 780)],
    // (evenly spaced: the bows come in a rhythm)
    chairs: [{ x0: at(315), x1: at(755), floor: 830, at: [at(355), at(475), at(595), at(715)], id: 'bows' }],
    petals: [petal(at(415), 830, 66), petal(at(655), 830, 66), petal(at(935), 800)],
  }));
  beat('9 the napkin', 1850, (at) => {
    m.napkin = at(820);
    m.exit = { x: at(1530), y: 790 };
    return {
      floors: [ground(at(0), at(260), 780), ground(at(260), at(520), 810), ground(at(520), at(1100), 840), ground(at(1100), at(1850), 790)], flags: [f(at(180), 780)],
      chairs: [{ x0: at(640), x1: at(980), floor: 840, at: [m.napkin], card: NAPKIN_52, id: 'napkin' }],
      says: [{ x: at(560), text: LINES_52.card, story: 'Dot' }],
      petals: [petal(at(130), 780), petal(at(410), 810, 80), petal(at(1240), 790)],
    };
  });

  const layout: DirectLayout = { width: x, height: Y52.height, spawn: f(565, 845), exit: f(m.exit.x, m.exit.y), waterY: Y52.water, light: [{ x: 0, mood: 'dusk' }], beats };
  const HEIGHTS = new Set(['y', 'floor', 'top', 'bottom', 'low', 'tops']);
  /** every height in a row, SKY lower (a fresh copy: the constants above are shared by both settings) */
  const lower = <T>(q: T): T => (Array.isArray(q) ? q.map(lower) : q && typeof q === 'object'
    ? Object.fromEntries(Object.entries(q).map(([k, v]) => [k, HEIGHTS.has(k) ? (Array.isArray(v) ? v.map((n: number) => n + SKY) : (v as number) + SKY) : lower(v)])) : q) as T;
  const { width, height, waterY, light, ...rows } = layout;
  return { layout: { width, height, waterY, light, ...lower(rows) }, marks: lower(m) };
}
const N = build52('normal'), E = build52('easy');
export const MARKS_52: Record<Setting, Marks52> = { normal: N.marks, easy: E.marks };
export const LEVEL_52: DirectLevel = { id: '5-2', layouts: [{ normal: N.layout, easy: E.layout }] };
