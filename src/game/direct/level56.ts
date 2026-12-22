/**
 * 5-6 "No Tea, Thank You" (World 5; the lead's page reference/handoffs/briefs-1222/direct-56.txt): the whole level, hand-made. One idea: "Creep
 * under the tablecloth, and Dot does the rude bits." A hushed hall, a very polite butler who is always a beat late, a hummingbird with no
 * manners. Nothing costs a heart; a miss over the water is a splash and back on the bank.
 *
 *   1 THE CARVING        NO TEA. BE RUDE. M., read from the step over it; then down broad steps into the hall
 *   2 THE FIRST CLOTH    duck and creep, or hop its soft top; past it two roads, a bough or the dip under it
 *   3 THE BUTLER         a long cloth and a butler over it who pours at the bump, a beat late; Dot's pin at its far end
 *   4 THE FIRST TUG      a drawer with a ribbon: the step up a ledge no jump reaches
 *   5 IN THE WAY         a butler with a cup on a bough: hop him, let him take the hint, or slip by in the hollow under his feet
 *   6 THE CLOTH OFF      the bare table is the step up to the bank; over the water he is driven, very upright, on the trolley's tray
 *   7 TEA FOR THE FLOWER the cloth is his hiding place, the wilted flower one step outside it: peek out, duck back, and the pour that chased
 *                        him falls on the flower; it stands and tosses him up the ledge
 *   7b THE GALLERY       up the old tree and down its stairs: the hall from above; a butler offers from the step under him
 *   8 THE FULL ASK       cloth and butler, drawer, trolley, a flower in the open (no cloth to hide in), the last table
 *   9 THE POT WITH HIS NAME, and the last butler, who bows
 *
 * The butlers' rooms are the lowest ground (Y56.low, 180 over the world's foot: at the toys' 250 the butler passed behind the HUD's plank on a sideways phone).
 * A ledge that NEEDS Dot (or the flower) is over 211 px up: past a double jump and its hoist. The first ride's gap is past his
 * best flight (a double jump with the leaf); the second is a leap or a ride. Every piece is ENG-W5B/W5G's, FROZEN.
 *
 * Easy (never harder in any number): shorter creeps under a butler, fewer things to hop, a heart by every flag; the pieces' own Easy does the
 * rest (one pour for a flower, Dot goes by herself, the slower pours).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { HopPropKind } from '../w5Kit.ts';
import { rudeMoment } from '../w5Rude.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_56 = {
  tree: 'say.5-6.tree', treeDot: 'say.5-6.tree.dot', tea: 'say.5-6.tea', teaPokey: 'say.5-6.tea.pokey', teaDot: 'say.5-6.tea.dot', pull: 'say.5-6.pull',
  flower: 'say.5-6.flower', flowerDot: 'say.5-6.flower.dot', tag: 'say.5-6.tag', no: 'say.5-6.no', noDot: 'say.5-6.no.dot',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-6: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_56 = Object.fromEntries(Object.entries(LINE_IDS_56).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_56, string>;
export const TAG_56 = 'Mr. Pokey';

export const Y56 = { low: 1150, water: 1200, height: 1330, bough: 175, bank: 1110 } as const;
/** a ledge only a drawer or a bare table reaches, a ledge only the flower reaches; the first ride's gap, which only the trolley
 *  crosses (ENG-W5G measured his best flight at 620 px, 680 on Easy: directLevel56.test.ts flies it again), and the second's, a bold leap or a patient ride (px) */
export const NEED = { tug: 217, flower: 220, ride: 720, leap: 340 } as const;
/** a table's road: before its cloth, and past it to the ledge (px) */
const TABLE = { in: 300, out: 132 } as const;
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
  const at = [60, -60, 80, -80, 100, -100].find((d) => q.x + d < end - 30 && petals.every((p) => Math.abs(p.x - q.x - d) >= 50));
  if (at === undefined) throw new Error(`5-6: no room for a heart by the flag at ${q.x}`);
  return { x: q.x + at, floor: q.floor };
});

export interface Marks56 {
  read: Pt; tree: Pt; cloths: Array<{ x0: number; x1: number; y: number; id: string }>; pourers: Array<{ x0: number; x1: number; y: number }>;
  drawers: Pt[]; cups: Pt[]; rides: Array<{ x0: number; x1: number; y: number }>; flowers: Pt[]; pin: Pt; stump: Pt; pot: Pt; exit: Pt;
  under: [number, number, number]; two: Array<[number, number]>; hops: number[]; flags: Pt[]; at: Array<{ name: string; x: number; y: number }>;
}
export function build56(s: Setting): { layout: DirectLayout; marks: Marks56 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { cloths: [], pourers: [], drawers: [], cups: [], rides: [], flowers: [], two: [], hops: [], at: [] } as unknown as Marks56;
  let c: Pt = { x: 0, y: 905 };
  type At = (dx: number) => number;
  /** one stretch of road, `len` long, its floor at `y`, its things at offsets from its start */
  const road = (name: string, len: number, y: number, make: (at: At, y: number) => Partial<Beat> = () => ({})) => {
    const x0 = c.x, x1 = c.x + len;
    const b = make((dx) => x0 + dx, y);
    const floors = b.floors ?? [ground(x0, x1, y)];
    beats.push({ name, x0, x1, ...b, floors, hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? [], x1) : (b.hearts ?? []) });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y: floors.find((q) => !q.thin && q.x1 === x1)?.y ?? y };
  };
  const f = (x: number, floor: number) => ({ x, floor });
  const prop = (kind: HopPropKind, x: number, floor: number, flip?: true) => { m.hops.push(x); return { kind, x, floor, ...(flip ? { flip } : {}) }; };
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);
  const cloth = (x0: number, x1: number, floor: number, id: string) => { m.cloths.push({ x0, x1, y: floor, id }); return { x0, x1, floor, id }; };
  const pour = (x0: number, x1: number, floor: number, more: { stands?: 'left' } = {}) => { m.pourers.push({ x0, x1, y: floor }); return { kind: 'pour' as const, x0, x1, floor, perch: floor - Y56.bough, ...more }; };
  const cup = (x: number, floor: number, id: string, more: { bow?: true } = {}) => { m.cups.push({ x, y: floor }); return { kind: 'cup' as const, x, floor, id, ...more }; };
  /** THE RIDE: the near bank, the water, the far bank; `far` the far bank's own things */
  const ride = (name: string, near: number, gap: number, far: number, y: number, id: string, make: (at: At, y: number) => Partial<Beat>) => {
    const g0 = c.x + near, g1 = g0 + gap;
    m.rides.push({ x0: g0, x1: g1, y });
    const x0 = c.x, x1 = g1 + far, b = make((dx) => x0 + dx, y);
    beats.push({
      name, x0, x1, ...b, floors: [ground(x0, g0, y), ground(g1, x1, y)], trolleys: [{ x0: g0 - 92, x1: g1 + 92, floor: y, rail: true, id }],
      softWater: [{ x0: g0, x1: g1, back: f(g0 - 250, y) }], hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? [], x1) : [],
      petals: [...(b.petals ?? []), petal(g0 + gap * 0.25, y, 140), petal(g0 + gap * 0.5, y, 175), petal(g0 + gap * 0.75, y, 140)],
    });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y };
  };

  // 1 THE CARVING: read from the step over it (its top letters clear of the HUD sideways), then down into the hall
  road('1 the way in', 360, 905, (at, y) => ({ petals: [petal(at(250), y), petal(at(340), y - 45)] }));
  road('1 where he reads it', 320, 860, (at, y) => { m.read = { x: at(280), y }; return { petals: [petal(at(170), y)] }; });
  road('1 the carving', 460, 950, (at, y) => { m.tree = { x: at(125), y }; return { carvings: [{ x: at(125), floor: y, warn: 'tea' }], petals: [petal(at(290), y), petal(at(400), y)] }; });
  road('1 down into the hall', 330, 1005, (at, y) => ({
    // (said once the carving is read and behind him: upright, his card stood over its words)
    says: [{ x: at(10), text: LINES_56.tree, story: 'Pokey' }, { x: at(260), text: LINES_56.treeDot, story: 'Dot' }],
    flags: [f(at(170), y)], petals: [petal(at(290), y)],
  }));
  // 2 THE FIRST CLOTH, nothing over it
  road('2 the first cloth', 910, 1055, (at, y) => ({ flags: [f(at(860), y)], cloths: [cloth(at(280), at(730), y, 'one')], petals: [petal(at(190), y), petal(at(420), y, TOP), petal(at(590), y, TOP)] }));
  road('2b the bough or the dip', 900, 1010, (at, y) => {
    const low = Y56.low;
    m.two.push([at(105), at(800)]);
    return { floors: [ground(at(0), at(800), low), bough(at(105), at(800), y), ground(at(800), at(900), 1080)], props: [prop('cup', at(430), low)], petals: [petal(at(52), y, 80), petal(at(330), y), petal(at(600), y), petal(at(430), low, 100), petal(at(690), low)] };
  });
  // 3 THE BUTLER OVER THE NEXT ONE
  road('3 before the butler', 240, 1105, (at, y) => ({ flags: [f(at(110), y)] }));
  road('3 the butler over the cloth', 925, Y56.low, (at, y) => {
    const x1 = at(easy ? 700 : 790);
    m.pin = { x: x1 - 40, y };
    return { cloths: [cloth(at(270), x1, y, 'two')], butlers2: [pour(at(320), x1 - 50, y)], finds: [{ id: 'w5_pocket', x: m.pin.x, floor: y }], petals: [petal(at(150), y), petal(at(400), y, TOP), petal(at(560), y, TOP), petal(at(890), y)] };
  });
  // 4 DOT'S FIRST TUG
  const drawer = (name: string, y: number, id: string) => road(name, 477, y, (at) => { m.drawers.push({ x: at(280), y }); return { tugs: [{ kind: 'drawer', x: at(280), floor: y, id }], petals: [petal(at(90), y), petal(at(360), y, 130), petal(at(445), y, 215)] }; });
  drawer('4 the first tug', 1105, 'drawer');
  road('4b up on the ledge', 260, 1105 - NEED.tug, (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(40), y)] }));
  // 5 IN THE WAY: on a bough; the hollow goes by under his feet
  road('5 the butler in the way', 1240, 800, (at, y) => {
    const low = y + 160;
    m.under = [at(220), at(1140), low]; m.two.push([at(305), at(1080)]);
    return {
      floors: [ground(at(0), at(220), y), bough(at(305), at(1080), y), ground(at(220), at(1140), low), ground(at(1140), at(1240), low - 70)],
      butlers2: [cup(at(760), y, 'cup')], softBeds: [{ kind: 'mossBed', x: at(640), floor: low }],
      // (s56tea, the Butler's own line, drops in here as he holds the cup out, once ENG-W5T's speaker is joined: story 'Butler', LINES_56.tea)
      says: [{ x: at(540), text: LINES_56.teaPokey, story: 'Pokey' }, { x: at(780), text: LINES_56.teaDot, story: 'Dot' }],
      petals: [petal(at(262), y, 80), petal(at(760), y, 140), petal(at(980), y), petal(at(590), low, 80), petal(at(690), low, 80), petal(at(900), low)],
    };
  });
  // 5b TWO TABLES, end to end: under both, or leap from top to top (soft: no stopping up there)
  road('5b a rest', 240, 945, (at, y) => ({ flags: [f(at(130), y)], petals: [] }));
  road('5b two tables', 1500, 1040, (at, y) => {
    m.two.push([at(610), at(870)]);
    return { cloths: [cloth(at(150), at(610), y, 'pair'), cloth(at(870), at(1370), y, 'pair2')], flags: [f(at(1445), y)], petals: [petal(at(380), y, TOP), petal(at(650), y, 140), petal(at(740), y, 170), petal(at(830), y, 140), petal(at(1120), y, TOP)] };
  });
  // 6 THE CLOTH WHIPPED OFF
  /** a table whose cloth Dot whips off, the step up to the ledge past it; room before it to come down from the last step and stand still by the ribbon */
  const table = (name: string, y: number, w: number, id: string, tug: string, more: Partial<Beat> = {}) => road(name, TABLE.in + w + TABLE.out, y, (at) => ({
    cloths: [cloth(at(TABLE.in), at(TABLE.in + w), y, id)], tugs: [{ kind: 'cloth', cloth: id, id: tug }], ...more,
    petals: [petal(at(TABLE.in + w * 0.3), y, 120), petal(at(TABLE.in + w * 0.7), y, 150), petal(at(TABLE.in + w + 80), y, 235)],
  }));
  table('6 the cloth whipped off', Y56.low, 280, 'china', 'whip', { says: [{ x: c.x + 60, text: LINES_56.pull, story: 'Dot', on: rudeMoment('whip') }] });
  /** down two steps to the water: its bank close over it, so a miss is seen to be harmless, and no bare backdrop shows over a deep gap */
  const toWater = (name: string, y: number) => road(name, 300, y, (at) => {
    const mid = Math.round((y + Y56.bank) / 2);
    return { floors: [ground(at(0), at(170), y), ground(at(170), at(300), mid)], flags: [f(at(110), y)], petals: [petal(at(235), mid)] };
  });
  toWater('6b down to the water', Y56.low - NEED.tug);
  ride('6b driven over the water', 285, NEED.ride, 275, Y56.bank, 'ride', (at, y) => ({ flags: [f(at(285 + NEED.ride + 215), y)] }));
  road('6d the bough or the road', 900, Y56.bank, (at, y) => {
    const top = y - 170;
    m.two.push([at(210), at(885)]); m.stump = { x: at(600), y: top };
    // (a step up first, so the bough is one hop on)
    return { floors: [ground(at(0), at(130), y - 85), ground(at(130), at(900), y), bough(at(210), at(885), top)], stumps: [{ x: m.stump.x, floor: top, id: 'high' }], props: [prop('pot', at(400), y), ...hard(prop('cup', at(660), y, true))], petals: [...ring(m.stump.x, top), petal(at(400), y, 105)] };
  });
  // 6e ONE BUTLER OVER TWO TABLES: he peeks out between them and is under the next before the tea falls (the turn's move, not yet the turn)
  road('6e two tables, one butler', 1500, Y56.low, (at, y) => {
    m.two.push([at(740), at(1000)]);
    return { cloths: [cloth(at(260), at(740), y, 'peek'), cloth(at(1000), at(1370), y, 'peek2')], butlers2: [pour(at(340), at(1320), y)], petals: [petal(at(510), y, TOP), petal(at(870), y), petal(at(1090), y, TOP), petal(at(1250), y, TOP)] };
  });
  // 7 TEA FOR THE FLOWER: the flower one step out of the cloth
  road('7 before the turn', 230, 1105, (at, y) => ({ flags: [f(at(130), y)] }));
  const flower = (name: string, from: number, hide: [number, number] | null, id: string, says: Beat['says'] = []) => road(name, from + 231, Y56.low, (at, y) => {
    const fx = at(from + 140);
    m.flowers.push({ x: fx, y });
    return {
      ...(hide ? { cloths: [cloth(at(hide[0]), at(hide[1]), y, id + 'cloth')] } : {}), butlers2: [pour(at(hide ? hide[0] + 60 : from - 200), fx + 42, y, { stands: 'left' })], thirsty: [{ x: fx, floor: y, id }], says,
      petals: [petal(at(100), y), petal(fx, y, 170), petal(fx + 40, y, 250), petal(fx + 90, y, 300)],
    };
  });
  flower('7 tea for the flower', 660, [260, 660], 'flower', [{ x: c.x + 200, text: LINES_56.flower, story: 'Pokey' }, { x: c.x + 820, text: LINES_56.flowerDot, story: 'Dot' }]);
  road('7b tossed up, to the old tree', 420, Y56.low - NEED.flower, (at, y) => ({ flags: [f(at(170), y)], climbs: [{ x: at(396), top: y - 290, bottom: y }], petals: [petal(at(396), y, 130), petal(at(396), y, 230)] }));
  road('7c the gallery', 1080, 640, (at, y) => {
    const low = y + 150;
    m.two.push([at(305), at(970)]);
    return { floors: [ground(at(0), at(220), y), ground(at(220), at(980), low), bough(at(305), at(970), y), ground(at(980), at(1080), low - 70)], softBeds: [{ kind: 'bolster', x: at(540), floor: low }], shyOrchids: [f(at(820), low)], petals: [petal(at(262), y, 85), petal(at(700), y), petal(at(900), y), petal(at(490), low, 90), petal(at(600), low, 90)] };
  });
  // (the gallery's stairs: a table on the landing; and he offers from the step under him)
  road('7d the table on the landing', 800, 800, (at, y) => ({ cloths: [cloth(at(140), at(660), y, 'landing')], flags: [f(at(745), y)], petals: [petal(at(290), y, TOP), petal(at(410), y, 160), petal(at(530), y, TOP)] }));
  road('7d a cup from the step below', 430, 890, (at, y) => ({ butlers2: [cup(at(270), y, 'stair')], petals: [petal(at(110), y, 130), petal(at(270), y, 140), petal(at(390), y)] }));
  road('7d and down', 280, 1010, (at, y) => ({ props: [prop('rug', at(190), y)], petals: [petal(at(190), y, 116)] }));
  // 8 THE FULL ASK
  road('8 the long tables', 1610, Y56.low, (at, y) => {
    m.two.push([at(780), at(1040)]);
    return { cloths: [cloth(at(270), at(780), y, 'long'), cloth(at(1040), at(1480), y, 'long2')], flags: [f(at(90), y)], butlers2: [pour(at(340), at(easy ? 700 : 740), y)], petals: [petal(at(150), y), petal(at(420), y, TOP), petal(at(600), y, TOP), petal(at(820), y, 140), petal(at(910), y, 170), petal(at(1000), y, 140), petal(at(1240), y, TOP)] };
  });
  drawer('8 the second drawer', 1105, 'drawer2');
  toWater('8b down to the water', 1105 - NEED.tug);
  ride('8b driven again, or the leap', 285, NEED.leap, 620, Y56.bank, 'ride2', (at, y) => ({ flags: [f(at(285 + NEED.leap + 555), y)], butlers2: [cup(at(285 + NEED.leap + 420), y, 'bank')], petals: [petal(at(285 + NEED.leap + 420), y, 135)] }));
  flower('8d a flower in the open', 480, null, 'flower2');
  table('8e the last table', Y56.low - NEED.flower, 360, 'last', 'whip2', { flags: [f(c.x + 120, Y56.low - NEED.flower)] });
  // 9 THE POT WITH HIS NAME, at a table laid for him; AND THE LAST BUTLER
  road('9 up from the table', 260, 713, (at, y) => ({ flags: [f(at(150), y)], petals: [petal(at(230), y)] }));
  road('9 the table with his name', 1000, 670, (at, y) => { m.pot = { x: at(250), y }; return { tagPots: [{ x: at(250), floor: y, tag: TAG_56 }], says: [{ x: at(60), text: LINES_56.tag, story: 'Pokey' }], cloths: [cloth(at(340), at(860), y, 'his')], petals: [petal(at(130), y), petal(at(480), y, TOP), petal(at(700), y, TOP)] }; });
  road('9 the last butler', 680, 625, (at, y) => ({ flags: [f(at(120), y)], butlers2: [cup(at(560), y, 'bow', { bow: true })], says: [{ x: at(300), text: LINES_56.no, story: 'Pokey', on: rudeMoment('bow') }, { x: at(680), text: LINES_56.noDot, story: 'Dot', on: rudeMoment('bow') }], petals: [petal(at(240), y), petal(at(640), y)] }));
  road('9 home', 900, 580, (at, y) => { m.exit = { x: at(380), y }; return { petals: [petal(at(100), y), petal(at(220), y)] }; });

  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return { layout: { width: c.x, height: Y56.height, spawn: f(160, 905), exit: f(m.exit.x, m.exit.y), waterY: Y56.water, light: [{ x: 0, mood: 'hall' }], beats }, marks: m };
}
const N = build56('normal'), E = build56('easy');
export const MARKS_56: Record<Setting, Marks56> = { normal: N.marks, easy: E.marks };
export const LEVEL_56: DirectLevel = { id: '5-6', layouts: [{ normal: N.layout, easy: E.layout }] };
