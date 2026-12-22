/**
 * 5-1 "Don't Sit" (World 5's first stage; the lead's plan, reference/design/v2/w5-plan.md "5-1 Arrival", and his GO of 12-22): the whole
 * level, hand-made. One idea: "bark is safe, soft puts him to sleep, and standing still finds secrets." A STROLL: nothing costs a heart, no
 * jump needs a second jump, nothing chases. Left to right, up over an old tree and down again to the ponds, in the design's order:
 *
 *   1 THE GLIDE IN       he glides in onto bare bark; Dot's rule. Nothing to do on the first screen but land
 *   2 THE FIRST TREE     three roots up to Meeca's carving (DON'T SIT, as the player cut it), read from the root over it; then down into
 *                        the orchids, which shut one after another as he passes, or up over them along a bough with petals
 *   3 SMALL HOPS         a pot; a bark plank over a shallow dip with a moss bed in it; a pot; then the cup and the pot stand at the foot of
 *                        a terrace and are the step up it; then the rolled rug, the first soft thing on the road
 *   4 STAND TO FIND      the bare stump with its sparkle, on the road; a second one on a ledge up a vine; then up the old tree and along
 *                        its bough
 *   5 THE SOFT BED       the road is a bough over a shallow hollow: hop the gap and stay on bark, or drop in beside it onto the bolster,
 *                        petals over it (his eyes droop), and step out. The road never needs it
 *   6 THE POND           a bounce bloom over the teaching pool; the second one throws him up onto a higher bank (a pool too, its flag near)
 *   7 THE POLITE TROLLEY two roads: down past the first one (hop it or wait), or along the bough over its head; then two more, each on its
 *                        own terrace, 30 px a step down. Each stretch is short enough to be on an upright screen whole
 *   8 STAIRS OF EVENING  up the last tree, and from its top the way falls away before him: bark step after bark step down, no two the same
 *                        length, hops on some, a bough across a gap, orchids shutting one behind the other; the light turns to dusk as he
 *                        walks it, and the firefly comes once; the third stump on a bough over the road
 *   9 THE SET TABLE      a broad stump before the table and its card: he ends standing on it (5-2 opens there)
 *
 * Every piece is ENG-W5A/W5B's, FROZEN (w5Kit.ts, w5Play.ts; the rows' faults functions in lay.ts throw on a bad placement). A soft bed is
 * solid down to the world's bed, so it is never laid on a bough over the road (it would wall the road): the hollow is under the bough.
 *
 * Easy (never harder in any number): a hop fewer where props stand in a group, more bark at each end of every trolley, a heart by every
 * flag; he stands up from soft by himself (the piece's own). Nothing else changes.
 *
 * The ground (the lead, 12-22): never flat with one road for more than 900 px (the glide-in's own floor excepted: the piece asks for it),
 * and under 35% of the way on one height with one road.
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

/** the bark he lands on, the ponds' water (under every floor), and the world's height: low enough that the top of the last tree, the
 *  highest floor (560 over the landing), still has an upright screen's sky over it (its camera frames his feet 0.55 down ~970 px) */
export const Y51 = { land: 1095, water: 1230, height: 1540 } as const;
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
  read: Pt; tree: Pt; shy: number[]; hops: number[]; steps: number[]; rug: Pt; stumps: Record<'road' | 'vine' | 'dusk', Pt>; old: Pt;
  dip: [number, number, number]; moss: Pt; hollow: [number, number, number]; bed: Pt; ponds: Array<{ x0: number; x1: number; y: number; far: number }>;
  trolleys: Array<{ x0: number; x1: number; y: number }>; over: [number, number, number]; evening: Pt; stairs: Pt[]; dusk: number;
  end: [number, number, number]; table: Pt; exit: Pt; flags: Pt[];
}

export function build51(s: Setting): { layout: DirectLayout; marks: Marks51 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { stumps: {}, ponds: [], trolleys: [], hops: [], steps: [], shy: [], stairs: [] } as unknown as Marks51;
  /** where the next stretch starts: the end of the floor he is on, and its height */
  let c: Pt = { x: 0, y: Y51.land };
  type At = (dx: number) => number;
  /** one stretch of road, `len` long, `up` px over the last (a drop when under 0), its things at offsets from its start. `floors`: its own
   *  floors, side by side, when it is not one flat floor (never one laid over another: the seam between them would show as a wall); the
   *  last of its ground floors is where the next stretch starts from */
  const road = (name: string, len: number, up: number, make: (at: At, y: number) => Partial<Beat> = () => ({})) => {
    const y = c.y - up, x0 = c.x, x1 = c.x + len;
    const b = make((dx) => x0 + dx, y);
    const floors = b.floors ?? [ground(x0, x1, y)];
    beats.push({ name, x0, x1, ...b, floors, hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? []) : (b.hearts ?? []) });
    c = { x: x1, y: floors.find((q) => !q.thin && q.x1 === x1)?.y ?? y };
  };
  const f = (x: number, floor: number) => ({ x, floor });
  const prop = (kind: HopPropKind, x: number, floor: number, flip?: true) => ({ kind, x, floor, ...(flip ? { flip } : {}) });
  /** things only Normal has */
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);
  const shy = (...q: Array<[number, number]>) => q.map(([x, floor]) => { m.shy.push(x); return f(x, floor); });

  // 1 THE GLIDE IN (its one floor as long as the piece asks, lay.ts ARRIVE.clear past the landing)
  road('1 the glide in', 1300, 0, (at, y) => ({
    says: [{ x: arriveLand() + 13, text: LINES_51.land, story: 'Dot' }],
    petals: [petal(at(960), y), petal(at(1180), y)],
  }));

  // 2 THE FIRST TREE: three roots up; he reads it from the last one, a little over the tree's own ground (so sideways its top letters are
  //   clear of the HUD); past the tree the way goes down into the orchids, or a hop up onto the bough over them
  road('2 the roots', 800, 45, (at, y) => {
    m.read = { x: at(500), y: y - 90 };
    return {
      floors: [ground(at(0), at(230), y), ground(at(230), at(480), y - 45), ground(at(480), at(800), y - 90)],
      petals: [petal(at(115), y), petal(at(355), y - 45), petal(at(700), y - 90)], flags: [f(at(560), y - 90)],
    };
  });
  road('2 the first tree', 500, -45, (at, y) => {
    m.tree = { x: at(180), y };
    return {
      carvings: [{ x: m.tree.x, floor: y, warn: 'sit' }],
      says: [{ x: at(-80), text: LINES_51.tree, story: 'Pokey' }],
      petals: [petal(at(400), y)],
    };
  });
  // (the first orchid far enough on that the two lines before this one have been read: the page plays, 12-22)
  road('2b the orchids, and the bough over them', 1260, -90, (at, y) => {
    const top = y - 160;
    return {
      floors: [ground(at(0), at(1260), y), bough(at(70), at(1160), top)],
      shyOrchids: shy([at(860), y], [at(1000), y], [at(1130), y]),
      says: [{ x: at(730), text: LINES_51.shy, story: 'Dot' }],
      petals: [petal(at(200), top), petal(at(480), top), petal(at(760), top), petal(at(1040), top), petal(at(560), y), petal(at(930), y)],
      flags: [f(at(330), y)],
    };
  });
  // (the last one on its own, a step further down: the joke, it pops open again just behind his back)
  road('2c the last orchid', 520, -30, (at, y) => ({ shyOrchids: shy([at(230), y]).map((o) => ({ ...o, opens: 60 })), petals: [petal(at(360), y)] }));

  road('2d up from the orchids', 440, 45, (at, y) => ({ petals: [petal(at(300), y)], flags: [f(at(110), y)] }));
  // 3 SMALL HOPS: a pot; the plank over the dip (under it bark to land on, a moss bed, and a step out); a pot
  road('3a a pot', 640, 40, (at, y) => {
    m.hops.push(at(330));
    return { props: [prop('pot', at(330), y)], petals: arc(at(330), y) };
  });
  road('3a the plank over the dip', 480, 0, (at, y) => {
    const low = y + 150;
    m.dip = [at(0), at(370), low];
    m.moss = { x: at(232), y: low };
    return {
      floors: [ground(at(0), at(370), low), bough(at(95), at(350), y), ground(at(370), at(480), low - 75)],
      softBeds: [{ kind: 'mossBed', x: m.moss.x, floor: low }],
      petals: [petal(at(48), y, 90), petal(at(222), y), petal(at(412), y, 90)],
    };
  });
  road('3a a pot again', 620, 75, (at, y) => {
    m.hops.push(...hard(at(330)));
    return { props: hard(prop('pot', at(330), y, true)), petals: [...hard(petal(at(330), y, 116)), petal(at(480), y)] };
  });
  // 3b THE STEP UP (a turn of 3a): the cup, then the pot, stand at the foot of a terrace: hop onto it, and up from it
  /** the prop's middle when its hard top meets the wall at x (the cup as it lies, the pot turned round: w5Kit.ts propSpan) */
  const foot = (kind: HopPropKind, wall: number) => Math.floor(wall - HOP_PROP[kind].w / 2) - 1;
  road('3b the first terrace', 640, 45, (at, y) => {
    const x = foot('cup', at(640));
    m.steps.push(x);
    return { props: [prop('cup', x, y)], petals: [petal(at(260), y), petal(x, y, 92)], flags: [f(at(120), y)] };
  });
  road('3b the second terrace', 640, 85, (at, y) => {
    const x = foot('pot', at(640));
    m.steps.push(x);
    return { props: [prop('pot', x, y, true)], petals: [petal(at(90), y), petal(at(330), y), petal(x, y, 92)] };
  });
  road('3c the rolled rug', 820, 85, (at, y) => {
    m.rug = { x: at(520), y };
    return { props: [prop('rug', m.rug.x, y)], petals: [petal(at(200), y), ...arc(m.rug.x, y, 105)], flags: [f(at(90), y)] };
  });

  road('3d down the far side', 520, -45, (at, y) => ({ shyOrchids: shy([at(190), y], [at(340), y]), petals: [petal(at(265), y, 90)] }));
  road('3d and on', 640, -40, (at, y) => { m.hops.push(at(360)); return { props: [prop('cup', at(360), y, true)], petals: [petal(at(360), y, 116), petal(at(560), y)], flags: [f(at(130), y)] }; });

  // 4 STAND TO FIND: on the road, on bark
  road('4 stand to find', 860, -40, (at, y) => {
    m.stumps.road = { x: at(560), y };
    return { stumps: [{ x: m.stumps.road.x, floor: y, id: 'road' }], petals: ring(m.stumps.road.x, y) };
  });
  road('4 a step on', 560, 45, (at, y) => ({ petals: [petal(at(300), y), petal(at(470), y)], flags: [f(at(150), y)] }));
  // 4b UP THE VINE: a ledge over the road, the second stump on it (off the road)
  road('4b up the vine', 1080, 40, (at, y) => {
    const top = y - 290;
    m.stumps.vine = { x: at(860), y: top };
    return {
      floors: [ground(at(0), at(1080), y), bough(at(660), at(1040), top)],
      climbs: [{ x: at(636), top, bottom: y }],
      stumps: [{ x: m.stumps.vine.x, floor: top, id: 'vine' }],
      shyOrchids: shy([at(330), y]),
      petals: [petal(at(636), y, 200), ...ring(m.stumps.vine.x, top)],
    };
  });
  // 4c THE OLD TREE: the road itself goes up a vine, along the tree's bough and down again
  road('4c the old tree', 860, -85, (at, y) => {
    m.hops.push(at(330));
    return {
      props: [prop('cup', at(330), y)], climbs: [{ x: at(836), top: y - 320, bottom: y }], flags: [f(at(120), y)],
      petals: [petal(at(500), y), petal(at(660), y), petal(at(836), y, 150), petal(at(836), y, 260)],
    };
  });
  road('4d along the bough', 700, 320, (at, y) => {
    m.old = { x: at(0), y };
    return { shyOrchids: shy([at(400), y], [at(550), y]), petals: [petal(at(300), y), petal(at(475), y, 90)], flags: [f(at(130), y)] };
  });
  road('4d and down it', 720, -45, (at, y) => {
    m.hops.push(at(330));
    return { props: [prop('pot', at(330), y)], petals: [...arc(at(330), y), petal(at(620), y)] };
  });

  road('4d the last of the bough', 600, -45, (at, y) => { m.hops.push(at(340)); return { props: [prop('cup', at(340), y)], petals: [petal(at(340), y, 116)] }; });

  // 5 THE SOFT BED, beside the way: the road is the bough over the hollow. The hollow's landing (under the gap) is bark, the bolster past
  //   it, and two steps out at its far end; the bough ends over them, so its road goes down one step and up
  road('5 the soft bed', 1850, -240, (at, y) => {
    const low = y + 190;
    m.hollow = [at(600), at(1090), low];
    m.bed = { x: at(870), y: low };
    return {
      floors: [ground(at(0), at(600), y), bough(at(710), at(1130), y), ground(at(600), at(1090), low), ground(at(1090), at(1200), low - 65), ground(at(1200), at(1350), low - 130), ground(at(1350), at(1850), y)],
      softBeds: [{ kind: 'bolster', x: m.bed.x, floor: low }],
      petals: [petal(at(300), y), petal(at(655), y, 80), petal(at(800), low, 80), petal(at(960), low, 80), petal(at(1010), y), petal(at(1420), y), petal(at(1780), y)],
      flags: [f(at(100), y), f(at(1650), y)],
    };
  });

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
  road('6 down to the water', 480, -45, (at, y) => { m.hops.push(at(280)); return { props: [prop('pot', at(280), y)], petals: [petal(at(280), y, 116)] }; });
  road('6 and down', 460, -45, (at, y) => ({ shyOrchids: shy([at(240), y]), petals: [petal(at(340), y)], flags: [f(at(110), y)] }));
  road('6 the bank', 700, -45, (at, y) => ({ petals: [petal(at(200), y), petal(at(420), y)], flags: [f(at(560), y)] }));
  pond('6 the pond', 380, 190);
  road('6b past the pond', 760, 0, (at, y) => ({ shyOrchids: shy([at(380), y], [at(500), y]), petals: [petal(at(130), y), petal(at(440), y, 90), petal(at(640), y)] }));
  road('6b a step up', 700, 40, (at, y) => ({ petals: [petal(at(330), y), petal(at(500), y)], hearts: [f(at(90), y)], flags: [f(at(200), y)] }));
  // 6c THE POND THAT LIFTS (a turn): narrower, and the bloom throws him up onto a bank a hop could not climb onto from the water's side
  pond('6c the pond that lifts', 320, 170);
  road('6d the high bank', 600, 95, (at, y) => {
    m.ponds[1].far = y;
    m.hops.push(at(380));
    return { props: [prop('cup', at(380), y)], petals: [petal(at(110), y), petal(at(380), y, 116)] };
  });
  road('6d and up', 520, 65, (at, y) => ({ petals: [petal(at(150), y), petal(at(390), y)], flags: [f(at(280), y)] }));

  // 7 THE POLITE TROLLEY: its stretch short enough that an upright screen holds it whole from the bark he waits on (home included): a
  //   child who waits always sees it. Easy leaves more bark at each end
  const trolley = (x0: number, floor: number, id: string) => {
    const t = { x0: x0 + (easy ? 6 : 0), x1: x0 + 300 - (easy ? 6 : 0), floor, id };
    m.trolleys.push({ x0: t.x0, x1: t.x1, y: floor });
    return [t];
  };
  // (two roads: the bank he stands on goes on as a bough over the trolley's head, a short hop; or down onto the trolley's own road)
  road('7 the trolley, and the bough over it', 1560, -205, (at, y) => {
    const top = y - 205;
    m.over = [at(85), at(1100), top];
    return {
      floors: [ground(at(0), at(1560), y), bough(at(85), at(1100), top)],
      trolleys: trolley(at(480), y, 'flat'),
      petals: [petal(at(250), y), petal(at(1010), y), petal(at(42), top, 90), petal(at(330), top), petal(at(550), top, 60), petal(at(720), top, 80), petal(at(890), top, 60), petal(at(1250), y)],
      shyOrchids: shy([at(1330), y]),
    };
  });
  road('7 a rest on the bark', 600, 40, (at, y) => ({ shyOrchids: shy([at(300), y], [at(430), y]), petals: [petal(at(365), y, 90)], flags: [f(at(120), y)] }));
  road('7b two of them, the first', 860, -30, (at, y) => ({
    trolleys: trolley(at(300), y, 'two'),
    says: [{ x: at(-60), text: LINES_51.two, story: 'Dot' }],
    petals: [petal(at(110), y), petal(at(453), y, 156), petal(at(740), y)],
  }));
  road('7c two of them, the second', 800, -30, (at, y) => ({
    trolleys: trolley(at(300), y, 'three'),
    petals: [petal(at(170), y), ...arc(at(453), y, 150).map((q) => ({ ...q, floor: q.floor - 40 }))],
  }));
  road('7d to the last tree', 540, 45, (at, y) => ({
    petals: [petal(at(230), y), petal(at(516), y, 170), petal(at(516), y, 400)],
    climbs: [{ x: at(516), top: y - 540, bottom: y }],
    flags: [f(at(110), y)],
  }));

  // 8 THE STAIRS OF EVENING: up the last tree, and down, bark step after bark step, no two the same length
  const stair = (name: string, len: number, down: number, make?: (at: At, y: number) => Partial<Beat>) => {
    road(name, len, -down, make);
    m.stairs.push({ x: beats[beats.length - 1].x0, y: beats[beats.length - 1].floors![0].y });
  };
  road('8 the top of the evening', 540, 540, (at, y) => {
    m.evening = { x: at(0), y };
    return { petals: [petal(at(360), y)], flags: [f(at(140), y)] };
  });
  stair('8 stair one', 380, 40, (at, y) => ({ shyOrchids: shy([at(200), y]), petals: [petal(at(290), y)] }));
  stair('8 stair two', 560, 40, (at, y) => { m.hops.push(at(330)); return { props: [prop('cup', at(330), y)], petals: [petal(at(330), y, 116), petal(at(500), y)] }; });
  stair('8 stair three', 340, 45, (at, y) => {
    m.dusk = at(60);
    return { firefly: { x: m.dusk, when: 'light:dusk' }, says: [{ x: at(130), text: LINES_51.light, story: 'Pokey' }], shyOrchids: shy([at(210), y]), petals: [petal(at(130), y)] };
  });
  stair('8 stair four', 520, 40, (at, y) => { m.hops.push(at(300)); return { props: [prop('rug', at(300), y)], petals: arc(at(300), y, 105), flags: [f(at(70), y)] }; });
  // (a gap with a bough across: the ground under it is bark, a hop out on the far side)
  road('8 the bough across', 560, -45, (at, y) => {
    m.stairs.push({ x: at(0), y });
    const low = y + 130;
    return { floors: [ground(at(0), at(560), low), bough(at(95), at(455), y)], petals: [petal(at(48), y, 90), petal(at(275), y), petal(at(508), y, 80)] };
  });
  road('8 stair five', 420, 85, (at, y) => {
    m.stairs.push({ x: at(0), y });
    return { says: [{ x: at(160), text: LINES_51.lightDot, story: 'Dot' }], shyOrchids: shy([at(180), y], [at(310), y]), petals: [petal(at(245), y, 90)] };
  });
  stair('8 stair six', 620, 40, (at, y) => {
    m.hops.push(at(260), ...hard(at(385)));
    return { props: [prop('pot', at(260), y), ...hard(prop('cup', at(385), y))], petals: [petal(at(260), y, 116), petal(at(385), y, 116), petal(at(560), y)], flags: [f(at(100), y)] };
  });
  stair('8 stair seven', 380, 40, (at, y) => ({ shyOrchids: shy([at(130), y], [at(260), y]) }));
  stair('8 stair eight', 540, 45, (at, y) => { m.hops.push(at(310)); return { props: [prop('rug', at(310), y)], petals: [petal(at(310), y, 116)], flags: [f(at(80), y)] }; });
  // (one sparkle more: a step, a bough over the road, the third stump on it; the road goes on under it)
  road('8 one sparkle more', 1120, -40, (at, y) => {
    m.stairs.push({ x: at(0), y });
    const top = y - 150;
    m.stumps.dusk = { x: at(600), y: top };
    return {
      floors: [ground(at(0), at(220), y), ground(at(220), at(340), y - 72), ground(at(340), at(1120), y), bough(at(410), at(790), top)],
      stumps: [{ x: m.stumps.dusk.x, floor: top, id: 'dusk' }],
      petals: [petal(at(280), y - 72, 60), ...ring(m.stumps.dusk.x, top)],
      shyOrchids: shy([at(960), y]), flags: [f(at(100), y)],
    };
  });
  stair('8 stair nine', 360, 40, (at, y) => ({ shyOrchids: shy([at(200), y]), petals: [petal(at(110), y)] }));
  stair('8 stair ten', 460, 40, (at, y) => { m.hops.push(at(250)); return { props: [prop('cup', at(250), y, true)], petals: [petal(at(250), y, 116), petal(at(400), y)] }; });

  // 9 THE SET TABLE: a broad stump (a bark block: the art lane paints it), the table before him
  road('9 the last stairs', 700, -35, (at, y) => {
    m.stairs.push({ x: at(0), y }, { x: at(360), y: y + 35 });
    return {
      floors: [ground(at(0), at(360), y), ground(at(360), at(700), y + 35)],
      shyOrchids: shy([at(200), y], [at(520), y + 35]), petals: [petal(at(120), y), petal(at(440), y + 35)], flags: [f(at(320), y)],
    };
  });
  road('9 the set table', 1560, -35, (at, y) => {
    m.end = [at(620), at(980), y - 55];
    m.exit = { x: at(868), y: y - 55 };
    // (180 past the shrine: clear of the shrine's own lantern, its card clear of the shrine's own words, and both on an upright screen from where he touches it)
    m.table = { x: at(1048), y };
    return {
      floors: [ground(at(0), at(620), y), ground(at(620), at(980), y - 55), ground(at(980), at(1560), y)],
      tables: [{ x: m.table.x, floor: y, card: CARD_51 }],
      says: [{ x: m.exit.x - 1450, text: LINES_51.end, story: 'Pokey' }, { x: m.exit.x - 330, text: LINES_51.endDot, story: 'Dot' }],
      petals: [petal(at(200), y), petal(at(460), y)],
    };
  });

  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return {
    layout: {
      arrive: 'glide', width: c.x, height: Y51.height, spawn: f(arriveLand(), Y51.land), exit: f(m.exit.x, m.exit.y), waterY: Y51.water,
      // (gold to dusk: it begins to turn as he climbs the last tree, and is dusk where the firefly comes)
      light: [{ x: 0, mood: 'gold' }, { x: m.dusk, mood: 'dusk' }], beats,
    },
    marks: m,
  };
}
const N = build51('normal'), E = build51('easy');
export const MARKS_51: Record<Setting, Marks51> = { normal: N.marks, easy: E.marks };
export const LEVEL_51: DirectLevel = { id: '5-1', layouts: [{ normal: N.layout, easy: E.layout }] };
