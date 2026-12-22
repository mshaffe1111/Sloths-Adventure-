/**
 * 5-1 "Don't Sit" (World 5's first stage; the lead's plan, reference/design/v2/w5-plan.md "5-1 Arrival", and his GO of 12-22): the whole
 * level, hand-made. One idea: "bark is safe, soft puts him to sleep, and standing still finds secrets." A STROLL: nothing costs a heart, no
 * jump needs a second jump, nothing chases. Left to right, up over an old tree and down again to the ponds, in the design's order:
 *
 *   1 THE GLIDE IN       he glides in onto bare bark; Dot's rule. Nothing to do on the first screen but land
 *   2 THE FIRST TREE     Meeca's carving (DON'T SIT, as the player cut it); then shy orchids that shut one after another as he passes
 *   3 SMALL HOPS         a pot, a cup, a pot, with a walk between; then the cup and the pot stand at the foot of a terrace and are the step
 *                        up it; then the rolled rug, the first soft thing on the road
 *   4 STAND TO FIND      the bare stump with its sparkle, on the road; a second one on a ledge up a vine; then up the old tree and along
 *                        its bough
 *   5 THE SOFT BED       the road is a bough over a shallow hollow: hop the gap and stay on bark, or drop in beside it onto the bolster,
 *                        petals over it (his eyes droop), and step out. The road never needs it
 *   6 THE POND           a bounce bloom over the teaching pool; the second one throws him up onto a higher bank (a pool too, its flag near)
 *   7 THE POLITE TROLLEY one on the flat, bark at both ends: hop it or wait; then two, each on its own terrace, 30 px a step down
 *   8 DUSK               the firefly at the left edge, once; the last easy run, no two hops the same length; the third stump, on a bough
 *                        over the road
 *   9 THE SET TABLE      a broad stump before the table and its card: he ends standing on it (5-2 opens there)
 *
 * Every piece is ENG-W5A/W5B's, FROZEN (w5Kit.ts, w5Play.ts; the rows' faults functions in lay.ts throw on a bad placement). A soft bed is
 * solid down to the world's bed, so it is never laid on a bough over the road (it would wall the road): the hollow is under the bough.
 *
 * Easy (never harder in any number): a hop fewer where props stand in a group, more bark at each end of every trolley, a heart by every
 * flag; he stands up from soft by himself (the piece's own). Nothing else changes.
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_51); the pieces' first-time lines are W5_TEACH's (w5Kit.ts), never laid here.
 * directLevel51.test.ts holds them verbatim.
 */
import { arriveLand, type Beat, type DirectLayout, type DirectLevel, type Floor, type Setting } from './lay.ts';
import { HOP_PROP, type HopPropKind } from '../w5Kit.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_51 = {
  land: 'say.5-1.land', tree: 'say.5-1.tree', shy: 'say.5-1.shy', two: 'say.5-1.two',
  light: 'say.5-1.light', lightDot: 'say.5-1.light.dot', end: 'say.5-1.end', endDot: 'say.5-1.end.dot',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-1: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_51 = Object.fromEntries(Object.entries(LINE_IDS_51).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_51, string>;
/** the set table's card (5-2 opens on the same table) */
export const CARD_51 = 'Do sit.';

/** the bark he lands on (a step over the first tree's floor, so sideways the carving's top letters are clear of the HUD as he comes up to
 *  it), the road's own ground, the ponds' water under it, and the world's height */
export const Y51 = { land: 855, road: 900, water: 990, height: 1300 } as const;
/** a petal floats this far over its floor (lay.ts PETAL_UP): a row's `floor` is its height plus this */
const PETAL = 34;

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
/** one petal at walking height, or `up` px over the floor */
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x, floor: floor - (up - PETAL), n: 1 });
/** petals along a hop over what stands at x: up, over, down (the good line) */
const arc = (x: number, floor: number, half = 85): Row[] => [petal(x - half, floor, 66), petal(x, floor, 116), petal(x + half, floor, 66)];
/** a ring of petals round a stump's secret: from one foot over its top to the other (its own petal is the middle) */
const ring = (x: number, floor: number): Row[] => [petal(x - 92, floor, 66), petal(x - 48, floor, 138), petal(x + 48, floor, 138), petal(x + 92, floor, 66)];

/** Easy's heart by each flag: past it, or before it where a petal floats there */
const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>, petals: readonly Row[]) => flags.map((q) => ({ x: q.x + (petals.some((p) => Math.abs(p.x - q.x - 60) < 70) ? -60 : 60), floor: q.floor }));

/** what the tests and the stills read: every place, by name */
export interface Marks51 {
  tree: Pt; shy: number[]; hops: number[]; steps: number[]; rug: Pt; stumps: Record<'road' | 'vine' | 'dusk', Pt>; bough: [number, number, number];
  hollow: [number, number, number]; bed: Pt; ponds: Array<{ x0: number; x1: number; y: number; far: number }>; trolleys: Array<{ x0: number; x1: number; y: number }>;
  dusk: number; end: [number, number, number]; table: Pt; exit: Pt; flags: Pt[];
}

export function build51(s: Setting): { layout: DirectLayout; marks: Marks51 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { stumps: {}, ponds: [], trolleys: [], hops: [], steps: [] } as unknown as Marks51;
  /** where the next stretch starts: the end of the floor he is on, and its height */
  let c: Pt = { x: 0, y: Y51.land };
  /** one stretch of road, `len` long, `up` px over the last (a drop when under 0), its things at offsets from its start. `floors`: its own
   *  floors, side by side, when it is not one flat floor (never one laid over another: the seam between them would show as a wall) */
  const road = (name: string, len: number, up: number, make: (at: (dx: number) => number, y: number) => Partial<Beat>) => {
    const y = c.y - up, x0 = c.x, x1 = c.x + len;
    const b = make((dx) => x0 + dx, y);
    beats.push({ name, x0, x1, ...b, floors: b.floors ?? [ground(x0, x1, y)], hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? []) : (b.hearts ?? []) });
    c = { x: x1, y };
  };
  const f = (x: number, floor: number) => ({ x, floor });
  const prop = (kind: HopPropKind, x: number, floor: number, flip?: true) => ({ kind, x, floor, ...(flip ? { flip } : {}) });
  /** things only Normal has */
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);

  // 1 THE GLIDE IN
  road('1 the glide in', 1500, 0, (at, y) => ({
    says: [{ x: arriveLand() + 13, text: LINES_51.land, story: 'Dot' }],
    petals: [petal(at(1280), y)],
  }));

  // 2 THE FIRST TREE: the carving, Pokey reads it; then four orchids, the last one on its own past a gap
  road('2 the first tree', 2300, Y51.land - Y51.road, (at, y) => {
    m.tree = { x: at(230), y };
    m.shy = [1400, 1590, 1720, 2060].map(at);
    return {
      carvings: [{ x: m.tree.x, floor: y, warn: 'sit' }],
      shyOrchids: m.shy.map((x) => f(x, y)),
      says: [{ x: at(-60), text: LINES_51.tree, story: 'Pokey' }, { x: at(1400 - 140), text: LINES_51.shy, story: 'Dot' }],
      petals: [petal(at(430), y), petal(at(950), y), petal(at(1130), y), petal(at(1500), y, 90), petal(at(1880), y), petal(at(2200), y)],
      flags: [f(at(750), y)],
    };
  });

  // 3 SMALL HOPS: a walk between each
  road('3a small hops', 2000, 0, (at, y) => {
    const xs = [420, 900, 1420].map(at);
    m.hops.push(...xs.slice(0, easy ? 2 : 3));
    return {
      props: [prop('pot', xs[0], y), prop('cup', xs[1], y), ...hard(prop('pot', xs[2], y, true))],
      petals: [...arc(xs[0], y), ...arc(xs[1], y), ...hard(...arc(xs[2], y)), petal(at(1880), y)],
      flags: [f(at(130), y), f(at(1700), y)],
    };
  });
  // 3b THE STEP UP (a turn of 3a): the cup, then the pot, stand at the foot of a terrace: hop onto it, and up from it
  /** the prop's middle when its hard top meets the wall at x (the cup as it lies, the pot turned round: w5Kit.ts propSpan) */
  const foot = (kind: HopPropKind, wall: number) => Math.floor(wall - HOP_PROP[kind].w / 2) - 1;
  road('3b the first terrace', 640, 45, (at, y) => {
    const x = foot('cup', at(640));
    m.steps.push(x);
    return { props: [prop('cup', x, y)], petals: [petal(at(260), y), petal(x, y, 92)] };
  });
  road('3b the second terrace', 640, 85, (at, y) => {
    const x = foot('pot', at(640));
    m.steps.push(x);
    return { props: [prop('pot', x, y, true)], petals: [petal(at(90), y), petal(at(330), y), petal(x, y, 92)], flags: [f(at(220), y)] };
  });
  road('3c the rolled rug', 1300, 85, (at, y) => {
    m.rug = { x: at(620), y };
    return { props: [prop('rug', m.rug.x, y)], petals: [petal(at(90), y), petal(at(280), y), ...arc(m.rug.x, y, 105), petal(at(900), y)], flags: [f(at(1130), y)] };
  });

  // 4 STAND TO FIND: on the road, on bark
  road('4 stand to find', 1500, -125, (at, y) => {
    m.stumps.road = { x: at(800), y };
    return { stumps: [{ x: m.stumps.road.x, floor: y, id: 'road' }], petals: [petal(at(300), y), ...ring(m.stumps.road.x, y), petal(at(1340), y)], flags: [f(at(1250), y)] };
  });
  // 4b UP THE VINE: a ledge over the road, the second stump on it (off the road)
  road('4b up the vine', 1700, 0, (at, y) => {
    const top = y - 290;
    m.stumps.vine = { x: at(900), y: top };
    m.hops.push(at(1380));
    return {
      floors: [ground(at(0), at(1700), y), bough(at(700), at(1080), top)],
      climbs: [{ x: at(676), top, bottom: y }],
      stumps: [{ x: m.stumps.vine.x, floor: top, id: 'vine' }],
      shyOrchids: [f(at(300), y), f(at(1200), y)],
      props: [prop('cup', at(1380), y)],
      petals: [petal(at(120), y), petal(at(676), y, 200), ...ring(m.stumps.vine.x, top), petal(at(1540), y)],
      flags: [f(at(1580), y)],
    };
  });
  // 4c THE OLD TREE: the road itself goes up a vine, along the tree's bough and down again
  road('4c the old tree', 700, 0, (at, y) => ({
    climbs: [{ x: at(676), top: y - 320, bottom: y }],
    petals: [petal(at(260), y), petal(at(480), y), petal(at(676), y, 150), petal(at(676), y, 260)],
  }));
  road('4d along the bough', 1500, 320, (at, y) => {
    m.bough = [at(0), at(1500), y];
    m.hops.push(at(900));
    return {
      shyOrchids: [500, 640, 1200].map((dx) => f(at(dx), y)),
      props: [prop('pot', at(900), y)],
      petals: [petal(at(330), y), petal(at(570), y, 90), ...arc(at(900), y), petal(at(1330), y)],
      flags: [f(at(150), y)],
    };
  });

  // 5 THE SOFT BED, beside the way: the road is the bough over the hollow. The hollow's landing (under the gap) is bark, the bolster past
  //   it, and two steps out at its far end; the bough ends over them, so its road goes down one step and up
  {
    const y = c.y + 270, x0 = c.x, low = y + 190, at = (dx: number) => x0 + dx;
    m.hollow = [at(600), at(1090), low];
    m.bed = { x: at(870), y: low };
    const flags = [f(at(100), y), f(at(1700), y)];
    beats.push({
      name: '5 the soft bed', x0, x1: at(1900),
      floors: [ground(x0, at(600), y), bough(at(710), at(1130), y), ground(at(600), at(1090), low), ground(at(1090), at(1200), low - 65), ground(at(1200), at(1350), low - 130), ground(at(1350), at(1900), y)],
      softBeds: [{ kind: 'bolster', x: m.bed.x, floor: low }],
      petals: [petal(at(300), y), petal(at(655), y, 80), petal(at(800), low, 80), petal(at(960), low, 80), petal(at(1010), y), petal(at(1420), y), petal(at(1820), y)],
      flags, hearts: easy ? heartsBy(flags, []) : [],
    });
    c = { x: at(1900), y };
  }

  // 6 THE POND: the bloom over the teaching pool (a miss: a splash, back on the near bank)
  const pond = (name: string, w: number, mid: number) => {
    const x0 = c.x, x1 = c.x + w;
    beats.push({
      name, x0, x1, blooms: [{ x: x0 + mid, y: c.y + 30 }], softWater: [{ x0, x1, back: f(x0 - 80, c.y) }],
      petals: [petal(x0 + mid, c.y, 150)],
    });
    m.ponds.push({ x0, x1, y: c.y, far: c.y });
    c = { x: x1, y: c.y };
  };
  road('6 the bank', 700, -140, (at, y) => ({ petals: [petal(at(200), y), petal(at(420), y)] }));
  pond('6 the pond', 380, 190);
  road('6b past the pond', 1500, 0, (at, y) => ({
    shyOrchids: [f(at(380), y), f(at(480), y)],
    petals: [petal(at(130), y), petal(at(430), y, 90), petal(at(700), y), petal(at(1200), y)], hearts: [f(at(840), y)],
    flags: [f(at(980), y)],
  }));
  // 6c THE POND THAT LIFTS (a turn): narrower, and the bloom throws him up onto a bank a hop could not climb onto from the water's side
  pond('6c the pond that lifts', 320, 170);
  road('6d the high bank', 1100, 95, (at, y) => {
    m.ponds[1].far = y;
    m.hops.push(at(420), at(760));
    return { props: [prop('cup', at(420), y), prop('cup', at(760), y, true)], petals: [petal(at(110), y), petal(at(420), y, 116), petal(at(590), y), petal(at(760), y, 116), petal(at(960), y)] };
  });

  // 7 THE POLITE TROLLEY: Easy leaves more bark at each end
  const trolley = (at: (dx: number) => number, y: number, a: number, b: number, id: string) => {
    const t = { x0: at(a) + (easy ? 40 : 0), x1: at(b) - (easy ? 40 : 0), floor: y, id };
    m.trolleys.push({ x0: t.x0, x1: t.x1, y });
    return [t];
  };
  road('7 the polite trolley', 2300, -95, (at, y) => {
    m.hops.push(at(2050));
    return {
      trolleys: trolley(at, y, 700, 1300, 'flat'),
      shyOrchids: [f(at(1780), y)], props: [prop('pot', at(2050), y)],
      petals: [petal(at(90), y), petal(at(420), y), ...arc(at(1000), y, 150).map((q) => ({ ...q, floor: q.floor - 40 })), petal(at(1480), y), ...arc(at(2050), y)],
      flags: [f(at(200), y), f(at(1600), y)],
    };
  });
  road('7b two of them, the first', 1150, -30, (at, y) => ({
    trolleys: trolley(at, y, 300, 850, 'two'),
    says: [{ x: at(-120), text: LINES_51.two, story: 'Dot' }],
    petals: [petal(at(90), y), petal(at(575), y, 156), petal(at(1020), y)],
  }));
  road('7c two of them, the second', 1500, -30, (at, y) => ({
    trolleys: trolley(at, y, 300, 850, 'three'),
    petals: [petal(at(180), y), ...arc(at(575), y, 150).map((q) => ({ ...q, floor: q.floor - 40 })), petal(at(1020), y), petal(at(1360), y)],
    flags: [f(at(60), y), f(at(1200), y)],
  }));

  // 8 DUSK: the firefly, once
  road('8 dusk', 1700, 60, (at, y) => {
    m.dusk = at(300);
    return {
      firefly: { x: m.dusk },
      says: [{ x: at(420), text: LINES_51.light, story: 'Pokey' }, { x: at(640), text: LINES_51.lightDot, story: 'Dot' }],
      shyOrchids: [f(at(1100), y)], petals: [petal(at(140), y), petal(at(420), y), petal(at(760), y), petal(at(1100), y, 90), petal(at(1300), y)],
      flags: [f(at(1450), y)],
    };
  });
  // 8b THE LAST EASY RUN: no two hops the same length (a cup, an orchid to pass, the rug, a pot and a cup in one long hop, a cup)
  road('8b the last easy run', 2100, 0, (at, y) => {
    m.hops.push(at(260), at(840), at(1420), ...hard(at(1545)), at(1900));
    return {
      shyOrchids: [f(at(520), y)],
      props: [prop('cup', at(260), y), prop('rug', at(840), y), prop('pot', at(1420), y), ...hard(prop('cup', at(1545), y)), prop('cup', at(1900), y, true)],
      petals: [petal(at(260), y, 116), petal(at(520), y, 90), ...arc(at(840), y, 105), petal(at(1420), y, 116), petal(at(1545), y, 116), petal(at(1720), y), petal(at(1900), y, 116)],
      flags: [f(at(1230), y)],
    };
  });
  // 8c ONE SPARKLE MORE: a step, a bough over the road, the third stump on it (off the road; the road goes on under it)
  road('8c one sparkle more', 1700, 45, (at, y) => {
    const top = y - 150;
    m.stumps.dusk = { x: at(960), y: top };
    return {
      floors: [ground(at(0), at(560), y), ground(at(560), at(680), y - 72), ground(at(680), at(1700), y), bough(at(760), at(1150), top)],
      stumps: [{ x: m.stumps.dusk.x, floor: top, id: 'dusk' }],
      petals: [petal(at(200), y), petal(at(620), y - 72, 60), ...ring(m.stumps.dusk.x, top), petal(at(1500), y)],
      flags: [f(at(1350), y)],
    };
  });

  // 9 THE SET TABLE: a broad stump (a bark block: the art lane paints it), the table before him. Both lines before the shrine
  road('9 the set table', 1900, 0, (at, y) => {
    m.end = [at(960), at(1320), y - 55];
    m.exit = { x: at(1262), y: y - 55 };
    m.table = { x: at(1380), y };
    return {
      floors: [ground(at(0), at(960), y), ground(at(960), at(1320), y - 55), ground(at(1320), at(1900), y)],
      tables: [{ x: m.table.x, floor: y, card: CARD_51 }],
      says: [{ x: at(480), text: LINES_51.end, story: 'Pokey' }, { x: at(700), text: LINES_51.endDot, story: 'Dot' }],
      petals: [petal(at(100), y), petal(at(420), y), petal(at(760), y)],
    };
  });

  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return {
    layout: { arrive: 'glide', lateLessons: true, width: c.x, height: Y51.height, spawn: f(arriveLand(), Y51.land), exit: f(m.exit.x, m.exit.y), waterY: Y51.water, beats },
    marks: m,
  };
}
const N = build51('normal'), E = build51('easy');
export const MARKS_51: Record<Setting, Marks51> = { normal: N.marks, easy: E.marks };
export const LEVEL_51: DirectLevel = { id: '5-1', layouts: [{ normal: N.layout, easy: E.layout }] };
