/**
 * How the polite chairs, the dining room and the bounce cushion look (ENG-W5C). EVERY frame comes from ONE lookup, FRAMES below: today each
 * is a NAMED STAND-IN made of parts of pieces already painted in World 5's two props sheets (owed: ART-W5C's own frames, by these names). A
 * painted frame drops in by its name: its one part, its sheet rect and its box. A box is in game px from the frame's foot: x from its
 * middle, y up from the floor line; every frame faces RIGHT (a chair's wooden back at its left) and is mirrored for the other way.
 */
import { drawW5Part } from './w5Art.ts';
import { beatAt, CHAIRS, DINING, type ChairState, type DiningPiece } from './w5Chairs.ts';

/** a part: which sheet (0 w5-props, 1 w5-props2), its rect there, and its box [left, top over the floor, width, height] */
type Part = readonly [0 | 1, readonly [number, number, number, number], readonly [number, number, number, number]];
const ARMCHAIR = [1776, 586, 210, 228] as const; // armchairRose2: faces right, the cushion's top about 34 px up at this size
const BOLE = [680, 934, 84, 170] as const; // trunkShort's bole: cut wood with a flat top
const PAD = [742, 130, 90, 48] as const; // the trolley's painted seat cushion
const BOARD = [1708, 1235, 224, 90] as const; // doilyStool's wooden board with its lace

const W = CHAIRS.w, CHAIR: readonly Part[] = [[0, ARMCHAIR, [-W / 2, 85, W, 85]], [0, BOLE, [-W / 2, CHAIRS.backUp + 1, CHAIRS.backW, CHAIRS.backUp - 6]]];
export type ChairFrame = 'followStand' | 'followBow' | 'followHop' | 'followFreezeA' | 'followFreezeB' | 'followFreezeC' | 'followCard' | 'back' | 'trapSeat' | 'bounceCushion' | 'bounceCushionSquash' | 'tableTop' | 'tableLeg';
/** a stand-in's own lean and squash where the painted frame will hold the pose itself (rad, and the share of its height) */
interface Frame { parts: readonly Part[]; rot?: number; tall?: number; owed: true }
export const FRAMES: Record<ChairFrame, Frame> = {
  followStand: { parts: CHAIR, owed: true },
  followBow: { parts: CHAIR, rot: 0.2, tall: 0.96, owed: true },
  followHop: { parts: CHAIR, rot: -0.06, tall: 1.05, owed: true },
  followFreezeA: { parts: CHAIR, rot: -0.16, owed: true },
  followFreezeB: { parts: CHAIR, rot: 0.12, tall: 1.07, owed: true },
  followFreezeC: { parts: CHAIR, rot: 0.05, tall: 0.88, owed: true },
  followCard: { parts: CHAIR, rot: 0.2, tall: 0.96, owed: true },
  back: { parts: [[0, BOLE, [-DINING.backW / 2, 1, DINING.backW, 1]]], owed: true },
  trapSeat: { parts: [[1, PAD, [-DINING.seatW / 2 - 2, DINING.seatUp + 3, DINING.seatW + 4, DINING.seatUp + 3]]], owed: true },
  bounceCushion: { parts: [[1, PAD, [-46, 4, 92, 44]]], owed: true },
  bounceCushionSquash: { parts: [[1, PAD, [-52, -8, 104, 32]]], owed: true },
  tableTop: { parts: [[0, BOARD, [-0.5, 10, 1, 40]]], owed: true },
  tableLeg: { parts: [[0, BOLE, [-9, 1, 18, 1]]], owed: true },
};

/** draw a frame with its foot's middle at (x, b); `sx`/`sy` stretch its box, for the pieces laid to a row's own size */
function frame(ctx: CanvasRenderingContext2D, n: ChairFrame, x: number, b: number, o: { flip?: boolean; rot?: number; tall?: number; sx?: number; sy?: number } = {}): boolean {
  const f = FRAMES[n];
  ctx.save();
  ctx.translate(x, b);
  if (o.flip) ctx.scale(-1, 1);
  const rot = (f.rot ?? 0) + (o.rot ?? 0), tall = (f.tall ?? 1) * (o.tall ?? 1);
  if (rot) ctx.rotate(rot);
  if (tall !== 1) ctx.scale(2 - tall, tall);
  let ok = true;
  const sx = o.sx ?? 1, sy = o.sy ?? 1;
  for (const [sheet, r, [px, up, w, h]] of f.parts) ok = drawW5Part(ctx, sheet, r, px * sx, -up * sy, w * sx, h * sy) && ok;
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

/** a chair: its frame, bobbing on the room's one beat (never while it is furniture), its hop's arc, and the wobble of one caught mid-hop */
export function drawFollower(ctx: CanvasRenderingContext2D, c: ChairState, floor: number, t: number, card = false): void {
  const n = chairFrame(c, card);
  const beside = c.phase === 'beside' || (c.phase === 'hop' && c.hop === 'out');
  const u = c.phase === 'hop' ? Math.min(1, c.t / CHAIRS.hopT) : 0;
  const arc = (c.hop === 'sheepish' ? 0.35 : 1) * CHAIRS.arc * Math.sin(u * Math.PI);
  const up = beside ? CHAIRS.beside * (c.phase === 'hop' ? 1 - u : 1) : 0;
  const bob = c.phase !== 'hop' && c.pose === 0 && c.away > 0 ? 1 - 0.045 * Math.max(0, Math.cos(beatAt(t).u * 2 * Math.PI)) : 1;
  // (caught: it teeters for a moment, then holds its breath)
  const teeter = c.pose && c.t < 0.7 ? Math.sin(c.t * 26) * 0.09 * (1 - c.t / 0.7) : 0;
  frame(ctx, n, c.x, floor + 2 - up - arc, { flip: c.face < 0, tall: bob, rot: teeter });
}

/** a dining piece: a wooden back, a trap seat, or a tabletop on its legs */
export function drawDining(ctx: CanvasRenderingContext2D, p: DiningPiece): void {
  const mid = (p.x0 + p.x1) / 2, w = p.x1 - p.x0;
  if (p.kind === 'back') frame(ctx, 'back', mid, p.y + 2, { sy: p.up + 3 });
  else if (p.kind === 'seat') frame(ctx, 'trapSeat', mid, p.y + 2);
  else {
    const n = Math.max(2, Math.round(w / 170) + 1);
    for (let i = 0; i < n; i++) frame(ctx, 'tableLeg', p.x0 + 26 + ((w - 52) * i) / (n - 1), p.y + 2, { sy: p.up - 6 });
    frame(ctx, 'tableTop', mid, p.y - p.up, { sx: w + 12 });
  }
}

/** a bounce cushion, its top at y: squashed for a moment after it has thrown him */
export const drawCushion = (ctx: CanvasRenderingContext2D, x: number, y: number, since: number): void => { frame(ctx, since < 0.18 ? 'bounceCushionSquash' : 'bounceCushion', x, y); };
