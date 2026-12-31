/**
 * 9-5 "LAVA STEPS" (ENG-W5H; reference/design/v2/w9-5-plan.md; the lead, 12-26: "the tower with roads that come back: yes"). Matt's pick: Q*bert. "Whatever gets landed on, flips!"
 * ONE BLACK TOWER in the lava. Its walls stand one over the other (flipStep.ts: one flick, one step); between them a road of plates (plateRoad.ts: his ordinary feet) runs out into the mountain
 * and comes back one storey higher. So at the end his whole way stands there in black, from top to bottom.
 *   road 0   the plates: red, then black. The first lies on the ground     walls 1, 2, 3   any way; then which one first? then the peak
 *   road 1   three plates out, up, two home over them: a breath (it was fourteen: "filler", READ-2)     walls 4, 5   it hunts; jump on it
 *   road 2   THE LIZARD GOES AHEAD. All of it is black, and where he lands it goes red; where the lizard has been it holds him     walls 6, 7, 8   it turns the one he can't; so lead it there; two of them
 *   road 3   no danger: the valley, petals, two breaths     wall 9   a step short; and it comes to sit beside him
 * A toy till it is whole (threadFixtureStage.ts `level95`): 9-56.
 */
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { FLIP, type FlipRow } from '../flipStep.ts';
import type { PlateSpot, RoadRow } from '../plateRoad.ts';
import { lastWall95, wall95, wallOf, WALLS95, SLANT_95, LETS_95, COSTS_95 } from './lavaHarness.ts';

export const LEVEL_95 = '9-56';
/** the same in its paint */
export const LEVEL_95_PAINT = '9-57';
/** its words (W8-PITCH-1, reference/design/v2/w9-words.md): its goal line, the card he starts by, Dot's first line, and what Flicker says where he rests */
export const WORDS_95 = { name: 'Lava Steps', description: 'Red turns black, black turns red. Climb the tower over the lava.', end: 'turn the tower\u00a0black', tip: 'Whatever gets landed on, flips!', flicker: 'Red. Black. Red. I only come in yellow.' } as const;
/** the tower's middle; so far to its right the roads begin and end (px); a wall's lowest step stands so far over a road's end, a road's head so far over a wall's top; the lava lies so far under a road */
export const TOWER95 = { x: 3060, side: 330, over: 205, head: 150, lava: 200, foot: 6200, right: 7060 } as const;
/** the rock that ends a road: so wide, so high over it that he cannot get up on it from the turn's ledges (px) */
const END = { w: 300, turn: 410 } as const;
/** the two ledges at a turn: each so much over the last (px), one hop and no more (a double jump pressed late kept hands there for minutes) */
const STAIR = 84;
const T = TOWER95, X = T.x, F = T.foot;

const at = (r: FlipRow, x: number, y: number): FlipRow => ({ ...r, steps: r.steps.map((q) => ({ x: q.x + x, y: q.y + y })), foot: { x: r.foot.x + x, y: r.foot.y + y }, bed: r.bed + y, ...(r.out ? { out: { x: r.out.x + x, y: r.out.y + y } } : {}), ...(r.show ? { show: { x: r.show.x + x, y: r.show.y + y } } : {}) });
/** how far a wall reaches over and under its first step */
const top = (r: FlipRow) => Math.min(...r.steps.map((q) => q.y)) - r.foot.y, low = (r: FlipRow) => Math.max(...r.steps.map((q) => q.y)) - r.foot.y;
/** a row of plates from an edge: each so far on from the last one's end, and so much higher (+: up) */
function row(x: number, y: number, way: 1 | -1, hops: ReadonlyArray<readonly [number, number]>, more: Partial<PlateSpot> = {}): { plates: PlateSpot[]; x: number; y: number } {
  const plates: PlateSpot[] = [];
  for (const [gap, up] of hops) { x += way * gap; y -= up; plates.push({ x: x + (way * FLIP.w) / 2, y, ...more }); x += way * FLIP.w; }
  return { plates, x, y };
}
export interface Tower95 { rows: FlipRow[]; floors: Floor[]; petals: Array<{ x: number; floor: number; n: number }>; flags: Array<{ x: number; floor: number }>; hearts: Array<{ x: number; floor: number }>; find: { x: number; floor: number }; /** where he may rest, on the last road */ rest: { x: number; floor: number }; top: number;
  /** each road's way, stand by stand, from where he is set down to its lift (for the hands that play it) */
  paths: Stand95[][] }
export interface Stand95 { x0: number; x1: number; y: number }

export function tower95(s: Setting): Tower95 {
  const n = s === 'normal', g = (px: number) => Math.round(n ? px : px * 0.82), style = 'moss_stone' as const;
  const rows: FlipRow[] = [], floors: Floor[] = [], petals: Tower95['petals'] = [], flags: Tower95['flags'] = [], hearts: Tower95['hearts'] = [];
  const rock = (a: number, b: number, y: number, thin?: number): Stand95 => { const f = { x0: Math.min(a, b), x1: Math.max(a, b), y }; floors.push({ ...f, style, ...(thin ? { thin } : {}), ...(thin === 24 ? { kit: true as const } /* (a ledge at a turn: the piece draws it) */ : {}) }); return f; };
  const paths: Stand95[][] = [], on = (q: readonly PlateSpot[]): Stand95[] => q.map((p) => ({ x0: p.x - FLIP.w / 2, x1: p.x + FLIP.w / 2, y: p.y }));
  const over = (q: ReadonlyArray<{ x: number; y: number }>, up = 52) => { for (const p of q) petals.push({ x: p.x, floor: p.y - up, n: 1 }); };
  /** so many petals along a floor, from end to end */
  const lie = (x0: number, x1: number, floor: number, n: number) => { const a = Math.min(x0, x1) + 45, b = Math.max(x0, x1) - 45; for (let i = 0; i < n; i++) petals.push({ x: n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2, floor, n: 1 }); };
  /** at a road's turn a petal over the upper of its two ledges: the way goes up here. (At most six on any screen, sideways too, and none behind a plate: Matt's rule; plateRoad.test.ts) */
  const turn = (x: number, y: number) => over([{ x, y }]);

  // (the bed of it all, under the lava: a rock over a lower one ends in its own underside, else it is painted on down to the bottom of the world)
  rock(0, T.right, F + 330, 90);
  // road 0: in from the left, at the foot
  rock(0, 640, F, 260);
  const a0 = row(640, F, 1, [[g(110), 0], [g(125), 24], [g(140), 20]]), i0 = a0.x + g(120);
  rock(i0, i0 + 190, F - 40, 260); flags.push({ x: i0 + 95, floor: F - 40 }); // (the first of them: between the start and the second road stand three walls)
  const b0 = row(i0 + 190, F - 40, 1, [[g(135), 26], [g(150), 26], [g(150), -36], [g(140), -30]]);
  const end0 = b0.x + g(130);
  rock(end0, X + 210, F, 260);
  paths.push([{ x0: 0, x1: 640, y: F }, ...on(a0.plates), { x0: i0, x1: i0 + 190, y: F - 40 }, ...on(b0.plates), { x0: end0, x1: X + 210, y: F }]);
  const road0: RoadRow = { free: true, lava: F + 150, x0: 0, x1: end0 + 20, plates: [{ x: 420, y: F - FLIP.thin }, ...a0.plates, ...b0.plates] };
  over([a0.plates[0], a0.plates[2], b0.plates[1], b0.plates[2]]); lie(i0, i0 + 190, F - 40, 1);
  const w1 = { ...wallOf(WALLS95.three, X - 2 * FLIP.dx, F), bed: F, slant: SLANT_95, lets: LETS_95, road: road0 };
  rows.push(w1);
  const w2 = { ...wall95('five'), costs: COSTS_95 }; rows.push(w2);
  // (a wall over a wall stands as pieces/flipPiece.ts sets it: RISE.clear over the last one's top)
  const wp = wall95('peak'); rows.push(wp);
  let y = F + top(w1) - 205 - low(w2) + top(w2) - 205 - low(wp) + top(wp);

  /** a road's head beside the tower, and its shelf a storey higher; the lift on it stands under the next wall */
  const side = X + T.side, head = (floor: number, flag = 95, heart = 190) => { rock(side - 47, side + 250, floor, 90); flags.push({ x: side + flag, floor }); if (n) hearts.push({ x: side + heart, floor }); };
  const shelf = (floor: number) => rock(side - 47, side + 200, floor, 90);

  // road 1: out, up, and back over it
  let r = y - T.head;
  head(r);
  const o1 = row(side + 250, r, 1, [[g(130), 20], [g(150), 34], [g(150), 24]]);
  const t1 = { x: o1.x + g(140), y: o1.y - 20 };
  rock(t1.x, t1.x + 470, t1.y, 110);
  rock(t1.x + 470, t1.x + 470 + END.w, t1.y - END.turn, END.turn + 110);
  rock(t1.x + 170, t1.x + 290, t1.y - STAIR, 24); rock(t1.x + 10, t1.x + 130, t1.y - 2 * STAIR, 24);
  const u1 = row(t1.x + 10, t1.y - 2 * STAIR, -1, [[g(150), 30], [g(160), 24]]);
  let up = u1.y - 24;
  rock(Math.max(u1.x - g(140), side + 201), side + 200, up, 90); shelf(up);
  over([o1.plates[0], o1.plates[2]]); over([u1.plates[1]]); lie(t1.x, t1.x + 190, t1.y, 1); turn(t1.x + 70, t1.y - 2 * STAIR);
  paths.push([{ x0: side - 47, x1: side + 250, y: r }, ...on(o1.plates), { x0: t1.x, x1: t1.x + 470, y: t1.y }, { x0: t1.x + 170, x1: t1.x + 290, y: t1.y - STAIR }, { x0: t1.x + 10, x1: t1.x + 130, y: t1.y - 2 * STAIR }, ...on(u1.plates), { x0: side - 47, x1: Math.max(side + 200, u1.x - g(140)), y: up }]);
  const road1: RoadRow = { from: { x: side, floor: r }, lift: { x: side, floor: up }, lava: r + T.lava, x0: side - 60, x1: t1.x + 780, plates: [...o1.plates, ...u1.plates] };
  const w3 = at(wall95('hunt'), X + FLIP.dx, up - T.over - low(wall95('hunt')));
  rows.push({ ...w3, road: road1 });
  const w4 = wall95('jump'); rows.push(w4);
  y = w3.foot.y + top(w3) - 205 - low(w4) + top(w4);

  // road 2: the lizard goes ahead. Two plates at each place, one over the other; it takes one of them. (Under the turn only the low one: the way back hangs over it, and he struck his head)
  r = y - T.head;
  head(r, 62, 122); // (the lizard lies further out: no heart on its back)
  const gaps = [130, 140, 150, 150, 160, 150, 135, 130].map(g), takes: number[] = [], lanes: PlateSpot[] = [], high = 96;
  let px = side + 250, py = r;
  gaps.forEach((gap, i) => { px += gap; if (i % 3 === 2 || i > 5) py -= 30; /* (the last ones climb: so the way back lies out of reach over the way out, but by the turn; ENG-W9FIRE's thumb got up there by accident) */ lanes.push({ x: px + 47, y: py, black: true }, ...(i < 6 ? [{ x: px + 47, y: py - high, black: true as const }] : [])); takes.push(i < 6 ? 2 * i + [0, 1, 1, 0, 1, 0][i] : 6 + i); px += FLIP.w; });
  const t2 = { x: px + g(100), y: py - 60 };
  rock(t2.x, t2.x + 280, t2.y, 110);
  rock(t2.x + 160, t2.x + 270, t2.y - STAIR, 24); rock(t2.x + 5, t2.x + 115, t2.y - 2 * STAIR, 24);
  flags.push({ x: t2.x + 110, floor: t2.y }); // (a life lost on the way back is not the whole road again)
  const u2 = row(t2.x + 5, t2.y - 2 * STAIR, -1, [[g(160), 30], [g(140), 0], [g(140), 20], [g(150), 10], [g(150), -20], [g(150), 10], [g(140), 20]] /* (each is one jump from the last third of a plate) */);
  up = u2.y - 24;
  rock(Math.max(u2.x - g(140), side + 201), side + 200, up, 90); shelf(up);
  for (const i of [1, 4, 7]) over([lanes[takes[i]]], 30); /* (low: over them hang the high plates, and later the net) */ over([1, 3, 5].map((i) => u2.plates[i])); lie(t2.x, t2.x + 180, t2.y, 1); turn(t2.x + 60, t2.y - 2 * STAIR); rock(t2.x + 280, t2.x + 280 + END.w, t2.y - END.turn, END.turn + 110);
  paths.push([{ x0: side - 47, x1: side + 250, y: r }, ...on(takes.map((k) => lanes[k])), { x0: t2.x, x1: t2.x + 280, y: t2.y }, { x0: t2.x + 160, x1: t2.x + 270, y: t2.y - STAIR }, { x0: t2.x + 5, x1: t2.x + 115, y: t2.y - 2 * STAIR }, ...on(u2.plates), { x0: side - 47, x1: Math.max(side + 200, u2.x - g(140)), y: up }]);
  // (it comes down on the third of them and keeps to those three: he meets it once, and soon)
  const back2 = [2, 1, 0].map((k) => lanes.length + k);
  // (a hop missed up there costs one step, not the whole way round: a stone in each gap, one hop under the lower side of it; SCOUT-W7, 12-29)
  const net2: PlateSpot[] = u2.plates.slice(1).map((q, i) => { const a = u2.plates[i]; return { x: q.x + (a.x > q.x ? 1 : -1) * (FLIP.w + 6), y: Math.max(a.y, q.y) + STAIR - 6 }; }); /* (hard by the plate he is on his way to: who just misses it comes down there, not past the stone; ENG-W9FIRE's thumb) */
  const road2: RoadRow = { from: { x: side, floor: r }, lift: { x: side, floor: up }, lava: r + T.lava, x0: side - 60, x1: t2.x + 500, plates: [...lanes, ...u2.plates, ...net2], net: { plates: net2.map((_, k) => lanes.length + u2.plates.length + k), on: u2.plates.map((_, k) => lanes.length + k) }, lizard: { at: { x: side + 205, y: r }, takes, home: { x: t2.x + 246, y: t2.y - STAIR } }, chase: { by: back2, home: { x: t2.x + 60, y: t2.y - 2 * STAIR } } };
  const shown = wall95('shown'), w0 = at(shown, X, up - T.over - low(shown)); rows.push({ ...w0, road: road2 });
  const w5 = wall95('lead'), y5 = w0.foot.y + top(w0) - 205 - low(w5); rows.push(w5);
  // (a breath, a flag and a heart before the wall with two: from the flag before it is the long road and two walls. The lead and SCOUT-W7, 12-29)
  y = y5 + top(w5); r = y - T.head;
  rock(side - 47, side + 330, r, 90); flags.push({ x: side + 95, floor: r }); if (n) hearts.push({ x: side + 175, floor: r }); paths.push([{ x0: side - 47, x1: side + 330, y: r }]);
  const eighth = wall95(n ? 'two' : 'nap'), w6 = at(eighth, X, r - T.over - low(eighth));
  rows.push({ ...w6, road: { from: { x: side, floor: r }, lift: { x: side + 280, floor: r }, lava: r + T.lava, x0: side - 60, x1: side + 400, plates: [] } });
  y = w6.foot.y + top(w6);

  // road 3: rest
  r = y - T.head;
  head(r);
  rock(side + 250, side + 600, r, 90);
  const o3 = row(side + 600, r, 1, [[g(110), 24], [g(120), 24]]), t3 = { x: o3.x + g(110), y: o3.y - 20 };
  rock(t3.x, t3.x + 260, t3.y, 110); rock(t3.x + 150, t3.x + 255, t3.y - STAIR, 24); rock(t3.x + 5, t3.x + 110, t3.y - 2 * STAIR, 24);
  const u3 = row(t3.x + 5, t3.y - 2 * STAIR, -1, [[g(120), 24], [g(130), 20]]);
  up = u3.y - 20;
  rock(u3.x - g(120), side + 200, up, 90); shelf(up);
  lie(side + 290, side + 600, r, 2); lie(t3.x, t3.x + 170, t3.y, 1); lie(u3.x - g(120), side + 200, up, 1); over([u3.plates[0]]); turn(t3.x + 57, t3.y - 2 * STAIR); rock(t3.x + 260, t3.x + 260 + END.w, t3.y - END.turn, END.turn + 110);
  paths.push([{ x0: side - 47, x1: side + 600, y: r }, ...on(o3.plates), { x0: t3.x, x1: t3.x + 260, y: t3.y }, { x0: t3.x + 150, x1: t3.x + 255, y: t3.y - STAIR }, { x0: t3.x + 5, x1: t3.x + 110, y: t3.y - 2 * STAIR }, ...on(u3.plates), { x0: side - 47, x1: u3.x - g(120), y: up }]);
  const road3: RoadRow = { from: { x: side, floor: r }, lift: { x: side, floor: up }, lava: r + T.lava, x0: side - 60, x1: t3.x + 400, plates: [...o3.plates, ...u3.plates] };
  const w7 = at(lastWall95(), X, up - T.over);
  rows.push({ ...w7, road: road3 });
  // (a petal over a step of each wall that stands where it is laid: upright never more than two screens lie between two of them; the lead, 12-30)
  const over1 = (w: FlipRow, k: number) => over([w.steps[k]]), topOf = (w: FlipRow, x: number) => w.steps.reduce((b, q, i) => (!w.far?.includes(i) && (q.y < w.steps[b].y || (q.y === w.steps[b].y && Math.abs(q.x - x) < Math.abs(w.steps[b].x - x))) ? i : b), w.start ?? 0);
  over1(w1, topOf(w1, 0)); over1(w3, topOf(w3, w3.foot.x)); over1(w0, topOf(w0, w0.foot.x + FLIP.dx)); over1(w6, topOf(w6, w6.foot.x));
  return { rows, floors, petals, flags, hearts, find: { x: t1.x + 400, floor: t1.y }, rest: { x: side + 300, floor: road3.from!.floor }, top: w7.out!.y, paths };
}

export function level95Layout(s: Setting): DirectLayout {
  const t = tower95(s);
  return {
    width: T.right, height: F + 420, spawn: { x: 150, floor: F }, exit: { x: X, floor: t.top }, endsSelf: true, flagsMet: true, fall: 'heart', gray: true,
    beats: [{
      name: 'the tower', x0: 0, x1: T.right, floors: t.floors, flips: t.rows, petals: t.petals, flags: t.flags, ...(t.hearts.length ? { hearts: t.hearts } : {}),
      // (World 9's stopwatch, out at the end of the first road; and Flicker, on the last, where nothing hunts him)
      finds: [{ id: 'w9_keepsake', ...t.find }], fireflies: {}, /* (he rides on the strap) */
      says: [{ x: 300, text: WORDS_95.tip, teach: true, passX: 1190 }, { x: t.rest.x, text: WORDS_95.flicker, story: 'Flicker', band: [t.rest.floor - 60, t.rest.floor + 80] /* (it is measured 48 px under his feet) */, passX: t.rest.x + 700 }],
    }],
  };
}
/** ... in World 9's paint, at noon (ART-W6's crustPaint.ts) */
export const level95PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level95Layout(s); return { ...l, lean: true as const }; };
/** 9-5 in its place (world9.ts): the painted one */
export const LEVEL_95_REAL: DirectLevel = { id: '9-5', layouts: [{ normal: level95PaintLayout('normal'), easy: level95PaintLayout('easy') }] };
