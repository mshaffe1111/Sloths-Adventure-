/**
 * 6-2 "Flat Water" (World 6's second stage; w6-plan.md 6-2, the lead's GO of 12-23): the whole level, hand-made. One idea: something hungry strolls
 * along under him, and it is very polite: FEED HIM, OR HANG ON. Left to right over gray water, in a hot white afternoon:
 *
 *   1 OVER, UNDER, UP       pale claw-worn roots over a CLEAR pool: over, rolled under, round the end. A miss is a swim
 *   2 THE JACKFRUIT         a springy root by the way; up it goes, and does not come down
 *   3 IN STEP WITH US       gray. High dry roots; somebody keeps step below, stops when he stops, coughs
 *   4 THE MUD HALF          wet bark: the spear reaches it. Over the mud it cannot; with no mud, a step aside
 *   5 FEED HIM              a fruit knocked in, and the low road is his until the burp; or the pale root over it, hungry
 *   6 AN INCH SHORT         the heart: he hangs, the rings come, the spear stops under his toes
 *   7 OVER, ROUND, UNDER    three roots, three good sides, and a fruit only a hanging sloth can reach
 *   8 HE IS CROSS           two pokes in a row
 *   9 THE CRUX              two long roots, their good side changing; one fruit, his to spend when he likes; then both lessons at once: down on to wet bark,
 *                           off it and up beneath the next tree, still there, and down again
 *  10 EXCUSE ME             the bank, and the last fruit handed back
 *
 * Heights are written as px OVER THE WATER (`up`), the V's own measure (theV.ts). The V, the claw and the water are frozen pieces; a bad row throws.
 * Easy: the same roots and order, two of them a hand higher; shorter gaps, the pieces' own Easy, more mud and fruit, a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { V_MOMENTS } from '../theV.ts';
import { JACK_UP } from '../jackfruit.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_62 = { under: 'say.6-2.under', up: 'say.6-2.up', round: 'say.6-2.round', jack: 'say.6-2.jack', black: 'say.6-2.black', stroll: 'say.6-2.stroll', fruit: 'say.6-2.fruit', still: 'say.6-2.still', inch: 'say.6-2.inch', cross: 'say.6-2.cross', catch: 'say.6-2.catch', sorry: 'say.6-2.sorry' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[4]) throw new Error(`6-2: no line '${id}' in dotLinesData.ts`);
  return r[4];
};
export const LINES_62 = Object.fromEntries(Object.entries(LINE_IDS_62).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_62, string>;

/** the water's top, its bed, the world's height: it ends a little under the sand, and the view never looks past it, so on an upright phone the gray has a
 *  quarter of the picture and not half (the lead, 12-23) */
export const WATER = 800, BED = WATER + 200, HEIGHT = 1055;
/** his spear's reach; bark that is wet, and bark that is dry */
export const REACH = 52, WET = 22, DRY = 70;
/** a claw root's top: `SHORT`, the spear stops an inch under his toes if he hangs still, and has him if he creeps; `CLEAR`, a hand higher, it falls short
 *  even as he creeps; a stump on one, taller than any jump of his (px) */
export const SHORT = 172, CLEAR = 192, STUMP = 300;
/** the last bank, three high steps over the water (px) */
export const TOP_BANK = 336;
/** the first fruit hangs this far over the water: where his body is, half way over the gap, at a hop off that bank: his feet were 109 to 216 px up there in 60 plays (px) */
export const FRUIT_ARC = 205;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;
const Y = (up: number): number => WATER - up;

type Row = { x: number; floor: number; n: number };
type VRowOf = NonNullable<Beat['theV']>[number];
export interface Marks62 { beats: number[]; roots: Record<string, readonly [number, number]>; fruit: number[]; crux: number }

/** the light takes this long a walk to turn (px): beat 8 and its three wet roots */
const LATE = 2880;
/** the level from beat `from` to beat `to`, a bank before and after (the tests and the bots take one beat at a time; the game takes them all) */
export function build62(s: Setting, from = 1, to = 10): { layout: DirectLayout; marks: Marks62 } {
  const easy = s === 'easy', beats: Beat[] = [];
  const marks: Marks62 = { beats: [], roots: {}, fruit: [], crux: 0 };
  /** a gap over gray (px): never over 70 on Easy */
  const gap = (n: number): number => (easy ? Math.min(n, 70) : n);
  let x = 0, b: Beat = null!, gray: { x0: number; roots: Array<{ x0: number; x1: number; up: number }>; v: Partial<VRowOf> } | null = null;
  const beat = (name: string): Beat => { b = { name, x0: x, x1: x, floors: [], petals: [], flags: [], says: [], hearts: [], water: [], theV: [] }; beats.push(b); marks.beats.push(x); return b; };
  const petal = (px: number, up: number, over = PETAL) => (b.petals as Row[]).push({ x: Math.round(px), floor: Math.round(Y(up) - (over - PETAL)), n: 1 });
  /** a hop's petal at the top of its arc, over the gap that ends at `to` */
  const arc = (gapFrom: number, gapTo: number, up: number) => petal((gapFrom + gapTo) / 2, up, 100);
  const bank = (w: number, up: number): readonly [number, number] => { const x0 = x; x += w; b.floors!.push({ x0, x1: x, y: Y(up) }); b.x1 = x; return [x0, x]; };
  const flag = (px: number, up: number) => { b.flags!.push({ x: px, floor: Y(up) }); if (easy) b.hearts!.push({ x: px + 70, floor: Y(up) }); };
  const open = (v: Partial<VRowOf> = {}) => { gray = { x0: x, roots: [], v }; };
  /** a root in the gray, `g` px on from where he is; petals over the gap */
  const root = (g: number, w: number, up: number, name?: string, bare = false): readonly [number, number] => {
    // (Easy: its gaps are shorter, so a double jump flies past a short root: none is under 210 there)
    const x0 = x + gap(g), at = [x0, x0 + (easy ? Math.max(w, 210) : w)] as const;
    // (off a claw's root he drops to it: the petal is over where he lands, clear of the knob)
    if (bare) { /* none here */ } else if (b.clawRoots?.some((q) => q.x1 === x)) petal(x0 + 70, up, 60); else arc(x, x0, up);
    gray!.roots.push({ x0, x1: at[1], up }); x = at[1]; b.x1 = x;
    if (name) marks.roots[name] = at;
    return at;
  };
  /** the gray ends `g` px on, at a bank */
  const shut = (g: number, up: number, bare = false) => {
    const x1 = x + gap(g), q = gray!; if (!bare) arc(x, x1, up); gray = null; x = x1; b.x1 = x;
    b.water!.push({ kind: 'gray', x0: q.x0, x1, y: WATER, bed: BED, roots: q.roots });
    b.theV!.push({ x0: q.x0, x1, reach: REACH, ...q.v });
  };
  /** THE CLAW'S ROOTS (clawRoot.ts): `g` px on, its top `up` over the water. What holds it (nothing floats): `from`, the end it arches down at, or
   *  `trunk`, the living tree it grows from, from here to here on it, solid; `stumps` stand on it. At a trunk or a stump his way is beneath. `knob`: he
   *  goes round its far end */
  const claw = (g: number, w: number, up: number, o: { from?: 'left' | 'right'; trunk?: readonly [number, number]; stumps?: ReadonlyArray<readonly [number, number]>; knob?: true; name?: string; bare?: true }): readonly [number, number] => {
    const x0 = x + g, at = [x0, x0 + w] as const;
    (b.clawRoots ??= []).push({ x0, x1: at[1], y: Y(up), roll: true, catch: true, ...(o.from ? { from: o.from } : {}), ...(o.trunk ? { trunk: { x0: x0 + o.trunk[0], x1: x0 + o.trunk[1] } } : {}), ...(o.knob ? { round: 'right' as const } : {}), ...(o.stumps ? { stumps: o.stumps.map(([p, q]) => ({ x0: x0 + p, x1: x0 + q, up: STUMP })) } : {}) });
    // (a petal where his body passes beneath each tree: the good line, told without a word. `bare`: none)
    if (!o.bare) for (const [p, q] of [...(o.trunk ? [o.trunk] : []), ...(o.stumps ?? [])]) petal(x0 + (p + q) / 2, up - 124, 46);
    x = at[1]; b.x1 = x;
    if (o.name) marks.roots[o.name] = at;
    return at;
  };
  /** a root that is an inch short on Normal and out of his reach on Easy: there only the heart, the long one and the crux ask him to be still */
  const kind = easy ? CLEAR : SHORT;
  /** pictures standing in the beat's last gray, behind him: nothing in them touches him */
  const dress = (d: NonNullable<NonNullable<Beat['water']>[number]['dress']>) => { const w = b.water!.at(-1)!; b.water![b.water!.length - 1] = { ...w, dress: d }; };
  const on = (n: number): boolean => n >= from && n <= to;

  if (from > 1) { beat('0 the near bank'); bank(420, 66); }

  if (on(1)) {
    // (the first card goes once he has rolled under, so the second is up while he needs it)
    // THE CLAW'S THREE MOVES, over clear water: a miss is a swim, and a row of petals down there is a road of its own
    beat('1 over, under, up');
    const a = bank(480, 66); petal(a[0] + 330, 66);
    const x0 = x;
    // (past its tree it runs on bare, 170 px: room to come up and hop on. With 40 px there every one of 17 plays dropped off its tip into the pool and never met the
    //  next root's end: READ-2's reading)
    // (90 px of open water before each of the two: over the middle of it he is out of reach of either root, so a fall there is a swim)
    const one = claw(90, 770, 134, { from: 'left', stumps: [[240, 320]], trunk: [430, 600], name: 'one' }); petal(one[0] + 110, 134);
    b.says!.push({ x: a[1] - 170, text: LINES_62.under, teach: true, warn: true, does: 'claw-under', passX: one[0] + 330 }, { x: one[0] + 180, text: LINES_62.up, teach: true, does: 'claw-up', passX: one[1] + 240 });
    const two = claw(90, 700, 160, { trunk: [170, 350], stumps: [[430, 510], [580, 654]], knob: true, name: 'two' }); petal(two[0] + 80, 160);
    b.says!.push({ x: two[0] + 10, text: LINES_62.round, teach: true, does: 'claw-round', band: [WATER - 420, WATER - 4], passX: two[1] + 10 });
    x += 80;
    b.water!.push({ kind: 'clear', x0, x1: x, y: WATER, bed: BED, fish: 9, dress: [{ n: 'root-arch', x: x0 + 640, b: BED + 6, w: 340 }], petals: [[x0 + 420, WATER + 120], [x0 + 900, WATER + 90]] });
    b.floors!.push({ x0, x1: x, y: BED });
    // (a hop up on the bank itself: a save that has never had "Flick up to hop up or over" has it here, and not over the jackfruit's line and "just walking" after it)
    const c = bank(50, 66); bank(170, 126); flag(c[0] + 78, 126);
  }

  if (on(2)) {
    beat('2 the jackfruit');
    const a = bank(370, 66); petal(a[0] + 50, 66); petal(a[0] + 300, 66, 90);
    b.jackfruit = [{ x: a[0] + 150, floor: Y(66), way: 'up' }];
    // (only if it flew; said a few steps on, when the hop's lesson has had its moment: at the root itself it was over in half a second, its place off the screen)
    b.says!.push({ x: a[0] + 350, text: LINES_62.jack, story: 'Dot', on: JACK_UP, passX: a[0] + 2900 });
    // (up, and two hollows to hop or to drop into: her line has its time, and his feet have something to do. It was a plain walk: 13 s for a child)
    const c = bank(170, 126); petal(c[0] + 90, 126, 90);
    const h = bank(128, 20); petal(h[0] + 64, 126, 100); const e = bank(120, 106);
    const h2 = bank(140, 0); petal(h2[0] + 70, 112, 100); petal(e[0] + 60, 106);
    const d = bank(210, 96); flag(d[0] + 80, 96); petal(d[0] + 160, 96);
  }

  if (on(3)) {
    // HIGH DRY ROOTS: his spear stops under them. The first gap is the first gray of the level: narrow, and down a step
    beat('3 in step with us'); open();
    const a = root(66, 380, DRY, 'stroll', true); petal(a[0] + 80, DRY); petal(a[0] + 200, DRY);
    // (no petals from here on, nor from beat 4's last root to the fruit: every petal within 2.5 s of the last pays 50 more, and beats 2 to 5 were one chain of 22 worth 13,600; and there is
    //  somebody to look at)
    // ("just walking" comes on beat 4's first bank: from the place, so everybody hears it, and read before the fruit's lesson)
    const c = root(82, 250, DRY, undefined, true);
    // (two roots and a wide hop to the bank, no more: fifteen seconds of low hops in one color were too many, DIRECT-57's reading)
    shut(118, 66, true);
  }

  if (on(4)) {
    beat('4 the mud half');
    const f = bank(280, 66); flag(f[0] + 110, 66); petal(f[0] + 210, 66);
    open();
    const half = root(82, 360, 20, 'half'); petal(half[0] + 70, 20); petal(half[0] + 290, 20);
    const bare = root(82, 250, 26, 'bare');
    const stub = root(88, 110, DRY);
    // (begun on the last hop to the bank, before he sees him at it again: six seconds to read, and the fruit's lesson takes its place at the next)
    b.says!.push({ x: f[0] - 100, text: LINES_62.stroll, story: 'Dot', passX: stub[0] + 780 });
    // (the third: mud under its last strides only, so he crosses the wet part between two pokes)
    const last = root(82, 270, 20, 'last'); petal(bare[0] + 125, 26);
    gray!.v = { mud: [{ x0: half[0] + 180, x1: half[1] }, { x0: last[1] - 80, x1: last[1] }] };
    shut(82, 66, true); dress([{ n: 'lantern-flower', x: half[1] - 52, b: Y(14), w: 74 }, { n: 'lantern-flower', x: half[1] - 104, b: Y(14), w: 54, flip: true }, { n: 'lantern-flower', x: last[1] - 88, b: Y(14), w: 62 }]);
  }

  if (on(5)) {
    // FEED HIM: this one hangs in the very arc of the hop on to the first root, so everybody feeds him once (the lead, 12-23), sees him eat, and has the low road
    // till the burp. The pale root over it, twice beneath a stump, is there for who will not, or is slow. The next fruits are a choice
    beat('5 feed him');
    const f = bank(300, 66); flag(f[0] + 90, 66);
    open(); marks.fruit.push(x + gap(82) / 2);
    b.says!.push({ x: f[1] - 150, text: LINES_62.fruit, teach: true, unless: V_MOMENTS.eats, passX: f[1] + 260 });
    // (his own line, the first time the spear stops under him, wherever that is from here on: it waits from the first place it can happen, so it is always said at
    //  the poke and never long after)
    b.says!.push({ x: f[1], text: LINES_62.inch, story: 'Pokey', on: V_MOMENTS.short, passX: f[1] + 5000 });
    const over = x + 420, low = root(82, 560, WET, 'low', true);
    for (const dx of [130, 330]) petal(low[0] + dx, WET);
    const mid = root(82, 260, WET, 'mid'); petal(x - 130, WET); root(96, 220, 26, undefined, true); petal(x - 110, 26); root(82, 230, 30, undefined, true); petal(x - 115, 30); root(82, 130, DRY, undefined, true); petal(x - 65, DRY);
    // (the high road, laid over the low one; it begins well past the first hop, so he comes down on the low one and sees who is eating)
    const keep = x; x = over; claw(0, 1150, kind, { from: 'right', stumps: [[550, 630], [760, 840], [970, 1050]], trunk: [180, 430], name: 'high', bare: true }); petal(over + 90, kind); petal(over + 695, kind); petal(over + 905, kind); x = keep;
    gray!.v = { fruit: [{ x: marks.fruit[0], up: FRUIT_ARC, bump: true }], eat: 6, mud: [{ x0: mid[1] - 110, x1: mid[1] }] };
    // (mud half way along the low road: who is had further on comes back to it, and not 1,560 px to the bank: the lead, 12-23)
    shut(82, 66); dress([{ n: 'lantern-flower', x: mid[1] - 44, b: Y(16), w: 42 }]);
  }

  if (on(6)) {
    // THE HEART. Nothing else is here: no petal beneath, no second thing. The first root is a hand higher, so the first meeting cannot cost;
    // past its tree it ends in the open: he comes to rest there, and up is the way on. The second, a hand lower: only being still saves him
    beat('6 an inch short');
    const f = bank(160, 66); flag(f[0] + 80, 66); const f2 = bank(140, 100); petal(f2[0] + 70, 100);
    open(); const dry = root(72, 100, DRY); petal(dry[0] + 50, DRY);
    const one = claw(40, 390, CLEAR, { trunk: [110, 290], name: 'first', bare: true });
    // (the rule, once, a step before the first hang that cannot cost, so there is time to read it: the lead, 12-23. To everybody, lucky before or not: a warning, so only its place ends it)
    b.says!.push({ x: one[0] - 480, text: LINES_62.still, warn: true, passX: one[1] + 60 });
    claw(90, 680, SHORT, { trunk: [130, 330], stumps: [[540, 634]], knob: true, name: 'inch', bare: true });
    root(60, 150, 24); shut(82, 66);
  }

  if (on(7)) {
    beat('7 over, round, under');
    // (high enough that he comes down ON the first root and not under it: this one is for going over)
    const f = bank(280, 124); flag(f[0] + 210, 124);
    // (said here, just after the inch: at the first gray it stood in the way of "just walking", once the low hops were cut.
    //  It begins on the last of the root before this bank (Normal: 210 px sooner two of four plays dropped it unread) and goes by itself once it is read (dotGuide.ts storyOver): a nearer passX cut it short, SCOUT-W6.
    //  Easy: a step later, when "my good foot" has left; a waiting line is dropped 600 px past its place)
    b.says!.push({ x: f[0] - (easy ? 0 : 80), text: LINES_62.black, story: 'Dot', passX: f[0] + 1900 });
    petal(f[0] + 60, 124); petal(f[0] + 140, 124, 90);
    open();
    const over = claw(70, 350, SHORT, { from: 'left', name: 'over' }); petal(over[0] + 70, SHORT); petal(over[0] + 200, SHORT); petal(over[0] + 334, SHORT);
    // (this one has a row of petals all along under it: nobody else's has, and it says creep)
    const ring = claw(90, 720, kind, { trunk: [120, 300], stumps: [[540, 650]], knob: true, name: 'round', bare: true });
    [130, 260, 390, 520, 650].forEach((dx, i) => petal(ring[0] + dx, kind - 124, i % 2 ? 58 : 42));
    const x0 = x + 80, under = claw(80, 780, SHORT, { trunk: [120, 300], stumps: [[336, 416], [640, 720]], knob: true, name: 'under', bare: true });
    // (a wide gap between the trees to come up in: go on beneath, or up and wait him out? And the knob is no place to be when it rings)
    // (under it the hungry road, the brave way: wet roots one step ahead of the rings, to a heart with a ring of petals over it, on the mud: five, the game's own most on one screen is six)
    marks.fruit.push(x0 + 60);
    gray!.roots.push({ x0: x0 + 110, x1: x0 + 390, up: WET }, { x0: x0 + 480, x1: x0 + 790, up: WET });
    b.hearts!.push({ x: x0 + 655, floor: Y(WET) });
    for (const [dx, up] of [[-126, 36], [-74, 74], [0, 88], [74, 74], [126, 36]]) petal(x0 + 655 + dx, WET, up);
    gray!.v = { fruit: [{ x: marks.fruit.at(-1)!, up: 90 }], eat: 7, mud: [{ x0: x0 + 560, x1: x0 + 790 }] };
    petal(under[0] + 110, SHORT - 124, 46);
    x = under[1]; const r = root(80, 160, 66, undefined, true); flag(r[0] + 50, 66); shut(90, 66);
    dress([{ n: 'lantern-flower', x: x0 + 768, b: Y(16), w: 42 }]);
  }

  if (on(8)) {
    // CROSS: two in a row, so one step aside is not enough. Then beneath a root in short stretches, a gap between them to come up in; twice in a row there too, at the first tree only
    beat('8 he is cross');
    const f = bank(330, 66); flag(f[0] + 60, 66); petal(f[0] + 292, 66);
    open(); const c0 = x;
    const a = root(82, 220, 20); petal(a[0] + 110, 20); root(96, 210, 26); petal(x - 60, 26); 
    const m = root(88, 240, 20); const d = root(82, 170, DRY); flag(d[0] + 90, DRY);
    // (a short one, a single tree on it, and he is cross all the way under it: here the rings always come while he hangs)
    //  Then WHICH SIDE IS DRY? (the lead, 12-23: harder by what he must read, never by finer thumbs.) He drops off its end on to a wet root whose mud end is AHEAD of
    //  him; up beneath a second one; and down on to a root whose mud is right WHERE HE LANDS. The lantern flower says which, as it has since beat 4)
    const c = claw(50, 420, kind, { trunk: [90, 250], stumps: [[280, 420]], name: 'cross' });
    petal(c[0] + 50, kind);
    // (up while he crosses on foot, gone as he comes to the tree)
    b.says!.push({ x: f[0] + 80, text: LINES_62.cross, story: 'Dot', passX: c[0] + 60 });
    const r1 = root(-80, 250, 24, 'ahead', true); const c2 = claw(20, 380, kind, { trunk: [0, 160], stumps: [[190, 380]], name: 'cross2', bare: true });
    const r2 = root(-80, 270, 26, 'here', true);
    //  And a third, dry in its MIDDLE only: one step to it, and one good leap from it
    claw(20, 380, kind, { trunk: [0, 160], stumps: [[190, 380]], name: 'cross3', bare: true }); const r3 = root(-80, 270, 24, 'middle', true); petal(r3[0] + 145, 24);
    gray!.v = { cross: [c0, r3[1]], mud: [{ x0: m[1] - 80, x1: m[1] }, { x0: r1[1] - 90, x1: r1[1] }, { x0: r2[0], x1: r2[0] + 110 }, { x0: r3[0] + 100, x1: r3[0] + 190 }] };
    // (a landing stage stood here once: posts two by two, one broken board still slung between a pair. Steep and thin, so nobody takes it for a step)
    shut(88, 66);
    const post = (px: number, w: number, down: number, flip = false) => ({ n: 'mooring-post' as const, x: px, b: WATER + down, w, ...(flip ? { flip: true } : {}) });
    const board = (px: number, up: number, tx: number, down: number) => ({ n: 'brace' as const, x: px, b: Y(up), to: [tx, WATER + down] as [number, number], w: 17 });
    // (and the lantern flower that stands on mud wherever there is mud: beats 4, 7 and 8)
    dress([{ n: 'lantern-flower', x: m[1] - 58, b: Y(14), w: 62 }, { n: 'lantern-flower', x: r1[1] - 40, b: Y(18), w: 62 }, { n: 'lantern-flower', x: r2[0] + 34, b: Y(20), w: 42 }, { n: 'lantern-flower', x: r3[0] + 145, b: Y(18), w: 54 }, post(a[0] - 58, 62, 40), post(a[1] + 14, 58, 44), board(a[1] + 12, 50, a[1] + 88, 20), post(a[1] + 86, 52, 52, true), post(m[0] - 74, 56, 46), board(m[0] - 6, 44, m[0] - 66, 24), post(m[0] - 10, 60, 40, true)]);
  }

  if (on(9)) {
    // THE CRUX. Over; beneath to the knob; a short top with the fruit by it; beneath again to that root's end. Then BOTH LESSONS AT ONCE (the lead, 12-23): he
    // drops to wet bark, and has to be off it and up under the next root (its tree stands at its very tip, so no leap goes over it), still there; and down again
    beat('9 the crux');
    const f = bank(320, 90); flag(f[0] + 285, 90); petal(f[0] + 90, 90); petal(f[0] + 200, 90, 90);
    open(); marks.crux = x;
    // (upright, one slow look along it from the flag: over, beneath, the fruit, and where he can rest past it)
    b.lookAlong = [{ at: f[0] + 285, floor: Y(90), path: [[x + 330, Y(150)], [x + 830, Y(170)]] }];
    claw(90, 620, SHORT, { from: 'left', trunk: [180, 350], stumps: [[440, 520]], knob: true, name: 'crux1' });
    petal(marks.crux + 180, SHORT); marks.fruit.push(x + 38);
    const two = claw(76, 580, SHORT, { trunk: [190, 380], stumps: [[430, 580]], name: 'crux2' });
    petal(two[0] + 130, SHORT);
    // (each wet root begins under the end he drops from; from the first to the next root is a small gap: a hold missed is a step back, not the water)
    const z = root(-80, 210, WET, 'wet', true);
    const both = claw(20, 430, kind, { trunk: [0, 170], stumps: [[200, 430]], name: 'both', bare: true });
    // (the first hold taken from below: said as he creeps up to the drop, and never to one who has done it already)
    b.says!.push({ x: two[1] - 150, text: LINES_62.catch, teach: true, does: 'claw-below', passX: both[1] });
    const out = root(-80, 210, WET, 'out', true); petal(out[0] + 150, WET);
    const lip = x + gap(80);
    // (hungry, he is cross from the second root on: two in a row. Fed, he is gone for its tree and back, cross, for the end: when to spend it is the whole question.
    //  On Normal he goes to wait with the fruit only as Pokey comes to the last drop: theV.ts has him leave 900 px before, and all this would have no spear in it)
    gray!.v = { ...(on(10) ? { gives: { x: lip + 45, floor: Y(66), near: 180, ...(easy ? {} : { ahead: 330 }) } } : {}), cross: [two[0] + 190, out[1]], fruit: [{ x: marks.fruit.at(-1)!, up: SHORT + 42 }, ...(easy ? [{ x: f[1] + 45, up: 116 }] : [])], eat: easy ? 7 : 4 }; // (Easy: a second fruit, by the flag's own lip)
    shut(80, 66);
  }

  if (on(10)) {
    beat('10 excuse me');
    // (the spear comes up beside his ear with the last fruit on it, sinks; then her line. The flag stands past it)
    const f = bank(230, 66); flag(f[0] + 105, 66);
    if (on(9)) b.says!.push({ x: f[0], text: LINES_62.sorry, story: 'Dot', on: V_MOMENTS.gives });
    // (the bank goes up in three great steps right there: he is climbing beside it while the spear comes up, and nobody has to be told to wait)
    // (the first of them high enough that a long leap off the last root ends against it: 2 of 13 slow plays on Easy flew on to it and past the ending)
    const u1 = bank(150, 196); petal(u1[0] + 90, 196); const u2 = bank(150, 246); petal(u2[0] + 90, 246);
    petal(f[0] + 180, 66);
    const n = bank(440, TOP_BANK); petal(n[0] + 110, TOP_BANK); petal(n[0] + 390, TOP_BANK, 90);
    const z = bank(840, TOP_BANK + 40); for (const dx of [90, 260, 420]) petal(z[0] + dx, TOP_BANK + 40, dx === 260 ? 90 : PETAL);
  }

  // (Easy's hearts by the flags: on the side of each where no petal is)
  if (easy) for (const q of beats) for (const h of q.hearts ?? []) { const near = (d: number) => beats.some((k) => (k.petals as Row[] | undefined)?.some((p) => Math.abs(p.x - h.x - d) < 52 && Math.abs(p.floor - h.floor) < 130)); if (near(0)) h.x += [20, -20, 45, -150, 60].find((d) => !near(d)) ?? 0; }
  if (to < 10) { beat('11 the far bank'); bank(1100, 66); }
  for (const q of beats) for (const k of ['petals', 'flags', 'says', 'hearts', 'water', 'theV', 'floors'] as const) if (!q[k]!.length) delete q[k];
  const last = beats[beats.length - 1].floors!.at(-1)!;
  // AND THEN IT GOT LATE (the lead, 12-23, on READ-1's "the same trunks and the same cream picture" for 105 s): the hour turns from the white one to 6-3's honey, by where he is, beginning
  //  on beat 8's bank, where nothing is under him yet. Only the whole level is long enough for it
  const hours = from === 1 && to === 10 ? { hours: [{ set: 'w6white', x: 0 }, { set: 'w6honey', x: marks.beats[7] + LATE, over: LATE }] } : {};
  return { layout: { width: x, height: HEIGHT, spawn: { x: 160, floor: beats[0].floors![0].y }, exit: { x: last.x1 - 340, floor: last.y }, deeds: true, ...hours, beats }, marks };
}

const N = build62('normal'), E = build62('easy');
export const MARKS_62: Record<Setting, Marks62> = { normal: N.marks, easy: E.marks };
export const LEVEL_62: DirectLevel = { id: '6-2', layouts: [{ normal: N.layout, easy: E.layout }] };
