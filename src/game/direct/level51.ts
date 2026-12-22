/**
 * 5-1 "Don't Sit" (World 5's first stage; the lead's plan, reference/design/v2/w5-plan.md "5-1 Arrival", his GO of 12-22, and HARDER.txt of
 * the same day): the whole level, hand-made. One idea: "bark is safe, soft puts him to sleep, and standing still finds secrets." The
 * gentlest of the nine, and harder as it goes: never more than 700 px from one jump that can miss to the next (two rests are named: the
 * glide-in, and the climb of the last tree). A miss is free for two thirds of the way
 * (a pool: a splash, back on the bark; only the pond that lifts is open water), and costs a heart from the third trolley on, back on the
 * ledge he left (the lead, 12-22: the child of the testers' numbers loses 6 or fewer); on Easy there is bark one hop under every one. No jump needs a second jump. Left to right:
 *
 *   1 THE GLIDE IN       he glides in onto bare bark; Dot's rule. Nothing to do on the first screen but land
 *   2 THE FIRST TREE     three roots up to Meeca's carving (DON'T SIT, as the player cut it), read from the root over it; then down into
 *                        the orchids, which shut one after another as he passes, or up over them along boughs with petals
 *   3 SMALL HOPS         a bough that gives, bark under it; a plank beside a moss bed; props that are the step up; two boughs that give;
 *                        the rolled rug, a soft landing
 *   4 STAND TO FIND      the bare stump with its sparkle, on the road; a second one on a ledge up a vine; then up the old tree and along
 *                        its bough, where one that gives hangs over a pool
 *   5 THE SOFT BED       two roads: boughs over a hollow, the middle one gives right over the bolster; or down beside it and out
 *   6 THE POND           a bounce bloom over the teaching pool; the second one over open water, up onto a higher bank
 *   7 THE POLITE TROLLEY two roads: down past the first one (hop it or wait), or along the boughs over its head; the second's bark ends in
 *                        a gap, the third's in a real drop with a bough that gives in it. Each stretch is on an upright screen whole
 *   8 STAIRS OF EVENING  up the last tree, and down bark step after bark step, a drop on most; the light turns to dusk and the firefly
 *                        comes once; THE BRAVE WAY: boughs that give, up over the drop, to the third stump
 *   9 THE LAST POND      the crux: the flag, a bloom over open water, the trolley on its island, a drop onto two boughs that give, a pier
 *                        with a moss bed on it, the last leap
 *  10 THE SET TABLE      two easy hops; a broad stump before the table and its card: he ends standing on it (5-2 opens there)
 *
 * Every piece is ENG-W5A/W5B's, FROZEN (w5Kit.ts, w5Play.ts; the rows' faults functions in lay.ts throw on a bad placement). A soft bed is
 * solid down to the world's bed, so it is never laid on a bough over the road (it would wall the road): the hollow is under the bough.
 *
 * Easy (never harder in any number): bark under every drop, one hop down (CATCH_51); the brave way's boughs hold; a hop fewer where props
 * stand in a group, more bark at each end of every trolley, a heart by every flag; he stands up from soft by himself (the piece's own).
 *
 * A bough that gives (the lead, 12-22): he can never be left behind one that is gone. Alone, its whole gap is one double jump; two in a row
 * are reached by a drop too high to hop back up. A fall makes them whole. directLevel51.test.ts holds it.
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
/** a bough that gives under him a moment after he lands on it (the engine's crumbling shelf), whole again when a fall puts him back */
const crumbly = (x0: number, x1: number, y: number): Floor => ({ ...bough(x0, x1, y), crumble: true });
/** Easy's floor under a drop: this far down (px), one plain hop back up */
export const CATCH_51 = 95;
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
  dip: [number, number, number]; moss: Pt; hollow: [number, number, number]; bed: Pt; ponds: Array<{ x0: number; x1: number; y: number; far: number; free: boolean }>;
  trolleys: Array<{ x0: number; x1: number; y: number }>; over: [number, number, number]; evening: Pt; stairs: Pt[]; dusk: number;
  end: [number, number, number]; table: Pt; exit: Pt; flags: Pt[];
  /** a jump that can miss: the free ones (bark under them), the real ones, the boughs that give, the brave way, the crux and its pier */
  dips: Array<[number, number]>; drops: Array<{ x0: number; x1: number; y: number }>; crumbles: Array<[number, number, number]>; brave: [number, number]; crux: [number, number]; pier: Pt;
}

export function build51(s: Setting): { layout: DirectLayout; marks: Marks51 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { stumps: {}, ponds: [], trolleys: [], hops: [], steps: [], shy: [], stairs: [], dips: [], drops: [], crumbles: [] } as unknown as Marks51;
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
    const soft = [...(b.softWater ?? []), ...pools.splice(0)];
    beats.push({ name, x0, x1, ...b, floors, ...(soft.length ? { softWater: soft } : {}), hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? []) : (b.hearts ?? []) });
    c = { x: x1, y: floors.find((q) => !q.thin && !low.has(q) && q.x1 === x1)?.y ?? y };
  };
  /** the floors under a drop: nothing on Normal (open water), Easy's catch one hop down */
  const low = new Set<Floor>();
  const under = (x0: number, x1: number, y: number): Floor[] => { if (!easy) return []; const q = ground(x0, x1, y + CATCH_51); low.add(q); return [q]; };
  /** a free gap: on Normal a pool (a splash, back on the bark he left, no heart), on Easy bark `down` px under it */
  const pools: NonNullable<Beat['softWater']> = [];
  const freeGap = (x0: number, x1: number, y: number, down: number): Floor[] => {
    m.dips.push([x0, x1]);
    if (!easy) { pools.push({ x0, x1, back: { x: x0 - 60, floor: y } }); return []; }
    const q = ground(x0, x1, y + down);
    low.add(q);
    return [q];
  };
  /** a stretch's ground with gaps in it, at offsets from its start: each a real drop, or (`free`) a free one */
  const cut = (at: (dx: number) => number, len: number, y: number, gaps: Array<[number, number]>, free?: number): Floor[] => {
    const out: Floor[] = [];
    let a = 0;
    for (const [g0, g1] of [...gaps, [len, len] as [number, number]]) {
      if (g0 > a) out.push(ground(at(a), at(g0), y));
      if (g1 > g0) {
        if (free) out.push(...freeGap(at(g0), at(g1), y, free));
        else { out.push(...under(at(g0), at(g1), y)); m.drops.push({ x0: at(g0), x1: at(g1), y }); }
      }
      a = g1;
    }
    return out;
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

  // 2 THE FIRST TREE: three roots up, a free gap between each; he reads it from the last one, a little
  //   over the tree's own ground (so sideways its top letters are clear of the HUD); past the tree the way goes down into the orchids, or
  //   a hop up onto the boughs over them
  road('2 the roots', 1000, 45, (at, y) => {
    m.read = { x: at(740), y: y - 90 };
    return {
      floors: [ground(at(0), at(258), y), ...freeGap(at(258), at(348), y, 45), ground(at(348), at(590), y - 45), ...freeGap(at(590), at(680), y - 45, 45), ground(at(680), at(1000), y - 90)],
      petals: [petal(at(115), y), petal(at(303), y - 45, 90), petal(at(635), y - 90, 90), petal(at(900), y - 90)], flags: [f(at(780), y - 90)],
    };
  });
  road('2 the first tree', 520, -45, (at, y) => {
    m.tree = { x: at(180), y };
    return {
      floors: cut(at, 520, y, [[357, 455]], 60),
      carvings: [{ x: m.tree.x, floor: y, warn: 'sit' }],
      says: [{ x: at(-80), text: LINES_51.tree, story: 'Pokey' }],
      petals: [petal(at(407), y, 100)],
    };
  });
  // (the first orchid far enough on that the two lines before this one have been read: the page plays, 12-22)
  road('2b the orchids, and the boughs over them', 1260, -90, (at, y) => {
    const top = y - 168;
    return {
      floors: [...cut(at, 1260, y, [[490, 588], [1030, 1128]], 70), bough(at(70), at(430), top), bough(at(565), at(800), top), bough(at(935), at(1160), top)],
      shyOrchids: shy([at(860), y], [at(970), y], [at(1200), y]),
      says: [{ x: at(730), text: LINES_51.shy, story: 'Dot' }],
      petals: [petal(at(200), top), petal(at(498), top, 90), petal(at(680), top), petal(at(868), top, 90), petal(at(1000), top), petal(at(700), y)],
      flags: [f(at(330), y)],
    };
  });
  // (the last one on its own, a step further down: the joke, it pops open again just behind his back)
  road('2c the last orchid', 500, -30, (at, y) => ({ floors: cut(at, 500, y, [[300, 398]], 70), shyOrchids: shy([at(200), y]).map((o) => ({ ...o, opens: 60 })), petals: [petal(at(349), y, 100)], flags: [f(at(445), y)] }));
  // (the first crumbling bough, its dip under it: free)
  road('2d a bough that gives', 560, 45, (at, y) => {
    m.dips.push([at(85), at(445)]);
    m.crumbles.push([at(170), at(360), y]);
    return { floors: [ground(at(0), at(85), y), ground(at(85), at(445), y + 80), ground(at(445), at(560), y), crumbly(at(170), at(360), y)], petals: [petal(at(265), y), petal(at(510), y)] };
  });
  // 3 SMALL HOPS: the plank over the dip (a hop to it; under it bark, a moss bed, and a step out); a pot
  road('3a the plank over the dip', 560, 40, (at, y) => {
    const low = y + 162;
    m.dip = [at(80), at(450), low];
    m.moss = { x: at(296), y: low };
    return {
      floors: [ground(at(0), at(80), y), ...freeGap(at(80), at(175), y, 162), ground(at(175), at(450), low), bough(at(175), at(378), y), ground(at(450), at(560), low - 75)],
      softBeds: [{ kind: 'mossBed', x: m.moss.x, floor: low }],
      petals: [petal(at(128), y, 90), petal(at(280), y), petal(at(492), y, 90)],
    };
  });
  road('3a a pot again', 580, 87, (at, y) => {
    m.hops.push(...hard(at(190)));
    return { floors: cut(at, 580, y, [[312, 410]], 70), props: hard(prop('pot', at(190), y, true)), petals: [...hard(petal(at(190), y, 116)), petal(at(361), y, 100)] };
  });
  // 3b THE STEP UP (a turn of 3a): the cup, then the pot, stand at the foot of a terrace: hop onto it, and up from it
  /** the prop's middle when its hard top meets the wall at x (the cup as it lies, the pot turned round: w5Kit.ts propSpan) */
  const foot = (kind: HopPropKind, wall: number) => Math.floor(wall - HOP_PROP[kind].w / 2) - 1;
  road('3b the first terrace', 640, 45, (at, y) => {
    const x = foot('cup', at(640));
    m.steps.push(x);
    return { floors: cut(at, 640, y, [[272, 370]], 70), props: [prop('cup', x, y)], petals: [petal(at(322), y, 100), petal(x, y, 92)], flags: [f(at(120), y)] };
  });
  // (two that give, one after the other, the dip still under them)
  road('3b the second terrace', 640, 85, (at, y) => {
    const x = foot('pot', at(640));
    m.steps.push(x);
    m.dips.push([at(110), at(480)]);
    m.crumbles.push([at(190), at(280), y], [at(355), at(440), y]);
    return {
      floors: [ground(at(0), at(110), y), ground(at(110), at(480), y + 80), ground(at(480), at(640), y), crumbly(at(190), at(280), y), crumbly(at(355), at(440), y)],
      props: [prop('pot', x, y, true)], petals: [petal(at(235), y), petal(at(397), y), petal(x, y, 92)],
    };
  });
  // (the rug lies where the leap comes down: the first soft landing, so he keeps walking)
  road('3c the rolled rug', 820, 85, (at, y) => {
    m.rug = { x: at(530), y };
    return { floors: cut(at, 820, y, [[350, 448]], 70), props: [prop('rug', m.rug.x, y)], petals: [petal(at(200), y), petal(at(400), y, 105), petal(m.rug.x, y, 100), petal(at(690), y)], flags: [f(at(90), y)] };
  });
  road('3d down the far side', 540, -45, (at, y) => ({ floors: cut(at, 540, y, [[235, 333]], 70), shyOrchids: shy([at(150), y], [at(420), y]), petals: [petal(at(285), y, 100)] }));

  // 4 STAND TO FIND: on the road, on bark
  road('4 stand to find', 860, -80, (at, y) => {
    m.stumps.road = { x: at(620), y };
    return { floors: cut(at, 860, y, [[255, 353]], 70), stumps: [{ x: m.stumps.road.x, floor: y, id: 'road' }], petals: [...ring(m.stumps.road.x, y)] };
  });
  road('4 a step on', 560, 45, (at, y) => ({ floors: cut(at, 560, y, [[180, 268]], 70), petals: [petal(at(224), y, 100)], flags: [f(at(80), y)] }));
  // 4b UP THE VINE: a ledge over the road, the second stump on it (off the road)
  road('4b up the vine', 1120, 40, (at, y) => {
    const top = y - 290;
    m.stumps.vine = { x: at(860), y: top };
    return {
      floors: [...cut(at, 1120, y, [[372, 462], [940, 1024]], 70), bough(at(660), at(1040), top)],
      climbs: [{ x: at(636), top, bottom: y }],
      stumps: [{ x: m.stumps.vine.x, floor: top, id: 'vine' }],
      shyOrchids: shy([at(270), y]),
      petals: [petal(at(417), y, 100), ...ring(m.stumps.vine.x, top)],
    };
  });
  // 4c THE OLD TREE: the road itself goes up a vine, along the tree's bough and down again
  road('4c the old tree', 860, -85, (at, y) => {
    m.hops.push(at(270));
    return {
      floors: cut(at, 860, y, [[540, 636]], 70),
      props: [prop('cup', at(270), y)], climbs: [{ x: at(836), top: y - 320, bottom: y }], flags: [f(at(120), y)],
      petals: [petal(at(270), y, 116), petal(at(588), y, 100), petal(at(836), y, 150), petal(at(836), y, 260)],
    };
  });
  // (one that gives, over a pool, an orchid shutting on either lip)
  road('4d along the bough', 760, 320, (at, y) => {
    m.old = { x: at(0), y };
    m.crumbles.push([at(330), at(460), y]);
    return {
      floors: [ground(at(0), at(260), y), ...freeGap(at(260), at(530), y, 80), ground(at(530), at(760), y), crumbly(at(330), at(460), y)],
      shyOrchids: shy([at(200), y], [at(590), y]), petals: [petal(at(390), y), petal(at(680), y)], flags: [f(at(110), y)],
    };
  });
  road('4d and down it', 700, -45, (at, y) => {
    m.hops.push(at(250));
    return { floors: cut(at, 700, y, [[467, 547]], 70), props: [prop('pot', at(250), y)], petals: [petal(at(250), y, 116), petal(at(507), y, 100)] };
  });

  // 5 THE SOFT BED, beside the way: the road is a bough over the hollow, its middle a bough that gives, right over the bolster. The
  //   hollow's landing (under the gap) is bark, the bolster past it, and two steps out at its far end
  road('5 the soft bed', 1950, -240, (at, y) => {
    const low = y + 190;
    m.hollow = [at(600), at(1090), low];
    m.bed = { x: at(870), y: low };
    m.crumbles.push([at(860), at(975), y]);
    return {
      floors: [...cut(at, 600, y, [[285, 369]], 70), bough(at(710), at(790), y), crumbly(at(860), at(975), y), bough(at(1045), at(1130), y), ground(at(600), at(1090), low), ground(at(1090), at(1200), low - 65), ground(at(1200), at(1350), low - 130), ...cut((dx) => at(1350 + dx), 600, y, [[242, 338]], 70)],
      softBeds: [{ kind: 'bolster', x: m.bed.x, floor: low }],
      petals: [petal(at(327), y, 100), petal(at(655), y, 90), petal(at(800), low, 80), petal(at(960), low, 80), petal(at(917), y), petal(at(1640), y, 100), petal(at(1880), y)],
      flags: [f(at(100), y), f(at(1790), y)],
    };
  });

  // 6 THE POND: the bloom over the teaching pool (a miss: a splash, back on the near bank); the next one is open water
  const pond = (name: string, w: number, mid: number, free: boolean) => {
    const x0 = c.x, x1 = c.x + w;
    beats.push({ name, x0, x1, blooms: [{ x: x0 + mid, y: c.y + 30 }], ...(free ? { softWater: [{ x0, x1, back: f(x0 - 80, c.y) }] } : {}), petals: [petal(x0 + mid, c.y, 150)] });
    m.ponds.push({ x0, x1, y: c.y, far: c.y, free });
    c = { x: x1, y: c.y };
  };
  road('6 down to the water', 480, -90, (at, y) => { m.hops.push(at(400)); return { floors: cut(at, 480, y, [[199, 279]], 70), props: [prop('pot', at(400), y)], petals: [petal(at(239), y, 100), petal(at(400), y, 116)], flags: [f(at(90), y)] }; });
  road('6 the bank', 480, -45, (at, y) => ({ shyOrchids: shy([at(150), y]), petals: [petal(at(260), y)], flags: [f(at(380), y)] }));
  pond('6 the pond', 380, 190, true);
  road('6b a step up', 700, 40, (at, y) => ({ floors: cut(at, 700, y, [[372, 468]], 70), petals: [petal(at(420), y, 100)], hearts: [f(at(90), y)], flags: [f(at(200), y)] }));
  // 6c THE POND THAT LIFTS (a turn): narrower, open water, and the bloom throws him up onto a bank a hop could not climb onto from there
  pond('6c the pond that lifts', 320, 170, easy);
  road('6d the high bank', 640, 95, (at, y) => {
    m.ponds[1].far = y;
    m.hops.push(at(270));
    return { floors: cut(at, 640, y, [[440, 520]], 70), props: [prop('cup', at(270), y)], petals: [petal(at(110), y), petal(at(270), y, 116), petal(at(480), y, 100)] };
  });
  road('6d and up', 560, 65, (at, y) => ({ floors: cut(at, 560, y, [[312, 402]], 70), petals: [petal(at(357), y, 100)], flags: [f(at(130), y)] }));

  // 7 THE POLITE TROLLEY: its stretch short enough that an upright screen holds it whole from the bark he waits on (home included): a
  //   child who waits always sees it. Easy leaves more bark at each end
  const trolley = (x0: number, floor: number, id: string) => {
    const t = { x0: x0 + (easy ? 6 : 0), x1: x0 + 300 - (easy ? 6 : 0), floor, id };
    m.trolleys.push({ x0: t.x0, x1: t.x1, y: floor });
    return [t];
  };
  // (two roads: the bank he stands on goes on as boughs over the trolley's head, a short hop; or down onto the trolley's own road)
  road('7 the trolley, and the boughs over it', 1560, -205, (at, y) => {
    const top = y - 205;
    m.over = [at(85), at(1100), top];
    return {
      floors: [...cut(at, 1560, y, [[1410, 1508]], 70), bough(at(85), at(420), top), bough(at(565), at(810), top), bough(at(955), at(1100), top)],
      trolleys: trolley(at(480), y, 'flat'),
      petals: [petal(at(250), y), petal(at(1010), y), petal(at(42), top, 90), petal(at(300), top), petal(at(492), top, 100), petal(at(690), top), petal(at(882), top, 100), petal(at(1459), y, 100)],
      shyOrchids: shy([at(1180), y]), flags: [f(at(1330), y)],
    };
  });
  // (its bark ends in a gap)
  road('7b two of them, the first', 940, -30, (at, y) => ({
    floors: cut(at, 940, y, [[842, 940]], 70),
    trolleys: trolley(at(300), y, 'two'),
    says: [{ x: at(-60), text: LINES_51.two, story: 'Dot' }],
    petals: [petal(at(110), y), petal(at(453), y, 156), petal(at(862), y, 100)],
  }));
  // (its bark ends in a drop with a bough that gives in the middle of it)
  road('7c two of them, the second', 1120, -30, (at, y) => {
    m.drops.push({ x0: at(785), x1: at(1070), y });
    m.crumbles.push([at(855), at(1000), y]);
    return {
      floors: [ground(at(0), at(785), y), ...under(at(785), at(1070), y), ground(at(1070), at(1120), y), crumbly(at(855), at(1000), y)],
      trolleys: trolley(at(300), y, 'three'), flags: [f(at(110), y)],
      petals: [petal(at(170), y), ...arc(at(453), y, 150).map((q) => ({ ...q, floor: q.floor - 40 })), petal(at(927), y)],
    };
  });
  road('7d to the last tree', 560, 45, (at, y) => ({
    floors: cut(at, 560, y, [[250, 346]], 70),
    petals: [petal(at(298), y, 100), petal(at(536), y, 170), petal(at(536), y, 400)],
    climbs: [{ x: at(536), top: y - 540, bottom: y }],
    flags: [f(at(130), y)],
  }));

  // 8 THE STAIRS OF EVENING: up the last tree, and down, bark step after bark step, no two the same length
  const stair = (name: string, len: number, down: number, make?: (at: At, y: number) => Partial<Beat>) => {
    road(name, len, -down, make);
    m.stairs.push({ x: beats[beats.length - 1].x0, y: beats[beats.length - 1].floors![0].y });
  };
  road('8 the top of the evening', 540, 540, (at, y) => {
    m.evening = { x: at(0), y };
    return { floors: cut(at, 540, y, [[253, 361]], 70), petals: [petal(at(307), y, 100)], flags: [f(at(130), y)] };
  });
  stair('8 stair one', 400, 30, (at, y) => ({ floors: cut(at, 400, y, [[298, 400]], 70), shyOrchids: shy([at(150), y]), petals: [petal(at(320), y, 90)] }));
  stair('8 stair two', 580, 28, (at, y) => { m.hops.push(at(250)); return { floors: cut(at, 580, y, [[480, 580]], 70), props: [prop('cup', at(250), y)], petals: [petal(at(250), y, 116), petal(at(497), y, 90)] }; });
  stair('8 stair three', 340, 32, (at, y) => {
    m.dusk = at(60);
    return { firefly: { x: m.dusk, when: 'light:dusk' }, says: [{ x: at(130), text: LINES_51.light, story: 'Pokey' }], shyOrchids: shy([at(210), y]), petals: [petal(at(130), y)] };
  });
  // (a soft landing over a real drop)
  stair('8 stair four', 540, 30, (at, y) => { m.hops.push(at(350)); return { floors: cut(at, 540, y, [[166, 264]]), props: [prop('rug', at(350), y)], petals: [petal(at(215), y, 105), petal(at(350), y, 100), petal(at(480), y)], flags: [f(at(60), y)] }; });
  // (a bough across, then one that gives)
  stair('8 the boughs across', 620, 32, (at, y) => {
    m.drops.push({ x0: at(100), x1: at(570), y });
    m.crumbles.push([at(376), at(506), y]);
    return { floors: [ground(at(0), at(100), y), ...under(at(100), at(570), y), ground(at(570), at(620), y), bough(at(166), at(310), y), crumbly(at(376), at(506), y)], petals: [petal(at(148), y, 90), petal(at(255), y), petal(at(445), y)] };
  });
  stair('8 stair five', 420, 30, (at, y) => ({ says: [{ x: at(160), text: LINES_51.lightDot, story: 'Dot' }], shyOrchids: shy([at(180), y], [at(310), y]), petals: [petal(at(245), y, 90)] }));
  stair('8 stair six', 640, 28, (at, y) => {
    m.hops.push(at(410), ...hard(at(535)));
    return { floors: cut(at, 640, y, [[160, 260]]), props: [prop('pot', at(410), y), ...hard(prop('cup', at(535), y))], petals: [petal(at(210), y, 100), petal(at(410), y, 116), petal(at(535), y, 116)], flags: [f(at(60), y)] };
  });
  stair('8 stair seven', 400, 32, (at, y) => ({ floors: cut(at, 400, y, [[211, 313]], 70), shyOrchids: shy([at(110), y]), petals: [petal(at(262), y, 100)] }));
  // THE BRAVE WAY: boughs that give, up over the drop, to the third stump on its own bough over the road; the road goes on under it
  stair('8 one sparkle more', 1240, 28, (at, y) => {
    const top = y - 210;
    m.stumps.dusk = { x: at(985), y: top };
    m.brave = [at(330), at(1040)];
    const step = easy ? bough : crumbly;
    return {
      floors: [...cut(at, 1240, y, [[461, 559], [850, 948]]), step(at(330), at(425), y - 70), step(at(510), at(605), y - 140), bough(at(700), at(1040), top)],
      stumps: [{ x: m.stumps.dusk.x, floor: top, id: 'dusk' }],
      petals: [petal(at(377), y - 70), petal(at(557), y - 140), ...ring(m.stumps.dusk.x, top).slice(1)],
      flags: [f(at(120), y)],
    };
  });

  // 9 THE LAST POND, the crux: everything he has met, one after the other, open water under all of it. The flag; a bloom; the trolley on
  //   its island; a drop (too high to hop back up) onto two boughs that give; a pier with a moss bed on it; the last leap
  stair('9 the last bank', 400, 30, (at, y) => ({ shyOrchids: shy([at(170), y]), petals: [petal(at(230), y)], flags: [f(at(290), y)] }));
  m.crux = [c.x, 0];
  pond('9 the last pond', 340, 175, easy);
  road('9 the island', 670, 0, (at, y) => ({ trolleys: trolley(at(185), y, 'last'), shyOrchids: shy([at(630), y]), petals: [petal(at(335), y, 156)] }));
  // (18 px kinder at the pier: the kid bot, leaping from the middle of the second bough, came down 19 short of it; and between the boughs; 12-22)
  road('9 the boughs that give', 542, -225, (at, y) => {
    m.drops.push({ x0: at(0), x1: at(542), y });
    m.crumbles.push([at(115), at(253), y], [at(322), at(458), y]);
    return { floors: [...under(at(0), at(542), y), crumbly(at(115), at(253), y), crumbly(at(322), at(458), y)], petals: [petal(at(185), y), petal(at(388), y)] };
  });
  road('9 the pier', 480, 0, (at, y) => {
    m.pier = { x: at(170), y };
    return { floors: cut(at, 480, y, [[378, 480]]), softBeds: [{ kind: 'mossBed', x: m.pier.x, floor: y }], shyOrchids: shy([at(300), y]), petals: [petal(at(400), y, 100)] };
  });
  m.crux[1] = c.x;

  // 10 THE SET TABLE: a broad stump (a bark block: the art lane paints it), the table before him
  road('10 the last stairs', 620, -35, (at, y) => {
    m.stairs.push({ x: at(0), y }, { x: at(428), y: y + 35 });
    return {
      floors: [ground(at(0), at(330), y), ...freeGap(at(330), at(428), y, 35), ground(at(428), at(620), y + 35)],
      shyOrchids: shy([at(190), y], [at(510), y + 35]), petals: [petal(at(130), y), petal(at(379), y, 90)], flags: [f(at(60), y)],
    };
  });
  road('10 the set table', 1500, -35, (at, y) => {
    m.end = [at(520), at(880), y - 55];
    m.exit = { x: at(768), y: y - 55 };
    // (180 past the shrine: clear of the shrine's own lantern, its card clear of the shrine's own words, and both on an upright screen from where he touches it)
    m.table = { x: at(948), y };
    return {
      floors: [ground(at(0), at(130), y), ...freeGap(at(130), at(226), y, 40), ground(at(226), at(520), y), ground(at(520), at(880), y - 55), ground(at(880), at(1500), y)],
      tables: [{ x: m.table.x, floor: y, card: CARD_51 }],
      says: [{ x: m.exit.x - 1330, text: LINES_51.end, story: 'Pokey' }, { x: m.exit.x - 330, text: LINES_51.endDot, story: 'Dot' }],
      petals: [petal(at(178), y, 90), petal(at(400), y)],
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
