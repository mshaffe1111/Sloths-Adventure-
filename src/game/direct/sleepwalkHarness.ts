/**
 * SLEEPWALKERS, a gray toy (8-7 "Lemmings"; ENG-W6HERD; sleepwalk.ts, pieces/sleepwalkPiece.ts, direct/lay.ts DirectLayout.sleepwalk): `?fixture=sleepwalk`, or its own page,
 * python3 tools/testlink/build.py --toy w87. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   level    both halves, and he comes down through the tree first: out over the ground and back, and at its foot into the tree, two floors shorter, with whom he has brought
 *   tree     the toy: seven floors, one screen wide. The ground: a gap, and an open end where only a wall helps. Then on every floor a gap on either side, and two bunches, three and four: out to the
 *            sides, up, in to the middle, up. On two floors one bunch has a bough's end in place of its gap: he is its wall, and runs the whole floor to be the other's bridge. A push takes him from one bridge to the other, a flick to one a floor up. A bed at the top, and one more who comes by herself
 *   five, six   the tree with whom he has found: two and three, three and three; the fireflies bring the others at the end
 *   meet     two bunches at one gap, from both sides: they meet on him and turn each other round; he holds one off first, and lets the other over
 *   door     he holds the door for the slow one: three from the left, the last small and hardly awake, and four from the right who meet it on his tummy; he lets go, and it slips over (sleepwalk.ts DOOR)
 *   ground   the first half: they have walked off. Out to the right, five on the way and two hidden, he turns them; back to the left over the same ground, he is their bridge (sleepGround.ts)
 *   bridge   the bridge alone: four little ones, two gaps, a bed. He hangs in the first till they are over, and runs ahead of them to the second
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { DOOR, type Box, type SleepRow } from '../sleepwalk.ts';
import { LIANA_WIDE } from '../sleepGround.ts';
import { CLIMB_CLEAR } from '../vineTop.ts';

export const SLEEP_TOY = '8-70';
export type SleepWay = 'level' | 'tree' | 'five' | 'six' | 'bridge' | 'meet' | 'ground' | 'door';
/** the tree: its left side; how wide its two ledges, its two gaps and the middle are; floor to floor; the ground; how many floors. From the middle of one gap to the middle of the other is one hop of his */
export const TREE = { x: 400, ledge: 84, gap: 116, mid: 130, storey: 150, foot: 1500, floors: 7, /** the floor with the bough on the left, and on the right */ walls: [3, 5], /** the floor with one gap in its middle, where the two bunches meet on him */ meet: 4 } as const;
const stone = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
const F = 1000, GAP = 116;
const boxes = (floors: readonly Floor[], height: number): Box[] => floors.map((f) => ({ x0: f.x0, x1: f.x1, y: f.y, bottom: f.y + (f.thin ?? height - f.y) }));
export function sleepLayout(way: SleepWay = 'tree', _s: Setting = 'normal'): DirectLayout {
  if (way === 'level') return levelLayout(); if (way === 'tree') return treeLayout(); if (way === 'five') return treeLayout(2, 3); if (way === 'six') return treeLayout(3, 3); if (way === 'meet') return meetLayout(); if (way === 'door') return doorLayout(); if (way === 'ground') return groundLayout();
  const width = 1500, height = 1500, a = 420, b = a + GAP + 290, floors: Floor[] = [[0, a], [a + GAP, b], [b + GAP, width]].map(([x0, x1]) => ({ x0, x1, y: F, style: 'moss_stone', thin: 60 }));
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: [{ x0: a, x1: a + GAP, y: F }, { x0: b, x1: b + GAP, y: F }], dens: [{ x: 190, y: F, dir: 1, n: 4, wait: 0.2 }], nest: { x: b + GAP + 260, y: F }, enough: 4 };
  return { width, height, spawn: { x: 60, floor: F }, exit: { x: width - 60, floor: F }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'the bridge', x0: 0, x1: width, floors }] };
}

/** the ground: home on the left, a gap, one that butts against a stone, a gap, a bough overhead with one asleep behind leaves, two round a stump, a gap, two that make for the pond, and one beyond it */
function groundLayout(X = 0, y = 1000): DirectLayout {
  const G = 116, STUMP = 58, /** (one flick reaches it, a short one from the stump) */ BOUGH = 100, ends = [620, 1300, 1950, 2500, 2740].map((e) => X + e), width = X + 3400, height = y + 500, last = X + 3180, floors: Floor[] = [];
  let x = 0; for (const e of ends) { floors.push(stone(x, e, y)); x = e + G; } floors.push(stone(x, last, y), stone(last, last + 40, y - 330, 830), stone(X + 1470, X + 1650, y - BOUGH, 24), /* (the stump's top: it looks like a step up to the bough, and is one) */ stone(X + 1715, X + 1775, y - STUMP, 24));
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: ends.map((e) => ({ x0: e, x1: e + G, y })), dens: [], nest: { x: X + 240, y }, enough: 5,
    ground: { home: { x: X + 240, y }, dozes: 0, water: [{ x0: ends[3], x1: ends[3] + G, y: y + 34 }, { x0: ends[4], x1: ends[4] + G, y: y + 34 }], leaves: [{ x: X + 1600, y: y - BOUGH }], strays: [
      { x: X + 930, y, does: 'butts' }, { x: X + 1745, y, does: 'rounds', r: 58, tall: STUMP, from: 0.6 }, { x: X + 1745, y, does: 'rounds', r: 58, tall: STUMP, from: 3.4 },
      { x: X + 2330, y, does: 'strays', near: 720, falls: 1 }, { x: X + 2190, y, does: 'strays', near: 300 }, { x: X + 1600, y: y - BOUGH, does: 'butts', hidden: true }, /* (it has walked furthest) */ { x: X + 3090, y, does: 'butts', hidden: true }] } };
  return { width, height, spawn: { x: X + 330, floor: y }, exit: { x: X + 120, floor: y }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'they have walked off', x0: 0, x1: width, floors }] };
}
/** the door alone: as the meeting, a little wider */
function doorLayout(): DirectLayout {
  const X = 400, L = 232, G = 116, W = 2 * L + G, width = W + 2 * X, height = 1700, y0 = 1200, y1 = y0 - 150, a = X + L, b = a + G, WALL = 24, mid = a + G / 2;
  const floors: Floor[] = [stone(X, a, y0, 24), stone(b, X + W, y0, 24), stone(X + 62, X + W - 62, y1, 24), stone(X - WALL, X, y1 - 200, 374), stone(X + W, X + W + WALL, y1 - 200, 374), stone(0, width, y0 + 200)];
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: [{ x0: a, x1: b, y: y0 }], tree: { x0: X - WALL, x1: X + W + WALL }, meets: [y0], doors: [y0],
    dens: [{ x: a - 64, y: y0, dir: 1, n: 3, waits: true }, { x: b + DOOR.row, y: y0, dir: -1, n: 4, waits: true }],
    ladders: [{ x: b + 40, y0, y1, dir: -1, from: 1, over: true }, { x: a - 40, y0, y1, dir: 1, from: -1, over: true }], nest: { x: mid, y: y1 }, enough: 7 };
  return { width, height, spawn: { x: mid, floor: y0 }, exit: { x: X + W - 60, floor: y1 }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'the door', x0: 0, x1: width, floors }] };
}
/** the meeting alone: one gap, three from the left and four from the right. Walls on both sides, so nobody falls for being turned round. Each bunch's pegs stand just beyond the gap, for who has come over him */
function meetLayout(): DirectLayout {
  const X = 400, L = 230, G = 116, W = 2 * L + G, width = W + 2 * X, height = 1700, y0 = 1200, y1 = y0 - 150, a = X + L, b = a + G, WALL = 24, mid = a + G / 2;
  const floors: Floor[] = [stone(X, a, y0, 24), stone(b, X + W, y0, 24), /* (at both its ends a way down along the wall, whoever still sleeps below) */ stone(X + 62, X + W - 62, y1, 24), stone(X - WALL, X, y1 - 200, 374), stone(X + W, X + W + WALL, y1 - 200, 374), stone(0, width, y0 + 200)];
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: [{ x0: a, x1: b, y: y0 }], tree: { x0: X - WALL, x1: X + W + WALL }, meets: [y0],
    dens: [{ x: a - 64, y: y0, dir: 1, n: 3, waits: true }, { x: b + 64, y: y0, dir: -1, n: 4, waits: true }],
    ladders: [{ x: b + 40, y0, y1, dir: -1, from: 1, over: true }, { x: a - 40, y0, y1, dir: 1, from: -1, over: true }], nest: { x: mid, y: y1 }, enough: 7 };
  return { width, height, spawn: { x: mid, floor: y0 }, exit: { x: X + W - 60, floor: y1 }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'the meeting', x0: 0, x1: width, floors }] };
}
/** `one`, `two`: how many in either bunch. Seven in all: whom he did not find the fireflies bring */
function treeLayout(one = 3, two = 4, /** the lowest floor over the ground: 2 leaves out the ground's own gap and the first plain floor, and both bunches sleep in the doors there */ low: 1 | 2 = 1, /** and over the second wall one more floor with one gap: he holds the door for the slow one (sleepwalk.ts DOOR); and a plain floor after it */ door = false): DirectLayout {
  const { x: X, ledge: E, gap: G, mid: M, storey: H, foot } = TREE, N = TREE.floors + (door ? 2 : 0), HIGH = door ? 6 : -1, meets = [TREE.meet, HIGH], W = 2 * (E + G) + M, width = W + 2 * X, height = foot + 500, y = (k: number) => foot - (k ? k - low + 1 : 0) * H, top = y(N - 1), WALL = 24;
  const l0 = X + E, l1 = l0 + G, r0 = l1 + M, r1 = r0 + G, left = X + 30, right = X + W - 30, mid = (l1 + r0) / 2;
  // the ground: one gap, on the left, and it ends in the open on the right: there only a wall helps. Every other floor: a gap on either side of the middle
  const end = X + W + 80, floors: Floor[] = low > 1 ? [] : [stone(0, l0, y(0)), stone(l1, end, y(0)), /* (he may run over the end himself: a bank below, one leap down) */ stone(end, width, y(0) + 150)];
  // (two floors ask for the wall: one on the left, one on the right. No gap on that side, but a bough out through the trunk that ends in the air; its pegs are found only on the way back)
  // (and in the level one floor asks for both, one after the other, of the same bunch: a gap on either side, and behind it a bough that ends in the air. He is their bridge, and then has to be past them)
  const BOTH = door ? 7 : -1, BOUGH = 96, out = (k: number, side: number) => TREE.walls[side < 0 ? 0 : 1] === k;
  const m0 = mid - G / 2, m1 = mid + G / 2;
  for (let k: number = low; k < N; k++) {
    if (meets.includes(k)) { floors.push(stone(X, m0, y(k), 24), stone(m1, X + W, y(k), 24)); continue; }
    if (k === BOTH) { floors.push(stone(X - BOUGH, l0, y(k), 24), stone(l1, r0, y(k), 24), stone(r1, X + W + BOUGH, y(k), 24)); continue; }
    if (out(k, -1)) floors.push(stone(X - BOUGH, r0, y(k), 24)); else floors.push(stone(X, l0, y(k), 24), stone(l1, out(k, 1) ? X + W + BOUGH : r0, y(k), 24));
    if (!out(k, 1)) floors.push(stone(r1, X + W, y(k), 24));
  }
  for (const side of [0, 1]) { const at = side ? X + W : X - WALL; let t = top - 260; for (const k of [BOTH, TREE.walls[side]].filter((q) => q > 0)) { floors.push(stone(at, at + WALL, t, y(k) - 112 - t)); t = y(k) + 24; } floors.push(stone(at, at + WALL, t, y(low) + 24 - t)); }
  // (the first pegs are on the far side of the trunk: they find them only when he has turned them)
  const ladders: Array<NonNullable<SleepRow['ladders']>[number]> = low > 1 ? [] : [{ x: mid, y0: y(0), y1: y(1), dir: -1, from: -1 }];
  // out to the sides, up, in to the middle, up, out again; two bunches, one on either side
  // (from the meeting's floor: each up beyond the gap, where only who is over him finds it, and slanting in to the middle of the next, the four with some way to go to their gap there)
  for (let k: number = low; k < N - 1; k++) if (meets.includes(k)) ladders.push({ x: m1 + 40, x1: mid + (k === HIGH ? 24 : 70), y0: y(k), y1: y(k + 1), dir: 1, from: 1, over: true }, { x: m0 - 40, x1: mid + (k === HIGH ? -24 : 20), y0: y(k), y1: y(k + 1), dir: -1, from: -1, over: true }); else if (k % 2) ladders.push({ x: left, y0: y(k), y1: y(k + 1), dir: 1, ...(out(k, -1) || k === BOTH ? { from: 1 as const } : {}) }, { x: right, y0: y(k), y1: y(k + 1), dir: -1, ...(out(k, 1) || k === BOTH ? { from: -1 as const } : {}) }); else ladders.push({ x: mid, y0: y(k), y1: y(k + 1), dir: 0 });
  const gaps = [...(low > 1 ? [] : [{ x0: l0, x1: l1, y: y(0) }]), ...Array.from({ length: N - 1 }, (_, i) => i + 1 < low ? [] : meets.includes(i + 1) ? [{ x0: m0, x1: m1, y: y(i + 1) }] : [...(out(i + 1, -1) ? [] : [{ x0: l0, x1: l1, y: y(i + 1) }]), ...(out(i + 1, 1) ? [] : [{ x0: r0, x1: r1, y: y(i + 1) }])]).flat()];
  const sleepwalk: SleepRow = {
    boxes: boxes(floors, height), gaps, ladders, tree: { x0: X - WALL, x1: X + W + WALL }, ends: [...(low > 1 ? [] : [{ x: end, y: y(0), dir: 1 as const }]), { x: X - BOUGH, y: y(TREE.walls[0]), dir: -1 }, { x: X + W + BOUGH, y: y(TREE.walls[1]), dir: 1 }, ...(BOTH > 0 ? [{ x: X - BOUGH, y: y(BOTH), dir: -1 as const }, { x: X + W + BOUGH, y: y(BOTH), dir: 1 as const }] : [])],
    meets: meets.filter((k) => k > 0).map(y), ...(door ? { doors: [y(HIGH)] } : {}),
    // (the second bunch looks out of its door till he comes up)
    dens: low > 1 ? [{ x: left, y: y(low), dir: 1, n: one, waits: true }, { x: right, y: y(low), dir: -1, n: two, waits: true }] : [/* (one is ahead of the others, and of him: that is the first fall, and it does no harm) */ { x: X - 20, y: y(0), dir: 1, n: one, wait: 0.2, first: 1.2 }, { x: mid + 10, y: y(1), dir: 1, n: two, waits: true, up: 0 }],
    nest: { x: mid, y: top }, enough: 5, late: 7 - one - two, last: { x: left, y: top, dir: 1, n: 1 },
  };
  return { width, height, spawn: { x: X - 340, floor: foot }, exit: { x: X + W - 60, floor: top }, gray: true, endsSelf: true, sleepwalk,
    beats: [{ name: 'the tallest tree', x0: 0, x1: width, floors }] };
}
/** THE LEVEL, both halves in gray: the tree stands at the left end of the ground, their door at its foot */
function levelLayout(): DirectLayout {
  const { x: X, ledge: E, gap: G, mid: M, foot } = TREE, side = X + 2 * (E + G) + M, land = groundLayout(side - 170, foot), tree = treeLayout(3, 4, 2, true), L = land.sleepwalk!, T = tree.sleepwalk!, floors = [...land.beats[0].floors!, ...tree.beats[0].floors!];
  // (he comes down first: out on the top bough, on the right, through where the trunk's side would be, and a liana hangs from its end down past every floor)
  const top = T.nest.y, tip = side + 150, W = (f: Floor) => f.x0 === side && f.y < top, ledge = floors.findIndex((f) => f.y === top && f.x1 === side); floors[ledge] = { ...floors[ledge], x1: tip }; floors.splice(floors.findIndex(W), 1);
  const all = boxes(floors, land.height); // (upstairs the ground is still there under him, and its gaps hold him as before)
  // (petals: two down the liana, and along the ground on the way out, never by one of those who are lost. On the way home, and up the tree, one comes down on to him in every gap that all of them have crossed: it is for lying still, and calls him off nobody)
  const petal = (x: number, y: number) => ({ x, floor: y + 34, n: 1 }), o = side - 170, y = L.ground!.home.y, petals = [petal(tip + CLIMB_CLEAR, top + 250), petal(tip + CLIMB_CLEAR, top + 600), ...[530, 1100, 1890, 2678, 2940].map((x) => petal(o + x, y - 34))];
  return { ...land, sleepwalk: { ...L, gifts: L.gaps.map((_, k) => k).filter((k) => k !== L.ground!.dozes) /* (there the last of them falls asleep on him, and he rolls over with it) */, boxes: all, ground: { ...L.ground!, up: { ...T, gifts: T.meets!.map((q) => T.gaps.findIndex((g) => g.y === q)), boxes: all, gaps: [...T.gaps, ...L.gaps], ends: [...T.ends!, { x: tip, y: top, dir: 1 }] } } }, spawn: { x: side - 45, floor: top }, beats: [{ name: 'they have walked off, and home again', x0: 0, x1: land.width, floors, petals, /* (clear in front of the bough's end: 20 px behind it he slid down through the wood) */ climbs: [{ x: tip + CLIMB_CLEAR, top: top + 4, bottom: foot - 190, wide: LIANA_WIDE }] }] };
}
/** the same in its own paint (sleepArt.ts): the engine paints the ground and the night, the piece the tree and whoever is on it. Not one floor stands elsewhere; behind the last tree, where nobody comes, the bank goes on */
export function sleepPainted(way: SleepWay = 'tree', s: Setting = 'normal'): DirectLayout {
  const { gray: _, ...L } = sleepLayout(way, s), row = L.sleepwalk!, up = row.ground?.up;
  return { ...L, sleepwalk: { ...row, painted: true, ...(up ? { ground: { ...row.ground!, up: { ...up, painted: true } } } : {}) }, beats: L.beats.map((b) => ({ ...b, floors: b.floors?.map((f) => (f.thin === 24 || f.x1 - f.x0 < 50 ? { ...f, kit: true as const } : f)).concat(row.ground ? [stone(Math.max(...row.boxes.map((q) => q.x1)) - 40, L.width, row.ground.home.y)] : []), /* (the liana hangs from the bough's end) */ climbs: b.climbs?.map((q) => ({ ...q, hung: q.x - CLIMB_CLEAR })) })) };
}
/** is it asked for in paint: in the address, or by the painted page, which is nothing else (toy/SleepPaintToyApp.tsx) */
const isPainted = (): boolean => !!(globalThis as { __sleepPaint?: true }).__sleepPaint || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('paint'));
/** THE BUILDER'S SWITCH, in the address and in no menu: `?fixture=sleepwalk&paint`, and `&way=level` for another part of the toy */
export function sleepFixture(s: Setting): DirectLayout {
  const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search), way = (q?.get('way') ?? 'tree') as SleepWay; return isPainted() ? sleepPainted(way, s) : sleepLayout(way, s);
}
/** whose world it borrows: in its own paint the night it belongs to */
export const sleepFrom = (): string => (isPainted() ? '8-7' : '7-1');
