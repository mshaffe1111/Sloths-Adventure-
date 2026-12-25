/**
 * 6-8 "Stilt Climb" (World 6's eighth stage; w6-plan.md 6-8, the lead's GO of 12-23; the plan: reference/qa-reports/DIRECT-68/PLAN.md): the whole level,
 * hand-made. One idea: HIS CLIMB PAINTS THE PICTURE. Bare paper and black ink; behind him one brushstroke, and colour where it has passed. From far the
 * road has drawn the home tree: a foot spreading both ways, a narrow trunk, a crown that closes round over the sun.
 *
 *   1 INK                  the foot of the tree: the first claw hold, and a line begins
 *   2 THE LINE             back over the foot, a floor under him
 *   3 VIOLET, HERONS       up the trunk from side to side
 *   4 LIANAS               the gray wakes and rises when he rises; one liana over a floor, then three in one long curve to the left over nothing
 *   5 BEHIND THE ROOTS     behind the big near roots; the creaking branch once, over a floor
 *   6 OUT AGAIN            one long pale root with two stumps on it: under, up between them if he likes, under, out round its end
 *   7 THE MIST SHEET       glide, catch, creep, round, and on: twice, over nothing
 *   8 THE SHELF            breakfast
 *   9 THE CRUX             liana, leaf, root, round; a liana he climbs a little; the branch that holds one breath; the last root. No floor under it
 *  10 IT CARRIES HIM       the sun: the gray goes clear and lifts him
 *  11 THE RUINS            the top bough, and the door
 *
 * Every height is px OVER THE FOOT (`up`). Everything he stands on or climbs is the brushstroke's own ink (stroke.ts); lianas hang from the storey over them.
 */
import type { Beat, DirectLayout, DirectLevel, Say, Setting } from './lay.ts';
import type { InkClimb, InkRoot } from '../stroke.ts';
import type { ClawRootRow } from '../clawRoot.ts';
import type { LianaRow } from '../barRows.ts';
import type { TempoSpec } from '../tempo.ts';
import { tideMoves } from '../tide.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_68 = { line: 'say.6-8.line', heron: 'say.6-8.heron', sun: 'say.6-8.sun', sleep: 'say.6-8.sleep', she: 'say.6-8.she' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-8: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_68 = Object.fromEntries(Object.entries(LINE_IDS_68).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_68, string>;

/** the picture's width, the foot's y, the world's height; the gray's bed */
export const TREE68 = { width: 2300, foot: 4890, height: 5160, bed: 5110 } as const;
/** a liana's swing is a bar (Easy its own slower one) */
const TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
/** he steps off a climb onto a ledge that begins this far beside it (px) */
const ASIDE = 84;
/** the gray stays this far under the highest he has been (the lead, 12-23: his last sweep always shows); and under his flag */
export const GRAY = { gap: 440, flag: 90, from: 70 } as const;
const Y = (up: number): number => TREE68.foot - up;
/** beats 6 and on are written from the old foot and stand this much higher (px): room over beat 5's road, so no jump from it reaches beat 6's root */
const LIFT = 130;
/** and beats 7 and on this much: no jump from beat 6's first root reaches the mist sheet's second */
const HIGH = 220;

/** the crux's last holds: the bough its second liana hangs from; the branch that holds one breath, and the last root: from, to, how high */
export const CRUX = { bough: 3850, branch: [225, 545, 3625], last: [110, 420, 3832], /** the pale root he drops to */ second: 3380 };

/** the door's middle, before the sun */
export const DOOR = 290;
/** the water that carries him rises to here (px over the foot, before HIGH) */
export const CARRY = { high: 4110 } as const;

/** from a bare end to the next root's: he lets go, and steers as he falls (px; the claw's table: at 30 an ordinary hand misses about 27 in 100, a child 39) */
export const DROP = { normal: 30, easy: 8 } as const;

/** the upright roots the pale ones grow out of: thin (the lead, 12-23), half as wide as the claw's own (px) */
const STILT = 36;

/** a paper bird's back (px) */
/** the brave way's root (px over the foot, before HIGH) */
export const BRAVE = { x0: 1295, x1: 1555, up: 3450, ledge: 3385 };
/** (128 px of open water between the tree under the first and the second: less, and who swims left in the risen sea lies held under the second, against the tree) the hardest storey's three holds, and the last branch, where the water fetches him (px over the foot, before HIGH) */
const SHY_TOP = 3940;
export const SHY = [[1026, 1116, 3900], [1252, 1345, SHY_TOP], [1440, 1535, SHY_TOP]] as const, LAST = { x0: 1627, x1: 1782, up: SHY_TOP } as const;
/** a twig off the last branch, a hop higher, with a petal on it: something to do while the water comes up; it goes under a moment after the branch (the lead, 12-23) */
export const TWIG = { x0: 1837, x1: 1930, up: SHY_TOP + 55 } as const;
const BIRD_W = 120;

/** how far a glide carries him from one root to the next (px; the claw's builder measured 420 and 380 as the most) */
export const GLIDE = { normal: 400, easy: 370 } as const;

export interface Marks68 { roots: Array<{ x0: number; x1: number; up: number; beat: number }>; climbs: Array<{ x: number; from: number; to: number }>; lianas: Array<{ x: number; top: number; foot: number }>; flags: Array<{ x: number; up: number }>; claws: Array<{ x0: number; x1: number; up: number }>; /** the way he goes, place by place (x, px over the foot): what draws the picture before anybody has played it */ way: Array<[number, number]> }

export function build68(s: Setting, to = 9): { layout: DirectLayout; marks: Marks68 } {
  const easy = s === 'easy', beats: Beat[] = [], roots: InkRoot[] = [], climbs: InkClimb[] = [], marks: Marks68 = { roots: [], climbs: [], lianas: [], flags: [], claws: [], way: [] };
  let b: Beat = null!, n = 0, lift = 0;
  const Y = (up: number): number => TREE68.foot - up - lift;
  const looks = ['shelf', 'arch', 'shelf', 'plank'] as const;
  const beat = (name: string) => { b = { name, x0: 0, x1: TREE68.width, floors: [], lianas: [], flags: [], petals: [], says: [], hearts: [] }; beats.push(b); };
  /** a root he stands on; `look` its picture */
  const root = (x0: number, x1: number, up: number, look: InkRoot['look'] = looks[n++ % 4]) => { roots.push({ x0, x1, y: Y(up), look }); marks.roots.push({ x0, x1, up: up + lift, beat: beats.length }); };
  const climb = (x: number, from: number, up: number) => { climbs.push({ x, top: Y(up), bottom: Y(from) }); marks.climbs.push({ x, from: from + lift, to: up + lift }); petal(x, from + (up - from) * 0.55, 0); };
  /** a liana from under the storey over it (`top`) down to `foot` */
  const liana = (x: number, top: number, foot: number) => { (b.lianas as LianaRow[]).push({ x, top: Y(top), bottom: Y(foot) }); marks.lianas.push({ x, top: top + lift, foot: foot + lift }); };
  const petal = (x: number, up: number, over = 34) => b.petals!.push({ x: Math.round(x), floor: Math.round(Y(up) - (over - 34)), n: 1 });
  /** a hop's three petals over a gap, highest in the middle */
  const arc = (x0: number, x1: number, up: number) => { const m = (x0 + x1) / 2; petal(m, up, 104); };
  const flag = (x: number, up: number) => { b.flags!.push({ x, floor: Y(up) }); marks.flags.push({ x, up: up + lift }); if (easy) b.hearts!.push({ x: x + 70, floor: Y(up) }); };
  const say = (x: number, up: number, text: string, more: Partial<Say> = {}) => b.says!.push({ x, text, story: 'Flicker', band: [Y(up) - 130, Y(up) + 30], ...more });
  type Claw = Omit<ClawRootRow, 'y'> & { up: number };
  const claw = ({ up, ...r }: Claw) => { (b.clawRoots ??= []).push({ ...r, y: Y(up) }); marks.claws.push({ x0: r.x0, x1: r.x1, up: up + lift }); };
  /** a creaking branch: cracked to the eye, it holds one breath */
  const creak = (x0: number, x1: number, up: number, secs = easy ? 1.6 : 1.1) => { roots.push({ x0, x1, y: Y(up), look: 'plank', creak: secs }); marks.roots.push({ x0, x1, up: up + lift, beat: beats.length }); };
  /** a white heron, still as paper: the creaking branch's rule, a breath and it is gone */
  const bird = (x0: number, up: number) => { roots.push({ x0, x1: x0 + BIRD_W, y: Y(up), look: 'heron', creak: easy ? 2 : 1.4 }); marks.roots.push({ x0, x1: x0 + BIRD_W, up: up + lift, beat: beats.length }); };
  /** the great upright root one grows out of */
  const stilt = (x: number, w: number) => { (b.stiltRoots ??= []).push({ x, w }); };
  /** a floor under a hop or a liana, where the price is not yet real, or on Easy */
  const under = (x0: number, x1: number, up: number) => root(x0, x1, up, 'plank');

  beat('1 ink');
  // (a low hump: each step is one he walks up, so nobody hops here and nobody walks in under a root)
  root(60, 380, -14, 'shelf'); root(380, 700, 0, 'shelf'); root(700, 960, 14, 'arch'); root(960, 1240, 28, 'shelf'); root(1240, 1460, 14, 'arch'); root(1460, 2300, 0, 'shelf');
  flag(1130, 28);
  say(1060, 28, LINES_68.line, { band: [Y(1000), Y(28) + 30] }); // (up the first climb and on: in a band of its own floor it was gone after 1.5 s, SCOUT-W6's count)
  petal(760, 14); petal(930, 14); petal(1300, 14);
  climb(1560, 0, 320);

  beat('2 the line');
  // (THE FIRST HOLD: whoever leaps off the ledge has the pale root over the gap. He creeps along under it and lets go over the next ledge. The foot of the tree is under him: nothing is lost)
  root(1250, 1560 - ASIDE, 320); claw({ x0: 950, x1: 1212, up: 480, roll: true, catch: true, grows: 'left' }); stilt(938, STILT); petal(1080, 356, 0);
  // (a gap to hop on each of these storeys: something to do, and nothing lost under it but the way back up)
  root(690, 990, 345, 'plank'); /* (it reaches in under the root's end: let go anywhere there, he stands. With 20 px between them he fell every time: ENG-BOTS2, 12-23) */ arc(620, 690, 350); root(450, 620, 345); root(110, 380, 345);
  climb(200, 345, 750); // (no climb without a flag at its foot is over 410 px: the gray follows him 440 under, and would lie over the ledge he is put back to)

  beat('3 violet, herons');
  // (the trunk, from side to side; each ledge runs on past the climb over it, so a leap off a climb the wrong way lands on wood)
  root(200 + ASIDE, 560, 750); arc(560, 630, 760); root(630, 830, 750); root(900, 1120, 750); arc(1120, 1190, 760); root(1190, 1480, 750); flag(1230, 750);
  // (the second hold, the first one's shape, over two storeys of nothing)
  claw({ x0: 1518, x1: 1778, up: 900, roll: true, catch: true, grows: 'right' }); stilt(1790, STILT); petal(1650, 776, 0);
  root(1740, 2190, 765, 'plank'); // (in under its end, as the first)
  climb(2100, 765, 1140);
  // PAPER BIRDS, still as paper; each gets up and away a breath after he stands on it. The first two have a floor under them that catches him; the third (beat 5) is over
  // the gray, now that he knows. Who misses is put back, and the bird sits there again
  root(1800, 2100 - ASIDE, 1140); arc(1730, 1800, 1150); root(1450, 1730, 1140); root(1040, 1380, 1140); flag(1120, 1140); say(700, 1140, LINES_68.heron, { on: 'heron:up', band: undefined, passX: 1800 }); // (whichever of the two gets up first: with passX 1180 it was gone before it showed when that was the second)
  bird(866, 1146); petal(926, 1146, 90); under(790, 1060, 1050); // (a hop under the bird, as the second: at 920 the gray lay over the storey below, and he was put back on a floor with no way up, 12-23)
  root(620, 814, 1140); climb(716, 1140, 1520);
  root(716 + ASIDE, 960, 1520); bird(1012, 1526); petal(1072, 1526, 90); under(950, 1194, 1436); root(1184, 1300, 1520);

  beat('4 lianas');
  // (the first: a floor under it, and a plain hop back up. It hangs from the storey over it, as every one does)
  liana(1460, 1874, 1537); under(1335, 1605, 1478); petal(1380, 1560, 60);
  root(1645, 2030, 1568, 'arch'); flag(1690, 1568);
  climb(1940, 1568, 1900);
  root(1670, 1940 - ASIDE, 1900); root(1400, 1600, 1900); flag(1570, 1900);
  // (and on past the climb: who fell to the lianas and turned back for the right flew over this ledge under his leaf, into the gray behind it: 8 of the last 11 hearts, READ-1, 12-23)
  root(1940 + ASIDE, 2200, 1900, 'plank');
  // (one long curve to the left: three, one to the next, nothing beneath)
  for (const [i, x] of [1265, 965, 650, 345].entries()) { liana(x, 2322, 1917 + i * 40); petal(x - 150, 1980 + i * 35, 40); if (easy) under(x - 115, x + 115, 1858 + i * 42); }
  root(20, 200, 2064, 'arch'); flag(80, 2064);
  climb(130, 2064, 2350);

  if (to >= 5) {
    beat('5 behind the roots');
    root(130 + ASIDE, 440, 2350); root(510, 660, 2350); arc(660, 725, 2360);
    // (a sound log: cracked, it was gone for half a minute when he came round again, since a fall here lands on wood and mends nothing; READ-1, 12-23)
    root(725, 905, 2366, 'plank');
    arc(905, 955, 2360); // (long enough that both his jumps from the root before it end on it: at 130 px he flew past it. No floor under these two hops: from it he had to leap up round the next root's end, and that cost more hearts than the hops, 7 in 72 plays)
    // (it runs on past the liana that hangs from it: who misses the next hop falls clear of that one, never into its arms)
    root(955, 1345, 2350, 'arch');
    // TWO WAYS, and the ink shows which: he RUNS ON, down three CRACKED branches, short, a breath each, the gray under them, and one hop at the last; or he
    // JUMPS, and has the WHOLE pale root over them, with a curl at its end, longer, where he may hang as long as he likes
    for (const [x0, x1, up] of [[1348, 1468, 2336], [1470, 1590, 2322], [1592, 1734, 2308]] as const) creak(x0, x1, up); // (the last is longer: who runs off the pale root landed on its last 8 px and slid off, 7 plays of 36)
    claw({ x0: 1450, x1: 1600, up: 2466, roll: true, catch: true, round: 'right', grows: 'left' }); stilt(1438, STILT);
    petal(1525, 2466); petal(1652, 2308, 40);
    bird(1765, 2352); arc(1885, 1960, 2360); // (one more, over the gray, now that he knows)
    root(1960, 2290, 2350, 'shelf'); flag(2030, 2350);
  }
  if (to >= 6) {
    lift = LIFT; climb(2214, 2350 - LIFT, 2660);
    beat('6 out again, under a stump');
    root(1850, 2214 - ASIDE, 2660);
    // (two pale roots. On the first stand two broken trees, higher than he can jump: over it there is no way, and his petals hang where he hangs, under it. He steps onto its near end, and rolls
    //  under; with a tree at that end too everybody fell between it and the ledge, 12-23. Its far end has NO curl, so he lets go there, and catches the next, lower and a little further on;
    //  a stump stands at that one's near end, so there is no landing on it, only catching. It has a curl)
    claw({ x0: 1000, x1: 1800, up: 2706, roll: true, catch: true, grows: 'right', stumps: [{ x0: 1570, x1: 1690, up: 200 }, { x0: 1008, x1: 1090, up: 200 }] }); stilt(1812, STILT);
    claw({ x0: 620, x1: 1000 - DROP[s], up: 2566, roll: true, catch: true, round: 'left', grows: 'right', stumps: [{ x0: 890, x1: 994 - DROP[s], up: 150 }] }); stilt(1000 - DROP[s] + 12, STILT);
    // (a hold under the letting go: who misses stands there, and jumps for the second root from below)
    under(850, 1060, 2436);
    petal(1770, 2596, 0); petal(1560, 2596, 0); petal(810, 2566);
    liana(530, 2994, 2570); liana(390, 2994, 2590); if (easy) under(320, 550, 2510); // (two, as at the crux and for its reason: 155 leaps of 240 at any moment caught the one at x 440, 227 catch these)
    root(40, 265, 2610, 'arch'); flag(225, 2610);
    lift = HIGH; climb(130, 2610 - HIGH + LIFT, 3020);
  }
  if (to >= 7) {
    beat('7 the mist sheet');
    const LIP = 560;
    root(130 + ASIDE, LIP, 3020); flag(420, 3020);
    // (glide to the first, 80 px over the lip he leaves. It has a broken tree at its far end and no curl: let go again, over nothing, for the one below it.
    //  That one has a curl; then the leaf once more)
    const L1 = 340, L2 = easy ? 280 : 230, a = LIP + GLIDE[s], c = a + L1 + DROP[s], d = c + L2 + GLIDE[s]; // (Easy hangs longer: more to do, nothing harder)
    claw({ x0: a, x1: a + L1, up: 3100, roll: true, catch: true, grows: 'left', stumps: [{ x0: a + L1 - 130, x1: a + L1 - 8, up: 200 }] }); stilt(a - 12, STILT);
    claw({ x0: c, x1: c + L2, up: 2960, roll: true, catch: true, round: 'right', grows: 'left', stumps: [{ x0: c + 6, x1: c + 100, up: 120 }] }); stilt(c - 12, STILT);
    under(a + L1 - 95, c + 130, 2830); // (and here)
    claw({ x0: d, x1: d + 190, up: 3040, roll: true, catch: true, round: 'right', grows: 'left' }); stilt(d - 12, STILT);
    petal(a + 60, 3100); petal(c + 160, 2960); petal(c + L2 + 200, 3040, 60);
    if (easy) { under(690, 900, 2960); under(1650, 1850, 2890); }
    root(d + 230, 2290, 3040, 'shelf');
    climb(2220, 3040, 3230);
    // (up to the rest: under a pale root, round its curl, up onto it, and one hop to the shelf. The mist's last root lies under all of it: a fall costs the way back, no heart)
    root(2040, 2220 - ASIDE, 3230, 'plank'); flag(2060, 3230); /* (here, where everybody stands: some fly on past the shelf and its flag, ENG-W5T, 12-23) */ claw({ x0: 1835, x1: 2004, up: 3410, roll: true, catch: true, round: 'left', grows: 'right' }); stilt(2016, STILT); petal(1920, 3286, 0);
  }
  if (to >= 8) {
    beat('8 the shelf');
    root(1815, 2220 - ASIDE, 3500, 'shelf'); flag(1862, 3500); // (where everybody comes up: with it at 1900 he could go by without it, and the gray lay over his way back)
    beat('9 the crux');
    // (a liana, a glide to a root 700 px from the lip, round it; a liana to climb before he lets go; the branch that holds one breath; the last root, over it)
    // (its bough hangs right under the last branch, where nobody falls onto it: under the last leap he stood on it, could not get back up, and paid a heart for each try; and it is too low to
    //  climb on from. A miss at the last leap is one heart, and he stands on the hold he left)
    root(1600, 1720, 3724, 'plank'); liana(1655, 3710, 3510); /* (216 under the third hold: at 200 an Easy jump reached it from here and missed the whole crux out) */
    // (a broken tree on its far end, and it grows on up into the first hold of the last storey: at 200 a glide off the liana's bough came down on it, and went on over the letting go, as on beat 6's first: with none, whoever landed on top walked over it and flew past the letting go, 12-23)
    claw({ x0: 1010, x1: 1215, up: 3520, roll: true, catch: true, grows: 'right', stumps: [{ x0: 1018, x1: 1124, up: 330 }] }); stilt(1227, STILT);
    // (THE THIRD LETTING GO, the shape of the other two, 30 px on and 140 lower, and this one over nothing: the lead, 12-23)
    claw({ x0: 770, x1: 1010 - DROP[s], up: CRUX.second, roll: true, catch: true, round: 'left', grows: 'right', stumps: [{ x0: 905 - DROP[s] + 30, x1: 1004 - DROP[s], up: 150 }] });
    // THE BRAVE WAY, off the shelf's lip and out over open air, under the liana: a pale root with a broken tree on its near end (no landing on it: catch it, as beat 7 taught him), round its
    // curl, a small ledge with THE ALBUM (he crouches for it: never on a pale root, there down rolls him under), and a leap up onto the crux's own root. It joins the road there, so nobody
    // walks back; and the ledge is a hold for him who misses that root
    claw({ x0: BRAVE.x0, x1: BRAVE.x1, up: BRAVE.up, roll: true, catch: true, round: 'left', grows: 'right', stumps: [{ x0: BRAVE.x1 - 80, x1: BRAVE.x1 - 6, up: 150 }] }); stilt(BRAVE.x1 + 12, STILT);
    root(1095, 1240, BRAVE.ledge, 'shelf'); (b.finds ??= []).push({ x: 1155, floor: Y(BRAVE.ledge), id: 'w6_book' });
    petal(1733, 3490, 60); petal(BRAVE.x0 + 60, BRAVE.up);
    const C = CRUX; root(590, 850, C.bough, 'plank'); petal(695, 3650, 0); liana(730, C.bough - 50, 3480); liana(600, C.bough - 50, 3580);
    // (TWO, and side by side they swing little: one alone, at x 695, was away as often as not, and whoever leapt on the buttons then passed under it and paid a heart (READ-1, 12-23: 17 hearts in 36 plays;
    //  of 320 leaps at any moment 117 caught it, and 311 now). The first hangs a hand over his head beside the hold's end, no lower: from the tree's stump he would leap past it. The second is
    //  short, so he cannot slide too low on it for the leap to the branch, which reaches 40 px further to him)
    root(C.branch[0], C.branch[1], C.branch[2], 'plank'); // (a sound one: a fall from here lands on roots and costs nothing, so nothing would mend a creaking one)
    claw({ x0: C.last[0], x1: C.last[1], up: C.last[2], roll: true, catch: true, round: 'right', grows: 'left' }); stilt(C.last[0] - 12, STILT);
    if (easy) { under(1510, 1710, 3280); under(610, 835, 3482); }
    // (STAND-IN until the ending lays: a ledge and the door past the last root, where the way goes on)
    if (to === 8) root(0, 92, C.last[2], 'plank');
  }

  if (to >= 9) {
    beat('10 the last branch');
    // (THE HARDEST STOREY, after the crux: back over all of it to the right, three short holds, a petal over each. The crux's own roots lie under
    //  them: a miss costs him the way back up, never a heart. No floor nearer: from the second liana he flew to it, past the last root. Their ink is drawn only as he leaps
    //  for them: SHY, ENG-W6STROKE's next hash; plain roots until then. Then the last branch, broad: he can wait there)
    for (const [x0, x1, up] of SHY) { root(x0, x1, up, 'plank'); petal((x0 + x1) / 2, up, 70); }
    root(LAST.x0, LAST.x1, LAST.up, 'plank'); root(TWIG.x0, TWIG.x1, TWIG.up, 'shelf'); petal(1883, TWIG.up);
    beat('11 it carries him');
    // (he stands on the last branch: the sun, the gray goes clear from the top down and rises, all in one, over the branch and up to the steps; it carries him while he steers.
    //  Too early it is still gray under him: that costs a heart. Late costs nothing.
    //  His petals hang where the clear water comes to, over the branch: none of them asks him to let go early)
    // (a storey before the sea, on the first of the last holds: at the sea's own moment it stood on till the door, and the next was dropped behind it; the lead, 12-23)
    say(930, SHY[0][2], LINES_68.sun, { band: [Y(SHY_TOP + 260), Y(SHY[0][2] - 5)] });
    // (as he swims for the steps, the water risen under him; the next one on the last step before the door)
    say(110, CARRY.high, LINES_68.sleep, { band: [Y(CARRY.high + 260), Y(CARRY.high + 2)] }); // (from the first step to the door: no jump from the holds comes so high)
    for (const [x, up] of [[1420, 4080], [1150, 4105]] as const) petal(x, up, 0);
    beat('12 the ruins');
    // (out of the water he goes on the way he swam, up broad steps into the sun; the door stands before it. Sleep and she: said before the last floor, nobody speaks over the look back)
    const T = CARRY.high + 8;
    // (each step begins over the one before: no gap to walk into, nothing to miss. The lowest ends under the second, not at the world's edge: the check looks for its drowned petals past its end)
    root(500, 860, T, 'shelf'); flag(780, T);
    root(500, 712, T + 84, 'arch'); petal(520, T + 168, 60);
    say(0, T + 168, LINES_68.she, { story: 'Pokey', band: [Y(T + 168) - 130, Y(T + 168) + 62] }); // (the engine reads his body's height, 48 px, under his feet: on the band every line has by itself she was never said on this floor, 12-23)
    // (THE STAIR ON THE LEFT, for whoever swims straight at the door he sees and in under its floor: there was no way up on that side, READ-1 and SCOUT-W6, 12-23. He swims up onto the
    //  first, at the water's edge; deeper, he comes up at the world's edge under the second, which hangs clear of the water: a flick out of still water lifts him 80 px. Each is one plain
    //  hop from the last, the third beside the door's floor, and nothing hangs over them)
    root(110, 205, T, 'plank'); root(0, 100, T + 42, 'shelf'); root(110, 205, T + 122, 'plank');
    root(215, 522, T + 168, 'shelf');
  }

  marks.way.push([560, 0], [830, 14], [1100, 28], [1350, 14], [1560, 0], [1560, 310], [1460, 320], [1260, 320], [1190, 356], [960, 356], [910, 345], [700, 345], [655, 415], [600, 345], [460, 345], [415, 415], [370, 345], [200, 345], [200, 740], [300, 750], [550, 750], [595, 820], [640, 750], [820, 750], [865, 820], [910, 750], [1100, 750], [1155, 820], [1210, 750], [1470, 750], [1530, 776], [1770, 776], [1820, 765], [2100, 765], [2100, 1130], [2000, 1140], [1810, 1140], [1765, 1210], [1720, 1140], [1460, 1140], [1415, 1210], [1370, 1140], [1040, 1140], [930, 1200], [866, 1146], [800, 1200], [716, 1140], [716, 1510], [800, 1520], [960, 1520], [1020, 1580], [1132, 1526], [1184, 1580], [1220, 1520], [1300, 1520], [1390, 1600], [1460, 1590], [1560, 1620], [1660, 1568], [1940, 1568], [1940, 1890], [1840, 1900], [1690, 1900], [1635, 1970], [1580, 1900], [1400, 1900], [1265, 1960], [1115, 2020], [965, 2000], [810, 2070],
    [650, 2040], [500, 2110], [345, 2080], [230, 2130], [170, 2064], [130, 2064], [130, 2340], [250, 2350], [430, 2350], [475, 2420], [520, 2350], [660, 2350], [700, 2410], [790, 2366], [900, 2410], [980, 2350], [1290, 2350], [1350, 2420], [1450, 2342], [1580, 2342], [1630, 2400], [1600, 2466], [1700, 2500], [1825, 2352], [1890, 2420], [1970, 2350], [2214, 2350], [2214, 2790], [2110, 2790], [1860, 2810], [1700, 2836], [1640, 2712], [1450, 2712], [1380, 2712], [1010, 2712], [960, 2572], [650, 2572], [620, 2630], [640, 2696], [535, 2750], [440, 2710], [335, 2770], [230, 2740], [130, 2740], [130, 3240], [230, 3240], [550, 3240], [680, 3330], [940, 3196], [1220, 3196], [1290, 3056], [1470, 3056], [1530, 3120], [1490, 3180], [1620, 3270], [1880, 3136], [2070, 3136], [2130, 3200], [2160, 3260], [2220, 3260], [2220, 3440], [2130, 3450], [2055, 3450], [1985, 3506], [1850, 3506], [1800, 3570], [1840, 3630], [1870, 3630], [1880, 3720], [1960, 3720],
    [2040, 3720], [1820, 3720], [1655, 3760], [1500, 3800], [1205, 3616], [1020, 3616], [965, 3476], [800, 3476], [745, 3540], [770, 3600], [740, 3790], [600, 3900], [480, 3845], [330, 3845], [240, 3928], [400, 3928], [450, 3990], [420, 4052], [500, 4150], [610, 4070], [770, 4070], [930, 4190], [1030, 4120], [1100, 4120], [1175, 4230], [1262, 4160], [1330, 4160], [1390, 4240], [1450, 4160], [1460, 4160], [1525, 4240], [1630, 4160], [1740, 4160], [1795, 4240], [1883, 4215],
    [1500, 4300], [1300, 4330], [860, 4338], [740, 4338], [700, 4440], [680, 4422], [540, 4422], [500, 4520], [490, 4506], [360, 4506], [380, 4506], [330, 4506], [DOOR, 4506]);
  // PETALS ALL ALONG HIS ROAD: one about every 190 px of it where the beats laid none by hand, never two nearer than 150 nor a seventh on one screen (petals.ts PER_SCREEN: his road is
  // folded, so that decides how many there are). None from the last branch to the ruins but those the clear
  // water comes to: nothing there may ask him to let go early
  {
    const got = beats.flatMap((q) => (q.petals ?? []).map((k) => [k.x, k.floor] as const)), all = marks.way, hearts = beats.flatMap((q) => q.hearts ?? []), end = all.findIndex(([x, up]) => up >= LAST.up + HIGH && x > LAST.x0 + 40);
    const full = (x: number, y: number) => { const w = [...got, [x, y] as const].filter(([a, c]) => Math.abs(a - x) <= 840 && Math.abs(c - y) <= 640); return w.some(([l]) => w.some(([, m]) => w.filter(([a, c]) => a >= l && a <= l + 840 && Math.abs(c - m) <= 320).length > 6)); };
    const inWood = (x: number, y: number) => [...marks.roots, ...marks.claws].some((r) => x > r.x0 - 12 && x < r.x1 + 12 && TREE68.foot - y + 34 < r.up + 4 && TREE68.foot - y + 34 > r.up - 52); // (round a curl his way goes through the wood's own end)
    let since = 0;
    for (let i = 1; i < (end < 0 ? all.length : end); i++) {
      const [x0, u0] = all[i - 1], [x1, u1] = all[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, u1 - u0) / 10));
      for (let k = 1; k <= n; k++) {
        since += 10;
        const x = Math.round(x0 + ((x1 - x0) * k) / n), floor = Math.round(TREE68.foot - (u0 + ((u1 - u0) * k) / n));
        if (since < 190 || inWood(x, floor) || got.some(([a, c]) => Math.hypot(a - x, c - floor) < 150) || full(x, floor) || hearts.some((h) => Math.hypot(h.x - x, h.floor - floor) < 90)) continue;
        got.push([x, floor]); beats[0].petals!.push({ x, floor, n: 1 }); since = 0;
      }
    }
  }
  lift = 0;
  const top = to >= 9 ? marks.flags.at(-2)! : marks.flags.at(-1)!, last = to >= 9 ? { x: DOOR, up: CARRY.high + 176 + HIGH } : to >= 8 ? { x: 46, up: CRUX.last[2] + HIGH } : to >= 7 ? { x: 1990, up: 3180 + HIGH } : to >= 6 ? { x: 160, up: 2610 + LIFT } : to >= 5 ? { x: 1960, up: 2350 } : { x: 300, up: 2030 };
  // FLICKER on the strap of his bag the whole way (an empty row: no bunches, no lanterns); Dot is away
  beats[0].fireflies = {};
  // THE GRAY under all of it: it climbs when he climbs, rests when he rests, and is never near his flag, nor over the album's ledge, nor over his feet as he hangs under the crux's second root (he fell back there from the last storey, and each letting go was into the gray, 12-23)
  beats[0].floors!.push({ x0: 0, x1: TREE68.width, y: TREE68.bed });
  beats[0].tides = [{ id: 'gray', x0: 0, x1: TREE68.width, bed: TREE68.bed, from: TREE68.foot + GRAY.from, gray: true, follows: { gap: GRAY.gap, top: Math.max(Y(top.up) + GRAY.flag, to >= 8 ? Y(CRUX.second + HIGH) + 124 + 30 : 0) }, fish: 0, moves: to >= 9 ? [
    // (as he takes the third hold: his last leap is made with the sea coming up, clear, under him, and nobody stands long on the last branch)
    { when: { above: Y(SHY[2][2] - 3 + HIGH), x0: SHY[2][0] - 10, x1: 2090 }, to: Y(CARRY.high + HIGH), speed: 205, clear: 'bed', back: { x: 780, floor: Y(CARRY.high + 8 + HIGH) } },
  ] : [] }];
  for (const q of beats) for (const k of ['floors', 'lianas', 'flags', 'petals', 'says', 'hearts'] as const) if (!q[k]?.length) delete q[k];
  return {
    layout: {
      width: TREE68.width, height: TREE68.height, spawn: { x: 560, floor: Y(0) }, exit: { x: last.x, floor: Y(last.up) }, tempo: TEMPO, fall: 'heart', flagsMet: true, storeys: true, dotAway: true, shrineQuiet: true,
      stroke: { x0: 0, x1: TREE68.width, top: Math.max(TREE68.foot + 160 - 4850, Y(last.up) - 700), foot: TREE68.foot + 160, roots, climbs, ...(to > 8 ? { sun: { x: 300, y: Y(4430), r: 260 } } : {}) }, beats,
    }, marks,
  };
}
export const LEVEL_68: DirectLevel = { id: '6-8', layouts: [{ normal: build68('normal').layout, easy: build68('easy').layout }] };
