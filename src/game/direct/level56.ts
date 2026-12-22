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
 * The butlers' rooms are the lowest ground (Y56.low, 250 over the world's foot: with more, a sideways phone puts the butler behind the HUD).
 * A ledge that NEEDS Dot (or the flower) is over 211 px up: past a double jump and its hoist. The rides' gaps are over 571 px: past a double
 * jump with the leaf (543 px, and half his body at each lip). Every piece is ENG-W5B/W5G's, FROZEN.
 *
 * Easy (never harder in any number): shorter creeps under a butler, fewer things to hop, a heart by every flag; the pieces' own Easy does the
 * rest (one pour for a flower, Dot goes by herself, the slower pours).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { HopPropKind } from '../w5Kit.ts';

export const Y56 = { low: 1150, water: 1200, height: 1400, perch: 965 } as const;
/** a ledge only a drawer or a bare table reaches, a ledge only the flower reaches, and a gap only the trolley crosses (px) */
export const NEED = { tug: 217, flower: 220, ride: 600 } as const;
const PETAL = 34;
type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x, floor: floor - (up - PETAL), n: 1 });
const arc = (x: number, floor: number, half = 85, top = 116): Row[] => [petal(x - half, floor, 66), petal(x, floor, top), petal(x + half, floor, 66)];
const ring = (x: number, floor: number): Row[] => [petal(x - 92, floor, 66), petal(x - 48, floor, 138), petal(x + 48, floor, 138), petal(x + 92, floor, 66)];
const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>, petals: readonly Row[]) => flags.map((q) => ({ x: q.x + (petals.some((p) => Math.abs(p.x - q.x - 60) < 70) ? -60 : 60), floor: q.floor }));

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
    beats.push({ name, x0, x1, ...b, floors, hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? []) : (b.hearts ?? []) });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y: floors.find((q) => !q.thin && q.x1 === x1)?.y ?? y };
  };
  const f = (x: number, floor: number) => ({ x, floor });
  const prop = (kind: HopPropKind, x: number, floor: number, flip?: true) => { m.hops.push(x); return { kind, x, floor, ...(flip ? { flip } : {}) }; };
  const hard = <T>(...q: T[]): T[] => (easy ? [] : q);
  const cloth = (x0: number, x1: number, floor: number, id: string) => { m.cloths.push({ x0, x1, y: floor, id }); return { x0, x1, floor, id }; };
  const pour = (x0: number, x1: number, floor: number, more: { stands?: 'left' } = {}) => { m.pourers.push({ x0, x1, y: floor }); return { kind: 'pour' as const, x0, x1, floor, perch: floor - 185, ...more }; };
  const cup = (x: number, floor: number, id: string, more: { bow?: true } = {}) => { m.cups.push({ x, y: floor }); return { kind: 'cup' as const, x, floor, id, ...more }; };
  /** THE RIDE: the near bank, the water, the far bank; `far` the far bank's own things */
  const ride = (name: string, near: number, far: number, y: number, id: string, make: (at: At, y: number) => Partial<Beat>) => {
    const g0 = c.x + near, g1 = g0 + NEED.ride;
    m.rides.push({ x0: g0, x1: g1, y });
    const x0 = c.x, x1 = g1 + far, b = make((dx) => x0 + dx, y);
    beats.push({
      name, x0, x1, ...b, floors: [ground(x0, g0, y), ground(g1, x1, y)], trolleys: [{ x0: g0 - 92, x1: g1 + 92, floor: y, rail: true, id }],
      softWater: [{ x0: g0, x1: g1, back: f(g0 - 250, y) }], hearts: easy ? heartsBy(b.flags ?? [], b.petals ?? []) : [],
      petals: [...(b.petals ?? []), petal(g0 + 130, y, 150), petal(g0 + 200, y, 175), petal(g0 + 270, y, 150), petal(g0 + 430, y, 110), petal(g0 + 520, y, 140)],
    });
    m.at.push({ name, x: x0, y });
    c = { x: x1, y };
  };

  // 1 THE CARVING
  road('1 the way in', 520, 905, (at, y) => ({ petals: [petal(at(360), y), petal(at(490), y - 45)] }));
  road('1 where he reads it', 360, 860, (at, y) => { m.read = { x: at(280), y }; return { petals: [petal(at(200), y)] }; });
  road('1 the carving', 500, 950, (at, y) => { m.tree = { x: at(180), y }; return { carvings: [{ x: at(180), floor: y, warn: 'tea' }], petals: [petal(at(40), y, 80), petal(at(400), y)] }; });
  road('1 down into the hall', 420, 1005, (at, y) => ({ flags: [f(at(200), y)], petals: [petal(at(80), y), petal(at(330), y)] }));
  // 2 THE FIRST CLOTH, nothing over it
  road('2 the first cloth', 880, 1055, (at, y) => ({ cloths: [cloth(at(330), at(630), y, 'one')], petals: [petal(at(240), y), petal(at(420), y, 20), petal(at(530), y, 20), petal(at(720), y), petal(at(820), y)] }));
  road('2b the bough or the dip', 760, 1010, (at, y) => {
    const low = Y56.low;
    m.two.push([at(110), at(600)]);
    return { floors: [ground(at(0), at(640), low), bough(at(110), at(600), y), ground(at(640), at(760), 1080)], props: [prop('cup', at(380), low)], petals: [petal(at(55), y, 80), petal(at(230), y), petal(at(360), y), petal(at(490), y), petal(at(290), low, 60), petal(at(380), low, 100), petal(at(470), low, 60)] };
  });
  // 3 THE BUTLER OVER THE NEXT ONE
  road('3 before the butler', 300, 1105, (at, y) => ({ flags: [f(at(110), y)], petals: [petal(at(220), y)] }));
  road('3 the butler over the cloth', 1010, Y56.low, (at, y) => {
    const x1 = at(easy ? 680 : 740);
    m.pin = { x: x1 - 40, y };
    return { cloths: [cloth(at(300), x1, y, 'two')], butlers2: [pour(at(350), x1 - 50, y)], finds: [{ id: 'w5_pocket', x: m.pin.x, floor: y }], petals: [petal(at(190), y), petal(at(400), y, 20), petal(at(490), y, 20), petal(at(580), y, 20), petal(at(860), y), petal(at(950), y)] };
  });
  // 4 DOT'S FIRST TUG
  const drawer = (name: string, y: number, id: string) => road(name, 527, y, (at) => { m.drawers.push({ x: at(330), y }); return { tugs: [{ kind: 'drawer', x: at(330), floor: y, id }], petals: [petal(at(110), y), petal(at(410), y, 130), petal(at(495), y, 215)] }; });
  drawer('4 the first tug', 1105, 'drawer');
  road('4b up on the ledge', 460, 1105 - NEED.tug, (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(40), y), petal(at(280), y), petal(at(400), y)] }));
  road('4c orchids', 540, 845, (at, y) => ({ shyOrchids: [f(at(170), y), f(at(290), y)], props: [prop('pot', at(410), y)], petals: arc(at(410), y) }));
  // 5 IN THE WAY: on a bough; the hollow goes by under his feet
  road('5 the butler in the way', 1150, 800, (at, y) => {
    const low = y + 160;
    m.under = [at(300), at(1060), low]; m.two.push([at(385), at(980)]);
    return {
      floors: [ground(at(0), at(300), y), bough(at(385), at(980), y), ground(at(300), at(1060), low), ground(at(1060), at(1150), low - 70)],
      butlers2: [cup(at(730), y, 'cup')], softBeds: [{ kind: 'mossBed', x: at(640), floor: low }],
      petals: [petal(at(160), y), petal(at(343), y, 80), petal(at(480), y), petal(at(680), y, 116), petal(at(760), y, 130), petal(at(880), y), petal(at(500), low), petal(at(590), low, 80), petal(at(690), low, 80), petal(at(850), low), petal(at(1020), low)],
    };
  });
  road('5b a rest', 480, 935, (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(260), y), petal(at(400), y)] }));
  road('5c down again', 420, 990, (at, y) => ({ props: [prop('rug', at(230), y)], petals: arc(at(230), y, 105) }));
  road('5d and down', 340, 1060, (at, y) => ({ shyOrchids: [f(at(150), y)], petals: [petal(at(230), y)] }));
  // 6 THE CLOTH WHIPPED OFF
  const table = (name: string, y: number, w: number, id: string, tug: string) => road(name, 332 + w, y, (at) => ({
    cloths: [cloth(at(200), at(200 + w), y, id)], tugs: [{ kind: 'cloth', cloth: id, id: tug }], petals: [petal(at(80), y), petal(at(200 + w * 0.3), y, 120), petal(at(200 + w * 0.7), y, 150), petal(at(200 + w + 80), y, 235)],
  }));
  table('6 the cloth whipped off', Y56.low, 240, 'china', 'whip');
  ride('6b driven over the water', 640, 420, Y56.low - NEED.tug, 'ride', (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(50), y), petal(at(280), y), petal(at(1390), y), petal(at(1500), y)] }));
  road('6c a step down', 400, 990, (at, y) => ({ flags: [f(at(120), y)], shyOrchids: [f(at(260), y)], petals: [petal(at(330), y)] }));
  road('6d the bough or the road', 880, 1085, (at, y) => {
    const top = y - 170;
    m.two.push([at(95), at(740)]); m.stump = { x: at(520), y: top };
    return { floors: [ground(at(0), at(880), y), bough(at(95), at(740), top)], stumps: [{ x: m.stump.x, floor: top, id: 'high' }], props: [prop('pot', at(300), y), ...hard(prop('cup', at(560), y, true))], petals: [petal(at(200), top), petal(at(320), top), ...ring(m.stump.x, top), petal(at(300), y, 105), petal(at(560), y, 105), petal(at(800), y)] };
  });
  // 7 TEA FOR THE FLOWER: the flower one step out of the cloth
  road('7 before the turn', 300, 1115, (at, y) => ({ flags: [f(at(130), y)], petals: [petal(at(230), y)] }));
  const flower = (name: string, from: number, hide: [number, number] | null, id: string) => road(name, from + 231, Y56.low, (at, y) => {
    const fx = at(from + 140);
    m.flowers.push({ x: fx, y });
    return {
      ...(hide ? { cloths: [cloth(at(hide[0]), at(hide[1]), y, id + 'cloth')] } : {}), butlers2: [pour(at(hide ? hide[0] + 60 : from - 200), fx + 42, y, { stands: 'left' })], thirsty: [{ x: fx, floor: y, id }],
      petals: [petal(at(100), y), petal(fx, y, 170), petal(fx + 40, y, 250), petal(fx + 90, y, 300)],
    };
  });
  flower('7 tea for the flower', 700, [360, 700], 'flower');
  road('7b tossed up', 620, Y56.low - NEED.flower, (at, y) => ({ flags: [f(at(170), y)], petals: [petal(at(60), y, 60), petal(at(320), y), petal(at(500), y)] }));
  road('7b to the old tree', 500, 885, (at, y) => ({ props: [prop('cup', at(220), y)], climbs: [{ x: at(476), top: y - 260, bottom: y }], petals: [petal(at(220), y, 116), petal(at(476), y, 120), petal(at(476), y, 220)] }));
  road('7c the gallery', 560, 625, (at, y) => ({ flags: [f(at(150), y)], shyOrchids: [f(at(330), y), f(at(460), y)], petals: [petal(at(40), y), petal(at(395), y, 90)] }));
  road('7c the gap in the gallery', 700, 580, (at, y) => {
    const low = y + 150;
    m.two.push([at(105), at(560)]);
    return { floors: [ground(at(0), at(600), low), bough(at(105), at(560), y), ground(at(600), at(700), low - 70)], softBeds: [{ kind: 'bolster', x: at(330), floor: low }], petals: [petal(at(52), y, 85), petal(at(200), y), petal(at(330), y), petal(at(460), y), petal(at(280), low, 90), petal(at(390), low, 90)] };
  });
  // (the gallery's stairs: he offers from the step under him)
  road('7d stair one', 340, 745, (at, y) => ({ petals: [petal(at(170), y), petal(at(300), y, 80)] }));
  road('7d a cup from the step below', 560, 830, (at, y) => ({ butlers2: [cup(at(290), y, 'stair')], petals: [petal(at(120), y, 130), petal(at(290), y, 140), petal(at(450), y)] }));
  road('7d stair three', 420, 915, (at, y) => ({ flags: [f(at(120), y)], props: [prop('rug', at(280), y)], petals: [petal(at(280), y, 116)] }));
  road('7d stair four', 300, 1000, (at, y) => ({ shyOrchids: [f(at(160), y)], petals: [petal(at(220), y)] }));
  road('7d stair five', 380, 1080, (at, y) => ({ props: hard(prop('pot', at(200), y, true)), petals: [petal(at(200), y, 116), petal(at(330), y)] }));
  // 8 THE FULL ASK
  road('8 the long table', 1070, Y56.low, (at, y) => {
    const x1 = at(easy ? 720 : 800);
    return { flags: [f(at(90), y)], cloths: [cloth(at(300), x1, y, 'long')], butlers2: [pour(at(350), x1 - 40, y)], petals: [petal(at(200), y), petal(at(420), y, 20), petal(at(550), y, 20), petal(at(680), y, 20), petal(at(900), y), petal(at(1000), y)] };
  });
  drawer('8 the second drawer', 1105, 'drawer2');
  ride('8b driven again', 560, 620, 1105 - NEED.tug, 'ride2', (at, y) => ({ flags: [f(at(120), y)], butlers2: [cup(at(560 + NEED.ride + 480), y, 'bank')], petals: [petal(at(40), y), petal(at(250), y), petal(at(560 + NEED.ride + 480), y, 135)] }));
  road('8c down to the last flower', 360, 970, (at, y) => ({ flags: [f(at(110), y)], petals: [petal(at(230), y)] }));
  road('8c and down', 320, 1060, (at, y) => ({ shyOrchids: [f(at(170), y)], petals: [petal(at(80), y), petal(at(260), y)] }));
  flower('8d a flower in the open', 480, null, 'flower2');
  road('8e tossed up again', 420, Y56.low - NEED.flower, (at, y) => ({ flags: [f(at(170), y)], petals: [petal(at(60), y, 60), petal(at(330), y)] }));
  table('8e the last table', 975, 280, 'last', 'whip2');
  road('9 up from the table', 560, 975 - NEED.tug, (at, y) => ({ flags: [f(at(150), y)], props: [prop('pot', at(380), y)], petals: [petal(at(40), y), petal(at(380), y, 116), petal(at(500), y)] }));
  // 9 THE POT WITH HIS NAME, AND THE LAST BUTLER
  road('9 the pot with his name', 640, 713, (at, y) => { m.pot = { x: at(330), y }; return { tagPots: [{ x: at(330), floor: y, tag: 'Mr. Pokey' }], petals: [petal(at(180), y), petal(at(500), y)] }; });
  road('9 a step on', 380, 670, (at, y) => ({ flags: [f(at(140), y)], shyOrchids: [f(at(250), y)], petals: [petal(at(320), y)] }));
  road('9 the last butler', 860, 625, (at, y) => ({ butlers2: [cup(at(560), y, 'bow', { bow: true })], petals: [petal(at(150), y), petal(at(720), y), petal(at(810), y)] }));
  road('9 home', 900, 580, (at, y) => { m.exit = { x: at(380), y }; return { petals: [petal(at(100), y), petal(at(220), y)] }; });

  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return { layout: { width: c.x, height: Y56.height, spawn: f(160, 905), exit: f(m.exit.x, m.exit.y), waterY: Y56.water, beats }, marks: m };
}
const N = build56('normal'), E = build56('easy');
export const MARKS_56: Record<Setting, Marks56> = { normal: N.marks, easy: E.marks };
export const LEVEL_56: DirectLevel = { id: '5-6', layouts: [{ normal: N.layout, easy: E.layout }] };
