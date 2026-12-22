/**
 * 5-5 "The Golden Dare" (World 5's fifth stage, its spike; the lead's page direct-55.txt and his GO of 12-22): the whole level, hand-made.
 * One idea: "pick the golden orchid if you're brave, but then that resting place is gone", and its turn: what he took, he may give back where
 * it is worth more. Left to right and up, in dusk:
 *
 *   1 THE FIRST POST      on flat bark, nothing hard after it: he learns what picking means for free
 *   2 STEAM AND BASKETS   a steady pot under a gap, ridden up; three baskets over a basin whose own pot brings a miss back up
 *   3 THE SECOND POST     before the first breathing pot: early to the high boughs, late to the low road (and the pressed petal's nook)
 *   4 A GLIDE, THREE NOTES, SOFT   down to a bark perch, over three leaves, then soft ground he must keep walking on
 *   5 THE THIRD POST      the dear one: glide, breathing pot, two notes, a liana, bark. Then the lamps, a breath with two roads
 *   6 THE TURN            a pot lifts him to a lookout: the wilted post is over there, up the bare tree. Down, up two bare vines, to it
 *   7 THE LAST CROSSING   a pot, A SECOND WILTED POST, a pot out of step with it, two baskets, two lianas, a last climb, the tune
 *                         come back, one long glide home over the last steam
 *   8 THE ORCHID ROWS     they stand
 *
 * WHAT A POST COSTS (the rests behind it, by design): the first nothing; the second the baskets again; the third the glide, the notes and the
 * soft. WHAT AN ORCHID BUYS: planted at the first wilted post the bare climb, at the second the climb and the pot after it. Whoever carries none
 * has the plain flag at the climb's foot, and nobody says a word about it (pieces/darePiece.ts: the plant's card only while he carries one).
 *
 * Every piece is FROZEN (w5Dare.ts, w5Pads.ts, barRows.ts; the maker throws on a bad row). Easy (never harder in any number): the pieces'
 * own Easy, more bark on the perch and round the last two pots, a heart by every flag.
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_55); the pieces' first-time lines are their own (DARE_TEACH, W5_TEACH).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';
import { BASKET, DARE_MOMENTS, DARE_TEACH, leafArc } from '../w5Dare.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_55 = { keep: 'say.5-5.keep', take: 'say.5-5.take', gift: 'say.5-5.gift', rattle: 'say.5-5.rattle' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-5: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_55 = Object.fromEntries(Object.entries(LINE_IDS_55).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_55, string>;

/** the lianas' swing (a bar of four; Easy its own) */
export const TEMPO_55: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;

type Row = { x: number; floor: number; n: number; apart?: number };
type Pt = { x: number; floor: number };
const at = (x: number, floor: number): Pt => ({ x, floor });
const bark = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
/** one petal, its middle `up` px over the floor */
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x: Math.round(x), floor: Math.round(floor - (up - PETAL)), n: 1 });
/** a hop's petals: up, over, down */
const hop = (x: number, floor: number, half = 85): Row[] => [petal(x - half, floor, 60), petal(x, floor, 104), petal(x + half, floor, 60)];
/** petals on the leaf's own arc from a lip onto a landing, at these shares of the way */
const glide = (x: number, y: number, mid: number, ty: number, shares: readonly number[]): Row[] => {
  const arc = leafArc({ x, y, mid, ty, dir: 1 });
  return arc.length ? shares.map((u) => { const want = x + (mid - x) * u, q = arc.reduce((a, p) => (Math.abs(p.x - want) < Math.abs(a.x - want) ? p : a)); return petal(q.x, q.y, BASKET.petalUp); }) : [];
};

/** the heights (y of a top; y grows down) */
export const Y = {
  start: 2700, first: 2650, basin: 2640, high: 2320, second: 2450, low: 2250, lip: 2190, perch: 2336, soft: 2220, third: 2110, bank: 1838, lamps: 2010,
  stair: 1720, look: 1440, foot: 1690, wilted: 1240, islet: 1132, mid: 1028, liana: 986, top: 750, last: 634, height: 3300,
} as const;
/** where each piece stands */
export const X = {
  spawn: 180, gold: [960, 5150, 10150], wilted: [16870, 17560],
  steady: 2750, basinPot: 4650, breath: 5640, third: 10800, lift: [14820, 15560], one: 17230, two: 17910,
  nook: [5330, 5500], keepsake: 5410,
  lianas: [11982, 19550],
  flags: { first: 2280, high: 3640, low: 5935, high2: 5965, lip: 7930, lamps: 12410, lamps2: 13850, look: 15990, foot: 16675, basket: 18965 },
  lookLip: 16190, lip: 16990,
} as const;

export function build55(s: Setting): DirectLayout {
  const easy = s === 'easy';
  /** more bark on Easy (px) */
  const more = (n: number) => (easy ? n : 0);
  const beats: Beat[] = [];
  const beat = (name: string, x0: number, x1: number, r: Partial<Beat>) => {
    const petals = r.petals ?? [];
    const hearts = easy ? (r.flags ?? []).map((q) => at(q.x + (petals.some((p) => Math.abs(p.x - q.x - 60) < 50) ? -60 : 60), q.floor)) : [];
    beats.push({ name, x0, x1, ...r, ...(hearts.length ? { hearts } : {}) });
  };
  const F = X.flags;

  // 1 THE FIRST POST: orchids shut as he passes, the golden one does not; past it a dip with a bough over it
  beat('1 the first post', 0, 2500, {
    floors: [bark(0, 620, Y.start), bark(620, 1300, Y.first), bark(1300, 1900, 2730), bough(1400, 1840, 2570), bark(1900, 2180, Y.first), bark(2180, 2500, 2600)],
    shyOrchids: [at(360, Y.start), at(470, Y.start)], posts: [at(X.gold[0], Y.first)], flags: [at(F.first, 2600)],
    says: [{ x: X.gold[0] - 30, text: LINES_55.keep, story: 'Dot', on: DARE_MOMENTS.kept }, { x: X.gold[0] - 30, text: LINES_55.take, story: 'Dot', on: DARE_MOMENTS.taken },
      // (the steam's own card, laid here so Normal hears it too: two cards in 30 s is Tips' most, and the post has had them; the thing is
      //  named, so whichever comes first is the only one)
      { x: 2210, text: DARE_TEACH.warmSteam, teach: true, thing: 'warmSteam' }],
    petals: [petal(300, Y.start), petal(560, Y.start, 60), petal(700, Y.first, 60), petal(1190, Y.first), petal(1350, Y.first, 70), petal(1470, 2570), petal(1770, 2570), petal(1640, 2730), petal(1960, Y.first)],
  });

  // 2 STEAM: only the pot goes up to the high ledge (a miss is a walk back to it), petals up its breath; then three baskets, the basin under
  //   them the second road, its own pot at the far end
  beat('2a the steady pot', 2500, 2920, {
    floors: [bark(2500, 2920, 2830)], steam: [{ x: X.steady, floor: 2830, top: 2220 }],
    petals: [petal(X.steady, 2600, 0), petal(X.steady, 2430, 0), petal(X.steady + 70, 2290, 0)],
  });
  beat('2b the high ledge', 2920, 3700, {
    floors: [bark(2920, 3350, 2370), bark(3350, 3700, Y.high)], shyOrchids: [at(3110, 2370)], flags: [at(F.high, Y.high)],
    petals: [petal(3020, 2370), petal(3230, 2370), petal(3430, Y.high)],
  });
  beat('2c the baskets', 3700, 4800, {
    // (two ways out of the basin: a vine back up the near wall, in sight of whoever drops off the first basket, and the pot on past the petals)
    floors: [bark(3700, 4800, Y.basin)], climbs: [{ x: 3724, top: Y.high, bottom: Y.basin }], steam: [{ x: X.basinPot, floor: Y.basin, top: 2270, flip: true }],
    basketRows: [{ from: at(3700, Y.high), baskets: [{ x: 3880, y: 2300 }, { x: 4230, y: 2370 }, { x: 4440, y: 2340 }], to: at(4800, Y.second) }],
    petals: [petal(3940, Y.basin), petal(4200, Y.basin), petal(4460, Y.basin)],
  });

  // 3 THE SECOND POST, then the first breath; the pressed petal's nook beside the low steam's top, out of any jump from the bank
  /** the boughs hang the toy's 210 over the low road: out of any jump from it, and near enough that who wants the low road steps down */
  const up = Y.low - 210;
  const lowTop = Y.second - 300, highTop = up - 120;
  beat('3a the second post', 4800, 5400, {
    floors: [bark(4800, 5400, Y.second)], posts: [at(X.gold[1], Y.second)],
    says: [{ x: X.gold[1] - 30, text: LINES_55.gift, story: 'Pokey', on: DARE_MOMENTS.taken2 }, { x: 5010, text: LINES_55.rattle, story: 'Dot' }],
    petals: [petal(4930, Y.second)],
  });
  beat('3b the first breath', 5400, 5880, {
    floors: [bark(5495, 5785, Y.second + 170), bough(X.nook[0], X.nook[1], lowTop + 64)],
    steam: [{ x: X.breath, floor: Y.second + 170, top: lowTop, high: highTop, breath: { rest: 1.6 } }],
    finds: [{ x: X.keepsake, floor: lowTop + 64, id: 'w5_keepsake' }],
    petals: [petal(X.breath, 2300, 0), petal(X.breath + 60, 2130, 0)],
  });
  beat('3c the high road and the low', 5880, 8000, {
    floors: [bark(5880, 6500, Y.low), bark(6500, 6900, Y.low + 70), bark(6900, 7450, Y.low), bark(7450, 8000, Y.lip), bough(5875, 6420, up), bough(6620, 7060, up + 40)],
    flags: [at(F.low, Y.low), at(F.high2, up), at(F.lip, Y.lip)], shyOrchids: [at(7200, Y.low), at(7300, Y.low)],
    petals: [
      petal(6040, up), petal(6200, up, 50), petal(6360, up), petal(6680, up + 40), petal(6830, up + 40, 50), petal(6980, up + 40),
      petal(6700, Y.low + 70), petal(7090, Y.low), petal(7420, Y.low, 70), petal(7640, Y.lip),
    ],
  });

  // 4 A GLIDE to a bark perch, three notes up, then two moss beds end to end: land and keep walking
  const perch = 8360 - more(40);
  beat('4a the glide', 8000, 8580, { floors: [bark(perch, 8580, Y.perch)], petals: glide(8000, Y.lip, perch + 60, Y.perch, [0.2, 0.52, 0.84]) });
  beat('4b three notes', 8580, 9040, {
    pads: [{ id: 'three', at: [{ x: 8656, y: 2285, n: 0 }, { x: 8806, y: 2250, n: 2 }, { x: 8956, y: 2215, n: 4 }] }],
    petals: [petal(8731, 2268, 110), petal(8881, 2233, 110)],
  });
  beat('4c soft', 9040, 9900, {
    floors: [bark(9040, 9170, Y.soft), bark(9170, 9640, Y.soft), bark(9640, 9900, 2170), bough(9690, 9985, 1990)],
    softBeds: [{ kind: 'mossBed', x: 9282, floor: Y.soft, take: 'A' }, { kind: 'mossBed', x: 9517, floor: Y.soft, take: 'B' }],
    petals: [petal(9282, Y.soft, 74), petal(9400, Y.soft, 74), petal(9517, Y.soft, 74), petal(9740, 1990), petal(9880, 1990)],
  });

  // 5 THE THIRD POST, the dear one; then the hardest piece. A missed note lands on the pot's own bark: he rides again
  beat('5a the third post', 9900, 10400, { floors: [bark(9900, 10400, Y.third)], posts: [at(X.gold[2], Y.third)], petals: [petal(10000, Y.third), petal(10340, Y.third, 60)] });
  beat('5b glide, steam, two notes', 10400, 11600, {
    // (a missed note: down onto the pot's own bark, back to the pot, and ride again. No vine out of there: hung by the bank it was caught in
    //  the air with both leaves shut, hung by the perch it was a way round the pot. The bank past the notes stands out of any flight)
    floors: [bark(10655, 11600, Y.third + 170), bough(11095 - more(15), 11270, Y.third - 80)],
    steam: [{ x: X.third, floor: Y.third + 170, top: Y.third - 280, breath: { rest: 1.6, offset: 2 } }],
    pads: [{ id: 'high', at: [{ x: 11336, y: Y.third - 144, n: 1 }, { x: 11480, y: Y.third - 208, n: 3 }] }],
    petals: [petal(10480, Y.third, 84), petal(10590, Y.third, 0), petal(X.third, 1990, 0), petal(X.third + 60, 1890, 0), petal(11408, Y.third - 176, 110)],
  });
  beat('5c the liana', 11600, 12180, {
    floors: [bark(11600, 11794, Y.bank)], lianas: [{ x: X.lianas[0], top: Y.bank - 430, bottom: Y.bank - 20 }], petals: [petal(11690, Y.bank), petal(12110, Y.lamps, 130)],
  });
  // 5d THE LAMPS: a breath, two hollows with a bough over each: a bed under the first, a stump's secret on the second
  beat('5d the lamps', 12180, 14610, {
    floors: [
      bark(12180, 12550, Y.lamps), bark(12550, 12810, 1960), bark(12810, 13610, 2080), bough(12890, 13550, 1900),
      bark(13610, 14070, 1990), bark(14070, 14610, 2060), bough(14130, 14560, 1880),
    ],
    flags: [at(F.lamps, Y.lamps), at(F.lamps2, 1990)], softBeds: [{ kind: 'mossBed', x: 13230, floor: 2080 }], stumps: [{ x: 14350, floor: 1880, id: 'lamps' }],
    shyOrchids: [at(12680, 1960), at(13690, 1990), at(13960, 1990)],
    petals: [
      petal(12540, Y.lamps, 70), petal(12750, 1960), petal(13010, 1900), petal(13210, 1900, 50), petal(13410, 1900), petal(13230, 2080, 70),
      petal(14490, 1880, 60), 
    ],
  });

  // 6 THE TURN. Two pots lift him to the LOOKOUT, the second one breathing; from there, level with the bare tree: over there, up it, a grey
  //   post. Down to its foot (the plain flag), and up two bare vines, nothing on them. In sight from the lookout sideways, from the foot upright
  beat('6a the lift', 14610, 15030, {
    floors: [bark(14610, 15030, 2180)], steam: [{ x: X.lift[0], floor: 2180, top: 1570 }],
    petals: [petal(X.lift[0], 1930, 0), petal(X.lift[0] + 30, 1740, 0)],
  });
  beat('6a the lift that breathes', 15030, 15770, {
    floors: [bark(15030, 15350, Y.stair), bark(15350, 15770, Y.stair + 180)], steam: [{ x: X.lift[1], floor: Y.stair + 180, top: Y.look - 150, breath: { rest: 1.6, offset: 1 } }],
    petals: [petal(15210, Y.stair), petal(X.lift[1], 1720, 0), petal(X.lift[1], 1590, 0), petal(X.lift[1] + 70, 1440, 0)],
  });
  beat('6b the lookout', 15770, X.lookLip, { floors: [bark(15770, X.lookLip, Y.look)], flags: [at(F.look, Y.look)], petals: [petal(15870, Y.look), petal(16130, Y.look)] });
  const w = X.wilted[0], foot = Y.foot;
  beat('6c the bare tree', X.lookLip, w - 80, {
    floors: [bark(X.lookLip, w - 80, foot), bough(w - 320, w - 128, foot - 225)], flags: [at(F.foot, foot)],
    climbs: [{ x: w - 104, top: foot - 225, bottom: foot }, { x: w - 344, top: Y.wilted, bottom: foot - 225 }],
  });
  beat('6d the wilted post', w - 320, X.lip, { floors: [bough(w - 320, w - 80, Y.wilted), bark(w - 80, X.lip, Y.wilted)], posts: [{ ...at(w, Y.wilted), wilted: true }] });

  // 7 THE LAST CROSSING, the full ask: a pot, the second wilted post, a pot out of step with it, the baskets; then two lianas, the last
  //   climb, the tune come back. The post stands BETWEEN the pots: a narrow islet there was flown over from the first pot straight into the
  //   second, its lid never read. Each bank is wide enough to catch whoever leaves a pot from its top
  const wide = more(20), rest = X.lip + 480, m = rest + 680;
  beat('7a the first pot', X.lip, rest, { floors: [bark(X.one - 145 - wide, X.one + 145 + wide, Y.wilted + 170)], steam: [{ x: X.one, floor: Y.wilted + 170, top: Y.wilted - 260, breath: { rest: 1.6 } }] });
  beat('7b the second wilted post', rest, rest + 200, { floors: [bark(rest, rest + 200, Y.islet)], posts: [{ ...at(X.wilted[1], Y.islet), wilted: true }] });
  beat('7c the second pot', rest + 200, m + 200, {
    floors: [bark(X.two - 145 - wide, X.two + 145 + wide, Y.islet + 168), bark(m, m + 200, Y.mid)],
    steam: [{ x: X.two, floor: Y.islet + 168, top: Y.mid - 168, breath: { rest: 1.6, offset: 4 } }],
  });
  beat('7d the baskets', m + 200, m + 790, { basketRows: [{ from: at(m + 200, Y.mid), baskets: [{ x: m + 395, y: Y.mid - 22 }, { x: m + 640, y: Y.mid + 4 }], to: at(m + 790, Y.liana) }] });
  const k = m + 790, v = X.lianas[1], step = v + 206, v2 = step + 170 + 188, far = v2 + 206;
  beat('7e two lianas', k, far + 420, {
    floors: [bark(k, v - 188, Y.liana), bark(step, step + 170, Y.liana), bark(far, far + 420, Y.liana)], flags: [at(F.basket, Y.liana), at(far + 180, Y.liana)],
    lianas: [v, v2].map((x) => ({ x, top: Y.liana - 430, bottom: Y.liana - 20 })),
    petals: [petal(k + 180, Y.liana), petal(k + 350, Y.liana), petal(v + 142, Y.liana, 130), petal(v2 + 142, Y.liana, 130), petal(far + 90, Y.liana)],
  });
  // 7f THE LAST CLIMB: its wall stands right after the lianas, so whoever flies off the second one high comes down before it
  const wall = far + 420, q = wall + 380, z = q + 460;
  beat('7f the last climb', wall - 24, q, {
    floors: [bark(wall, q, Y.top)], climbs: [{ x: wall - 24, top: Y.top, bottom: Y.liana }], flags: [at(wall + 180, Y.top)],
    petals: [petal(wall - 24, Y.liana - 130, 0), petal(wall - 24, Y.liana - 220, 0), petal(wall + 290, Y.top)],
  });
  // 7g THE TUNE COMES BACK, at the top of it all: 5-5's own three notes, the far leaf opening first (the pads' own echo)
  beat('7g the tune comes back', q, z + 300, {
    floors: [bark(z, z + 300, Y.last)],
    pads: [{ id: 'back', echo: 'three', at: [{ x: q + 76, y: Y.top - 5 }, { x: q + 226, y: Y.top - 40 }, { x: q + 376, y: Y.top - 75 }] }],
    petals: [petal(q + 151, Y.top - 22, 110), petal(q + 301, Y.top - 57, 110)],
  });
  // 7h THE LONG GLIDE HOME: off the last lip into the steam, up it, and down the light: one unbroken line of petals
  const lip = z + 300, sun = lip + 500, top = Y.last + 20, home = lip + 760, H = Y.last + 290;
  beat('7h the long glide home', lip, home, {
    floors: [bark(sun - 150, sun + 150, Y.last + 420)], steam: [{ x: sun, floor: Y.last + 420, top }],
    petals: [petal(lip + 110, Y.last, 90), petal(lip + 240, Y.last, -28), petal(lip + 360, Y.last, -86), petal(sun - 20, Y.last + 170, 0), petal(sun + 20, Y.last + 60, 0), petal(sun + 70, top + 14, 0), petal(home + 200, H)],
  });

  // 8 THE BRANCH WHERE THE ORCHIDS HANG IN ROWS
  const end = home + 2110;
  beat('8 the orchid rows', home, end, {
    floors: [bark(home, home + 530, H), bark(home + 530, home + 1290, H + 70), bough(home + 590, home + 1230, H - 110), bark(home + 1290, home + 1730, H - 20), bark(home + 1730, end, H - 80)],
    flags: [at(home + 250, H)], shyOrchids: [...[690, 800, 910, 1020, 1130].map((x) => at(home + x, H - 110)), at(home + 1430, H - 20), at(home + 1560, H - 20)],
    petals: [petal(home + 470, H, 60), ...[650, 810, 970, 1130].map((x, n) => petal(home + x, H - 110, n % 2 ? 50 : PETAL)), petal(home + 1150, H + 70), petal(home + 1370, H - 20), petal(home + 1650, H - 20)],
  });
  const width = end, exit = at(end - 200, H - 80);
  return { width, height: Y.height, spawn: at(X.spawn, Y.start), exit, tempo: TEMPO_55, light: [{ x: 0, mood: 'dusk' }], beats };
}
export const LEVEL_55: DirectLevel = { id: '5-5', layouts: [{ normal: build55('normal'), easy: build55('easy') }] };
