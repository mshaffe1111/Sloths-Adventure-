/**
 * How the polite chairs, the dining room and the bounce cushion look (ENG-W5C). EVERY frame comes from ONE lookup, FRAMES below: today each
 * is a NAMED STAND-IN: parts of pieces already painted in World 5's two props sheets, and furniture carved over our own painted wood
 * (w5ChairsWood.ts) (owed: ART-W5C's own frames, by these names). A painted frame drops in by its name: its one part, its sheet rect and its box. A box is in game px from the frame's foot: x from its
 * middle, y up from the floor line; every frame faces RIGHT (a chair's wooden back at its left) and is mirrored for the other way.
 */
import { groundShadow } from './creatures.ts';
import { drawW5Part } from './w5Art.ts';
import { drawHungSilk } from './hungSilk.ts';
import { CHAIR_FOOT, drawWood, type WoodPiece } from './w5ChairsWood.ts';
import { beatAt, CHAIRS, DINING, type ChairState, type Cushion, type DiningPiece } from './w5Chairs.ts';

/** a part: which sheet (0 w5-props, 1 w5-props2, 2 the table's top, w5-tabletop), its rect there, and its box [left, top over the floor, width, height] */
type Part = readonly [0 | 1 | 2, readonly [number, number, number, number], readonly [number, number, number, number]];
const ARMCHAIR = [1776, 586, 210, 228] as const; // armchairRose2: faces right, the cushion's top about 34 px up at this size
const BOARD = [0, 0, 448, 196] as const; // doilyStool's wooden board with its lace, its wood deepened and a shadow under its lip (tools/art/w5/tabletop.py)

const W = CHAIRS.w, CHAIR: readonly Part[] = [[0, ARMCHAIR, [-W / 2, 85, W, 85]]];
// (its near arm and seat again, over the foot of its wooden back: from ARM of the picture's height down)
const ARM = 104, NEAR: readonly Part[] = [[0, [ARMCHAIR[0], ARMCHAIR[1] + ARM, ARMCHAIR[2], ARMCHAIR[3] - ARM], [-W / 2, 85 - (ARM * 85) / 228, W, 85 - (ARM * 85) / 228]]];
export type ChairFrame = 'followStand' | 'followBow' | 'followHop' | 'followFreezeA' | 'followFreezeB' | 'followFreezeC' | 'followCard' | 'back' | 'trapSeat' | 'bounceCushion' | 'bounceCushionSquash' | 'tableTop' | 'tableLeg' | 'followSeatFront' | 'trapSeatFront' | 'lapThread';
/** a stand-in's own lean and squash where the painted frame will hold the pose itself (rad, and the share of its height) */
interface Frame { parts?: readonly Part[]; /** a piece of furniture over it (w5ChairsWood.ts) */ wood?: WoodPiece; /** parts over that */ over?: readonly Part[]; rot?: number; tall?: number; owed: true }
export const FRAMES: Record<ChairFrame, Frame> = {
  followStand: { parts: CHAIR, wood: 'politeBack', over: NEAR, owed: true },
  followBow: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: 0.2, tall: 0.96, owed: true },
  followHop: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: -0.06, tall: 1.05, owed: true },
  followFreezeA: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: -0.16, owed: true },
  followFreezeB: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: 0.12, tall: 1.07, owed: true },
  followFreezeC: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: 0.05, tall: 0.88, owed: true },
  followCard: { parts: CHAIR, wood: 'politeBack', over: NEAR, rot: 0.2, tall: 0.96, owed: true },
  back: { wood: 'back', owed: true },
  trapSeat: { wood: 'seat', owed: true },
  bounceCushion: { wood: 'pouf', owed: true },
  bounceCushionSquash: { wood: 'poufFlat', owed: true },
  tableTop: { parts: [[2, BOARD, [-0.5, 10, 1, 43.6]]], owed: true },
  // (the part of a seat drawn over his feet: the armchair's own cushion and near arm, the pad's front edge; and one silk thread)
  followSeatFront: { parts: [[0, [1776 + 104, 586 + 142, 100, 74], [-W / 2 + (104 * W) / 210, 85 - (142 * 85) / 228, (100 * W) / 210, (74 * 85) / 228]]], owed: true },
  trapSeatFront: { wood: 'seatFront', owed: true },
  lapThread: { parts: [[0, [408, 1650, 412, 60], [-0.5, 3, 1, 6]]], owed: true },
  tableLeg: { wood: 'leg', owed: true },
};

/** draw a frame with its foot's middle at (x, b); `sx` stretches its box, `h` is its own height, for the pieces laid to a row's size */
function frame(ctx: CanvasRenderingContext2D, n: ChairFrame, x: number, b: number, o: { flip?: boolean; rot?: number; tall?: number; sx?: number; h?: number } = {}): boolean {
  const f = FRAMES[n];
  ctx.save();
  ctx.translate(x, b);
  if (o.flip) ctx.scale(-1, 1);
  const rot = (f.rot ?? 0) + (o.rot ?? 0), tall = (f.tall ?? 1) * (o.tall ?? 1);
  if (rot) ctx.rotate(rot);
  if (tall !== 1) ctx.scale(2 - tall, tall);
  let ok = true;
  const sx = o.sx ?? 1;
  const lay = (ps: readonly Part[] = []) => { for (const [sheet, r, [px, up, w, h]] of ps) ok = drawW5Part(ctx, sheet, r, px * sx, -up, w * sx, h) && ok; };
  lay(f.parts);
  // (a polite armchair's frame is stiff wood: as it bobs and crouches on the floor only its cushions give, so the top he may land on stays where it is)
  const stiff = f.wood === 'politeBack' && n !== 'followHop' && tall !== 1;
  if (stiff) { ctx.save(); ctx.scale(1 / (2 - tall), 1 / tall); }
  if (f.wood) ok = drawWood(ctx, f.wood, 0, 0, o.h) && ok;
  if (stiff) ctx.restore();
  lay(f.over);
  ctx.restore();
  return ok;
}

const POSES = ['followFreezeA', 'followFreezeB', 'followFreezeC'] as const;
/** which frame a chair shows now */
export function chairFrame(c: ChairState, card = false): ChairFrame {
  if (c.phase === 'hop') return 'followHop';
  if (c.bow > 0 || c.phase === 'tell') return card ? 'followCard' : 'followBow';
  return c.pose ? POSES[(c.pose - 1) % POSES.length] : 'followStand';
}

/** a chair: its frame, bobbing on the room's one beat (never while it is furniture); its HOP: a crouch as the beat comes, up with a tilt back
 *  and over with a tilt forward, a settle as it lands; its shadow on the floor, smaller and fainter as it rises; and the wobble of one caught
 *  mid-hop. `hops`: it will hop on the beat that is coming. `stood`: he is on its wooden back: it stands up straight and holds still, so the wood is where
 *  his feet are (it bobbed, bowed and crouched under him: the wood up to 16 px below him; floorsee, 12-22) */
export function drawFollower(ctx: CanvasRenderingContext2D, c: ChairState, floor: number, t: number, o: { card?: boolean; hops?: boolean; stood?: boolean } = {}): void {
  const n = o.stood ? 'followStand' : chairFrame(c, o.card), air = c.phase === 'hop', beat = beatAt(t).u;
  const u = air ? Math.min(1, c.t / CHAIRS.hopT) : 0, rise = Math.sin(u * Math.PI);
  const k = c.hop === 'sheepish' ? 0.35 : c.hop === 'turn' ? 0.6 : 1;
  const beside = c.phase === 'beside' ? 1 : air && c.hop === 'out' ? 1 - u : air && c.hop === 'sorry' ? u : 0;
  const up = CHAIRS.beside * beside, live = !air && c.pose === 0 && c.away > 0;
  let tall = 1, rot = 0;
  if (o.stood) { /* (still) */ } else if (air) {
    // (which way it goes against the way it faces: a hop back tilts the other way)
    const way = Math.sign(c.to - c.from) * c.face;
    tall = 1 + 0.08 * rise * k;
    rot = way * k * 0.17 * (u < 0.5 ? -Math.sin(u * 2 * Math.PI) : Math.sin((u - 0.5) * 2 * Math.PI));
  } else if (live) tall = 1 - 0.04 * Math.max(0, Math.cos(beat * 2 * Math.PI));
  if (!o.stood && live && o.hops && beat > 0.8) tall *= 1 - 0.16 * Math.sin(((beat - 0.8) / 0.2) * (Math.PI / 2));
  if (!o.stood && !air && c.phase === 'stand' && c.t < 0.28) tall *= 1 - 0.15 * Math.cos((c.t / 0.28) * Math.PI * 1.5) * (1 - c.t / 0.28);
  // (caught: it teeters for a moment, then holds its breath)
  if (!o.stood && !air && c.pose && c.t < 0.7) rot += Math.sin(c.t * 26) * 0.09 * (1 - c.t / 0.7);
  groundShadow(ctx, c.x, floor + 2 - up, (CHAIRS.w / 2 + 4) * (1 - 0.42 * rise * k), 7 * (1 - 0.4 * rise * k), 0.4 * (1 - 0.3 * rise * k));
  frame(ctx, n, c.x, floor + CHAIR_FOOT - up - CHAIRS.arc * rise * k, { flip: c.face < 0, tall, rot });
}

/** a dining piece: a wooden back, a trap seat, or a tabletop on its legs */
export function drawDining(ctx: CanvasRenderingContext2D, p: DiningPiece): void {
  const mid = (p.x0 + p.x1) / 2, w = p.x1 - p.x0;
  if (p.kind === 'back') frame(ctx, 'back', mid, p.y, { h: p.up });
  else if (p.kind === 'seat') frame(ctx, 'trapSeat', mid, p.y);
  else {
    const n = Math.max(2, Math.round(w / 170) + 1);
    for (let i = 0; i < n; i++) frame(ctx, 'tableLeg', p.x0 + 26 + ((w - 52) * i) / (n - 1), p.y, { h: p.up - 6 });
    frame(ctx, 'tableTop', mid, p.y - p.up, { sx: w + 12 });
  }
}

/** a bounce cushion, its top at y: squashed for a moment after it has thrown him; with nothing under it (`hung`) it hangs on two silk threads, dips with
 *  him and swings back up, the threads with it */
export function drawCushion(ctx: CanvasRenderingContext2D, x: number, y: number, since: number, hung = false): void {
  const flat = since < 0.18, dip = hung ? 9 * Math.exp(-since * 5) * Math.cos(since * 16) : 0;
  frame(ctx, flat ? 'bounceCushionSquash' : 'bounceCushion', x, y + 40 + dip);
  // (tied round it, over its cord; up out of any view)
  if (hung) drawHungSilk(ctx, { x: x - 46, y: y + dip + (flat ? 13 : 5), width: 92, height: flat ? 26 : 34 }, y - HUNG_UP);
}
/** how far up its threads go (px): past the top of the tallest view */
export const HUNG_UP = 1600;
/** no floor under it: it hangs */
export const cushionHung = (c: Cushion, floors: ReadonlyArray<{ type: string; x: number; y: number; width: number }>): boolean => !floors.some((q) => q.type === 'solid' && q.x < c.x && q.x + q.width > c.x && q.y > c.y && q.y < c.y + 80);

/** in one of these seats he is DRAWN this far down into the cushion (px; never his body) */
export const SEAT_SINK = 10;
/** the seat's front over his feet as he sinks in (`face` 0: a dining seat's); x its chair's middle, b its floor */
export function drawSeatFront(ctx: CanvasRenderingContext2D, x: number, b: number, face: -1 | 0 | 1, silk: number): void {
  if (silk < 0.3) return;
  frame(ctx, face ? 'followSeatFront' : 'trapSeatFront', x, face ? b + 2 : b, { flip: face < 0 });
}
/** THE QUEEN'S THREADS over his lap (feet at x, y), his face always clear: they creep over him one after another as he sinks in, and snap one
 *  by one as he wiggles (`left` of them; the one just gone springs apart for a moment). The only sit look that needs no seat: any soft
 *  ground could wear it (w5Play.ts drawFront) */
export function drawLapThreads(ctx: CanvasRenderingContext2D, x: number, y: number, silk: number, left: number, sinceTug: number): void {
  // (under his chin as he sits low: his painted crouch is 70 px tall, his face from 34 up)
  const T = [{ up: 9, w: 54, rot: 0.08 }, { up: 16, w: 52, rot: -0.12 }, { up: 23, w: 48, rot: 0.07 }, { up: 30, w: 44, rot: -0.08 }];
  T.forEach((q, i) => {
    const grown = Math.max(0, Math.min(1, silk * T.length - i));
    if (!grown) return;
    if (i < left) {
      // (from one side over to the other)
      const w = q.w * grown;
      frame(ctx, 'lapThread', x - (q.w - w) / 2, y - q.up, { rot: q.rot, sx: w });
    } else if (i === left && sinceTug >= 0 && sinceTug < 0.22) {
      const u = sinceTug / 0.22;
      ctx.save();
      ctx.globalAlpha *= 1 - u;
      for (const d of [-1, 1]) frame(ctx, 'lapThread', x + d * (q.w / 4 + 16 * u), y - q.up - 5 * u, { rot: q.rot + d * 0.9 * u, sx: (q.w / 2) * (1 - 0.5 * u) });
      ctx.restore();
    }
  });
}
