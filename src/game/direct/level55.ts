/**
 * 5-5 "The Golden Dare" (World 5's fifth stage, its spike; the lead's page direct-55.txt and his GO of 12-22): the whole level, hand-made.
 * One idea: "pick the golden orchid if you're brave, but then that resting place is gone", and its turn: what he took, he may give back where
 * it is worth more. Left to right and up, gold to dusk to the lamps:
 *
 *   1 THE FIRST POST      on flat bark, nothing hard after it: he learns what picking means for free
 *   2 STEAM AND BASKETS   a steady pot under a gap, ridden up; three baskets over a basin whose own pot brings a miss back up
 *   3 THE SECOND POST     before the first breathing pot: early to the high boughs, late to the low road (and the pressed petal's nook)
 *   4 A GLIDE, THREE NOTES, SOFT   down to a bark perch, over three leaves, then soft ground he must keep walking on
 *   5 THE THIRD POST      the dear one: the full leap right behind it, onto a breathing pot's bank; two notes, a liana. Then the lamps,
 *                         a breath, and the full leap onto a breaking bough
 *   6 THE TURN            a pot lifts him to a lookout: the wilted post is over there, up the bare tree. Down, up two bare vines, to it
 *   7 THE LAST CROSSING   a pot, A SECOND WILTED POST, a pot out of step with it, the crux's flag, then TWO FULL LEAPS in a row with a breaking bough
 *                         between them (the crux)
 *   8 THE LAST DARE       a fourth golden post right after the crux, and an orchid with no bare post left to go to: he carries it out. A pot's
 *                         breath between two flights, a breaking bough. The tune come back, one full leap more, one long glide home over the last steam
 *   9 THE ORCHID ROWS     they stand
 *
 * WHAT A POST COSTS (the rests behind it, by design): the first nothing; the second the baskets again; the third the notes, the soft
 * ground and the baskets, with the full leap still to do. WHAT AN ORCHID BUYS: planted at the first wilted post the bare climb, at the second the pot before the crux. Whoever carries none
 * has the plain flag halfway up the climb, and nobody says a word about it (pieces/darePiece.ts: the plant's card only while he carries one).
 *
 * Every piece is FROZEN (w5Dare.ts, w5Pads.ts, barRows.ts; the maker throws on a bad row). Easy (never harder in any number): the pieces'
 * own Easy, every full leap 200 px shorter and no breaking bough, more bark round the last two pots, a heart by every flag.
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_55); the pieces' first-time lines are their own (DARE_TEACH, W5_TEACH).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';
import { BASKET, DARE_MOMENTS, DARE_TEACH, leafArc } from '../w5Dare.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_55 = { keep: 'say.5-5.keep', take: 'say.5-5.take', gift: 'say.5-5.gift', rested: 'say.5-5.rested', rattle: 'say.5-5.rattle', top: 'say.5-5.top' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-5: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_55 = Object.fromEntries(Object.entries(LINE_IDS_55).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_55, string>;

/** the lianas' swing (a bar of four; Easy its own) */
export const TEMPO_55: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0, silent: true };
/** the pots hold their breath this long (s): the first one's is shorter (he is learning it), and the crux's two shorter still (from the
 *  tree's foot to its last leap is never a long way back; they are out of step, and that is the ask) */
const REST = 1.2, CRUX = 1;
type Breath = { breath?: { rest: number; offset?: number } };
/** ONLY WHERE IT IS THE ASK does a pot breathe (nobody stands and waits: Matt; the lead, 12-23): on Normal the first, the one over nothing, the two before
 *  the crux and the last dare's; the third and the lift pour steadily. On Easy only the first, which teaches it */
const breathes = (easy: boolean, rest: number, offset?: number): Breath => (easy ? {} : { breath: { rest, ...(offset ? { offset } : {}) } });
/** the last leap of the level (px): off the breaking bough at the last dare */
const LAST = 440;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;

type Row = { x: number; floor: number; n: number; apart?: number };
type Pt = { x: number; floor: number };
const at = (x: number, floor: number): Pt => ({ x, floor });
const bark = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
/** a bough hung on silk from over the screen, as 5-4's and 5-8's are */
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24, hung: true });
/** a branch grown out of the bare tree's trunk */
const branch = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
/** a bough that breaks under him (1.1 s) */
const breaking = (x0: number, x1: number, y: number): Floor => ({ ...bough(x0, x1, y), crumble: true });
/** one petal, its middle `up` px over the floor */
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x: Math.round(x), floor: Math.round(floor - (up - PETAL)), n: 1 });
/** a breathing pot's ride: one petal up the middle of its steam, one off its top toward the next floor, at the height he leaves it (flown) */
const ride = (x: number, top: number): Row[] => [petal(x, top + 190, 0), petal(x + 85, top + 10, 0)];
/** the line of a full leap of `len` from lip `x`: one petal over the hop and two down the leaf's long slant to the far wood, all on the flight
 *  itself as the engine flies it. (The second used to hang in the middle, 170 px under him: whoever steered for it fell short. None can hang in the
 *  middle at the true height: the level check's petal reach knows one jump and the leaf, not two, levelCheck.ts:1608) */
const onArc = (x: number, drop: number) => Math.min(178 - (x - 180) * 0.455, 186 - drop);
const leapLine = (x: number, floor: number, len: number, drop = 146): Row[] => [petal(x + 135, floor, 125), petal(x + len - 146, floor, onArc(len - 146, drop)), petal(x + len - 55, floor, onArc(len - 55, drop))];
/** a hop's petals: up, over, down */
const hop = (x: number, floor: number, half = 85): Row[] => [petal(x - half, floor, 60), petal(x, floor, 104), petal(x + half, floor, 60)];
/** petals on the leaf's own arc from a lip onto a landing, at these shares of the way */
const glide = (x: number, y: number, mid: number, ty: number, shares: readonly number[]): Row[] => {
  const arc = leafArc({ x, y, mid, ty, dir: 1 });
  return arc.length ? shares.map((u) => { const want = x + (mid - x) * u, q = arc.reduce((a, p) => (Math.abs(p.x - want) < Math.abs(a.x - want) ? p : a)); return petal(q.x, q.y, BASKET.petalUp); }) : [];
};

/** the heights (y of a top; y grows down) */
export const Y = {
  start: 2700, first: 2650, basin: 2640, high: 2320, second: 2450, low: 2250, lip: 2146, perch: 2292, soft: 2176, third: 2366, bank: 2044, lamps: 2010,
  swing: 2010, stair: 1600, look: 1320, foot: 1500, wilted: 1120, islet: 1012, mid: 908, top: 914, last: 798, height: 3300,
} as const;
/** where each piece stands */
export const X = {
  spawn: 160, gold: [650, 4350, 9335, 19083], wilted: [16103, 16893],
  steady: 2150, basinPot: 3850, breath: 4840, real: 5840, third: 10170, one: 16563, two: 17243,
  nook: [4530, 4700], keepsake: 4610,
  lianas: [11485, 13223],
  flags: { high: 2840, lip: 6190, perch: 7040, bank: 11110, foot: 15865, crux: 17560 },
  lookLip: 15423, lip: 16323,
} as const;

export function build55(s: Setting): DirectLayout {
  const easy = s === 'easy';
  /** more bark on Easy (px) */
  const more = (n: number) => (easy ? n : 0);
  const beats: Beat[] = [];
  const beat = (name: string, x0: number, x1: number, r: Partial<Beat>) => {
    const petals = r.petals ?? [];
    // (Easy: a heart just past every resting place, plain flag or orchid, so no stretch from one to the next goes without one. The lead, 12-22)
    const past = (q: { x: number; floor: number }, by: number) => {
      const floor = (r.floors ?? []).find((f) => f.y === q.floor && q.x >= f.x0 && q.x <= f.x1), near = petals.some((p) => Math.abs(p.x - q.x - by) < 50);
      return at(Math.min(q.x + (near ? 120 : by), (floor?.x1 ?? Infinity) - 8), q.floor);
    };
    // (90 past an orchid: clear of its stump's roots)
    const hearts = easy ? [...(r.flags ?? []).map((q) => past(q, 60)), ...(r.posts ?? []).map((q) => past(q, 90))] : [];
    beats.push({ name, x0, x1, ...r, ...(hearts.length ? { hearts } : {}) });
  };
  const F = X.flags;

  // 1 THE FIRST POST: orchids shut as he passes, the golden one does not. Past it two gaps, a deep hollow under each: a miss costs the climb out.
  //   Over the second one the level's first BREAKING BOUGH, and another on the way to the baskets: met where a drop costs nothing, on Easy too
  beat('1 the first post', 0, 1900, {
    floors: [bark(0, 430, Y.start), bark(430, 860, Y.first), bark(860, 1040, 2815), bark(1040, 1390, Y.first), bark(1390, 1610, 2815), bark(1610, 1900, Y.first), breaking(1390, 1610, Y.first)],
    shyOrchids: [at(290, Y.start), at(380, Y.start)], posts: [at(X.gold[0], Y.first)],
    // (rested: put back at a golden post for the first time, wherever it stands: one row, no upper x)
    says: [{ x: 40, text: LINES_55.rested, story: 'Dot', on: DARE_MOMENTS.rested }, { x: X.gold[0] - 30, text: LINES_55.keep, story: 'Dot', on: DARE_MOMENTS.kept }, { x: X.gold[0] - 30, text: LINES_55.take, story: 'Dot', on: DARE_MOMENTS.taken },
      // (the steam's own card, laid here so Normal hears it too: two cards in 30 s is Tips' most, and the post has had them; the thing is
      //  named, so whichever comes first is the only one)
      { x: 1640, text: DARE_TEACH.warmSteam, teach: true, thing: 'warmSteam' }],
    petals: [petal(400, Y.start, 60), petal(950, Y.first, 100), petal(1505, Y.first, 100)],
  });

  // 2 STEAM: only the pot goes up to the high ledge (a miss is a walk back to it); then three baskets, the basin under them the second road
  beat('2a the steady pot', 1900, 2320, {
    floors: [bark(1900, 2320, 2830)], steam: [{ x: X.steady, floor: 2830, top: 2220 }],
    petals: [petal(X.steady, 2600, 0), petal(X.steady, 2430, 0), petal(X.steady + 70, 2290, 0)],
  });
  beat('2b the high ledge', 2320, 2900, {
    floors: [bark(2320, 2620, Y.high), breaking(2620, 2740, Y.high), bough(2740, 2900, Y.high)], shyOrchids: [at(2400, Y.high)], flags: [at(F.high, Y.high)], petals: [petal(2470, Y.high), petal(2680, Y.high)],
  });
  beat('2c the baskets', 2900, 4000, {
    // (a flight of petals down there, one long leaf to take all three. Two ways out of the basin: a vine back up the near wall, in sight of whoever drops off the first basket, and the pot on past the petals)
    floors: [bark(2620, 4000, Y.basin)], climbs: [{ x: 2644, top: Y.high, bottom: Y.basin }], steam: [{ x: X.basinPot, floor: Y.basin, top: 2270, flip: true }],
    basketRows: [{ from: at(2900, Y.high), baskets: [{ x: 3080, y: 2300 }, { x: 3430, y: 2370 }, { x: 3640, y: 2340 }], to: at(4000, Y.second) }],
    petals: [petal(3240, Y.basin, 130), petal(3390, Y.basin, 150), petal(3540, Y.basin, 90)],
  });

  // 3 THE SECOND POST, then a pot that breathes, SAFE: bark under all of it. Early the high bough, late the low road, and the pressed petal's
  //   nook beside the low steam's top, out of any jump from the bank
  /** the bough hangs the toy's 210 over the low road: out of any jump from it, and near enough that who wants the low road steps down */
  const up = Y.low - 210;
  const lowTop = Y.second - 300, highTop = up - 120;
  beat('3a the second post', 4000, 4600, {
    floors: [bark(4000, 4600, Y.second)], posts: [at(X.gold[1], Y.second)],
    says: [{ x: 4180, passX: 5090, text: LINES_55.rattle, story: 'Dot' }], petals: [petal(4130, Y.second)],
  });
  beat('3b the first breath', 4600, 5080, {
    floors: [bark(4600, 4980, Y.second + 170), bough(X.nook[0], X.nook[1], lowTop + 64)],
    steam: [{ x: X.breath, floor: Y.second + 170, top: lowTop, high: highTop, breath: { rest: 1 } }],
    finds: [{ x: X.keepsake, floor: lowTop + 64, id: 'w5_keepsake' }], petals: [petal(X.breath, 2300, 0), petal(X.breath + 60, 2130, 0)],
  });
  // 3c THE SAME POT OVER NOTHING. The brave way is the bough: off its end, both jumps and the whole leaf, over the pit without the steam
  // (its bank runs on under the lip: whoever holds the leaf off the high bough flies over the pot, and is down on the moss beside it, not in the valley)
  beat('3c the breath over nothing', 5080, 6500, {
    floors: [bark(4980, 5600, Y.low), bough(5075, 5400, up), bark(X.real - 145, 6120, Y.low + 170), bough(6080, 6360, Y.lip)],
    steam: [{ x: X.real, floor: Y.low + 170, top: Y.lip - 170, ...breathes(easy, REST, 2) }], flags: [at(F.lip, Y.lip)],
    petals: [petal(5180, up), petal(5340, up, 50), petal(5500, up, 70), petal(X.real - 40, 2160, 0), petal(X.real + 40, 2030, 0), petal(5330, Y.low), petal(6230, Y.lip)],
  });

  // 4 A GLIDE to a bark perch, three notes up over the drop, then a moss bed: land and keep walking
  const perch = 6930 - more(200);
  beat('4a the full leap', 6500, 7080, { floors: [bough(perch, 7080, Y.perch)], flags: [at(F.perch, Y.perch)], petals: [...leapLine(6360, Y.lip, 570)] });
  beat('4b three notes', 7080, 7540, {
    // (the tune starts as he lands, not while he is still in the air: he came down just too late for the first leaf and stood 4.7 s)
    pads: [{ id: 'three', wake: 200, at: [{ x: 7156, y: Y.perch - 51, n: 0 }, { x: 7306, y: Y.perch - 86, n: 2 }, { x: 7456, y: Y.perch - 121, n: 4 }] }],
    petals: [petal(7231, Y.perch - 68, 110), petal(7381, Y.perch - 103, 110)],
  });
  beat('4c soft', 7540, 7930, { floors: [bark(7540, 7930, Y.soft)], softBeds: [{ kind: 'mossBed', x: 7750, floor: Y.soft, take: 'A' }], petals: [petal(7750, Y.soft, 74)] });

  // 4d THE BASKETS OVER NOTHING, down the valley, and no basin. Each one stands where a held jump comes down, off the bank and off the basket
  //   before it, on it or past it (FLOWN by the bots, 12-22): 30 px off, and one held jump sails over a basket and falls short of the next
  beat('4d the baskets over nothing', 7930, 9085, {
    basketRows: [{ from: at(7930, Y.soft), baskets: [{ x: 8320, y: Y.soft + 70 }, { x: 8540, y: Y.soft + 95 }, { x: 8905, y: Y.soft + 185 }], to: at(9085, Y.third) }],
  });

  // 5 THE THIRD POST, the dear one; then steam and leaves at once
  const p = 9480, D = p + 335 - 10400;
  beat('5a the third post', 9085, p, { floors: [bough(9085, p, Y.third)], posts: [at(X.gold[2], Y.third)] });
  // (whoever picks the third one leaps with no rest behind him: the full leap, onto the pot's own bank. Easy: the bank reaches out to him)
  beat('5b glide, steam, two notes', p, 11600 + D, {
    // (this is the level's fifth teapot: Dot's aunt is said beside it, wayside.ts 'pot:5')
    // (this pot pours steadily, so the glide off the post runs straight up it; breathing, it held a child 30 s at one place)
    // (a missed note: down onto the pot's own bark, back to the pot, and ride again. No vine out of there: hung by the bank it was caught in
    //  the air with both leaves shut, hung by the perch it was a way round the pot. The bank past the notes stands out of any flight)
    floors: [bark(10650 + D - more(200), 11600 + D, Y.third + 170), bough(10884 + D, 11270 + D, Y.third - 130)],
    steam: [{ x: X.third, floor: Y.third + 170, top: Y.third - 310, flip: true }],
    pads: [{ id: 'high', at: [{ x: 11336 + D, y: Y.third - 194, n: 1 }, { x: 11480 + D, y: Y.third - 258, n: 3 }] }],
    petals: [...leapLine(p, Y.third, 585), ...ride(X.third, Y.third - 310), petal(11408 + D, Y.third - 226, 110)],
  });
  // (a bank with lower ground against it is 300 px wide: the painter's root wall is 230, and its foot hung out of the far side of a narrower one,
  //  whose painted edge curves in by 60 down there)
  beat('5c the liana', 11600 + D, 12180 + D, {
    floors: [bark(11600 + D, 11900 + D, Y.bank)], flags: [at(F.bank, Y.bank)], lianas: [{ x: X.lianas[0], top: Y.bank - 430, bottom: Y.bank - 20 }], petals: [petal(11690 + D, Y.bank), petal(12110 + D, Y.lamps, 130)],
  });
  // 5d THE LAMPS: a breath. One long bough at the height a good swing comes down to, the rest is on the bank before the liana, where he
  //   always stands. Nothing on it but Dot's line for the leap at its end, said as he lands (the stump stood here, and its own card came
  //   first: hers was said when he was already in the air)
  const dusk = 12180 + D;
  beat('5d the lamps', dusk, 12235, {
    // (Dot, once, before the first leap that lands level with him: the lead's words, 12-23. From the moment he is off the liana: a good swing sets him
    //  down 200 px before the lip, and said only then it came as he leapt)
    says: [{ x: 11700, passX: 12690, text: LINES_55.top, story: 'Dot' }],
    // (and she flies it: upright a whole leap is wider than the view, and the view opens as far as she goes)
    shows: [{ x: 12120, floor: Y.lamps, to: { x: 12710, floor: Y.swing } }],
    floors: [bough(dusk, 12235, Y.lamps)],
    petals: [petal(11775, Y.lamps, 70), petal(11955, Y.lamps, 60)],
  });

  // 5e THE FULL LEAP again, off the lamps, landing level with him (no drop forgives a second jump that comes late), lip and landing in one upright view: the bough he lands on crumbles, solid wood right behind it and a flag. On Easy it holds
  beat('5e the full leap', 12235, 13035, {
    floors: [{ ...bough(12675 - more(200), 12825, Y.swing), ...(easy ? {} : { crumble: true as const }) }, bough(12825, 13035, Y.swing)], flags: [at(12983, Y.swing)], petals: [...leapLine(12235, Y.lamps, 440, 0)],
  });

  // 5f TWO LIANAS over the valley, and the climb they fly him into: its wall stands right after, so whoever leaves the second one high comes
  //   down before it
  const v = X.lianas[1], step = v + 206, v2 = step + 120 + 188, far = v2 + 206, wall = far + 300;
  beat('5f two lianas', v - 188, wall, {
    floors: [bough(step, step + 120 + more(50), Y.swing), bark(far, wall, Y.swing)], lianas: [v, v2].map((x) => ({ x, top: Y.swing - 430, bottom: Y.swing - 20 })),
    climbs: [{ x: wall - 24, top: Y.stair, bottom: Y.swing }], petals: [petal(v + 142, Y.swing, 130), petal(v2 + 142, Y.swing, 130), petal(wall - 24, Y.swing - 200, 0)],
  });

  // 6 THE TURN. A pot lifts him to the LOOKOUT, level with the bare tree: over there, up it, a grey post. Down to its foot (the
  //   plain flag), and up two bare vines, nothing on them. In sight from the lookout sideways, from the foot upright
  beat('6a the lift', wall, wall + 740, {
    flags: [at(wall + 120, Y.stair)], floors: [bark(wall, wall + 320, Y.stair), bark(wall + 320, wall + 740, Y.stair + 180)],
    steam: [{ x: wall + 490, floor: Y.stair + 180, top: Y.look - 150 }], petals: ride(wall + 490, Y.look - 150),
  });
  const look = wall + 740, w = X.wilted[0], foot = Y.foot;
  // (one petal off its lip, on the way down to the tree's foot. The tree itself stays bare: nothing grows there till he gives the orchid back)
  // (the stump's secret stands here, where nothing asks anything: at the lamps and at the leap's landing its card pushed Dot's line for the leap aside, and
  //  that one came back on the vine)
  beat('6b the lookout', look, X.lookLip, { stumps: [{ x: look + 230, floor: Y.look, id: 'lamps' }], floors: [bark(look, X.lookLip, Y.look)], petals: [petal(X.lookLip + 90, Y.look, 110)] });
  beat('6c the bare tree', X.lookLip, w - 80, {
    // (ONE TREE, its foot in the ground, a branch half way: its upper trunk used to stand on nothing. The lead, 12-22)
    floors: [bark(X.lookLip, w - 80, foot), branch(w - 320, w - 128, foot - 190)], flags: [at(F.foot, foot)],
    climbs: [{ x: w - 104, top: Y.wilted, bottom: foot }],
  });
  beat('6d the wilted post', w - 320, X.lip, { floors: [branch(w - 320, w - 128, Y.wilted), bark(w - 80, X.lip, Y.wilted)], posts: [{ ...at(w, Y.wilted), wilted: true }] });

  // 7 THE CRUX, THE LAMPLIT RISE: a pot, the second wilted post on a trunk (a bough there was flown under, from the first pot's lip to the second's bark; a
  //   narrower islet was flown over, the second lid never read), a pot out of step with it, and the plain flag at the leaps' own lip: a fall
  //   there never goes back behind the pots (the lead, 12-23). Each bank is wide enough to catch whoever leaves a pot from its top
  const wide = more(20), rest = X.lip + 480, m = rest + 680;
  beat('7a the first pot', X.lip, rest, { floors: [bark(X.one - 145 - wide, X.one + 145 + wide, Y.wilted + 170)], steam: [{ x: X.one, floor: Y.wilted + 170, top: Y.wilted - 260, ...breathes(easy, CRUX) }], petals: ride(X.one, Y.wilted - 260) });
  beat('7b the second wilted post', rest, rest + 200, { floors: [bark(rest, rest + 200, Y.islet)], posts: [{ ...at(X.wilted[1], Y.islet), wilted: true }] });
  beat('7c the second pot, the crux\'s flag', rest + 200, m + 210, {
    floors: [bark(X.two - 145 - wide, X.two + 145 + wide, Y.islet + 168), bough(m, m + 210, Y.mid)], flags: [at(F.crux, Y.mid)],
    steam: [{ x: X.two, floor: Y.islet + 168, top: Y.mid - 168, ...breathes(easy, CRUX, 3.8) }], petals: ride(X.two, Y.mid - 168),
  });
  // 7d TWO FULL LEAPS IN A ROW, and between them a BREAKING BOUGH that will not hold long enough to stand and think (the lead, 12-23): 240 px of it, a run
  //   of 0.9 s from its near end, and it holds 1.9: whoever lands, looks and goes is always off it in time, whoever stops a second goes down with it (it was
  //   1.4: upright the far wood comes into view 0.4 s after he lands, and there was no time to look. READ-2, 12-23). Dot's flight starts from its middle, so
  //   it starts wherever on it he lands. (It was 390 px and 1.1 s for an hour: a run of 1.3 s from its near end, so whoever landed there fell whatever he did.) The first leap
  //   lands level with him, the second 40 lower; each lip and its landing in one upright view. Easy: the boughs reach out to him, and hold
  const LEAP = 440, W = 240, HOLD = 1.9, edge = m + 210, mid = edge + LEAP, far2 = mid + W + LEAP, drop = Y.mid + 40;
  // 7e THE LAST DARE (the lead's yes, 12-22 2:43 PM): a fourth golden post right after the crux. Kept, he rests here; picked, his rest is back before
  //   the crux, and this orchid has no bare post left to go to: he carries it out of the level. Dot shows him the way without a word. Then two
  //   flights in a row again, with a twist: what catches him between them is a pot's breath. Off its top he is down on a breaking bough (as long as
  //   a held leaf's flight from either side of the steam: whoever just holds on lands on it; it holds 1.9 s: from its near end a run along it is 1.2, and he may look first), and once more the whole leaf, to solid wood
  //   All of it but the far wood is in one upright view from the post (the view widens to 570 px at most: why it stands so close)
  const P = X.gold[3], E = P + 75, xc = E + 250, S = drop - 200, last0 = xc + (easy ? 135 : 112), last1 = xc + (easy ? 470 : 445);
  const k = xc + 445 + LAST, q = k + 420, z = q + 460;
  // (the tune's far wood is short, and one full leap more is the way home. Easy: the last wood reaches out to him)
  const G = 150, HOME = 436, last = z + G + HOME;
  beat('7d the two leaps', edge, E, {
    // (Dot flies each leap ahead of him, no word: upright a whole leap is wider than the view, and it opens as far as she goes)
    shows: [{ x: edge - 24, floor: Y.mid, to: { x: mid + 60, floor: Y.mid } }, { x: mid + 120, floor: Y.mid, to: { x: far2 + 40, floor: drop } }],
    floors: [{ ...bough(mid - more(250), mid + W, Y.mid), ...(easy ? {} : { crumble: true as const, crumbleAfter: HOLD }) }, bough(far2 - more(250), E, drop)], posts: [at(P, drop)],
    petals: [...leapLine(edge, Y.mid, LEAP, 0), ...leapLine(mid + W, Y.mid, LEAP, 40)],
  });
  beat('7e the last dare', E, k, {
    floors: [bark(xc - 145 - wide, xc + 145 + wide, drop + 170), easy ? bough(last0, last1, S + 166) : { ...breaking(last0, last1, S + 166), crumbleAfter: 1.9 }],
    steam: [{ x: xc, floor: drop + 170, top: S, ...breathes(easy, REST, 1) }], shows: [{ x: P, floor: drop, to: { x: last0 + 40, floor: S + 166 } }, { x: last0 + 190, floor: S + 166, to: { x: k + 40, floor: Y.top } }],
    petals: [petal(xc, S + 100, 0), petal(last0 + 130, S + 166), ...leapLine(last1, S + 166, LAST, 0)],
  });

  // 8 THE TUNE COMES BACK at the top of it all: 5-5's own three notes, the far leaf opening first (the pads' own echo). They are not the way out yet
  //   (the lead, 12-23: "it asks too little"): they set him down on a short bough with nothing on it, and one full leap more, level with him, is the way to
  //   the last wood and its flag. The flag before stands right at the leaves; Dot flies the leap
  beat('8a the tune comes back', k, last + 300, {
    floors: [bough(k - more(200), q, Y.top), bough(z, z + G, Y.last), bough(last - more(200), last + 300, Y.last)], flags: [at(k + 60, Y.top), at(last + 90, Y.last)],
    // (from the last leaf, one hop before the short bough: upright the view needs the time of that hop to open as far as the last wood)
    shows: [{ x: q + 376, floor: Y.top - 75, to: { x: last + 40, floor: Y.last } }],
    // (over there, and he still has one with him: said when he is safe on the far side, never in the air. The lead, 12-22)
    says: [{ x: k + 30, band: [Y.top - 6, Y.top + 6], text: LINES_55.gift, story: 'Pokey', on: DARE_MOMENTS.carried }],
    pads: [{ id: 'back', echo: 'three', at: [{ x: q + 76, y: Y.top - 5 }, { x: q + 226, y: Y.top - 40 }, { x: q + 376, y: Y.top - 75 }] }],
    petals: [petal(q + 151, Y.top - 22, 110), petal(q + 301, Y.top - 57, 110), ...leapLine(z + G, Y.last, HOME, 0)],
  });
  // 8b THE LONG GLIDE HOME: off the last lip into the steam, up it, and down the light: one unbroken line of petals. Its bank runs on under
  //   the first bough of home: the way out is easy, and whoever glides past the steam is only down on the moss
  const lip = last + 300, sun = lip + 500, top = Y.last + 20, home = lip + 760, H = Y.last + 290;
  beat('8b the long glide home', lip, home, {
    floors: [bark(sun - 150, home + 60, Y.last + 420)], steam: [{ x: sun, floor: Y.last + 420, top }],
    petals: [petal(lip + 110, Y.last, 90), petal(lip + 240, Y.last, -28), petal(lip + 360, Y.last, -86), petal(sun - 20, Y.last + 170, 0), petal(sun + 20, Y.last + 60, 0), petal(sun + 70, top + 14, 0)],
  });
  // 8c THE BRANCH WHERE THE ORCHIDS HANG IN ROWS: boughs over the valley, and the end
  const end = home + 830, stair = home + 480;
  beat('8c the orchid rows', home, end, {
    // (the door stands on the ground, a step up: it used to stand on a log over nothing. The lead, 12-22)
    floors: [bark(home, stair, H), bark(stair, end, H - 44)], flags: [at(home + 180, H)], shyOrchids: [[330, 0], [430, 0], [560, 44], [650, 44]].map(([x, up]) => at(home + x, H - up)),
  });
  const width = end, exit = at(end - 150, H - 44);
  return { width, height: Y.height, spawn: at(X.spawn, Y.start), exit, fall: 'rest', tempo: TEMPO_55, known: ['soft', 'pads'],
    // gold at the start, dusk from the lip after the breath over nothing, the lamps lit from the crux's flag to the door (the lead, 12-22)
    light: [{ x: 0, mood: 'gold' }, { x: F.perch, mood: 'dusk', over: 3000 }, { x: F.foot, mood: 'lamps', over: 3000 }],
    crown: { from: 770, over: 180 }, boughMist: true, beats };
}
export const LEVEL_55: DirectLevel = { id: '5-5', layouts: [{ normal: build55('normal'), easy: build55('easy') }] };
