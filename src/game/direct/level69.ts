/**
 * 6-9 "Everybody Was There" (World 6's ninth stage; reference/qa-reports/DIRECT-69/PLAN.md, the lead's GO of 12-23 1:20 PM): the whole level, hand-made. One idea:
 * EVERYBODY WAS THERE. The roof of leaves is shut. He hangs on a vine, his weight folds a leaf as big as a house open, and every time somebody was already
 * sitting there in the dark, blinking.
 *
 *   1 UNDER THE LID         down three steps out of the sun; one pool is clear already
 *   2 THE FIRST LEAF        over solid ground, and it stays open: the turtles
 *   3 LIGHT TO LIGHT        three vines, each lower; the second shows nobody at all
 *   4 THE LONG GLIDE        to a vine nothing else reaches; the heron lifts him to a ledge no jump makes
 *   5 IT SHUTS BEHIND YOU   the first heavy one: a swim with the dark at his heels; then its light on two backs
 *   6 NO LEAF AT ALL        Flicker goes first, root by root, a spear in two of the gaps
 *   6b OLD FRIENDS          boards in the dark: they break, and he knows the water under them; a wall of mud, and somebody cross in it
 *   7 THE BRIGHTEST SHAFT   the rest
 *   7b UNDER THE TREE       a heavy leaf over a root he must go under
 *   8 THE CRUX              five heavy leaves, and each light shows another thing he knows: SWIM, RUN ACROSS, HANG STILL, KEEP BESIDE HIM, FLY. He reads the place and
 *                           picks the move; while he hangs nothing shuts
 *  8b THE LETTING GO        6-8's: under a root to its blunt end, and down to the next
 *   9 EVERYBODY             the great leaf sticks, and they come, one after another. Noon
 *  10 THE BELL              the walk to somebody's table; past the door, all but this one
 *
 * Heights are px OVER THE WATER (`up`). The leaves, the neighbours, the claw, the V, Flicker and the water are frozen pieces; a bad row throws. Dot is away.
 * Easy: the same places in the same order; gaps EASY_69 narrower, roots wider, a heart by every flag; the pieces' own Easy does the rest.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23, and the first of them new at 2:20 PM: a change is a text edit in that one row) */
export const LINE_IDS_69 = { name: 'say.6-9.name', first: 'say.6-9.first', shaft: 'say.6-9.shaft', help: 'say.6-9.help', fruit: 'say.6-9.fruit' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-9: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
/** how far he may run on before a line of eight words is taken down (px): 0.7 s for it to come, 6 s to read it, at his 285 a second (linesSaid.ts: at 900 two of three were cut) */
const READ = 2000;
export const LINES_69 = Object.fromEntries(Object.entries(LINE_IDS_69).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_69, string>;

/** the water's top, its bed, the world's height */
export const SEA = 1100, BED = SEA + 260, HEIGHT = 1500;
/** Easy: every gap this much narrower, every root this much wider (px) */
export const EASY_69 = { gap: 14, root: 20 } as const;
/** THE LETTING GO: the first root's height, how much lower the next lies and how far on (6-8's own numbers, its DROP: at 30 an ordinary hand misses about 39 in 100, a child 47; ENG-BOTS2) */
export const LET_GO_69 = { high: 312, down: 140, on: { normal: 30, easy: 8 } } as const;
/** THE LEAP (the lead, 12-23, on ENG-BOTS2's reading): 160 across, dark gray under it, from a low place onto one this far over it; Easy keeps the low one. A child misses about
 *  a third of them, an ordinary hand few, so each stands alone: a miss puts him back on the ground he leapt from, and costs that one leap */
export const LEAP_69 = { across: 160, from: 24, rise: { normal: 76, easy: 54 } } as const;
/** a petal floats this far over its floor (lay.ts PETAL_UP); a vine is this long */
const PETAL = 34, VINE = 300;
const Y = (up: number): number => SEA - up;

type Leaf = NonNullable<Beat['roofLeaves']>[number];
type Water = NonNullable<Beat['water']>[number];
export interface Marks69 { beats: Array<readonly [string, number]>; vines: Record<string, number>; crux: { flag: number; x0: number; x1: number }; heron: { x: number; ledge: number }; letGo: { x: number; to: number } }

export function build69(s: Setting): { layout: DirectLayout; marks: Marks69 } {
  const easy = s === 'easy', beats: Beat[] = [];
  const marks: Marks69 = { beats: [], vines: {}, crux: { flag: 0, x0: 0, x1: 0 }, heron: { x: 0, ledge: 0 }, letGo: { x: 0, to: 0 } };
  const HI = LEAP_69.from + LEAP_69.rise[s];
  const gap = (n: number): number => (easy ? n - EASY_69.gap : n);
  let x = 0, exit = 0, b: Beat = null!, w: { x0: number; kind: 'gray' | 'clear'; roots: Array<{ x0: number; x1: number; up: number }>; petals: Array<[number, number]> } | null = null;
  const beat = (name: string): void => {
    b = { name, x0: x, x1: x, floors: [], petals: [], flags: [], hearts: [], says: [], water: [], roofLeaves: [], inDark: [], neighbours: [], clawRoots: [], stiltRoots: [], theV: [], rings: [] };
    beats.push(b); marks.beats.push([name.split(' ')[0], x]);
  };
  const petal = (px: number, up: number, over = PETAL): void => { (b.petals as Array<{ x: number; floor: number; n: number }>).push({ x: Math.round(px), floor: Math.round(Y(up) - (over - PETAL)), n: 1 }); };
  /** ground, piece after piece: [how wide, how high]; hands back each one's two ends */
  const ground = (...p: Array<readonly [number, number]>): Array<[number, number]> => p.map(([wide, up]) => { const x0 = x; x += wide; b.floors!.push({ x0, x1: x, y: Y(up) }); b.x1 = x; return [x0, x]; });
  const flag = (px: number, up: number, heart = 70): void => { b.flags!.push({ x: Math.round(px), floor: Y(up) }); if (easy) b.hearts!.push({ x: Math.round(px) + heart, floor: Y(up) }); };
  const open = (kind: 'gray' | 'clear' = 'gray'): void => { w = { x0: x, kind, roots: [], petals: [] }; };
  /** a root in the water, `g` px on; a petal at the top of the hop to it */
  const root = (g: number, wide: number, up: number, bare = false): [number, number] => {
    const from = x, x0 = x + gap(g);
    x = x0 + wide + (easy ? EASY_69.root : 0); w!.roots.push({ x0, x1: x, up }); b.x1 = x;
    if (!bare && x0 - from < 200) petal((from + x0) / 2, up, 100);
    return [x0, x];
  };
  /** the water ends `g` px on, at a bank */
  const shut = (g: number, more: Partial<Water> = {}): void => {
    x += gap(g);
    // (none under a root: he would have to feel for it)
    const swum = w!.petals.filter(([px]) => !w!.roots.some((r) => px > r.x0 - 26 && px < r.x1 + 26));
    b.water!.push({ kind: w!.kind, x0: w!.x0, x1: x, y: SEA, bed: BED, ...(w!.roots.length ? { roots: w!.roots } : {}), ...(swum.length ? { petals: swum } : {}), ...more });
    b.floors!.push({ x0: w!.x0, x1: x, y: BED }); b.x1 = x; w = null;
  };
  /** petals to swim along, from a to c, `deep` px down at the middle */
  const swim = (a: number, c: number, n: number, deep: number): void => { for (let i = 0; i < n; i++) { const u = i / (n - 1); w!.petals.push([Math.round(a + (c - a) * u), Math.round(SEA + 34 + deep * Math.sin(Math.PI * u))]); } };
  /** a roof leaf: its vine at `vx`, the foot `foot` over the water; its light from l0 to l1. `last`: where the last of it lies as it shuts */
  const leaf = (id: string, vx: number, foot: number, l0: number, l1: number, kind: Leaf['kind'], o: { last?: number; shuts?: number; fresh?: true; pull?: Leaf['pull'] } = {}): void => {
    const { last, ...rest } = o;
    b.roofLeaves!.push({ vine: { x: Math.round(vx), top: Y(foot + VINE), foot: Y(foot) }, light: { x: Math.round((l0 + l1) / 2), r: Math.round((l1 - l0) / 2), ...(last !== undefined ? { last: Math.round(last) } : {}) }, kind, id, ...rest });
    marks.vines[id] = Math.round(vx);
  };
  const sits = (who: NonNullable<Beat['inDark']>[number]['who'], px: number, up: number, left = false): void => { b.inDark!.push({ who, x: Math.round(px), y: Y(up), ...(left ? { left: true as const } : {}) }); };

  // 1 UNDER THE LID: out of 6-8's sun and down, under the dark lid he saw from up there. This pool is clear already: he did that, two levels ago
  beat('1 under the lid');
  { const [a, c, d, e] = ground([330, 330], [210, 236], [200, 150], [190, 66]); petal(a[1] - 60, 330); petal(c[1] - 50, 236); petal(d[1] - 40, 150); petal(e[0] + 90, 66); }
  b.says!.push({ x: 380, text: LINES_69.name, story: 'Pokey', passX: 380 + READ });
  open('clear'); swim(x + 20, x + 520, 6, 90); root(150, 150, 24, true); shut(260);
  { const [a, c, d] = ground([200, 66], [150, 112], [160, 66]); flag(a[0] + 90, 66); petal((c[0] + c[1]) / 2, 112); petal(d[0] + 80, 66); }

  // 2 THE FIRST LEAF: over solid ground. It teaches itself: one vine, in his way
  beat('2 the first leaf');
  { const [, c] = ground([110, 90], [200, 66]); petal(c[0] + 60, 66); open(); const t = root(120, 170, 24), u = root(110, 130, 24); swim(t[0] - 90, t[0] + 370, 4, 130);
    leaf('first', c[1] - 90, 158, w!.x0 - 30, u[1] + 190, 'light'); sits('turtle', t[1] - 72, 24, true); sits('turtle', t[1] - 10, 24); /* (shell to shell, looking both ways, at the root's far end: there is room for him before them, and he hides no face. READ-1: nose to nose their two heads lay on one spot) */ shut(130); }
  { const [a, c] = ground([150, 66], [120, 128]); petal(c[0] + 60, 128); }

  // 3 LIGHT TO LIGHT: three vines, each foot lower. Somebody; nobody, only the water and his own shadow; somebody very large
  beat('3 light to light');
  { const [a, , e] = ground([170, 200], [150, 226], [76, 66]); flag(a[0] + 80, 200, -50); petal(a[0] + 140, 200); open();
    const v1 = e[1] - 38, v2 = v1 + gap(375), v3 = v2 + gap(355);
    leaf('light1', v1, 292, w!.x0, v2 + 20, 'light'); leaf('nobody', v2, 212, v2 - 60, v2 + 190, 'light'); leaf('light3', v3, 146, v3 - 60, v3 + 330, 'light');
    // (nobody there; but rings, and something under his way: he hangs, he sees it go, he goes. The crux asks it again)
    b.rings!.push({ at: v2 + 250, up: 'piranha', from: easy ? 620 : 400 });
    petal((v1 + v2) / 2, 190, 60); petal((v2 + v3) / 2, 124, 60);
    x = w!.x0 + 60; const o = root(60, 150, 24, true); sits('otter', o[0] + 75, 24);
    x = v3 + 60; const m = root(90, 150, 24, true); sits('manatee', m[0] + 60, -46, true); /* (IN the water, the root before him, as deep as he lies at the great leaf: READ-2 saw him hang in the air over it) */ shut(120); { const [k] = ground([150, 24]); flag(k[0] + 60, 24, 40); } open();
    const q1 = root(110, 130, 40), q2 = root(130, 130, 24); b.rings!.push({ at: (q1[1] + q2[0]) / 2, up: 'spear' }); shut(LEAP_69.across); } // (the spear he reads from the root; then the leap)
  { const [a] = ground([120, HI], [90, easy ? 66 : 84]); petal(a[0] + 80, HI); }

  // 4 A VINE ONLY A GLIDE REACHES; and the heron, who has a head for heights
  beat('4 the long glide');
  { const [a, c, d] = ground([180, 66], [150, 150], [300, 240], [76, 66]); flag(a[0] + 70, 66); petal(c[0] + 75, 150); petal(d[0] + 90, 240); petal(d[0] + 210, 240); open();
    const v1 = x - 38, v2 = v1 + gap(452);
    leaf('high', v1, 332, w!.x0, v1 + 330, 'light'); leaf('far', v2, 246, v2 - 110, v2 + 390, 'light'); petal(v1 + 110, 270, 60);
    x = v2 + 40; const r = root(100, 170, 24, true); sits('otterBasket', r[0] + 80, 24, true);
    const h = r[1] + 90; b.neighbours!.push({ who: 'heron', x: h, face: 'left' }); marks.heron.x = h; x = h + 40 + gap(52); shut(0); }
  { const [, c, d, e] = ground([66, 66], [300, 246], [170, 160], [220, 66]); marks.heron.ledge = 246; petal(c[0] + 100, 246); petal(c[0] + 200, 246); petal(d[0] + 90, 160); flag(e[0] + 110, 66); petal(e[0] + 40, 66); }

  // 5 A HEAVY ONE. He sees it shut from the bank; then the swim, the dark coming after him; then the same light on two backs
  beat('5 it shuts behind you');
  { const [a, c] = ground([110, 96], [180, 66]); petal(a[0] + 50, 96); petal(c[0] + 60, 66); open(); swim(c[1] + 150, c[1] + 600, 4, 70);
    // (a bank to the bed between the two, not a root: under a root he swam on, and came up on her back with her leaf still shut)
    x += 720; shut(0); const [i] = ground([190, 24]); leaf('heavy', c[1] - 80, 158, c[1], i[0] + 20, 'heavy', { last: i[0] - 60 }); open();
    const t0 = i[1], tx = t0 + gap(110) + 54, kx = t0 + gap(110) + 108 + gap(96) + 50;
    b.neighbours!.push({ who: 'turtle', x: tx, hold: 2.8 }, { who: 'calf', x: kx, hold: 2.6 });
    x = kx + 50; leaf('backs', t0 - 50, 114, t0 - 40, x + gap(112), 'heavy', { fresh: true, last: x + gap(112) }); shut(112); }
  { const [k] = ground([140, 24]); flag(k[0] + 54, 24, 44); open(); const [m0, m1] = root(LEAP_69.across, 120, HI); petal((m0 + m1) / 2, HI); shut(112); } // (the light has gone behind him; the leap, onto a root on long legs)
  { const [a, c, d] = ground([170, 66], [140, 120], [130, 84]); flag(a[0] + 136, 66, -90); petal(c[0] + 70, 120); petal(d[0] + 60, 84); }

  // 6 NO LEAF AT ALL: the shy one goes first, as she did
  beat('6 no leaf at all');
  { const [a] = ground([200, 66]); petal(a[0] + 80, 66); b.says!.push({ x: a[0] + 40, text: LINES_69.first, story: 'Flicker', passX: a[0] + 40 + READ }); open();
    const rs = [root(96, 150, 16), root(160, 120, 70), root(118, 140, 16), root(160, 120, 70), root(110, 150, 16), root(160, 120, 70)];
    const mid = (r: [number, number]) => (r[0] + r[1]) / 2, at = (r: [number, number], q: [number, number]) => (r[1] + q[0]) / 2;
    // (the spears in the gaps DOWN from a high root: he stands there and reads them. In a gap up it cannot be read: the climb is longer than the quiet)
    b.rings!.push({ at: [at(rs[1], rs[2]), at(rs[3], rs[4])], up: 'spear', turn: 1.7 });
    shut(120, { lights: rs.map((r, i) => ({ x: mid(r), r: 100, id: `g${i}`, from: 'none' as const })) });
    b.fireflies = { guides: [{ x0: a[1] - 120, stops: [...rs.map((r, i) => ({ x: mid(r), y: Y(150), light: `g${i}` })), { x: x + 70, y: Y(190) }] }] }; }
  { const [a, c] = ground([190, 66], [150, 140]); flag(a[0] + 50, 66); petal(c[0] + 80, 140); }

  // 6b OLD FRIENDS: he hears it creak, and this time he knows what is under it. Then somebody's wall
  beat('6b old friends');
  { const [k, l] = ground([130, 170], [150, 236]); petal(k[0] + 65, 170); petal(l[0] + 75, 236); const d0 = x; b.floors!.push({ x0: d0, x1: d0 + 330, y: Y(236), thin: 24, crumble: true, planks: true } satisfies Floor); for (const d of [90, 250]) petal(d0 + d, 236);
    ground([60, 66]); open('clear'); swim(d0 + 480, d0 + 940, 4, 120); x += 640; root(0, 150, 24, true); shut(110); }
  { const [m] = ground([520, 66]); petal(m[0] + 90, 66);  b.digs = [{ id: 'crab', kind: 'wall', x0: m[0] + 230, x1: m[0] + 330, top: Y(66) - 236, floor: Y(66), holds: 'crab' }]; const [, c] = ground([140, 66], [160, 108]); flag(m[1] + 60, 66); petal(m[1] - 150, 66); petal(m[1] - 40, 66); petal(c[0] + 80, 108); }

  // 7 THE BRIGHTEST SHAFT: the rest
  beat('7 the brightest shaft');
  { const [a] = ground([240, 66]); petal(a[0] + 60, 66); open(); const r = root(210, 170, 24, true); leaf('bright', a[1] - 80, 158, a[1] - 20, r[1] + 260, 'light'); sits('heron', r[0] + 90, 24, true); swim(a[1] + 60, r[1] + 170, 5, 170); shut(200);
    b.says!.push({ x: a[1] - 60, text: LINES_69.shaft, story: 'Flicker', on: 'roof:open:bright', passX: a[1] + READ }); }
  { const [a, c] = ground([190, 66], [110, 98]); flag(a[0] + 90, 66); petal(a[0] + 40, 66); petal(c[0] + 50, 98); }

  // 7b UNDER THE TREE: a heavy leaf, and the only way is beneath; nobody comes yet
  beat('7b under the tree');
  { { const [a] = ground([150, 130], [76, 66]); petal(a[0] + 75, 130); } open(); const v = x - 38, c0 = x + 60, c1 = c0 + 520;
    leaf('tree', v, 236, x, c0 + 330, 'heavy', { last: x + 40 }); b.clawRoots!.push({ x0: c0, x1: c1, y: Y(172), roll: true, catch: true, trunk: { x0: c0 + 150, x1: c1 - 140 } }); petal(c0 + 70, 172 - 124, 46);
    x = c1; shut(40); { const [k] = ground([150, 24]); flag(k[0] + 60, 24, 40); } open(); shut(LEAP_69.across); }
  { const [a, c] = ground([190, HI], [120, easy ? 60 : 76]); petal(a[0] + 40, HI); petal(c[0] + 60, easy ? 60 : 76); }

  // 8 THE CRUX. Nothing shuts while he hangs: he looks, he sees which one it is, and goes
  beat('8 the crux');
  { const [a, c] = ground([190, 104], [150, 66]); petal(a[0] + 90, 104); marks.crux.flag = c[0] + 90; flag(marks.crux.flag, 66); open(); marks.crux.x0 = x;
    // SWIM: deep and clear, and too wide to fly
    swim(c[1] + 190, c[1] + 590, 3, 60); x += 740; shut(0); const [r1] = ground([170, 24]); leaf('swim', c[1] - 38, 158, c[1], r1[0] + 20, 'heavy', { last: r1[0] - 60, shuts: 2.8 }); open(); // (a bank to the bed, as in 5: under a root he swam past the next vine)
    // RUN ACROSS: four backs in a row, and the light lies on the first only (over a whole gap he swam it). His leaf carries him to the second; from there
    // it is hop, hop, hop, each going down under him, and the spear comes up in the last two gaps, turn about
    const t0 = r1[1], g = gap(112), wide = { turtle: 108, manatee: 156, calf: 100 } as const, mids: number[] = []; let e = t0;
    for (const who of ['turtle', 'turtle', 'manatee', 'calf'] as const) { const a = e + g + (mids.length ? 0 : 18); mids.push((e + a) / 2); b.neighbours!.push({ who, x: a + wide[who] / 2, hold: 2.2 }); e = a + wide[who]; }
    const far = gap(146); mids.push(e + far / 2);
    b.rings!.push({ at: [mids[3], mids[4]], up: 'spear', turn: 1.4 });
    leaf('run', t0 - 45, 116, t0 - 30, t0 + g + 172, 'heavy', { fresh: true, last: t0 + 10, shuts: 2.6 }); x = e; shut(146); }
  { const [a] = ground([170, 66], [170, 136], [56, 66]); flag(a[0] + 60, 66, 30); petal(a[0] + 130, 66); open();
    // HANG STILL: under the tree, and the light goes, and somebody comes. An inch short
    const c0 = x + 90, c1 = c0 + 640; leaf('still', x + 22, 226, x, c0 + 330, 'heavy', { last: x + 30, shuts: 2.6 }); b.clawRoots!.push({ x0: c0, x1: c1, y: Y(172), roll: true, catch: true, trunk: { x0: c0 + 150, x1: c1 - 140 } });
    petal(c0 + 70, 172 - 124, 46); x = c1; shut(52); b.theV!.push({ x0: c0 + 250, x1: x, reach: 52, cross: [c0 + 420, c1 - 20], known: true }); }
  { const [a, c] = ground([130, 66], [150, 112], [76, 66]); flag(a[0] + 60, 66, 40); petal(c[0] + 75, 112); open();
    // THE LITTLE LIGHT: the big one takes him to a root, and shuts; then there is only Flicker's pod, slow, and he keeps beside it (the lead: hurrying is wrong)
    x += 560; shut(0); const [r] = ground([150, 24]); leaf('part', c[1] + 38, 158, c[1] + 76, r[0] + 20, 'heavy', { last: r[0] - 60, shuts: 2.8 });
    open(); const w0 = x, l0 = w0 + 60, l1 = w0 + gap(760) - 80;
    shut(760, { lights: [{ x: l0, r: 120, to: l1, secs: Math.round((l1 - l0) / 9.8) / 10, wait: 1, id: 'pod', from: 'none' as const }] });
    // (and out of it again on the far bank, to the vine and home on his shoulder: left in his pod he was not there for the great leaf, and said nothing)
    b.fireflies = { lanterns: [{ x: l0, y: Y(96), light: 'pod', stand: [r[0] + 20, r[1]] }], guides: [{ x0: x + 20, stops: [{ x: x + 250, y: Y(230) }] }] }; }
  { const [a, c] = ground([130, 66], [170, 116], [56, 66]); flag(a[0] + 60, 66, 40); petal(c[0] + 85, 116); open();
    // FLY: nothing down there but water, and something in it that comes up under his way. Rings; he hangs, and nothing shuts, and he goes when it has gone down
    const v = x - 28, v5 = v + gap(438); leaf('fly', v, 206, x, x + 200, 'heavy', { last: x + 40, shuts: 2.6 }); b.rings!.push({ at: v + 280, up: 'piranha', from: easy ? 620 : 400 }); leaf('last', v5, 126, v5 - 40, v5 + gap(420), 'light'); petal(v + 110, 150, 60); swim(v5 + 110, v5 + 350, 3, 80); x = v5 + gap(420); shut(0); ground([120, 24]); open(); root(92, 130, 24); const [hx, hz] = root(LEAP_69.across, 120, HI); petal((hx + hz) / 2, HI); shut(112); marks.crux.x1 = x; }
  { const [a, c] = ground([200, 66], [130, 112]); flag(a[0] + 44, 66, 30); petal(a[0] + 110, 66); petal(a[0] + 176, 66); petal(c[0] + 60, 112); }

  // 8b THE LETTING GO (the lead, 12-23: 6-8's, there as everybody is there). Up on a ledge; a root with a broken tree on its far end, so he goes along under it; its end has NO curl, so there
  // he lets go, and catches the next, a little on and lower. That one has a curl. Easy: the lower one is near. A miss is the gray, and the ledge again
  beat('8b the letting go');
  { const [, , k] = ground([130, 190], [130, 262], [190, LET_GO_69.high]); flag(k[0] + 60, LET_GO_69.high, 50); petal(k[0] + 150, LET_GO_69.high); open();
    const a0 = x + 26, a1 = a0 + 300, c0 = a1 + LET_GO_69.on[s], c1 = c0 + (easy ? 260 : 240), low = LET_GO_69.high - LET_GO_69.down;
    b.clawRoots!.push({ x0: a0, x1: a1, y: Y(LET_GO_69.high), roll: true, catch: true, grows: 'left', stumps: [{ x0: a0 + 130, x1: a1 - 8, up: 200 }] },
      { x0: c0, x1: c1, y: Y(low), roll: true, catch: true, round: 'right', grows: 'left', stumps: [{ x0: c0 + 6, x1: c0 + 100, up: 120 }] });
    b.stiltRoots!.push({ x: a0 - 12, w: 36 }, { x: c0 - 12, w: 36 }); petal(a0 + 190, LET_GO_69.high - 124, 46); marks.letGo = { x: a1, to: c0 };
    x = c1; shut(52); }

  // 9 EVERYBODY. It sticks; Flicker lands on the vine, and nothing happens; then they come. Noon
  beat('9 everybody');
  { const [a, c] = ground([120, 84], [180, 66]); petal(a[0] + 60, 84); open(); const p0 = x; root(84, 214, 22, true);
    leaf('great', p0 + 346, 106, p0 - 60, p0 + 930, 'stuck', { last: p0 + 150, pull: ['firefly', 'heron', 'turtle', 'calf', 'manatee'] });
    b.says!.push({ x: p0 + 340, text: LINES_69.help, story: 'Flicker', on: 'roof:stuck', passX: p0 + 340 + READ });
    x = p0 + 850; shut(0); }
  { const [a] = ground([420, 66]); flag(a[0] + 100, 66); petal(a[0] + 40, 66); b.jackfruit = [{ x: a[0] + 214, floor: Y(66), way: 'down' }]; b.says!.push({ x: a[0] + 214, text: LINES_69.fruit, story: 'Pokey', on: 'jackfruit:down', passX: a[0] + 214 + READ }); }

  // 10 THE BELL: the walk to somebody's table, flat on purpose
  beat('10 the bell');
  { const [a] = ground([720, 66]); for (let i = 0; i < 5; i++) petal(a[0] - 160 + i * 160, 66); b.bell = { x: a[0] + 60, birds: true }; exit = a[0] + 600; }
  // ALL BUT THIS ONE: past the door, over the last of the gray, a leaf that never opens. It shakes. Somebody is holding it from under there (6-10)
  { open(); const w0 = x; leaf('reaver', w0 + 90, 150, w0 + 30, w0 + 520, 'shut'); shut(560); ground([200, 66]); }

  for (const q of beats) {
    q.dark = [{ x0: q.x0, x1: q.x1, floor: Y(66) }];
    for (const k of ['petals', 'flags', 'hearts', 'says', 'water', 'floors', 'roofLeaves', 'inDark', 'neighbours', 'clawRoots', 'stiltRoots', 'theV', 'rings'] as const) if (!(q[k] as unknown[]).length) delete q[k];
  }
  return { layout: { width: x, height: HEIGHT, spawn: { x: 160, floor: Y(330) }, exit: { x: exit, floor: Y(66) }, dotAway: true, deeds: true, beats }, marks };
}

const N = build69('normal'), E = build69('easy');
export const MARKS_69: Record<Setting, Marks69> = { normal: N.marks, easy: E.marks };
export const LEVEL_69: DirectLevel = { id: '6-9', layouts: [{ normal: N.layout, easy: E.layout }] };
