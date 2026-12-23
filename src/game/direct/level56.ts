/**
 * 5-6 "No Tea, Thank You" (World 5; the lead's page reference/handoffs/briefs-1222/direct-56.txt): the whole level, hand-made. One idea: "Creep
 * under the tablecloth, and Dot does the rude bits." A hushed hall, a very polite butler who is always a beat late, a hummingbird with no
 * manners. The first third is safe; from the first ride on, a fall and a hot pour cost.
 *
 *   1 THE CARVING        NO TEA. BE RUDE. M., read from the step over it (story rest 1); the first hop
 *   2 THE BROKEN BOUGH   the first hops, over a dip
 *   2b THE FIRST CLOTH   duck and creep, or hop its soft top
 *   4 THE FIRST TUG      a drawer with a ribbon: the step up a ledge no jump reaches
 *   5 IN THE WAY         a butler with a cup on a broken bough: hop him, let him take the hint, or slip by in the hollow under his feet
 *   5a THE POUR          a long cloth and a butler over it who pours at the bump, a beat late; Dot's pin at its far end
 *   5b THE FIRST DASH    two tables apart, one butler over both: under one he is safe, between them he is not
 *   6 THE CLOTH OFF      the bare table is the step; and from here a miss COSTS (HARDER.txt): the ride over open water, the broken boughs,
 *                        6e the same dash longer, with hot tea
 *   7 TEA FOR THE FLOWER the cloth is his hiding place, the wilted flower one step outside it: peek out, duck back, and the pour that chased
 *                        him falls on the flower; it stands and tosses him up the ledge. 7b a second ride and the last boughs, all crumbling; 7c the same with hot tea
 *   8 THE LONG ROOM      the crux, its flag at the door: two tables, two butlers out of step, and the drawer to pull between their pours. THE BRAVE
 *                        WAY is over the tops, where they pour true: petals and a heart
 *   9 HIS NAME           the last table, a pot tagged for him (story rest 2), and the last butler, who bows
 *
 * The butlers' rooms are the lowest ground (Y56.low, 180 over the world's foot: at the toys' 250 the butler passed behind the HUD's plank on a
 * sideways phone). A ledge that NEEDS the drawer or the flower is over 211 px up: past a double jump and its hoist. A ride's gap is past his
 * best flight (NEED.ride). Every piece is ENG-W5B/W5G's, FROZEN.
 *
 * Easy (never harder in any number): shorter creeps and dashes, narrower gaps, a pool under every water, a heart by every flag; the pieces' own Easy does the
 * rest (one pour for a flower, Dot goes by herself, the slower pours).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { HopPropKind } from '../w5Kit.ts';
import { RUDE_LINES, rudeMoment } from '../w5Rude.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import type { Limb } from '../limbLine.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_56 = {
  tree: 'say.5-6.tree', treeDot: 'say.5-6.tree.dot', tea: 'say.5-6.tea', teaPokey: 'say.5-6.tea.pokey', teaDot: 'say.5-6.tea.dot', pull: 'say.5-6.pull',
  flower: 'say.5-6.flower', flowerDot: 'say.5-6.flower.dot', tag: 'say.5-6.tag', no: 'say.5-6.no', noDot: 'say.5-6.no.dot', hot: 'say.5-6.hot',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-6: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
/** the cloth's and the pour's lessons are the pieces' own words (RUDE_LINES), laid here as the level's lines: as plain tips they lose their turn (Dot may start
 *  only two in any 30 s, dotGuide.ts TIPS_BUSY), and the level is about both. The same id, so each is still said once */
export const LINES_56 = Object.fromEntries(Object.entries(LINE_IDS_56).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_56, string>;
export const TAG_56 = 'Mr. Pokey';

export const Y56 = { low: 1150, water: 1200, height: 1330, bough: 205, close: 175, bank: 1110 } as const;
/** (`over`: the ledge past the table he climbs over, 9: lower, so a child's double jump clears it from the ground too; never at a table with a ribbon, where he then
 *  leaps on past it and Dot never pulls: seen on the page, 12-23, "Sorry! Not sorry." was never said.) A ledge only a drawer reaches, a bare table's (a little lower: a good double jump gets there from the road too, so nobody is stuck past a table), a ledge only the flower reaches; the first ride's gap, which only the trolley
 *  crosses (ENG-W5G measured his best flight at 620 px, 680 on Easy: directLevel56.test.ts flies it again), and the second's, a bold leap or a patient ride (px) */
export const NEED = { tug: 217, table: 172, over: 150, flower: 220, ride: 720 } as const;
/** a table's road: before its cloth, and past it to the ledge (px) */
const TABLE = { in: 380, out: 132 } as const;
/** HOT TEA, from the second third on: a pour that catches him in the open costs a heart on Normal (on Easy he only sits); under a cloth never */
const HOT = { hot: true } as const;
/** THE DRY STRIP (the lead, 12-23): of two butlers side by side, the one's spout never comes nearer to the other's than this (px, the ends of their ways): room for Pokey to
 *  stand between them, and a step, with neither pouring on him. It was 60 at the last two: he stopped for the right one and the left one poured on his head */
export const DRY = 124;
/** the crux's second butler starts this far into his count (s), so the two pour out of step: measured (reference/qa-reports/DIRECT-56/tools/window56.ts) */
const CRUX_START = 1.25;
/** and in the last beat: how far the second of the last two butlers is ahead (s) */
const END_START = 0.4;
const PETAL = 34;
/** a petal over a laid table (px over the road): clear of the cloth and its cups, on the bold road; never half behind the hem */
const TOP = 135;
type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x, floor: floor - (up - PETAL), n: 1 });
const arc = (x: number, floor: number, half = 85, top = 116): Row[] => [petal(x - half, floor, 66), petal(x, floor, top), petal(x + half, floor, 66)];
const ring = (x: number, floor: number): Row[] => [petal(x - 92, floor, 66), petal(x - 48, floor, 138), petal(x + 48, floor, 138), petal(x + 92, floor, 66)];
/** Easy's heart by each flag: the nearest spot to it that is on its own floor (`end`) and clear of every petal */
const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>, petals: readonly Row[], end: number) => flags.map((q) => {
  const at = [60, -60, 50, -50, 80, -80, 100, -100].find((d) => q.x + d < end - 25 && petals.every((p) => Math.abs(p.x - q.x - d) >= 50));
  if (at === undefined) throw new Error(`5-6: no room for a heart by the flag at ${q.x}`);
  return { x: q.x + at, floor: q.floor };
});

export interface Marks56 {
  read: Pt; tree: Pt; cloths: Array<{ x0: number; x1: number; y: number; id: string }>; pourers: Array<{ x0: number; x1: number; y: number }>;
  drawers: Pt[]; cups: Pt[]; boughs: Array<[number, number]>; /** the second run of them, in the last third */ last: Array<[number, number]>; gaps: Array<[number, number]>; crux: [number, number]; /** the hardest place, the last two butlers */ end: [number, number]; rides: Array<{ x0: number; x1: number; y: number }>; flowers: Pt[]; pin: Pt; pot: Pt; exit: Pt;
  under: [number, number, number]; two: Array<[number, number]>; hops: number[]; flags: Pt[]; at: Array<{ name: string; x: number; y: number }>;
}
export function build56(s: Setting): { layout: DirectLayout; marks: Marks56 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { cloths: [], pourers: [], drawers: [], cups: [], rides: [], flowers: [], two: [], hops: [], at: [], gaps: [] } as unknown as Marks56;
  let c: Pt = { x: 0, y: 905 };
  /** THE LIGHT'S THREE STRETCHES (the lead, 12-23), each changing at a flag: the forest at tea; a clearing, from the bank after the broken boughs; the forest again and dusk, from
   *  the flag before the fallen trunk */
  let clearing = 0, late = 0;
  type At = (dx: number) => number;
  /** one stretch of road, `len` long, its floor at `y`, its things at offsets from its start */
  const road = (name: string, len: number, y: number, make: (at: At, y: number) => Partial<Beat> = () => ({})) => {
    const x0 = c.x, x1 = c.x + len;
    const b = make((dx) => x0 + dx, y);
    const floors = b.floors ?? [ground(x0, x1, y)];
    beats.push({ name, x0, x1, ...b, floors, hearts: [...(b.hearts ?? []), ...(easy ? heartsBy(b.flags ?? [], b.petals ?? [], x1) : [])] });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y: floors.find((q) => !q.thin && q.x1 === x1)?.y ?? y };
  };
  const f = (x: number, floor: number) => ({ x, floor });
  /** a candle on a laid table (ENG-LIGHT): never on a cloth Dot pulls, nor where tea lands */
  const candle = (x: number, floor: number) => ({ kind: 'candle' as const, x, floor, up: 72 });
  const prop = (kind: HopPropKind, x: number, floor: number, flip?: true) => { m.hops.push(x); return { kind, x, floor, ...(flip ? { flip } : {}) }; };
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);
  /** the cloths are white, but for the hill's and the raft's (ENG-LIGHT's tint) */
  const TINT: Readonly<Record<string, 'rose' | 'honey'>> = { two: 'rose', flower2cloth: 'honey' };
  const cloth = (x0: number, x1: number, floor: number, id: string) => { m.cloths.push({ x0, x1, y: floor, id }); return { x0, x1, floor, id, /* (its lesson is the level's own line, once, at the first) */ told: true as const, ...(TINT[id] ? { tint: TINT[id] } : {}) }; };
  const pour = (x0: number, x1: number, floor: number, { up = Y56.bough, ...more }: { stands?: 'left' | 'right'; start?: number; hot?: true; /** his bough over the road (px) */ up?: number } = {}) => { m.pourers.push({ x0, x1, y: floor }); return { kind: 'pour' as const, x0, x1, floor, perch: floor - up, ...more }; };
  const cup = (x: number, floor: number, id: string, more: { bow?: true } = {}) => { m.cups.push({ x, y: floor }); return { kind: 'cup' as const, x, floor, id, ...more }; };
  /** THE RIDE, the only way over: `near` px of bank, the water, `far` px of bank. Normal: open water (its flag close before); Easy: a pool, back on the bank */
  const ride = (name: string, near: number, far: number, id: string, make: (at: At, y: number) => Partial<Beat>) => {
    const y = Y56.bank, x0 = c.x, g0 = x0 + near, g1 = g0 + NEED.ride, x1 = g1 + far;
    m.rides.push({ x0: g0, x1: g1, y });
    const b = make((dx) => x0 + dx, y);
    beats.push({
      name, x0, x1, ...b, floors: [ground(x0, g0, y), ground(g1, x1, y)], trolleys: [{ x0: g0 - 92, x1: g1 + 92, floor: y, rail: 'only', id }],
      ...(easy ? { softWater: [{ x0: g0, x1: g1, back: f(g0 - 240, y) }] } : {}), hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? [], x1) : [],
      petals: [...(b.petals ?? []), petal(g0 + NEED.ride * 0.25, y, 140), ...(b.butlers2 ? [] : [petal(g0 + NEED.ride * 0.5, y, 175)]), petal(g0 + NEED.ride * 0.75, y, 140)],
    });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y };
  };

  // 1 THE CARVING (story rest 1): read from the step over it; then the first hop, over a dip
  road('1 the way in', 320, 905);
  road('1 where he reads it', 250, 860, (at, y) => { m.read = { x: at(220), y }; return { says: [{ x: at(30), text: LINES_56.tree, story: 'Pokey' }], petals: [petal(at(90), y)] }; });
  road('1 the carving', 250, 950, (at, y) => { m.tree = { x: at(125), y }; return { /* (she answers him at once: this far on, his own card is just going; nearer, hers waits behind it over 600 px and is dropped) */ says: [{ x: at(830), text: LINES_56.treeDot, story: 'Dot' }], carvings: [{ x: at(125), floor: y, warn: 'tea' }], petals: [petal(at(215), y)] }; });
  road('1 the missing step', 560, 1005, (at, y) => (m.gaps.push([at(0), at(170)]), {
    floors: [ground(at(0), at(170), y + 80), ground(at(170), at(560), y)],
    flags: [f(at(290), y)], petals: [petal(at(85), y, 60), petal(at(220), y), petal(at(430), y)],
  }));
  // 2 THE BROKEN BOUGH over a dip: the first hops
  road('2 the broken bough over the dip', 1010, 1010, (at, y) => {
    // (a dip deep enough to matter: 168 under the bough)
    const low = 1178;
    m.two.push([at(0), at(910)]); m.gaps.push([at(0), at(100)], [at(330), at(450)], [at(640), at(780)]);
    return { floors: [ground(at(0), at(910), low), bough(at(100), at(330), y), bough(at(450), at(640), y - 25), bough(at(780), at(930), y), ground(at(910), at(1010), 1080)], props: [prop('cup', at(480), low)], petals: [petal(at(215), y), petal(at(390), y, 85), petal(at(545), y - 25), petal(at(710), y, 85), petal(at(300), low)] };
  });
  // 2b THE FIRST CLOTH, nothing over it; its lesson said well before it
  road('2b the first cloth', 860, 1055, (at, y) => ({ says: [{ x: at(10), text: RUDE_LINES.cloth, warn: true }], flags: [f(at(40), y)], cloths: [cloth(at(290), at(730), y, 'one')], petals: [petal(at(170), y), petal(at(430), y, TOP), petal(at(600), y, TOP), petal(at(810), y)] }));
  // 4 DOT'S FIRST TUG
  const drawer = (name: string, y: number, id: string, more: Partial<Beat> = {}) => road(name, 477, y, (at) => { m.drawers.push({ x: at(280), y }); return { ...more, tugs: [{ kind: 'drawer', x: at(280), floor: y, id }], petals: [petal(at(180), y), petal(at(360), y, 130), petal(at(445), y, 215)] }; });
  // ("Be rude. I'm not very good at that." at the carving; she answers when she is: the drawer is out, which is the only way up to the ledge it is laid on. By place, not by
  //  moment: a line on a moment goes once that place is off the screen, and the ribbon's lesson is still up. The last line the same, past the last butler)
  drawer('4 the first tug', 1105, 'drawer', { flags: [f(c.x + 60, 1105)] });
  // (`passX`: the cup butler's lesson comes in over it, a thing's first lesson before every other card, and it is not to come back once he is at the butler: it held
  //  the pour's lesson off till that was lost)
  road('4b up on the ledge', 230, 1105 - NEED.tug, (at, y) => ({ flags: [f(at(120), y)], petals: [petal(at(200), y)] }));
  // 5 IN THE WAY: on a bough; the hollow goes by under his feet
  road('5 the butler in the way', 1280, 800, (at, y) => {
    const low = y + 172;
    m.under = [at(180), at(1180), low]; m.two.push([at(265), at(1275)]); m.gaps.push([at(180), at(265)], [at(480), at(600)], [at(1055), at(1155)]);
    return {
      floors: [ground(at(0), at(180), y), bough(at(265), at(480), y), bough(at(600), at(1055), y), bough(at(1155), at(1275), y), ground(at(180), at(1180), low), ground(at(1180), at(1280), low - 90)],
      butlers2: [cup(at(860), y, 'cup')], softBeds: [{ kind: 'mossBed', x: at(700), floor: low }], props: [prop('cup', at(540), low)],
      petals: [petal(at(222), y, 80), petal(at(540), y, 85), petal(at(860), y, 140), petal(at(650), low, 80), petal(at(750), low, 80), petal(at(1105), y, 110)],
    };
  });
  /** THE HILL: `n` low steps up it and as many down its other side, each `w` long, from flat ground at `foot` (never lower than 28 px: the ground under a lower
   *  step is painted with a grass line at every one of them) */
  const HILL = { n: 3, w: 84, up: 32, foot: 1010 } as const, FLANK = (HILL.n - 1) * HILL.w;
  // 5a THE POURING BUTLER, over the second cloth: after the ribbon and the cup, and his lesson is the level's own line, laid just before the piece's own tip would come (700 px off), which Dot's two tips in 30 s would swallow
  road('5a down to the butler', 180, HILL.foot, (at, y) => ({ says: [{ x: at(easy ? 60 : 20), text: RUDE_LINES.pour, story: 'Dot' }], flags: [f(at(70), y)] }));
  // (THE HILL: the table stands on the crown of a round green hill, and the road goes up one side of it and down the other)
  road('5a the butler over the cloth', 2 * FLANK + 700, HILL.foot - HILL.n * HILL.up, (at, y) => {
    const x0 = at(FLANK + 130), x1 = at(FLANK + 570), end = 2 * FLANK + 700;
    m.pin = { x: x1 - 40, y };
    // (its far side steps down at other heights: two steps of one height are painted as one floor, and its grass ran on through the hill)
    const side = (k: number, a: number, more = 0): Floor => ground(at(a), at(a + HILL.w), HILL.foot - (k + 1) * HILL.up - more), low = [0, 1];
    return {
      floors: [...low.map((k) => side(k, k * HILL.w)), ground(at(FLANK), at(end - FLANK), y), ...low.map((k) => side(1 - k, end - FLANK + k * HILL.w, 14))],
      lights: [candle(x0 + 60, y)], cloths: [cloth(x0, x1, y, 'two')], butlers2: [pour(x0 + (easy ? 270 : 210), x1 - 30, y, { up: 215 })], finds: [{ id: 'w5_pocket', x: m.pin.x, floor: y }],
      petals: [petal(at(HILL.w * 1.5), HILL.foot - 2 * HILL.up), petal(x0 + 120, y, TOP), petal(x0 + 300, y, TOP), petal(x1 + 90, y), petal(at(end - HILL.w / 2), HILL.foot - HILL.up - 14)],
    };
  });
  // 5b THE FIRST DASH: two tables well apart and a butler over both; under one he is safe, between them he is not (caught, he only sits: the lesson)
  road('5b before the dash', 110, HILL.foot, (at, y) => ({ flags: [f(at(50), y)] }));
  // (of two butlers side by side the first stands left of his pour and the second right of his, so they never stand over each other)
  /** two tables and the dash between them (`gap` px in the open), a butler over it all; IN px of road first, so nobody leaps off the step onto a poured table */
  const IN = 320;
  /** under the bridge: a hollow whose sides slope down to its middle (shares of its length, and how far under him) */
  const HOLLOW: ReadonlyArray<readonly [number, number, number]> = [[0, 0.17, 66], [0.17, 0.33, 96], [0.33, 0.44, 150], [0.44, 0.58, 235], [0.58, 0.68, 150], [0.68, 0.84, 96], [0.84, 1, 66]];
  const dash = (name: string, a: number, gap: number, z: number, ids: [string, string], more: Partial<Beat> = {}, tea: { hot?: true } = {}, two?: number, on?: 'bridge', IN = 320) => road(name, IN + a + gap + z + 130, on ? 940 : Y56.low, (at, y) => {
    const e0 = IN + a, s1 = e0 + gap, e1 = s1 + z;
    const W = IN + a + gap + z + 130, BANK = 90;
    return { ...(on ? { lights: [candle(at(IN + 50), y), candle(at(e1 - 40), y)], floors: [ground(at(0), at(BANK), y), bough(at(BANK), at(W - BANK), y), ground(at(W - BANK), at(W), y), ...HOLLOW.map(([a0, a1, d]) => ({ ...ground(at(BANK + (W - 2 * BANK) * a0), at(BANK + (W - 2 * BANK) * a1), y + d), lit: true as const }))] } : {}), cloths: [cloth(at(IN), at(e0), y, ids[0]), cloth(at(s1), at(e1), y, ids[1])], butlers2: two === undefined ? /* (his way begins well in over the first cloth, so its mouth is always safe: 60 px in, a child stood 11 s before it, for nothing) */ [pour(at(IN + 110), at(e1 - 60), y, tea)] : [pour(at(IN + 60), at(e0 + (gap - DRY) / 2), y, { stands: 'left', ...tea }), pour(at(e0 + (gap + DRY) / 2), at(e1 - 60), y, { stands: 'right', start: two, ...tea })], petals: [petal(at(170), y), petal(at(IN + a * 0.35), y, TOP), petal(at(IN + a * 0.7), y, TOP), petal(at(e0 + gap / 2), y), petal(at(s1 + z / 2), y, TOP), petal(at(e1 + 80), y)], ...more };
  });
  // (under the first cloth, where he waits a pour out: "It smells lovely.")
  // (the butler who pours offers it, over the table Pokey waits under, and Pokey answers him. Not at the cup butler, where his lesson and the pour's follow each other, nor over
  //  the first cloth: he is off and running as the pour's lesson ends, and no butler is on the screen to say it)
  dash('5b the first dash', easy ? 500 : 560, easy ? 300 : 380, 240, ['pair', 'pair2'], { says: [{ x: c.x + 225 - 15, text: LINES_56.tea, story: 'Butler' }, { x: c.x + 225 + 600, text: LINES_56.teaPokey, story: 'Pokey' }] }, {}, undefined, 'bridge', 225);
  // 6 THE CLOTH WHIPPED OFF; and from here a miss costs
  /** a table whose cloth Dot whips off, the step up to the ledge past it; room before it to come down from the last step and stand still by the ribbon */
  const table = (name: string, y: number, w: number, id: string, tug: string, more: Partial<Beat> = {}, IN: number = TABLE.in) => road(name, IN + w + TABLE.out, y, (at) => ({
    cloths: [cloth(at(IN), at(IN + w), y, id)], tugs: [{ kind: 'cloth', cloth: id, id: tug }], ...more,
    petals: [petal(at(190), y), petal(at(IN + w * 0.3), y, 120), petal(at(IN + w * 0.7), y, 150), petal(at(IN + w + 80), y, 235)],
  }));
  // (CHINA: this far on and this little under the bridge's end, so a leap off it comes down before the cloth and Dot's ribbon is met: everybody flew past it)
  const CHINA = { y: 960, in: 568 } as const;
  table('6 the cloth whipped off', CHINA.y, 280, 'china', 'whip', { flags: [f(c.x + 90, CHINA.y)], says: [{ x: c.x + 60, text: LINES_56.pull, story: 'Dot', on: rudeMoment('whip'), passX: c.x + CHINA.in + 280 + TABLE.out }] }, CHINA.in); // (`passX`: up on the ledge it is over; the trolley's lesson cuts it, and it came back in the middle of the ride)
  /** a ledge over the water's bank, broad (a step narrower than 220 px is painted as a sawn trunk), and the drop to it: the bank lies close over the
   *  water, so no bare backdrop shows over a deep gap */
  const toWater = (name: string, y: number) => road(name, 230, y);
  // (a stair down to the water, each step in sight from the one before, a petal over each: from the top of one high ledge a sideways screen showed only the dark, and nobody knew where to go)
  road('6b down to the water', 110, CHINA.y - NEED.table, (at, y) => ({ petals: [petal(at(80), y)] }));
  road('6b a step down', 90, 895, (at, y) => ({ petals: [petal(at(45), y)] }));
  road('6b and another', 90, 1003, (at, y) => ({ lights: [{ kind: 'lantern', x: at(28), floor: y }], petals: [petal(at(62), y)] }));
  ride('6b driven over the water', 275, 275, 'ride', (at, y) => ({ flags: [f(at(60), y), f(at(275 + NEED.ride + 215), y)] }));
  // 6d THE BROKEN BOUGHS: open water, four hops, no two the same; the second the widest, the third bough crumbles, the last holds a butler and his cup
  {
    const y = Y56.bank, x0 = c.x, at = (dx: number) => x0 + dx;
    const [a, b1, b2, b3, z] = easy ? [95, 105, 100, 80, 95] : [105, 180, 110, 85, 115];
    const p1 = a, q1 = p1 + 190, p2 = q1 + b1, q2 = p2 + 170, p3 = q2 + b2, q3 = p3 + (easy ? 150 : 130), p4 = q3 + b3, q4 = p4 + 300, end = q4 + z;
    m.boughs = [[at(0), at(p1)], [at(q1), at(p2)], [at(q2), at(p3)], [at(q3), at(p4)], [at(q4), at(end)]];
    m.gaps.push(...m.boughs);
    beats.push({
      name: '6d the broken boughs', x0, x1: at(end + 300),
      floors: [bough(at(p1), at(q1), y - 20), bough(at(p2), at(q2), y - 40), { ...bough(at(p3), at(q3), y - 30), ...(easy ? {} : { crumble: true as const }) }, bough(at(p4), at(q4), y), ground(at(end), at(end + 300), y)],
      butlers2: [cup(at(p4 + 235), y, 'over')], says: [{ x: at(p4 + 30), text: LINES_56.teaDot, story: 'Dot', passX: at(end) }], ...(easy ? { softWater: [{ x0, x1: at(end), back: f(x0 - 40, y) }] } : {}),
      petals: [petal(at(a / 2), y, 100), petal(at(p2 - b1 / 2), y, 120), petal(at(p3 - b2 / 2), y, 120), petal(at(p4 - b3 / 2), y, 120), petal(at(end - z / 2), y, 110), petal(at(p1 + 95), y - 20), petal(at(p4 + 110), y), petal(at(end + 240), y)],
      flags: [f(at(end + 170), y)], hearts: easy ? [f(at(end + 90), y)] : [],
    });
    m.at.push({ name: '6d the broken boughs', x: x0, y });
    c = { x: at(end + 300), y };
    clearing = at(end + 170);
  }
  // 6e THE SAME DASH, longer, the tea hot, and two butlers out of step (the turn's move, not yet the turn)
  // (the first tea that burns is taught before it can: said as its butler comes in sight, on the ground by the flag, the first table still ahead; a warning, so on every
  //  help setting, and Dot's word to the cup butler does not come back over it)
  // THE TERRACE: the first table low, the second up on a step, a butler over each at his own height: two short dashes, and the step between their pours is where he reads the second
  {
    const a = 300, g1 = easy ? 210 : 400, g2 = easy ? 260 : 450, z = 240, e0 = IN + a, st = e0 + g1, s1 = st + g2, e1 = s1 + z, up = 100, hot = c.x - 110;
    road('6e the hot dash', e1 + 150, Y56.low - up, (at, y) => {
      const low = Y56.low;
      return {
        floors: [ground(at(0), at(st), low), ground(at(st), at(e1 + 150), y)], says: [{ x: hot, text: LINES_56.hot, warn: true }],
        lights: [candle(at(e1 - 45), y)], cloths: [cloth(at(IN), at(e0), low, 'peek'), cloth(at(s1), at(e1), y, 'peek2')],
        butlers2: [pour(at(easy ? e0 + 10 : e0 + 130), at(st - 60), low, { stands: 'left', up: 180, ...HOT }), pour(at(st + 100), at(s1 + 50), y, { stands: 'right', up: 215, start: 2, ...HOT })],
        petals: [petal(at(170), low), petal(at(IN + a * 0.35), low, TOP), petal(at(IN + a * 0.7), low, TOP), petal(at(st + 50), y), petal(at(s1 + z / 2), y, TOP), petal(at(e1 + 90), y)],
      };
    });
  }
  // 7 TEA FOR THE FLOWER: the flower one step out of the cloth
  road('7 before the turn', 230, 1095, (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(50), y)] }));
  /** THE LEDGE IS OUT OF REACH BY PLACE (LOOK-AGAIN, 12-22): from the tablecloth's top, 72 px up, a leap cleared a ledge 231 px on, and the flower was
   *  skipped. 370 px on, no leap from the cloth or the floor makes it, either setting; and the open flower, 110 px short of it, throws him up it.
   *  `second`: a butler of his own for the open strip between the cloth and the flower, out of step with the one over the flower */
  const FLOWER = { ledge: 370, out: 260 } as const;
  const flower = (name: string, hide: [number, number], id: string, says: Beat['says'] = [], tea: { hot?: true; up?: number } = HOT, second?: number, raft?: true) => road(name, hide[1] + FLOWER.ledge, raft ? Y56.bank : Y56.low, (at, y) => {
    const fx = at(hide[1] + FLOWER.out);
    m.flowers.push({ x: fx, y });
    return {
      ...(raft ? { floors: [{ ...bough(at(0), at(hide[1] + FLOWER.ledge), y), hung: true as const }] } : {}),
      lights: [candle(at(hide[0] + 45), y)], cloths: [cloth(at(hide[0]), at(hide[1]), y, id + 'cloth')], thirsty: [{ x: fx, floor: y, id }], says,
      butlers2: second === undefined ? [pour(at(hide[1] - 60), fx + 42, y, { stands: 'left', ...tea })] : [pour(at(hide[1] - 66), fx - 80 - DRY, y, { stands: 'left', up: 215, ...tea }), pour(fx - 80, fx + 42, y, { stands: 'left', up: 180, start: second, ...tea })],
      petals: [petal(at(120), y), petal(at(hide[0] + 200), y, TOP), petal(at(hide[1] + 110), y), petal(fx, y, 170), petal(fx + 40, y, 250), petal(fx + 90, y, 300)],
    };
  });
  flower('7 tea for the flower', [260, 480], 'flower', [{ x: c.x + 200, text: LINES_56.flower, story: 'Pokey' }, { x: c.x + 520, beforeX: c.x + 850, text: LINES_56.flowerDot, story: 'Dot', unless: rudeMoment('flower') }], { up: Y56.close });
  // 7b THE SECOND RIDE, open water, and a butler halfway over it who pours on his own beat: duck low on the tray
  toWater('7b down to the second water', Y56.low - NEED.flower);
  ride('7b driven under the pour', 275, 275, 'ride2', (at, y) => ({
    flags: [f(at(60), y), f(at(275 + NEED.ride + 215), y)], butlers2: [{ kind: 'railpour', x: at(275 + NEED.ride / 2), floor: y, perch: y - Y56.bough, hot: true }],
  }));
  // 7b2 THE LAST BOUGHS, in the last third: four hops, every bough narrow and crumbling, so there is no standing still to look (each piece harder each time)
  {
    const y = Y56.bank, x0 = c.x, at = (dx: number) => x0 + dx;
    const hops = easy ? [90, 105, 95, 90] : [130, 190, 150, 180], w = easy ? 180 : 120, up = [25, 45, 15];
    const b = up.map((u, i) => { const p = hops.slice(0, i + 1).reduce((q, r) => q + r, 0) + w * i; return { p, q: p + w, y: y - u }; }), end = b[2].q + hops[3];
    m.last = hops.map((h, i) => { const p = i ? b[i - 1].q : 0; return [at(p), at(p + h)]; });
    m.gaps.push(...m.last);
    beats.push({
      name: '7b the last boughs', x0, x1: at(end + 300),
      floors: [...b.map((q) => ({ ...bough(at(q.p), at(q.q), q.y), ...(easy ? {} : { crumble: true as const }) })), ground(at(end), at(end + 300), y)],
      ...(easy ? { softWater: [{ x0, x1: at(end), back: f(x0 - 40, y) }] } : {}),
      petals: [...m.last.map(([p, q], i) => petal((p + q) / 2, y, 110 + 8 * i)), ...b.slice(0, 2).map((q) => petal(at((q.p + q.q) / 2), q.y))],
      flags: [f(at(end + 170), y)], hearts: easy ? [f(at(end + 90), y)] : [],
    });
    m.at.push({ name: '7b the last boughs', x: x0, y });
    c = { x: at(end + 300), y };
  }
  // (the first flower's tea is not hot: that beat is the lesson, and caught he only sits; from here it costs)
  // (what the first did not ask: a butler for the way there and one for the flower, by turns: over the open, out to it, and back between their pours)
  flower('7c the second flower', easy ? [240, 480] : [240, 640], 'flower2', [], HOT, 1.95, true);
  // 8 THE CRUX: its flag at the door; two tables, two butlers out of step, and the drawer to pull between their pours
  road('8 the door of the long room', 230, Y56.bank - NEED.flower, (at, y) => ({ flags: [f(at(200), y)] }));
  // (`len`: how far he goes over it, where the butler pours true: longer on Normal)
  const OVER = easy ? 410 : 560;
  road('8 over the top', IN + OVER + 150, Y56.low, (at, y) => (m.crux = [at(0), at(IN + OVER + 150 + (easy ? 1147 : 1277))], {
    cloths: [cloth(at(IN), at(IN + OVER), y, 'long')], butlers2: [pour(at(IN + 170), at(IN + OVER - 10), y, { stands: 'left', up: 215, ...HOT })],
    petals: [petal(at(170), y), petal(at(IN + 130), y, TOP), petal(at(IN + OVER - 140), y, TOP), petal(at(IN + OVER + 70), y, 210)], hearts: [{ x: at(IN + OVER / 2 + (easy ? 0 : 62)), floor: y - 72 }],
  }));
  road('8 the long room', (easy ? 950 : 1080) + 197, Y56.low - NEED.over, (at, y) => {
    const s1 = easy ? 280 : 300, e1 = easy ? 580 : 600, d = e1 + (easy ? 370 : 480); // (he pours over the way to the ribbon, never over the ribbon: standing still for Dot takes 2 s, and nobody is told that. Every grown-up lost a try to it, 12-23)
    m.drawers.push({ x: at(d), y });
    return {
      flags: [f(at(60), y)], lights: [candle(at(s1 + 50), y)], cloths: [cloth(at(s1), at(e1), y, 'long2')], butlers2: [pour(at(e1 - 70), at(e1 + (easy ? 50 : 110)), y, { stands: 'left', up: 180, ...HOT }), pour(at(e1 + (easy ? 50 : 110) + DRY), at(d - 70), y, { stands: 'right', up: 215, start: CRUX_START, ...HOT })],
      tugs: [{ kind: 'drawer', x: at(d), floor: y, id: 'drawer2' }],
      petals: [petal(at(140), y), petal(at(s1 + 100), y, TOP), petal(at(e1 - 90), y, TOP), petal(at(d + 80), y, 130)],
    };
  });
  road('8b a step down', 220, Y56.low - NEED.over - NEED.tug, (at, y) => ({ flags: [f(at(90), y)] }));
  const TRUNK = { y: 1080, bed: 1172, w: 100 } as const;
  // 8b THE HARDEST PLACE: the last two butlers before the door, out of step, two tables and a long way between them; its flag on the ledge before it
  late = c.x + 40;
  road('8b down to the last two', 220, Y56.low - NEED.tug, (at, y) => ({ flags: [f(at(40), y)] }));
  {
    // (his road onto it is short: he reads the first butler from the ledge before)
    const IN = 250, a = 300, g = easy ? 320 : 470, z = 340, e0 = IN + a, s1 = e0 + g, e1 = s1 + z, mid = e0 + g / 2;
    // (THE FALLEN TRUNK: a great limb of 5-7's kind (limbLine.ts), lying on the ground from end to end)
    road('8b the last two butlers', e1 + 200, TRUNK.y, (at, y) => {
      const x0 = at(90), x1 = at(e1 + 180), axis = (w: number) => y + w / 2;
      const floors: Floor[] = [{ x0, x1, y, thin: 24, limb: true }, ground(at(0), at(e1 + 200), TRUNK.bed)];
      const limbs: Limb[] = [{ sink: false, pts: [[x0 - 26, TRUNK.bed, 60], [x0, axis(TRUNK.w), TRUNK.w], [x0 + 500, axis(TRUNK.w), TRUNK.w], [x1 - 260, axis(TRUNK.w - 8), TRUNK.w - 8], [x1, axis(TRUNK.w - 20), TRUNK.w - 20]], walk: [1, 4] }];
      m.end = [at(0), at(e1 + 200)];
      return {
        floors, limbs,
        cloths: [cloth(at(IN), at(e0), y, 'end'), cloth(at(s1), at(e1), y, 'end2')],
        butlers2: [pour(at(e0 - 50), at(mid - DRY / 2), y, { stands: 'left', up: 215, ...HOT }), pour(at(mid + DRY / 2), at(s1 + 60), y, { stands: 'right', up: 185, start: END_START, ...HOT })],
        petals: [petal(at(170), y), petal(at(IN + 90), y, TOP), petal(at(e0 - 90), y, TOP), petal(at(mid), y), petal(at(s1 + z / 2), y, TOP), petal(at(e1 + 130), y)],
      };
    });
  }
  // 9 THE WALK OUT: the last table; the pot with his name, at a table laid for him (story rest 2); the last butler
  // (level with the trunk and well on from it, for the same reason as CHINA)
  const LAST = { y: 1080, in: 500 } as const;
  table('9 the last table', LAST.y, 300, 'last', 'whip2', { flags: [f(c.x + 100, LAST.y)] }, LAST.in);
  // (up to the pot, two steps, a low cloth on the first)
  road('9 a step up', 470, LAST.y - NEED.table, (at, y) => ({ cloths: [cloth(at(130), at(330), y, 'step')], petals: [petal(at(60), y), petal(at(230), y, TOP), petal(at(410), y)] }));
  road('9 and another', 230, LAST.y - NEED.table - 105, (at, y) => ({ flags: [f(at(100), y)], petals: [petal(at(185), y)] }));
  road('9 the table with his name', 760, LAST.y - NEED.tug - NEED.table, (at, y) => { m.pot = { x: at(244), y }; return { /* (the card ahead of him, at the table's near end, as he says it: he used to stand on it) */ tagPots: [{ x: at(244), floor: y, tag: TAG_56 }], says: [{ x: at(-80), text: LINES_56.tag, story: 'Pokey' }], lights: [candle(at(322), y), candle(at(600), y)], cloths: [cloth(at(300), at(620), y, 'his')], petals: [petal(at(100), y), petal(at(360), y, TOP), petal(at(460), y, TOP + 30), petal(at(560), y, TOP), petal(at(700), y)] }; });
  road('9 the last butler', 700, 685, (at, y) => ({ flags: [f(at(120), y)], butlers2: [cup(at(530), y, 'bow', { bow: true })], says: [{ x: at(310), text: LINES_56.no, story: 'Pokey' }, { x: at(600), text: LINES_56.noDot, story: 'Dot' }], petals: [petal(at(240), y), petal(at(400), y), petal(at(640), y)] }));
  // (three broad steps down to the door, 1,240 px past him: her last line has room to be read)
  road('9 home', 420, 730, (at, y) => ({ lights: [{ kind: 'lantern', x: at(215), floor: y }], petals: [petal(at(140), y), petal(at(290), y)] })); // (lanterns down to the door: the end of a way, LOOK-AGAIN)
  road('9 home, a step down', 380, 775, (at, y) => ({ lights: [{ kind: 'lantern', x: at(190), floor: y }], petals: [petal(at(120), y), petal(at(260), y)] }));
  road('9 the door', 800, 820, (at, y) => { m.exit = { x: at(270), y }; return { petals: [petal(at(100), y)] }; });

  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return { layout: { width: c.x, height: Y56.height, spawn: f(240, 905), exit: f(m.exit.x, m.exit.y), waterY: Y56.water, light: [{ x: 0, mood: 'hall' }, { x: clearing, mood: 'clearing' }, { x: late, mood: 'late' }], /* (no painted bank behind a drop: it ran on like ground behind the boughs) */ boughMist: true, beats }, marks: m };
}
const N = build56('normal'), E = build56('easy');
export const MARKS_56: Record<Setting, Marks56> = { normal: N.marks, easy: E.marks };
export const LEVEL_56: DirectLevel = { id: '5-6', layouts: [{ normal: N.layout, easy: E.layout }] };
