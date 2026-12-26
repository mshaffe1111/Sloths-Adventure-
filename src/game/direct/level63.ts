/**
 * 6-3 "Root to Root", the slow stampede (World 6's third hand-made level; reference/design/v2/w6-plan.md, the lead's brief direct-63.txt, his GO of 12-23 10:58 AM).
 * One idea: EVERYBODY'S BACK IS A STEP, and then everybody goes at once, at a stroll. "They were running! REALLY slowly! And I ran on their backs!"
 *
 *   1 THE ROCK YAWNS    clear water. A gray rock by the bank is a manatee: she carries him, he stands, so he yawns, so she yawns, so Dot yawns
 *   2 TURTLES           each holds him a moment, shivers, sinks; the calf swims to and fro; or over them by a bough
 *   3 THE HERON         down for the fish, up to swallow: on low, off high, to a ledge no jump reaches; a glide down, and a second one. THE BRAVE WAY: the
 *                       broken high road over her, the best petals at its end
 *   4 FOUR ASLEEP       caimans, a fine road: not the end that yawns
 *   5 ALL FOUR          the same ones over gray, in an order he has to read: a miss costs from here on
 *   6 THE LOW ARCHES    clear again: hang, let her go under, drop on the next
 *   7 THE WATER TREMBLES  up on a heron to a high root, and down to the lip. He may look as long as he likes
 *   8 THE STAMPEDE      it sets off when HE steps on the first back: two hops, an arch, a drop, the late calf; a mud bank; the tired calf, the otter; a mud bank; then all of it at once
 *   9 FIVE YAWNS        her great breath lifts his leaf to a bank no jump reaches; left to right they yawn, and the calf, late
 *
 * One sea level (SEA); every height here is px OVER THE WATER. Gray costs what it costs (openWater.ts): a heart and the way back; Easy the way back.
 * A bank a heron or a breath lifts him to stands over DOUBLE above her low back: no double jump makes it (directLevel63.test.ts flies it).
 * Easy: the same asks, places and heights; every gap EASY_GAP of Normal's, the neighbours' own Easy times, a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Say, Setting } from './lay.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { BREATHES, HERD_YAWNED, herdPlan, WHO, YAWNED, type HerdPlan, type HerdRow, type NeighbourRow } from '../neighbours.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_63 = {
  rock: 'say.6-3.rock', yawn: 'say.6-3.yawn', turtle: 'say.6-3.turtle', heron: 'say.6-3.heron', caiman: 'say.6-3.caiman', arch: 'say.6-3.arch', run: 'say.6-3.run', breath: 'say.6-3.breath', calf: 'say.6-3.calf',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-3: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_63 = Object.fromEntries(Object.entries(LINE_IDS_63).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_63, string>;

/** the water's top, and its bed */
export const SEA = 1600, BED = SEA + 330;
/** a gap on Easy, of Normal's */
export const EASY_GAP = 0.82;
/** the least a lifted-to bank stands over the back that lifts him (px): two jumps clear 192 on Normal and 210 on Easy (ENG-W6HERD flew them, 12-23) */
export const DOUBLE = 215;
/** the hard leap over gray (px, Normal): two jumps, well timed (ENG-BOTS2's reading of 6-4 and 6-5) */
export const LEAP = { across: 150, up: 77 } as const;
/** how far over the water a heron's head goes, and the ledge she lifts him to; the great breath and its bank */
export const HIGH = { heron: 226, ledge: 240, breath: 316, bank: 246, /** the ridge he climbs over, and the root the door stands on behind it */ ridge: 546, door: 68 } as const;
/** her own body stands between her head and the bank (px) */
const BODY = 120;
/** the bar she stands on, and the one at the foot of a high bank (px): over DOUBLE under any ledge she lifts him to */
const BAR = { w: 100, up: 24 } as const;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;
/**
 * the stampede: s each back holds him, px between two (Normal; Easy its own share, neighbours.ts HERD), and who runs in each line, some with a way of their own
 */
export const CRUX = {
  // (the lead, 12-23: harder by decisions, not speed. A turtle or a calf that dives early: go at once; one that comes late: stay on the big one and look.
  //  A late one lies only past a MANATEE: she is long and holds longest, so he sees from her back that nobody is up yet, and has the time to wait; the lead, 12-23)
  normal: { hold: 3.2, gap: 100, lines: [
    { backs: ['manatee', { who: 'turtle', hold: 2.4 }], by: 220 },
    { backs: ['manatee', { who: 'turtle', hold: 2.4 }, 'manatee', { who: 'calf', late: 1.2, hold: 2.6, gap: 124 }, { who: 'manatee', gap: 140 }], by: 370 },
  ] },
  // (a stroll: longer on each, nearer together, and one small one fewer in each line)
  easy: { hold: 4.4, gap: 84, lines: [{ backs: ['manatee', 'turtle'], by: 200 }, { backs: ['manatee', 'calf', 'manatee', 'manatee'], by: 370 }] },
} as const satisfies Record<Setting, Omit<HerdRow, 'x'>>;
/** the second herd, past a mud bank with a flag (2,300 px between two flags at the most, here too: the lead, 12-23). Which one? The calf is going under already as he steps on the
 *  big one before her: quick over her, or over her in two jumps to the big one just past. Then the otter comes up between the last two: the one he waits on is a manatee, 3.2 s */
export const SECOND = {
  normal: { hold: 3.2, gap: 100, lines: [{ backs: ['turtle', 'manatee', { who: 'calf', tired: 1.8, gap: 66 }, { who: 'manatee', gap: 66 }, { who: 'manatee', gap: 126 }], by: 640 }] },
  easy: { hold: 4.4, gap: 84, lines: [{ backs: ['turtle', 'manatee', 'calf', 'manatee', 'manatee'], by: 480 }] },
} as const satisfies Record<Setting, Omit<HerdRow, 'x'>>;
/** the third, past another: nothing new in it, everything at once (the lead, 12-23): a late calf, then two that are going under already as he comes, the calf and a shell, a manatee to
 *  rest on between; the otter; and the last of them breathes in. Harder by looking: the shared hand, a child's, misses 55 crossings in 100 here and 13 in the second herd */
export const THIRD = {
  normal: { hold: 3.2, gap: 60, lines: [{ by: 270, backs: [
    'manatee', { who: 'calf', late: 1.2, hold: 2.4, gap: 124 }, { who: 'turtle', gap: 140, hold: 2.6 }, { who: 'calf', tired: 1.6, gap: 66 }, { who: 'manatee', gap: 66 },
    { who: 'turtle', tired: 1.6, gap: 66 }, { who: 'manatee', gap: 66 }, { who: 'manatee', gap: 126 }] }] },
  easy: { hold: 4.4, gap: 60, lines: [{ by: 270, backs: ['manatee', 'calf', 'turtle', 'calf', 'manatee', 'calf', 'manatee', 'manatee'] }] },
} as const satisfies Record<Setting, Omit<HerdRow, 'x'>>;
const TAU = Math.PI * 2;

type Pt = { x: number; floor: number };
type Span = { x0: number; x1: number; up: number };
/** one neighbour to lay: `g` px (Normal) after the last thing, `by` how far it goes */
type Next = Omit<NeighbourRow, 'x' | 'to'> & { g: number; by?: number };
const at = (x: number, u: number): Pt => ({ x: Math.round(x), floor: SEA - u });
const petal = (x: number, u: number, over = PETAL) => ({ x: Math.round(x), floor: Math.round(SEA - u - (over - PETAL)), n: 1 });

export interface Marks63 {
  /** the crux: its flag, the bank's lip he leaves, the herd as worked out, the high bank */
  crux: { flag: Pt; lip: number; plan: HerdPlan; row: HerdRow; bank: Span };
  /** the third line, its own herd: the mud bank before it, as worked out */
  third: { mud: Span; plan: HerdPlan; row: HerdRow };
  /** the second herd, and the mud bank before it */
  second: { mud: Span; plan: HerdPlan; row: HerdRow };
  /** every heron, with the ledge she lifts him to */
  herons: Array<{ row: NeighbourRow; ledge: Span }>;
  /** beat 6's two rows of arches */
  arches: HerdPlan;
  brave: Span[]; snail: Pt; exit: number;
  /** the banks, left to right: what is flat, single road */
  banks: Span[];
}

function lay63(s: Setting): { layout: DirectLayout; marks: Marks63 } {
  const easy = s === 'easy', E = (n: number) => (easy ? Math.round(n * EASY_GAP) : n);
  const beats: Beat[] = [], banks: Span[] = [], herons: Marks63['herons'] = [];
  let x = 0, b!: Required<Pick<Beat, 'floors' | 'flags' | 'hearts' | 'petals' | 'says' | 'neighbours' | 'herds' | 'rings'>> & { name: string; x0: number; x1: number; water: OpenWaterRow[] };
  let w!: { -readonly [K in keyof OpenWaterRow]: OpenWaterRow[K] };
  const beat = (name: string) => { if (b) b.x1 = x; b = { name, x0: x, x1: x, floors: [], flags: [], hearts: [], petals: [], says: [], neighbours: [], herds: [], rings: [], water: [] }; beats.push(b); };
  /** a bank he walks; a flag `flag` px along it (Easy: a heart by it), petals at each of `p` */
  const bank = (width: number, up: number, o: { flag?: number; heart?: number; p?: number[] } = {}): Span => {
    const q = { x0: x, x1: x + width, up };
    b.floors.push({ x0: q.x0, x1: q.x1, y: SEA - up, style: 'moss_stone' });
    banks.push(q);
    if (o.flag !== undefined) { b.flags.push(at(x + o.flag, up)); if (easy) b.hearts.push(at(x + o.flag + 74, up)); }
    if (o.heart !== undefined && !(easy && o.flag !== undefined)) b.hearts.push(at(x + o.heart, up));
    for (const d of o.p ?? []) b.petals.push(petal(x + d, up));
    x += width;
    return q;
  };
  const water = (kind: 'clear' | 'gray') => { w = { kind, x0: x, x1: x, y: SEA, bed: BED, dress: [], roots: [] }; };
  /** the far shore of it is here */
  const shore = () => { w.x1 = x; if (w.kind === 'clear') b.floors.push({ x0: w.x0, x1: w.x1, y: BED }); b.water.push(w); };
  /** a root he can stand on, its legs in the water */
  const root = (g: number, width: number, up: number) => { x += E(g); w.roots = [...w.roots!, { x0: x, x1: x + width, up }]; b.petals.push(petal(x - E(g) / 2, up, 104)); x += width; };
  /** the leap that worked in 6-4 and 6-5: an old root on long legs, LEAP.across from where he stands and LEAP.up over it (over gray a root may stand 190 px tall: openWater.ts) */
  const pier = (up: number) => { const from = x; x += E(LEAP.across); w.roots = [...w.roots!, { x0: x, x1: x + 130, up }]; b.petals.push(petal((from + x) / 2 + 10, up, 70)); x += 130; };
  /** a short old board on two lianas that run up out of the picture: a hung thing may be in the air, a stump may not (the lead, 12-23) */
  const bough = (x0: number, x1: number, up: number, more: Partial<Floor> = {}): Span => { b.floors.push({ x0, x1, y: SEA - up, style: 'moss_stone', thin: 24, hung: 'board', ...more }); return { x0, x1, up }; };
  /** the neighbours, one after another; a petal at the top of the hop to each */
  let top = 118;
  const backs = (...list: Next[]): NeighbourRow[] => list.map(({ g, by, ...q }) => {
    const k = WHO[q.who], l = k.head && q.face === 'left' ? k.head : 0, r = k.head && q.face !== 'left' ? k.head : 0, mid = x + E(g) + l + k.w / 2;
    const row: NeighbourRow = { ...q, x: Math.round(mid), ...(by ? { to: Math.round(mid + by) } : {}) };
    b.neighbours.push(row);
    b.petals.push(petal(x + (E(g) + l) / 2, k.up, top));
    x = Math.round(mid + k.w / 2 + r + (by ?? 0));
    return row;
  });
  /** a heron and the ledge she lifts him to: petals up the way she goes */
  const heron = (g: number, high: number, width: number, up: number, o: Parameters<typeof bank>[2] = {}) => {
    const [row] = backs({ who: 'heron', g, face: 'left', high });
    b.petals.push(petal(row.x, 0, high + 44));
    // (over clear water she stands on a bar of root at the ledge's foot: a swimmer's way out, and up onto her again)
    if (w.kind === 'clear') w.roots = [...w.roots!, { x0: x + BODY - BAR.w, x1: x + BODY, up: BAR.up }];
    x += BODY; shore();
    const ledge = bank(width, up, o);
    herons.push({ row, ledge });
  };
  const herd = (r: Omit<HerdRow, 'x'>): { row: HerdRow; plan: HerdPlan } => {
    const row: HerdRow = { ...r, x }, plan = herdPlan(row, easy);
    b.herds.push(row);
    x = plan.x1;
    return { row, plan };
  };
  const say = (px: number, text: string, more: Partial<Say> = {}) => b.says.push({ x: Math.round(px), text, story: 'Dot', ...more });

  // 1 THE ROCK YAWNS. She lies against the bank like any other rock; she sets off with him, and there is nothing to do but stand: that is the joke
  beat('1 the rock yawns');
  // (behind him as he starts: "Check the start too"; a find lies over 320 px from where he does, finds.test.ts)
  const snail = at(56, 100);
  bank(640, 100, { flag: 470, p: [596] });
  bank(250, 62, { p: [120] });
  water('clear');
  const [first] = backs({ who: 'manatee', g: 70, by: 460, ride: true, speed: 78 });
  x += E(76); shore();
  say(first.x, LINES_63.rock, { story: 'Pokey', on: YAWNED });
  // (a must: a story line waits 8 s after the last one, and his was just said: linesSaid.ts, 12-23)
  say(x + 420, LINES_63.yawn, { on: YAWNED, story: undefined, warn: true, passX: x + 2400 });
  bank(270, 64, { p: [60, 150] }); bank(210, 112, { p: [100] });

  // 2 TURTLES, wet: each holds him a little less, each hop is a little wider
  beat('2 turtles');
  bank(210, 70, { flag: 70 });
  water('clear');
  backs({ who: 'turtle', g: 70, hold: 3.4 }, { who: 'turtle', g: 88, hold: 2.9 }, { who: 'turtle', g: 108, hold: 2.5 });
  root(92, 150, 70);
  // (before the last one, who holds shortest: any sooner it takes Dot's yawn down before it is read; the lead, 12-23: every line up its whole reading time, linesSaid.ts)
  say(x + 300, LINES_63.turtle, { story: undefined, warn: true });
  { const o = bough(x + 70, x + 390, 160); for (const k of easy ? [0.5] : [0.2, 0.8]) b.petals.push(petal(o.x0 + (o.x1 - o.x0) * k, 160)); }
  top = 56; // (under the bough: low enough for a hop to reach, flowerReach.test.ts)
  backs({ who: 'turtle', g: 84, hold: 2.5 }, { who: 'calf', g: 78, by: 80 }, { who: 'turtle', g: 96, hold: 2.3 });
  top = 118;
  x += E(84); shore();
  bank(230, 64);

  // 3 THE HERON. On low, off high; then the leaf, from the ledge down over clear water; and a second one, under the broken high road
  beat('3 the heron');
  bank(170, 104, { flag: 90 }); bank(130, 64);
  water('clear');
  backs({ who: 'calf', g: 74, by: 80 });
  heron(80, HIGH.heron, 280, HIGH.ledge, { p: [70, 200] });
  // (as she has just lifted him, and the second one is still to come: before her the turtle's line is up)
  { const L = herons[herons.length - 1].ledge; say(L.x0 + 10, LINES_63.heron, { story: undefined, warn: true, passX: L.x0 + 1300 }); }
  bank(200, 176, { flag: 70 });
  water('clear');
  for (const k of [0.2, 0.45, 0.7]) b.petals.push(petal(x + 330 * k, 0, 266 - 130 * k * k));
  { w.roots = [{ x0: x, x1: x + BAR.w, up: BAR.up }]; x += 330; w.roots = [...w.roots, { x0: x, x1: x + 170, up: 60 }]; x += 170; }
  const a = x, hi = [bough(a + 66, a + 270, 146), bough(a + 270 + E(104), a + 374 + E(104), 250), bough(a + 374 + E(204), a + 478 + E(204), 350)];
  top = 56;
  // (this calf lies still: one that drifted off from a turtle gave a late thumb no moment to hop, ENG-BOTS2's slow children at x 6323, 12-23)
  if (easy) x += 16; // (the high road over it keeps its place over the heron on both settings)
  backs({ who: 'turtle', g: 104, hold: 2.5 }, { who: 'calf', g: 110 }, { who: 'turtle', g: 110, hold: 2.4 });
  top = 118;
  heron(100, HIGH.heron, 280, HIGH.ledge, { flag: 90 });
  // (the road goes on over her ledge: he jumps off her head under it with room to spare, and from the ledge no double jump reaches it: only the road leads on)
  { const L = herons[herons.length - 1].ledge; hi.push(bough(L.x0 - 60, L.x0 + 44, 460), bough(L.x0 + 34 + E(160), L.x0 + 174 + E(160), 472, easy ? {} : { hung: undefined, crumble: true, planks: true }), bough(L.x0 + 154 + E(345), L.x0 + 324 + E(345), 502)); }
  b.petals.push(petal((hi[1].x0 + hi[1].x1) / 2, hi[1].up));
  { const q = hi[hi.length - 1], cx = (q.x0 + q.x1) / 2; for (let i = 0; i < 4; i++) b.petals.push(petal(cx + 72 * Math.cos((i * TAU) / 4), q.up, 100 + 66 * Math.sin((i * TAU) / 4))); b.hearts.push({ x: Math.round(cx), floor: SEA - q.up - 66 }); }

  // 4 FOUR ASLEEP: one never stirs, one yawns toward him, one yawns once he is on it, one at its far end as he comes
  beat('4 four asleep');
  say(x + 20, LINES_63.caiman, { passX: x + 2000 });
  bank(180, 130); bank(200, 64);
  water('clear');
  backs({ who: 'caiman', g: 72, face: 'left' }, { who: 'caiman', g: 64, face: 'left', yawns: 'near' }, { who: 'caiman', g: 92, yawns: 'on' }, { who: 'caiman', g: 70, yawns: 'near' });
  x += E(70); shore();
  bank(220, 60, { flag: 80 }); bank(180, 110, { p: [90] });

  // 5 ALL FOUR, OVER GRAY. Two groups, never the same order, and in each a manatee to stop on: she never goes under, she only yawns
  beat('5 all four, over gray');
  bank(210, 68, { flag: 120, p: [40] });
  water('gray');
  backs({ who: 'turtle', g: 64, hold: 2.8 }, { who: 'caiman', g: 62, face: 'left', yawns: 'near' }, { who: 'manatee', g: 92 });
  pier(LEAP.up + WHO.manatee.up);
  backs({ who: 'turtle', g: 102, hold: 2.4 });
  heron(86, HIGH.heron, 310, HIGH.ledge, { flag: 110, heart: 220 });
  bank(150, 104, { p: [80] });
  water('gray');
  // (off the high ledge his leaf brings him down on the manatee: ENG-BOTS2 saw him fall short of a small one there, 12-23)
  backs({ who: 'turtle', g: 78, hold: 2.6 }, { who: 'calf', g: 60 }, { who: 'manatee', g: 40 });
  pier(LEAP.up + WHO.manatee.up); pier(2 * LEAP.up + WHO.manatee.up);
  x += E(120); shore();
  bank(230, 62, { flag: 90, heart: 170 }); bank(190, 116, { p: [100] });

  // 6 THE LOW ARCHES, clear and calm: the stampede's own moves, with nothing to lose (gray water first moves under him in the stampede: the long ride that stood here is out; the lead, 12-23)
  beat('6 the low arches');
  bank(210, 66, { p: [90] });
  water('clear');
  const low = herd({ calm: true, lines: [{ backs: ['manatee'], by: 330 }, { backs: ['manatee', 'calf'], by: 260 }, { backs: ['manatee'], by: 300 }] });
  shore();
  say(low.plan.lines[0].at[0] - 60, LINES_63.arch, { story: undefined, teach: true, passX: Math.round(low.plan.arches[0].x1), unless: 'on:arch' });
  for (const c of low.plan.arches) b.petals.push(petal(c.x1 - 24, 0, 96));
  bank(200, 66, { flag: 80 }); bank(180, 120, { p: [90] });

  // 7 THE WATER TREMBLES. Up to look, a hop, and down to the lip
  beat('7 the water trembles');
  bank(150, 62);
  water('gray');
  // (two backs lead him to her: from a nearer bank he floats over her head and comes down short of the ledge, the bots 12-23)
  backs({ who: 'calf', g: 68 }, { who: 'turtle', g: 84, hold: 2.6 });
  heron(84, HIGH.heron, 380, HIGH.ledge, { p: [120, 250] });
  water('gray'); b.petals.push(petal(x + E(118) / 2, HIGH.ledge, 84)); x += E(118); shore();
  const runAt = x + 10;
  bank(180, 134, { p: [90] });
  const lipBank = bank(280, 68, { flag: 230, heart: 90 });

  // 8 THE STAMPEDE. It sets off when he steps on the first of them
  beat('8 the stampede');
  const lip = x;
  // (six words, up their whole reading time, the first of the herd under him: linesSaid.ts; the lead, 12-23)
  beats[6].says!.push({ x: runAt, text: LINES_63.run, story: 'Dot', on: 'herd:near', passX: lip + 2000 });
  water('gray');
  const crux = herd(CRUX[s]);
  shore();
  // (a breath to take, a flag, and here come the rest of them)
  const mud1 = bank(150, 66, { flag: 75, p: [115] }); // (a petal on each mud bank, where he may breathe, and none over the herd: at most two screens without one, petals.test.ts)
  water('gray');
  const second = herd(SECOND[s]);
  shore();
  const mud = bank(150, 66, { flag: 125, p: [55] });
  water('gray');
  const third = herd({ ...THIRD[s], breath: HIGH.breath, goodbye: ['manatee', 'turtle', 'manatee', 'turtle', 'manatee', 'calf'] });
  shore();
  // (RINGS MEAN UP (6-1 taught it), where he has least time to read them: the otter, between the last two backs of the second line and of the third; ringing before he lands on the fourth, up as he comes to her lip)
  b.rings.push({ at: 'herd', herd: 2, x0: mud1.x1 + 20, x1: mud.x0 - 20, up: 'otter', from: 400 }, { at: 'herd', herd: 3, x0: mud.x1 + 20, x1: x - 20, up: 'otter', from: 400 });
  // (one petal, at its far end: a row under it drew him down off the root into the foam; the lead, 12-23)
  for (const c of crux.plan.arches) b.petals.push(petal(c.x1 - 24, 0, 96));
  for (const [d, u] of [[70, 240], [30, 270], [-10, 300]]) b.petals.push(petal(x - third.plan.gap - d, 0, u));
  say(mud.x1, LINES_63.breath, { story: undefined, warn: true, on: BREATHES, passX: x + 420 });

  // 9 FIVE YAWNS, and the calf, late
  beat('9 five yawns');
  // (the way to the door turns him back once, over the water, in sight of them: up the step by the wall, back to the hung board (out of any jump from the bank: DOUBLE), and up. Whoever ran straight on was
  //  at the door before the calf had yawned, 12-23)
  // (the step is wide and reaches in under the board's end: whoever misses the board, or steps off it, stands on the step again and not on the bank. Narrow, 60 px, a slow child walked off
  //  it turning round and was carried on, one run in 360. The board at 474: at 482 a child on Easy no longer gets up onto it. Measured over 420 runs from the last flag, 12-23)
  const over = bank(330, HIGH.bank, { flag: 40 }), step = bank(160, 330), back = bough(over.x0 + 60, over.x0 + 360, 474);
  b.petals.push(petal(back.x1 + 35, back.up, 60), petal((back.x1 + step.x1) / 2 + 20, HIGH.ridge, 50));
  say(over.x0, LINES_63.calf, { on: HERD_YAWNED });
  // (a ridge, down behind it, and the door on the last root of all, over clear water: never on a wall of earth; the lead, 12-23)
  bank(400, HIGH.ridge, { p: [300] }); b.petals.push(petal(x + 40, 400)); bank(220, 66);
  water('clear'); root(70, 340, HIGH.door);
  // (the tide has begun to go: wet wood 28 px over the water, a pale line where it stood; 6-4 is Low Tide. The lead, 12-23)
  w.roots = w.roots!.map((q, i, all) => (i === all.length - 1 ? { ...q, wet: 28 } : q));
  const exit = x - 120; x += 90; shore();
  bank(240, 64);
  b.x1 = x;
  return {
    layout: { width: x, height: 2300, spawn: at(400, 100), exit: at(exit, HIGH.door), beats: beats.map((q) => ({ ...q, finds: q === beats[0] ? [{ ...snail, id: 'w6_snail' }] : undefined })) },
    marks: { crux: { flag: at(lipBank.x0 + 230, 68), lip, plan: crux.plan, row: crux.row, bank: over }, second: { mud: mud1, ...second }, third: { mud, ...third }, herons, arches: low.plan, brave: hi, snail, exit, banks },
  };
}
export const build63 = (s: Setting): DirectLayout => lay63(s).layout;
export const MARKS_63 = { normal: lay63('normal').marks, easy: lay63('easy').marks } as const;
export const LEVEL_63: DirectLevel = { id: '6-3', layouts: [{ normal: build63('normal'), easy: build63('easy') }] };
