/**
 * 5-1 "Don't Sit" (World 5's first stage; the lead's plan, reference/design/v2/w5-plan.md "5-1 Arrival", his GO of 12-22, and HARDER.txt of
 * the same day): the whole level, hand-made. One idea: "bark is safe, soft puts him to sleep, and standing still finds secrets." The
 * gentlest of the nine, and harder as it goes: never more than 700 px from one jump that can miss to the next (two rests are named: the
 * glide-in, and the climb of the last tree). A miss is free for two thirds of the way
 * (a pool: a splash, back on the bark; only the pond that lifts is open water), and costs a heart from the third trolley on, back on the
 * ledge he left (the lead, 12-22: the child of the testers' numbers loses 6 or fewer); on Easy a fall loses nothing. No jump needs a second jump. Left to right:
 *
 *   1 THE GLIDE IN       he glides in onto bare bark; Dot's rule. Nothing to do on the first screen but land
 *   2 THE FIRST TREE     three roots up to Meeca's carving (DON'T SIT, as the player cut it), read from the root over it; then down into
 *                        the orchids, which shut one after another as he passes, or up over them along boughs with petals
 *   3 SMALL HOPS         a bough that gives, bark under it; a plank beside a moss bed; three boughs at three heights; two that give; the
 *                        rolled rug, a soft landing; a bark bridge over a long bed of moss
 *   4 STAND TO FIND      the bare stump with its sparkle, on the road; a second one on a ledge up a vine; then up the old tree and along
 *                        its bough, where one that gives hangs over a pool; two islands in the water
 *   5 THE SOFT BED       two roads: boughs over a hollow, the middle one gives right over the bolster; or down beside it and out
 *   6 THE POND           boughs down to the water; a bounce bloom over the teaching pool; one that throws him to a high road of boughs; one
 *                        over open water, up onto a higher bank
 *   7 THE POLITE TROLLEY the first on the only road (hop it or wait); two roads at the second, past it or along the boughs over its head;
 *                        the third's bark ends in a real drop with a bough that gives in it. Each stretch is on an upright screen whole
 *   8 STAIRS OF EVENING  up the last tree, and down bark step after bark step, a drop on most; the light turns to dusk and the firefly
 *                        comes once; THE BRAVE WAY: boughs that give, up over the drop, to the third stump
 *   9 THE LAST POND      the crux: the flag, a bloom over open water, the trolley on its island, a drop onto two boughs that give, a pier
 *                        with a moss bed on it, the last leap
 *  10 THE SET TABLE      two easy hops; a broad stump before the table and its card: he ends standing on it (5-2 opens there)
 *
 * Every piece is ENG-W5A/W5B's, FROZEN (w5Kit.ts, w5Play.ts; the rows' faults functions in lay.ts throw on a bad placement). A soft bed is
 * solid down to the world's bed, so it is never laid on a bough over the road (it would wall the road): the hollow is under the bough.
 *
 * Easy (never harder in any number): the same asks, every gap narrower and every bough wider by EASY_51 at each end; a fall loses nothing;
 * the brave way's boughs hold; a hop fewer where props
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
/** Easy's landings are this much wider at each end of a bough and each lip of a gap (px) */
export const EASY_51 = 9;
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
  dip: [number, number, number]; moss: Pt; /** the long moss under the bridge, and the high road off the bloom */ under: [number, number, number]; high: [number, number, number]; hollow: [number, number, number]; bed: Pt; ponds: Array<{ x0: number; x1: number; y: number; far: number; free: boolean }>;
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
    c = { x: x1, y: floors.find((q) => !q.thin && q.x1 === x1)?.y ?? y };
  };
  /** a free gap: a pool under it (a splash, back on the bark at `back`, nothing lost), on both settings */
  const pools: NonNullable<Beat['softWater']> = [];
  const free = (x0: number, x1: number, y: number, back = x0 - 110): Floor[] => { m.dips.push([x0, x1]); pools.push({ x0, x1, back: { x: back, floor: y } }); return []; };
  /** a real drop: open water (one heart on Normal and back on the ledge he left; on Easy only the way back) */
  const drop = (x0: number, x1: number, y: number): Floor[] => { m.drops.push({ x0, x1, y }); return []; };
  /** Easy's wider landings: a bough reaches further, a gap in the ground is narrower */
  const e = easy ? EASY_51 : 0;
  const shelf = (x0: number, x1: number, y: number) => bough(x0 - e, x1 + e, y);
  const gives = (x0: number, x1: number, y: number) => { m.crumbles.push([x0 - e, x1 + e, y]); return crumbly(x0 - e, x1 + e, y); };
  /** a stretch's ground with gaps in it, at offsets from its start: each a real drop, or a free one */
  const cut = (at: (dx: number) => number, len: number, y: number, gaps: Array<[number, number]>, kind: typeof free | typeof drop = drop): Floor[] => {
    const out: Floor[] = [];
    let a = 0;
    for (const [g0, g1] of gaps) {
      const b0 = g0 + e, b1 = g1 === len ? len : g1 - e;
      out.push(ground(at(a), at(b0), y), ...kind(at(b0), at(b1), y));
      a = b1;
    }
    if (a < len) out.push(ground(at(a), at(len), y));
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
    return {
      floors: [ground(at(0), at(258), y), ...free(at(258), at(348), y), ground(at(348), at(590), y - 45), ...free(at(590), at(680), y - 45), ground(at(680), at(1000), y - 90)],
      petals: [petal(at(115), y), petal(at(303), y - 45, 90), petal(at(635), y - 90, 90), petal(at(900), y - 90)], flags: [f(at(780), y - 90)],
    };
  });
  // (and three boughs at three heights, over water)
  road('2 three boughs up', 720, 0, (at, y) => ({
    floors: [ground(at(0), at(150), y), ...free(at(150), at(580), y), shelf(at(225), at(335), y - 50), shelf(at(405), at(512), y - 100), ground(at(580), at(720), y - 85)],
    petals: [petal(at(280), y - 50), petal(at(458), y - 100), petal(at(650), y - 85)], flags: [f(at(90), y)],
  }));
  road('2 the first tree', 520, -45, (at, y) => {
    m.tree = { x: at(180), y };
    m.read = { x: at(-70), y: y - 45 };
    return {
      floors: cut(at, 520, y, [[357, 455]], free),
      carvings: [{ x: m.tree.x, floor: y, warn: 'sit' }],
      // (its line just past the letters: late enough that no save loses it, a first-gap lesson cuts Dot's opening on a new one; 12-22)
      says: [{ x: at(190), text: LINES_51.tree, story: 'Pokey' }],
      petals: [petal(at(407), y, 100)],
    };
  });
  // (the high road goes straight on from the tree's own ground; the low one is a drop he cannot hop back up, so nobody dithers between
  //  them. The first orchid far enough on that the two lines before its own have been read: the page plays, 12-22)
  road('2b the orchids, and the boughs over them', 1260, -175, (at, y) => {
    const top = y - 168;
    return {
      floors: [...cut(at, 1260, y, [[491, 589], [1060, 1158]], free), shelf(at(70), at(430), top), shelf(at(515), at(780), top), shelf(at(870), at(1150), top)],
      shyOrchids: shy([at(1000), y], [at(1220), y]),
      says: [{ x: at(950), text: LINES_51.shy, story: 'Dot' }],
      petals: [petal(at(200), top), petal(at(472), top, 90), petal(at(650), top), petal(at(990), top), petal(at(740), y)],
      flags: [f(at(330), y)],
    };
  });
  // (the last one on its own, a step further down: the joke, it pops open again just behind his back)
  road('2c the last orchid', 500, -30, (at, y) => ({ floors: cut(at, 500, y, [[300, 398]], free), shyOrchids: shy([at(200), y]).map((o) => ({ ...o, opens: 60 })), petals: [petal(at(349), y, 100)], flags: [f(at(445), y)] }));
  // (the first crumbling bough, its dip under it: free)
  road('2d a bough that gives', 560, 45, (at, y) => {
    m.dips.push([at(85), at(445)]);
    return { floors: [ground(at(0), at(85), y), ground(at(85), at(445), y + 80), ground(at(445), at(560), y), gives(at(170), at(360), y)], petals: [petal(at(265), y), petal(at(510), y)] };
  });
  // 3 SMALL HOPS: the plank over the dip (a hop to it; under it bark, a moss bed, and a step out)
  road('3a the plank over the dip', 560, 40, (at, y) => {
    const low = y + 162;
    m.dip = [at(80), at(450), low];
    m.moss = { x: at(296), y: low };
    return {
      floors: [ground(at(0), at(80), y), ...free(at(80), at(175), y), ground(at(175), at(420), low), shelf(at(175), at(378), y), ground(at(420), at(475), low - 38), ground(at(475), at(560), low - 75)],
      softBeds: [{ kind: 'mossBed', x: m.moss.x, floor: low }],
      petals: [petal(at(128), y, 90), petal(at(280), y), petal(at(492), y, 90)],
    };
  });
  // 3b THE WAY UP: three boughs at three heights over a pool; then two that give, and a pot at the foot of a terrace: hop onto it, and up
  /** the prop's middle when its hard top meets the wall at x (the cup as it lies, the pot turned round: w5Kit.ts propSpan) */
  const foot = (kind: HopPropKind, wall: number) => Math.floor(wall - HOP_PROP[kind].w / 2) - 1;
  // (two that give, one after the other, the dip still under them)
  road('3b the terrace', 640, 87, (at, y) => {
    const x = foot('pot', at(640));
    m.steps.push(x);
    m.dips.push([at(110), at(480)]);
    return {
      floors: [ground(at(0), at(110), y), ground(at(110), at(480), y + 80), ground(at(480), at(640), y), gives(at(190), at(280), y), gives(at(355), at(440), y)],
      props: [prop('pot', x, y, true)], petals: [petal(at(235), y), petal(at(397), y), petal(x, y, 92)],
    };
  });
  // (the rug lies where the leap comes down: the first soft landing, so he keeps walking)
  road('3c the rolled rug', 820, 85, (at, y) => {
    m.rug = { x: at(530), y };
    return { floors: cut(at, 820, y, [[350, 448]], free), props: [prop('rug', m.rug.x, y)], petals: [petal(at(200), y), petal(at(400), y, 105), petal(m.rug.x, y, 100), petal(at(690), y)], flags: [f(at(90), y)] };
  });
  // (two roads: along the bark bridge, a hop to it and a hop off; or down onto the long moss under it, and out by two steps)
  road('3d the moss under the bridge', 1000, -45, (at, y) => {
    const low = y + 196;
    m.under = [at(160), at(760), low];
    m.dips.push([at(400), at(485)], [at(730), at(870)]);
    return {
      floors: [ground(at(0), at(80), y), ...free(at(80), at(160), y), ground(at(160), at(440), low), ...free(at(440), at(525), low, at(414)), ground(at(525), at(760), low), ground(at(760), at(815), low - 65), ground(at(815), at(870), low - 130), ground(at(870), at(1000), y), shelf(at(160), at(400), y), shelf(at(485), at(730), y), /* (a step back up from the moss, halfway: narrow, so the hop over it can still miss) */ bough(at(436), at(480), y + 98)],
      softBeds: [{ kind: 'mossBed', x: at(278), floor: low, take: 'A' }, { kind: 'mossBed', x: at(641), floor: low, take: 'A' }],
      flags: [f(at(930), y)], petals: [petal(at(290), y), petal(at(442), y, 100), petal(at(610), y), petal(at(482), low, 100)],
    };
  });

  // 4 STAND TO FIND: on the road, on bark
  road('4 stand to find', 860, 0, (at, y) => {
    m.stumps.road = { x: at(620), y };
    return { floors: cut(at, 860, y, [[300, 398]], free), stumps: [{ x: m.stumps.road.x, floor: y, id: 'road' }], petals: [...ring(m.stumps.road.x, y)] };
  });
  // 4b UP THE VINE: a ledge over the road, the second stump on it (off the road)
  road('4b up the vine', 1120, 100, (at, y) => {
    const top = y - 290;
    m.stumps.vine = { x: at(860), y: top };
    return {
      floors: [...cut(at, 1120, y, [[160, 258], [940, 1024]], free), shelf(at(660), at(1040), top)],
      climbs: [{ x: at(636), top, bottom: y }],
      stumps: [{ x: m.stumps.vine.x, floor: top, id: 'vine' }],
      shyOrchids: shy([at(330), y]), flags: [f(at(60), y)],
      petals: [petal(at(209), y, 100), ...ring(m.stumps.vine.x, top)],
    };
  });
  // 4c THE OLD TREE: the road itself goes up a vine, along the tree's bough and down again
  road('4c the old tree', 860, -50, (at, y) => {
    m.hops.push(at(270));
    return {
      floors: cut(at, 860, y, [[540, 636]], free),
      props: [prop('cup', at(270), y)], climbs: [{ x: at(836), top: y - 320, bottom: y }], flags: [f(at(120), y)],
      petals: [petal(at(270), y, 116), petal(at(588), y, 100), petal(at(836), y, 150), petal(at(836), y, 260)],
    };
  });
  // (one that gives, bark under it, an orchid shutting on either lip: over water the slow child stood looking till it went, 8 times over)
  road('4d along the bough', 760, 320, (at, y) => {
    m.old = { x: at(0), y };
    m.dips.push([at(260), at(530)]);
    return {
      floors: [ground(at(0), at(260), y), ground(at(260), at(530), y + 75), ground(at(530), at(760), y), gives(at(330), at(460), y)],
      shyOrchids: shy([at(200), y], [at(590), y]), petals: [petal(at(395), y), petal(at(680), y)], flags: [f(at(110), y)],
    };
  });
  // (a stretch of water with two islands in it, one low and broad, one a narrow stump of bark)
  road('4d the two islands', 800, -45, (at, y) => ({
    floors: [ground(at(0), at(200), y), ...free(at(200), at(288), y), ground(at(288), at(460), y + 22), ...free(at(460), at(545), y + 22, at(374)), ground(at(545), at(640), y - 12), ...free(at(640), at(728), y - 12, at(592)), ground(at(728), at(800), y)],
    petals: [petal(at(374), y + 22), petal(at(592), y - 12), petal(at(684), y - 12, 90)],
  }));

  // 5 THE SOFT BED, beside the way: the road is a bough over the hollow, its middle a bough that gives, right over the bolster. The
  //   hollow's landing (under the gap) is bark, the bolster past it, and two steps out at its far end
  road('5 the soft bed', 1950, -240, (at, y) => {
    const low = y + 190;
    m.hollow = [at(600), at(1090), low];
    m.bed = { x: at(870), y: low };
    return {
      floors: [...cut(at, 600, y, [[285, 369]], free), shelf(at(710), at(790), y), gives(at(860), at(975), y), shelf(at(1045), at(1130), y), ground(at(600), at(1090), low), ground(at(1090), at(1200), low - 65), ground(at(1200), at(1350), low - 130), ...cut((dx) => at(1350 + dx), 600, y, [[242, 338]], free)],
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
  road('6 the boughs down to the water', 700, -20, (at, y) => ({
    floors: [ground(at(0), at(120), y), ...free(at(120), at(580), y), shelf(at(195), at(300), y - 25), shelf(at(372), at(505), y + 40), ground(at(580), at(700), y + 70)],
    petals: [petal(at(248), y - 25), petal(at(438), y + 40), petal(at(640), y + 70)], flags: [f(at(60), y)],
  }));
  road('6 the bank', 480, -45, (at, y) => ({ shyOrchids: shy([at(150), y]), petals: [petal(at(260), y)], flags: [f(at(380), y)] }));
  pond('6 the pond', 380, 190, true);
  // (a bloom on the bark throws him up to a high road of boughs, petals along it; the low road is a gap and on)
  road('6b the bloom to the high road', 960, 40, (at, y) => {
    const top = y - 172;
    m.high = [at(330), at(660), top];
    return {
      floors: [...cut(at, 960, y, [[440, 536]], free), shelf(at(330), at(468), top), shelf(at(548), at(660), top)],
      blooms: [{ x: at(235), y: y - 58 }],
      petals: [petal(at(235), y, 170), petal(at(400), top), petal(at(604), top), petal(at(760), y)], hearts: [f(at(80), y)], flags: [f(at(130), y), f(at(850), y)],
    };
  });
  // 6c THE POND THAT LIFTS (a turn): narrower, open water, and the bloom throws him up onto a bank a hop could not climb onto from there
  pond('6c the pond that lifts', 320, 170, easy);
  road('6d the high bank', 640, 95, (at, y) => {
    m.ponds[1].far = y;
    m.hops.push(at(270));
    return { floors: cut(at, 640, y, [[440, 520]], free), props: [prop('cup', at(270), y)], petals: [petal(at(110), y), petal(at(270), y, 116), petal(at(480), y, 100)] };
  });

  // 7 THE POLITE TROLLEY: its stretch short enough that an upright screen holds it whole from the bark he waits on (home included): a
  //   child who waits always sees it. Easy leaves more bark at each end
  const trolley = (x0: number, floor: number, id: string) => {
    const t = { x0: x0 + (easy ? 6 : 0), x1: x0 + 300 - (easy ? 6 : 0), floor, id };
    m.trolleys.push({ x0: t.x0, x1: t.x1, y: floor });
    return [t];
  };
  // (the first on the only road there is, so its lesson is always met; then the next line has the time it needs)
  road('7 the trolley', 1240, -140, (at, y) => ({
    floors: cut(at, 1240, y, [[860, 958]], free),
    trolleys: trolley(at(330), y, 'flat'),
    petals: [petal(at(170), y), petal(at(483), y, 156), petal(at(909), y, 100)],
    shyOrchids: shy([at(790), y], [at(1080), y]), flags: [f(at(90), y), f(at(1190), y)],
  }));
  // (two roads: a step up onto the boughs over its head, or past it on its own road)
  road('7b two of them, the first, and the boughs over it', 1300, -30, (at, y) => {
    const top = y - 192;
    m.over = [at(110), at(890), top];
    return {
      floors: [...cut(at, 1300, y, [[1150, 1248]], free), shelf(at(110), at(215), y - 96), shelf(at(285), at(515), top), shelf(at(650), at(890), top)],
      trolleys: trolley(at(400), y, 'two'),
      petals: [petal(at(162), y - 96), petal(at(400), top), petal(at(582), top, 100), petal(at(770), top), petal(at(960), y), petal(at(1199), y, 100)],
    };
  });
  // (its bark ends in a drop with a bough that gives in the middle of it)
  road('7c two of them, the second', 1120, -30, (at, y) => {
    return {
      floors: [ground(at(0), at(785), y), ...drop(at(785), at(1070), y), ground(at(1070), at(1120), y), gives(at(855), at(1000), y)],
      trolleys: trolley(at(300), y, 'three'),
      // (here, not at the second: the trolley's lesson needs its whole reading time first, or it is cut and said twice; the page plays, 12-22)
      says: [{ x: at(40), text: LINES_51.two, story: 'Dot' }], flags: [f(at(110), y)],
      petals: [petal(at(170), y), ...arc(at(453), y, 150).map((q) => ({ ...q, floor: q.floor - 40 })), petal(at(927), y)],
    };
  });
  road('7d to the last tree', 560, 45, (at, y) => ({
    floors: cut(at, 560, y, [[282, 378]], free),
    petals: [petal(at(330), y, 100), petal(at(536), y, 170), petal(at(536), y, 400)],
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
    return { floors: cut(at, 540, y, [[253, 361]], free), petals: [petal(at(307), y, 100)], flags: [f(at(130), y)] };
  });
  stair('8 stair one', 400, 30, (at, y) => ({ floors: cut(at, 400, y, [[298, 400]], free), shyOrchids: shy([at(150), y]), petals: [petal(at(320), y, 90)] }));
  stair('8 stair two', 580, 28, (at, y) => { m.hops.push(at(250)); return { floors: cut(at, 580, y, [[480, 580]], free), props: [prop('cup', at(250), y)], petals: [petal(at(250), y, 116), petal(at(497), y, 90)] }; });
  stair('8 stair three', 340, 32, (at, y) => {
    m.dusk = at(60);
    return { firefly: { x: m.dusk, when: 'light:dusk' }, says: [{ x: at(130), text: LINES_51.light, story: 'Pokey' }], shyOrchids: shy([at(210), y]), petals: [petal(at(130), y)] };
  });
  // (a soft landing over a real drop)
  stair('8 stair four', 540, 30, (at, y) => { m.hops.push(at(350)); return { floors: cut(at, 540, y, [[166, 264]]), props: [prop('rug', at(350), y)], petals: [petal(at(215), y, 105), petal(at(350), y, 100), petal(at(480), y)], flags: [f(at(60), y)] }; });
  // (a bough across, then one that gives)
  stair('8 the boughs across', 620, 32, (at, y) => {
    return { floors: [ground(at(0), at(100), y), ...drop(at(100), at(570), y), ground(at(570), at(620), y), shelf(at(166), at(310), y), gives(at(376), at(506), y)], petals: [petal(at(148), y, 90), petal(at(255), y), petal(at(445), y)] };
  });
  stair('8 stair five', 420, 30, (at, y) => ({ says: [{ x: at(160), text: LINES_51.lightDot, story: 'Dot' }], shyOrchids: shy([at(180), y], [at(310), y]), petals: [petal(at(245), y, 90)] }));
  stair('8 stair six', 640, 28, (at, y) => {
    m.hops.push(at(410), ...hard(at(535)));
    return { floors: cut(at, 640, y, [[160, 260]]), props: [prop('pot', at(410), y), ...hard(prop('cup', at(535), y))], petals: [petal(at(210), y, 100), petal(at(410), y, 116), petal(at(535), y, 116)], flags: [f(at(60), y)] };
  });
  stair('8 stair seven', 400, 32, (at, y) => ({ floors: cut(at, 400, y, [[211, 313]], free), shyOrchids: shy([at(110), y]), petals: [petal(at(262), y, 100)] }));
  // THE BRAVE WAY: boughs that give, up over the drop, to the third stump on its own bough over the road; the road goes on under it
  stair('8 one sparkle more', 1240, 28, (at, y) => {
    const top = y - 210;
    m.stumps.dusk = { x: at(985), y: top };
    m.brave = [at(330), at(1040)];
    const step = easy ? shelf : gives;
    return {
      floors: [...cut(at, 1240, y, [[461, 559], [850, 948]]), step(at(330), at(425), y - 70), step(at(510), at(605), y - 140), shelf(at(700), at(1040), top)],
      stumps: [{ x: m.stumps.dusk.x, floor: top, id: 'dusk' }],
      petals: [petal(at(377), y - 70), petal(at(557), y - 140), ...ring(m.stumps.dusk.x, top).slice(1)],
      flags: [f(at(120), y)],
    };
  });

  // 9 THE LAST POND, the crux: everything he has met, one after the other, open water under all of it. The flag; a bloom; the trolley on
  //   its island; a drop (too high to hop back up) onto two boughs that give; a pier with a moss bed on it; the last leap
  stair('9 the last bank', 390, 30, (at, y) => ({ shyOrchids: shy([at(170), y]), petals: [petal(at(230), y)], flags: [f(at(290), y)] }));
  m.crux = [c.x, 0];
  pond('9 the last pond', 340, 175, easy);
  road('9 the island', 670, 0, (at, y) => ({ trolleys: trolley(at(185), y, 'last'), shyOrchids: shy([at(630), y]), petals: [petal(at(335), y, 156)] }));
  // (18 px kinder at the pier: the kid bot, leaping from the middle of the second bough, came down 19 short of it; and between the boughs; 12-22)
  road('9 the boughs that give', 542, -225, (at, y) => {
    return { floors: [...drop(at(0), at(542), y), gives(at(115), at(266), y), gives(at(322), at(470), y)], petals: [petal(at(185), y), petal(at(388), y)] };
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
      floors: [ground(at(0), at(330), y), ...free(at(330), at(428), y), ground(at(428), at(620), y + 35)],
      shyOrchids: shy([at(190), y], [at(510), y + 35]), petals: [petal(at(130), y), petal(at(379), y, 90)], flags: [f(at(60), y)],
    };
  });
  road('10 the set table', 1500, -35, (at, y) => {
    m.end = [at(520), at(880), y - 55];
    m.exit = { x: at(768), y: y - 55 };
    // (180 past the shrine: clear of the shrine's own lantern, its card clear of the shrine's own words, and both on an upright screen from where he touches it)
    m.table = { x: at(948), y };
    return {
      floors: [ground(at(0), at(130), y), ...free(at(130), at(226), y), ground(at(226), at(520), y), ground(at(520), at(880), y - 55), ground(at(880), at(1500), y)],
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
