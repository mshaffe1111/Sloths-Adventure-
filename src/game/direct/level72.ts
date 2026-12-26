/**
 * 7-2 "Brown Vines" (DIRECT-52; Matt's pick of 12-23: "LOVE THE 7-2 IDEA!!!"; the plan: reference/qa-reports/DIRECT-72/PLAN.md, the page he climbed: water/index.html there).
 * One idea: "They're climbing with me!" Three stones with faces go up an old wall with him, beside green water; and once he stands on a nose.
 *
 *   THE FOOT        the path, her note, in under the wall and up into it from below
 *   THE FIRST WALL  storeys 1 to 6. In front the three stones (climbStones.ts), quick; behind the wall a stair of heavy beams, long and safe, in by a door on every floor. On the sixth a great
 *                   face: he must stop, and is sneezed up into daylight
 *   OUTSIDE         one row of six sills over the garden, on each a stone bird asleep on its petal; under them the garden's own way, longer, up by the one brown vine that still holds
 *   THE SECOND WALL storeys 7 to 16, harder by looking and never by finer thumbs: the sides changed, stones that cross the water, the noses on 12 and 15; on 15 the nose is the only way on, and a stone asked before it is there in time
 *   THE TOP         the great stone bird asleep on its gate: the level's door. He hangs from its feet, and it flies him past his whole climb
 *
 * NOT REGISTERED YET (registry.ts; the old 7-2 is still the game's): played as the toy 7-52 (`?fixture=climb`, `window.__play('7-52')`; as a page `build.py --toy climb`) till the lead says so.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { stoneAgain, type ClimbRow, type StonePlace } from '../climbStones.ts';
import type { WallSet } from '../wallWater.ts';
import { CLIMB_CLEAR } from '../vineTop.ts';

/** its toy, till it is registered */
export const WALL_TOY_72 = '7-52';
export const WORDS_72 = { goal: "Climb the old wall. Don't get comfortable.", bless: 'Bless you.', again: "That's the one I just stood on." } as const;
/** a wall's parts (px): the shaft; the wall behind it; the plank at the end of a stair, the foothold half way up each rise, a doorway; how thick a floor and a beam are; the sleepy stone's time in the wall (s) */
export const WALL_72 = { shaft: 420, wall: 26, plank: 72, peg: 44, door: 132, floor: 20, beam: 16, sleepy: 0.8, face: 140, petal: 48 } as const;
/** THE STONES STAND A REAL HOP APART: let go of, he glides on (engine.ts: the air brakes only with Down held), so a hop with a flick to the side carries him about 130 px while he rises 82. In the
 *  middle of the shaft two stones are 115 to 130 apart; beside a wall, which stops him, 80 to 95 */
type At = readonly [number, number];
/** a storey: how high; its stones in their one order [middle from the shaft's left side, px over its floor]; the beams of its stair (odd: in at the far end, out at the near one); over which stones a petal
 *  hangs; on which beams a bird sleeps at the far end; a nose: its middle, how high its ledge is, how high it throws him over the floor, and the petals over it */
export interface Storey { h: number; stones: readonly At[]; beams: number; petals?: readonly number[]; birds?: readonly number[]; nose?: { x: number; over: number; up: number; small?: number; petals: readonly At[] }; /** a plain ledge across the shaft [from, to, px over the storey's floor] */ /** A FORK (the lead, 12-23: "a character, not a trap"): beside the right stone `at` (counted from 0) stands the cross one, as high, at x on the other side of the water, and leads nowhere. `easy`: on Easy too */ fork?: { at: number; x: number; easy?: true; /** it sleeps without a frown, and frowns only once he has come near and stepped back */ sly?: true }; shelf?: readonly [number, number, number]; flag?: true; heart?: true; /** how wide the stair's room is (px; ROOM_72): as narrow as it can be with the stair still a third longer than the stones for the quickest thumb there is (water/cheat.mjs, 12-23) */ room?: number }
const RIGHT: readonly At[] = [[285, 82], [378, 165], [285, 248]], FIVE: readonly At[] = [...RIGHT, [378, 330], [285, 412]], left = (l: readonly At[]): At[] => l.map(([x, h]) => [WALL_72.shaft - x, h]);
export const ROOM_72 = 540;
export const FIRST_WALL: readonly Storey[] = [
  { h: 330, stones: RIGHT, beams: 1 },
  { h: 330, stones: [[378, 82], [285, 165], [378, 248]], beams: 1, petals: [1], birds: [0] },
  { h: 495, stones: FIVE, beams: 3, petals: [3], birds: [2] },
  { h: 495, stones: FIVE, beams: 3, petals: [2, 4], birds: [0, 2], flag: true },
  { h: 495, stones: [[378, 82], [285, 165], [378, 248], [285, 330], [378, 412]], beams: 3, petals: [1, 4], birds: [1] },
  // (its first petal lies on the nose, to the left of him as he comes up: nothing else says that a nose is ground)
  { h: 420, stones: [], beams: 0, nose: { x: 210, over: 70, up: 490, petals: [[170, 70], [210, 280], [210, 350]] } },
];
/** the storey (index) of the first wall that has its flag */
export const FLAG_72 = FIRST_WALL.findIndex((s) => s.flag);
export const SECOND_WALL: readonly Storey[] = [
  { h: 330, stones: left(RIGHT), beams: 1, room: 650, petals: [1] },
  { h: 660, stones: [[378, 82], [255, 165], [130, 248], [45, 330], [165, 412], [290, 495], [378, 577]], beams: 3, room: 650, petals: [2, 4], birds: [1] },
  // (THE FORKS ARE ALL OFF THE FLOOR, one stone to the left and one to the right: a wrong hop costs the hop down and the walk across, never a heart. Higher up the fall would be over 200 px; and to have one at
  // the second hop the first stone has to stand in the middle of the shaft, with no wall beside it: a slow child missed 8.5 times on sixteen for 0.5, counted 12-23)
  { h: 495, stones: left(FIVE), beams: 3, room: 530, petals: [2, 4], birds: [0], fork: { at: 0, x: 285 } },
  // (six stones, so nobody's turn above it changes: it came in when the engine counted the level at 1:53 without the bird, 12-23.
  //  The sixth close to the wall: at 140, with air beyond it, a child flew over it and fell all of its 495 px, four hearts in 8 climbs of 100; at 80 in none of 200. ENG-BOTS2's count, 12-24)
  { h: 577, stones: [[50, 82], [170, 165], [290, 248], [378, 330], [265, 412], [80, 495]], beams: 3, room: 590, petals: [3, 5], birds: [1] },
  { h: 495, stones: FIVE, beams: 3, room: 400, petals: [1, 4], birds: [0, 2], flag: true, fork: { at: 0, x: 135, easy: true } },
  { h: 600, stones: [], beams: 3, room: 380, birds: [1], nose: { x: 290, over: 70, up: 670, small: 0.72, petals: [[260, 300], [260, 400], [260, 500]] }, heart: true },
  { h: 495, stones: [[378, 82], [265, 165], [140, 248], [265, 330], [378, 412]], beams: 3, room: 465, petals: [2, 4], birds: [2], fork: { at: 0, x: 50 } },
  { h: 495, stones: [[50, 82], [170, 165], [290, 248], [378, 330], [265, 412]], beams: 3, room: 530, petals: [1, 3], birds: [1], flag: true, fork: { at: 0, x: 378, sly: true } },
  // THE CRUX: no stone leads up from the one at 82 but the nose. The sneeze alone always sets him down on a shelf (nothing in this world repeats itself without telling him why: READ-2 and the lead, 12-23;
  // before, who did not ask the stone first came down on the nose again, for ever). The stone at 82 is the one that comes out over the shelf: asked first it is there already, else it follows him, a breath later
  { h: 674, stones: [[378, 82], [378, 505], [285, 590], [295, 421]], beams: 3, room: 600, petals: [1, 3], birds: [0], nose: { x: 200, over: 70, up: 410, small: 0.7, petals: [] }, shelf: [110, 420, 337], heart: true },
  { h: 825, stones: [[50, 82], [170, 165], [290, 248], [378, 330], [265, 412], [140, 495], [265, 577], [378, 660], [265, 742]], beams: 5, room: 650, petals: [1, 3, 5, 7], birds: [0, 3], flag: true, fork: { at: 0, x: 378, easy: true, sly: true } },
];

export interface WallAt { /** the far side of its widest stair room, the wall behind the shaft, the shaft's two sides */ far: number; wall: number; x0: number; x1: number; /** the floors, lowest first; the last is the top */ ys: number[]; places: StonePlace[]; beams: Array<{ k: number; i: number; x0: number; x1: number; y: number }>; pegs: Array<{ k: number; x: number; y: number }>; /** where a small bird sleeps */ birds: Array<{ x: number; y: number; x0: number; x1: number }> }
export const widest = (l: readonly Storey[]): number => Math.max(...l.map((q) => (q.beams ? q.room ?? ROOM_72 : 0)));
/** where everything of a wall stands: its shaft's left side at x0, its foot at `base` */
export function wallAt(storeys: readonly Storey[], x0: number, base: number): WallAt {
  const T = WALL_72, wall = x0 - T.wall, W: WallAt = { far: wall - widest(storeys), wall, x0, x1: x0 + T.shaft, ys: [base], places: [], beams: [], pegs: [], birds: [] };
  storeys.forEach((s, k) => {
    const y = W.ys[k], n = s.beams, stair = wall - (s.room ?? ROOM_72);
    W.places.push(...s.stones.map(([x, h]) => ({ x: x0 + x, y: y - h })));
    // (each beam leaves a gap at one end, by turns: he walks the whole width for every rise. In every gap, half way, a foothold)
    for (let i = 0; i < n; i++) {
      const b = { k, i, x0: stair + (i % 2 ? 0 : T.plank), x1: wall - (i % 2 ? T.plank : 0), y: Math.round(y - ((i + 1) * s.h) / (n + 1)) };
      W.beams.push(b);
      if (s.birds?.includes(i)) W.birds.push({ x: i % 2 ? b.x0 + T.petal : b.x1 - T.petal, y: b.y, x0: b.x0, x1: b.x1 });
    }
    if (n) for (let i = 0; i <= n; i++) W.pegs.push({ k, x: i % 2 ? wall - T.peg / 2 : stair + T.peg / 2, y: Math.round(y - ((i + 0.5) * s.h) / (n + 1)) });
    W.ys.push(y - s.h);
  });
  return W;
}
const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
/**
 * HOW HIGH HE IS, told by the wall (the lead, 12-23: "three looks at least over the sixteen"): from storey `to` down to the one before, the water so wide, and how far the old wall
 * goes on to the right of the shaft: where it stops the garden and the sky show, and he sees them sink. In front of the wide water of the last storey everything else is over
 */
export interface Band { /** the first storey over it (index) */ to: number; water: number; /** the old wall beside the shaft, to the right (px) */ right: number }
/** the plain stone between the first shaft and the garden (px): the old wall stands behind all of it, and its broken end 80 further, in behind the garden's earth */
const GROUND_LANDING = 430;
export const FIRST_BANDS_72: readonly Band[] = [{ to: 2, water: 50, right: GROUND_LANDING + 80 }, { to: 5, water: 72, right: GROUND_LANDING + 80 }];
export const BANDS_72: readonly Band[] = [
  { to: 3, water: 96, right: 90 },
  { to: 6, water: 130, right: 640 },
  { to: 9, water: 176, right: 90 },
  { to: 10, water: 264, right: 640 },
];
/** WHAT STANDS IN THE OLD WALL, storey by storey (the lead, 12-23: "one real difference per storey from paint we have"): on the side of the shaft where no stone comes out. [storey, thing, look, from the shaft's left side, px over
 *  its floor, how wide]. No two storeys one over the other have the same; nothing flat-topped at a hop's height, he would try it */
type Set72 = readonly [number, WallSet['n'], 0 | 1, number, number, number];
export const FIRST_SET_72: readonly Set72[] = [[0, 'urn', 0, 74, 0, 78], [1, 'arch', 0, 82, 0, 148], [2, 'guardian', 1, 80, 0, 104], [2, 'roots', 0, 92, 385, 170], [3, 'bowl', 0, 76, 0, 92], [4, 'arch', 1, 82, 0, 148], [4, 'urn', 1, 82, 0, 58]];
export const SECOND_SET_72: readonly Set72[] = [[0, 'bowl', 1, 340, 0, 84], [1, 'roots', 1, 340, 330, 150], [2, 'guardian', 0, 374, 0, 90], [4, 'arch', 0, 48, 0, 90], [4, 'guardian', 1, 48, 0, 42], [5, 'roots', 0, 66, 470, 120], [6, 'roots', 1, 62, 400, 100], [7, 'roots', 0, 366, 420, 104]];
type Laid = Required<Pick<Beat, 'floors' | 'beams' | 'petals' | 'flags' | 'hearts' | 'climbStones' | 'noses' | 'birds'>>;
/** the wall's rows. `turn`: which of the three stones the first place is (they go on in their one order from wall to wall) */
function layWall(storeys: readonly Storey[], W: WallAt, turn: number, set: Setting): Laid {
  const T = WALL_72, out: Laid = { floors: [], beams: [], petals: [], flags: [], hearts: [], climbStones: [], noses: [], birds: [] };
  const forks: Array<{ of: number; at: StonePlace; sly?: true }> = [];
  let n = 0;
  storeys.forEach((s, k) => {
    const y = W.ys[k], up = W.ys[k + 1], stair = W.wall - (s.room ?? ROOM_72);
    // the floor over it: before the wall a thin one, he comes up through it; over the stair it holds his head, but for the plank at the near end
    out.floors.push(slab(W.x0, W.x1, up, T.floor));
    if (s.beams) { out.beams.push({ x0: stair, x1: W.wall - T.plank, y: up, thick: T.beam }); out.floors.push(slab(W.wall - T.plank, W.wall, up, T.floor)); }
    // (a room narrower than the widest: old wall beyond it. The lowest leaves the way in open under it)
    if (s.beams && stair > W.far) {
      const deep = s.h - (k ? 0 : T.door + 24);
      out.floors.push(slab(W.far, stair, up, deep));
      if (!k) out.beams.push({ x0: W.far, x1: stair, y: up + deep, thick: 24 });
    }
    // the wall: a door at every floor, and whole over it (an open window behind the last foothold took him out of it and down the storey)
    if (s.beams || storeys[k - 1]?.beams) out.beams.push({ x0: W.wall, x1: W.x0, y: up, thick: s.h - T.door });
    for (const i of s.petals ?? []) out.petals.push({ x: W.places[n + i].x, floor: W.places[n + i].y, n: 1 });
    for (const [x, h] of s.nose?.petals ?? []) out.petals.push({ x: W.x0 + x, floor: y - h, n: 1 });
    if (s.nose) out.noses.push({ x: W.x0 + s.nose.x, y: y - s.nose.over, rise: s.nose.up - s.nose.over, ...(s.nose.small ? { small: s.nose.small } : {}) });
    if (s.shelf) out.floors.push(slab(W.x0 + s.shelf[0], W.x0 + s.shelf[1], y - s.shelf[2], T.floor));
    if (s.flag) out.flags.push({ x: W.x0 + 70, floor: y });
    if (s.heart) out.hearts.push({ x: W.x0 + 40, floor: y });
    if (s.fork && (set === 'normal' || s.fork.easy)) forks.push({ of: n + s.fork.at, at: { x: W.x0 + s.fork.x, y: W.places[n + s.fork.at].y }, sly: s.fork.sly });
    n += s.stones.length;
  });
  out.beams.push(...W.beams.map(({ x0, x1, y }) => ({ x0, x1, y, thick: T.beam })));
  out.floors.push(...W.pegs.map((q) => slab(q.x - T.peg / 2, q.x + T.peg / 2, q.y, 14)));
  out.birds.push(...W.birds.map(({ x, y, x0, x1 }) => ({ x, y, on: { x0, x1, y } })));
  // (three stones, each with its own look by its place in the list: 0 one tooth, 1 two, 2 three and sleepy)
  const row: ClimbRow = { x0: W.x0, x1: W.x1, stones: [
    ...[0, 1, 2].map((i) => ({ places: W.places.filter((_, j) => (j + turn) % 3 === i), ...(i === 2 ? { sleepy: T.sleepy } : {}) })),
    // (a fork's cross one, one each; its rival is the right stone's place there, counted among that stone's own)
    ...forks.map(({ of, at, sly }) => { const stone = (of + turn) % 3; return { places: [at], home: true as const, ...(sly ? { sly } : {}), rival: { stone, place: W.places.slice(0, of).filter((_, j) => (j + turn) % 3 === stone).length } }; }),
  ] };
  out.climbStones.push(row);
  return out;
}

/** the foot and the garden (px). `path`: how far he walks before the wall; `under`: how far the path lies under the first wall's own floor; `landing`: the plain stone before and after the sills (before them so broad that from inside the first shaft no garden soil shows beside it) */
export const GROUND_72 = { path: 1500, note: 520, bird: 1160, /** WHAT THE THUMB HAS TO DO ON THE WAY (never more than 4 s of only walking: ENG-BOTS2's pace test, the lead, 12-24): old paving heaved up, [from, to, how high], the first bird asleep on it; the floor worn hollow under the first wall, [from, to, how deep]; and paving heaved up again behind the second (counted from its shaft): in a hollow there the garden would shine through under the old wall */ heaved: [1000, 1220, 44], worn: [1660, 1840, 48], heavedB: [-575, -350, 40], under: 150, step: 75, landing: [GROUND_LANDING, 230], garden: 285, sills: [-16, 8, -20, 12, -14, 6], over: 1160, below: 240, gate: 330, /** the slab with this level's word, so far before her */ word: 165, pillar: 120, legs: [210, 450], hang: 428, post: 150, brow: 900, /** how much further out than its face each wall's rock stands: a bank with both sides open and only 140 wide is drawn with its two broken edges crossed, and then not at all (measured, 12-24: -11 px left between them; now 74 and 39) */ stout: [90, 60], perch: 236, row: 300 } as const;
/** the sills: how wide, and the air between two (px). 228 is a line: at 222 with sills of 74 a child lost two hearts here (counted, 12-23) */
export const SILLS_72 = { normal: { w: 80, gap: 229 }, easy: { w: 115, gap: 185 } } as const;

export function places72(s: Setting) {
  const G = GROUND_72, T = WALL_72, tall = (l: readonly Storey[]) => l.reduce((a, q) => a + q.h, 0), S = SILLS_72[s];
  const base = G.over + tall(SECOND_WALL) + tall(FIRST_WALL), A = wallAt(FIRST_WALL, G.path + T.face + widest(FIRST_WALL) + T.wall, base);
  const yA = A.ys[A.ys.length - 1], out = A.x1 + G.landing[0], sills = G.sills.map((dy, i) => { const x0 = out + S.gap + i * (S.w + S.gap); return { x0, x1: x0 + S.w, y: yA + dy }; });
  const inB = sills[sills.length - 1].x1 + S.gap, B = wallAt(SECOND_WALL, inB + G.landing[1] + widest(SECOND_WALL) + T.wall, yA);
  return { base, path: base + G.under, A, yA, out, sills, inB, B, top: B.ys[B.ys.length - 1], width: B.x1 + 620, height: base + G.under + G.below };
}

/**
 * THE LAST PICTURE (the lead, 12-23: "we see the whole climb once from the outside as it carries him up"; 9 s at most): from its gate up and out to the left, down through the free air over the garden
 * with its wings half shut, round, and then slowly up in front of the second wall, past the two noses and the great water, out at the top and into the sky. Where its feet are, and when (s)
 */
export function flight72(P: ReturnType<typeof places72>): Array<{ x: number; y: number; t: number }> {
  const { B, yA, top } = P, mid = B.x0 + 210, face = B.far - WALL_72.face;
  return [
    { x: mid + 60, y: top - 440, t: 0.75 }, { x: face - 260, y: top - 60, t: 1.3 }, { x: face - 640, y: top + (yA - top) * 0.46, t: 2.35 }, { x: face - 520, y: yA - 700, t: 3.1 }, { x: face + 80, y: yA - 130, t: 3.7 },
    { x: mid - 40, y: yA - 620, t: 4.2 }, { x: mid, y: top + 420, t: 7.9 }, { x: mid + 60, y: top - 640, t: 9 },
  ];
}
/** where a play may start (the toy's page): the foot, before the first nose, the garden, the foot of the second wall, the crux, the last storey */
export const STARTS_72 = ['foot', 'nose', 'garden', 'second', 'crux', 'last'] as const;
export type Start72 = (typeof STARTS_72)[number];
export function layout72(s: Setting, from: Start72 = 'foot'): DirectLayout {
  const G = GROUND_72, T = WALL_72, P = places72(s), { A, B, yA, base, path, top } = P, first = layWall(FIRST_WALL, A, 0, s), last = layWall(SECOND_WALL, B, A.places.length % 3, s), mouth = A.far - T.face, lipA = mouth - G.stout[0], lipB = B.far - T.face - G.stout[1];
  // (the old wall behind it all ends behind the rock of the outer face, whose own broken edge is the outline)
  const behind = (l: readonly Storey[], out: number) => T.wall + widest(l) + out;
  const waters = (bands: readonly Band[], W: WallAt, back: number, sets: readonly Set72[]) => bands.map((b, i) => {
    const x0 = W.x0 + 210 - b.water / 2, x1 = x0 + b.water;
    return { x0, x1, top: W.ys[b.to] + (b.to === W.ys.length - 2 ? 2 : 0), bottom: W.ys[i ? bands[i - 1].to : 0], foot: 'pool' as const, stone: [x0 - W.x0 + back, W.x1 - x1 + b.right] as [number, number], set: sets.filter(([k]) => k < b.to && k >= (i ? bands[i - 1].to : 0)).map(([k, n, look, x, up, w]) => ({ n, look, x: W.x0 + x, y: W.ys[k] - up, w })) };
  });
  const crux = SECOND_WALL.length - 2, starts: Record<Start72, { x: number; floor: number }> = {
    foot: { x: 120, floor: path }, nose: { x: A.x0 + 60, floor: A.ys[FIRST_WALL.length - 1] }, garden: { x: A.x1 + 60, floor: yA }, second: { x: P.inB + 60, floor: yA }, crux: { x: B.x0 + 60, floor: B.ys[crux] }, last: { x: B.x0 + 60, floor: B.ys[crux + 1] },
  };
  return {
    width: P.width, height: P.height, spawn: starts[from], exit: { x: B.x1 + G.gate, floor: top }, fall: 'heart', flagsMet: true,
    beats: [
      {
        name: 'the foot', x0: 0, x1: mouth,
        floors: [slab(0, G.worn[0], path), slab(G.worn[0] - 60, G.worn[1] + 60, path + G.worn[2]), slab(G.worn[1], A.x0 + 150, path), slab(G.heaved[0], G.heaved[1], path - G.heaved[2]), slab(lipA - 76, lipA - 24, path - G.perch, 14)], finds: [{ x: G.note, floor: path, id: 'w7_note' }], // the first bird, on the ground, where nothing can happen to him; it sits down over the way in and looks at him
        birds: [{ x: G.bird, y: path - G.heaved[2], on: { x0: G.heaved[0], x1: G.heaved[1], y: path - G.heaved[2] }, sits: { x: lipA - 50, y: path - G.perch } }],
      },
      {
        name: 'the first wall', x0: mouth, x1: P.out, ...first,
        floors: [
          ...first.floors,
          // its face, from the top down to the mouth he goes in by; under the stair he walks in, and comes up into the shaft from below, by one step and a plank.
          // (in two pieces, or it is bare bright wall sideways; the lower stands out a hand as a shoulder: straight under the upper one's corner a bank gets no painted edge, protoArt.ts bankOpen `touches`)
          slab(lipA, A.far, yA - 260, base - yA + 300 - G.brow), slab(lipA - 16, A.far, base - G.brow, G.brow + 26), slab(A.x0 + 95, A.x0 + 150, path - G.step), slab(A.x0, A.x0 + 150, base, T.floor), slab(A.x0 + 150, P.out - 40, base),
          // (right of the shaft as at the second wall: a pillar of rock, and past it the old wall. Earth all the way down was one bare flat piece, sideways. The landing hangs over it, down past the garden's ground; the pillar's top a step under the sixth floor and no lower, or the level check sees
          //  a way in under that floor where there is stone. So too the top ledge's pillar, and the perch stands clear of the rock: he gets to none of the three, tried on the engine, 12-24)
          slab(A.x1, P.out, yA, G.hang), ...[A.x1, P.out - 40 - G.post].map((x) => ({ ...slab(x, x + G.post, yA + G.hang + 6, base - yA - G.hang - 6), stands: true as const })),
        ],
        beams: [...first.beams, { x0: lipA - 16, x1: A.x0, y: base, thick: 30 }],
        // (and columns behind him carry that beam and the tower on it, 2,800 px of stone: it stood on air over the way in. tools/engine/hangcheck.ts found it; looks only. ENG-W6MUD, the lead, 12-24)
        houses: [{ x0: lipA + 14, x1: A.x0 + 20, y0: base + 30, y1: base + 30, legs: [lipA + 14, G.worn[0] - 40, G.worn[1] + 30, G.worn[1] + 220, A.x0 + 20], foot: path, plain: true }],
        flags: [{ x: A.x0 + 330, floor: base }, ...first.flags, { x: A.x1 + 110, floor: yA }],
        // (the old wall ends at the sixth floor's own line, under the open sky: a hand higher it read as one more floor. ENG-W5D, 12-23)
        // (a thread of it at the foot, out of the nose; and wider with every few storeys, all the way up both walls)
        // (and behind the great face it stands on, broken: to the floor's line alone the bright sky under his chin was a pale box, seen from the storey below. The lead, 12-23)
        wallWater: waters(FIRST_BANDS_72, A, behind(FIRST_WALL, 130), FIRST_SET_72).map((w, i, l) => (i === l.length - 1 ? { ...w, crown: { x0: A.x0 - 170, x1: A.x1, h: 190, fall: 190 } } : w)),
        // (at the wall's first flag, as the stone he came up from comes out again over his head: SCOUT-W7's words, the lead's yes, 12-24. The narrator's line at the foot is wayside.ts's; nothing else is said here.
        // The engine reads a band 48 px under his feet: without that he heard it only once he hopped, and who stood and looked never did)
        says: [{ x: A.x0, text: WORDS_72.again, story: 'Pokey', on: stoneAgain(A.ys[FLAG_72]), band: [A.ys[FLAG_72 + 1] + 68, A.ys[FLAG_72] + 60] }, { x: A.x0 + 60, text: WORDS_72.bless, story: 'Pokey', band: [yA - 260, yA + 30] }],
      },
      {
        name: 'outside', x0: P.out, x1: P.inB,
        // (the garden's ground runs 40 in under the landing: end to end with it a pale line stood down the join)
        floors: [slab(P.out - 40, P.inB + 70, yA + G.garden), slab(P.inB - 300, lipB, yA - G.row, 20), ...P.sills.map((q) => slab(q.x0, q.x1, q.y, 26))],
        // (clear in front of the wall's own corner, as every climb: handMade.test.ts. In green leaf, climbStone.ts, and nothing brown hangs beside it: what is green and leafy is the way up, the lead, 12-24)
        climbs: [{ x: P.inB - CLIMB_CLEAR, top: yA, bottom: yA + G.garden - 4 }],
        // (the garden's own way: two asleep in the grass, who fly on ahead of him and wait at the top of the vine)
        // one asleep on each sill; afterwards they sit in a row over the second wall's door and look down at him
        birds: [
          ...P.sills.map((q, i) => ({ x: q.x1 - 32, y: q.y, on: { x0: q.x0, x1: q.x1, y: q.y }, sits: { x: P.inB - 262 + i * 64, y: yA - G.row } })),
          ...[0.38, 0.72].map((u, i) => { const x = Math.round(P.out + (P.inB - P.out) * u), y = yA + G.garden; return { x, y, on: { x0: x - 420, x1: x + 120, y }, sits: { x: P.inB + 24 + i * 66, y: yA } }; }),
        ],
      },
      {
        name: 'the second wall', x0: P.inB, x1: P.width, ...last,
        // (from here on a miss costs a heart: down on a storey's floor from over 200 px. Never on Easy, never out of a sneeze: the lead, 12-23)
        missFloors: B.ys.slice(0, -1).map((y) => ({ x0: B.x0, x1: B.x1, y })),
        floors: [...last.floors, slab(P.inB, P.width, yA), slab(B.x0 + G.heavedB[0], B.x0 + G.heavedB[1], yA - G.heavedB[2]),
          // (its foot in a piece of its own, a hand further out, as at the first wall: one piece has a ruler's cut where the rooms behind it are the widest. The lead, 12-24)
          slab(lipB, B.far, top - 260, B.ys[2] - top + 260), slab(lipB - 16, B.far - 4, B.ys[2] + 6, yA - T.door - 24 - B.ys[2] + 16), // (to its right a pillar of rock; past that what stands behind: old wall, or the open garden)
          { ...slab(B.x1, B.x1 + G.pillar, top + 14, yA - top - 14), stands: true as const }, slab(B.x1, P.width, top, 44),
          // (where the old wall stops or begins over there it stands on a ledge, or its straight edge would hang in the air)
          ...BANDS_72.slice(0, -1).map((b) => slab(B.x1 + G.pillar, P.width, B.ys[b.to], 24)),
          // (and where the wall stands over the open garden, pillars carry it: it hung there. SCOUT-W6's sweep, 12-24)
          ...[[B.ys[3], yA], [B.ys[9], B.ys[6]]].flatMap(([y, foot]) => G.legs.map((x) => ({ ...slab(B.x1 + x, B.x1 + x + 74, y + 24, foot - y - 24), stone: 'court' as const })))],
        beams: [...last.beams, { x0: lipB, x1: B.far, y: yA - T.door - 42, thick: 42 }, { x0: lipB - 44, x1: B.far, y: B.ys[2] + 6, thick: 46 }],
        greatBird: { x: B.x1 + G.gate, floor: top, way: flight72(P) },
        // (the great voice's second word. This door is a bird, and on her lies no slab: it stands right before her gate on two old columns, under her wing, whole upright too as he comes to it)
        words: [{ word: 'THE', x: B.x1 + G.gate - G.word, y: top - 147, near: 150 }],
        houses: [{ x0: B.x1 + G.gate - G.word - 34, x1: B.x1 + G.gate - G.word + 34, y0: top - 105, y1: top - 105, legs: [B.x1 + G.gate - G.word - 34, B.x1 + G.gate - G.word + 34], foot: top }],
        flags: [{ x: P.inB + 60, floor: yA }, ...last.flags],
        // (it comes from the great water of the last storey, and is narrower the further down: BANDS_72)
        wallWater: waters(BANDS_72, B, behind(SECOND_WALL, 122), SECOND_SET_72),
      },
    ],
  };
}
export const LEVEL_72: DirectLevel = { id: '7-2', layouts: [{ normal: layout72('normal'), easy: layout72('easy') }] };
