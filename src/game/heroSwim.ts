/**
 * heroSwim — Pokey swimming (swim.ts), from Matt's swim sheets (reference/animation-sheets/pokey-swim/, packed by
 * tools/art/w6/swim/pack.py into src/assets/hero/pokey-swim.webp and heroSwimData.ts):
 *   tread   still in the water: upright, paddling, his head and shoulders out
 *   surf    swimming along the top: the crawl
 *   under   dived: the long glide, cheeks puffed
 *   first   the first time he swims (once a stage): the splash and the flail, then the grin
 * Every move is anchored at the waterline (ay) on the water's top, except the dive, anchored at the middle of his body. Drawn in the
 * reward coat he wears, and blinking while he cannot be hurt, as the standard hero is (heroSprite.ts). The water's veil in front of him
 * (calmWaterArt.ts) does the rest: what is under the waterline reads as under it.
 *
 * Its own file (heroSprite.ts only calls drawSwimHero), so the hero's other moves are untouched. False until the sheet has loaded: the
 * hero is then drawn as usual, standing in the water.
 */
import { trackAtlas } from './atlasLoader.ts';
import { heroCoatSheet, HERO_SPRITE_SCALE, HERO_UNITS } from './heroSprite.ts';
import { STD_STAND_H } from './heroStandardData.ts';
import { SWIM_MOVES, type SwimMoveName } from './heroSwimData.ts';
import { SWIM } from './swim.ts';
import type { PlayerState } from './types.ts';
import { heroBlinkAlpha } from './heroBlink.ts';
import { drawSheet } from './sheetBake.ts';

export const SWIM_ATLAS_URL = new URL('../assets/hero/pokey-swim.webp', import.meta.url).href;
/** how far over its own waterline each move is drawn (world units): his shoulders and the arm coming over show above the water */
const LIFT: Record<SwimMoveName, number> = { surf: 9, tread: 8, under: 0, first: 6 };
/** world units per sheet pixel: the sheet is at the standard hero's scale (worked out when drawn: heroSprite.ts imports this file) */
const unit = () => (HERO_UNITS * HERO_SPRITE_SCALE) / STD_STAND_H;

let img: HTMLImageElement | null = null;
let ready = false;
function load() {
  if (img || typeof Image === 'undefined') return;
  const im = new Image();
  img = im;
  trackAtlas(
    im,
    SWIM_ATLAS_URL,
    () => {
      ready = true;
    },
    () => {
      img = null;
    },
    () => {
      img = null;
      ready = false;
    },
  );
}
/** whether the swim sheet has loaded (starts the load) */
export function swimAtlasReady(): boolean {
  load();
  return ready && !!img;
}

/** which move and frame shows: the first-swim moment while it plays, the dive when he is mostly under, the crawl moving, else treading */
export function swimFrame(p: Pick<PlayerState, 'vx' | 'swim'>, time: number): { move: SwimMoveName; i: number } {
  const s = p.swim!;
  if (s.first !== undefined) {
    const m = SWIM_MOVES.first;
    // (the first frame, the flail, through the pause after the splash; then the sheet plays out to the grin)
    return { move: 'first', i: Math.min(m.at.length - 1, Math.floor(Math.max(0, s.first - SWIM.firstPause) * m.fps)) };
  }
  const move: SwimMoveName = s.under > 0.5 ? 'under' : Math.abs(p.vx) > 30 ? 'surf' : 'tread';
  const m = SWIM_MOVES[move];
  return { move, i: Math.floor(time * m.fps) % m.at.length };
}

// (a change of move, treading to the crawl or the first-swim moment to treading, is a CUT: two different poses cross-faded drew two
// see-through sloths, R-165.382, heroClipsCut.test.ts)

/** draws one frame of a move, anchored as the move is (the waterline on the water's top, the dive about the middle of his body) */
function drawMove(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, move: SwimMoveName, i: number) {
  const m = SWIM_MOVES[move];
  const [fx, fy] = m.at[i];
  // (each a little high in the water, LIFT: a kid has to see him swim, his head, shoulders and arms out, not a head on the water)
  const y = move === 'under' ? p.y - SWIM.float + 16 : p.swim!.surfaceY - LIFT[move] + Math.sin(time * 2.4) * 1.5;
  ctx.save();
  ctx.translate(p.x, y);
  ctx.scale(p.facing, 1);
  ctx.globalAlpha *= heroBlinkAlpha(p, time);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const k = unit();
  drawSheet(ctx, heroCoatSheet(img!), fx, fy, m.w, m.h, -m.ax * k, -m.ay * k, m.w * k, m.h * k);
  ctx.restore();
}

/** draws Pokey swimming; false when he is not in the water or the sheet is still loading */
export function drawSwimHero(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  if (!p.swim || !swimAtlasReady()) return false;
  const { move, i } = swimFrame(p, time);
  drawMove(ctx, p, time, move, i);
  return true;
}

/** his head's height while swimming (for the bubbles): about a third of the way from the top of the frame drawn */
export function swimHeadY(p: PlayerState): number {
  if (!p.swim) return p.y - HERO_UNITS * HERO_SPRITE_SCALE;
  return p.swim.under > 0.5 ? p.y - SWIM.float + 10 : p.swim.surfaceY - 30;
}

/**
 * OPEN WATER (openWater.ts, ENG-SWIM): the same sheet, his arm kept on the stroke that moves him, and STAND-INS cut from it for the poses the
 * painter still owes (SWIM_OWED): lying on his back is the tread turned over backward, a leap, a dive and a kick up are the long glide
 * turned the way he goes.
 */
export const SWIM_OWED = {
  glide: 'the glide after a stroke, arms back along his sides, 2 frames, about 150 x 45',
  back: 'floating on his back, paws on his belly, eyes shut, a slow breath, 4 frames, about 150 x 55',
  leap: 'out of the water like a small dolphin: going up, over the top, coming down, 3 frames, about 130 x 90',
  dive: 'nose down, tail end just under, 2 frames, about 120 x 100',
  kick: 'straight up, arms over his head, 2 frames, about 80 x 130',
  shake: 'shaking his fur dry on the bank, 4 frames, about 100 x 95',
} as const;
/** the crawl's frames on a stroke: the arm going through the water while it pulls him, then the long reach held while he glides, then the
 *  arm coming over for the next (the sheet's own order, from the arm going in) */
const CRAWL = { pull: [5, 6, 7, 0], glide: [1, 1, 2, 3, 4] } as const;
const UNDER = { pull: [2, 3, 4, 5, 6], glide: [7, 0, 0, 1, 1] } as const;
/** the frame a stroke shows: `u` 0..1 through it, the pull its first `pull` share */
export function strokeFrame(set: { pull: readonly number[]; glide: readonly number[] }, u: number | undefined, pull: number): number {
  if (u === undefined) return set.glide[0];
  return u < pull ? set.pull[Math.min(set.pull.length - 1, Math.floor((u / pull) * set.pull.length))] : set.glide[Math.min(set.glide.length - 1, Math.floor(((u - pull) / (1 - pull)) * set.glide.length))];
}
const PULL_SHARE = 0.28 / 0.72;

/** which picture shows in open water, and how it is turned (rad, before his facing) */
export function openFrame(p: Pick<PlayerState, 'swim' | 'leapt' | 'vx' | 'vy'>, tilt: number): { move: SwimMoveName; i: number; rot: number } {
  if (p.leapt !== undefined || !p.swim) return { move: 'under', i: 0, rot: tilt };
  const s = p.swim, o = s.open!;
  if (s.first !== undefined) return { move: 'first', i: s.first < 0.6 ? Math.min(3, Math.floor(s.first * 6.5)) : s.first < 0.75 ? 4 : 5, rot: 0 };
  if (s.under > 0.35 || o.kick) return { move: 'under', i: o.kick ? 0 : strokeFrame(UNDER, o.stroke, PULL_SHARE), rot: tilt };
  if (o.back > 0 || (o.stroke === undefined && Math.abs(p.vx) < 60)) return { move: 'tread', i: 0, rot: -1.36 * o.back * o.back * (3 - 2 * o.back) };
  return { move: 'surf', i: strokeFrame(CRAWL, o.stroke, PULL_SHARE), rot: tilt * 0.6 };
}

/** HIM FLYING (pieces/swoopPiece.ts, 8-6): the long glide under water, turned the way he goes, about his middle at (x, y); a STAND-IN till his own is painted. False: not loaded yet */
export function drawFlyingPose(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, sx = 1, sy = 1, i = 0): boolean {
  if (!swimAtlasReady()) return false;
  const m = SWIM_MOVES.under, [fx, fy] = m.at[i], k = unit();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, heroCoatSheet(img!), fx, fy, m.w, m.h, -m.ax * k, -m.ay * k, m.w * k, m.h * k);
  ctx.restore();
  return true;
}

/** draws him in open water, or leaping out of it; false when he is in neither or the sheet is still loading (the standard hero draws him) */
export function drawOpenSwim(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, tilt: number): boolean {
  if (!(p.swim?.open || p.leapt !== undefined) || !swimAtlasReady()) return false;
  const { move, i, rot } = openFrame(p, tilt);
  const m = SWIM_MOVES[move];
  const [fx, fy] = m.at[move === 'tread' ? Math.floor(time * (p.swim!.open!.back > 0.5 ? 2 : m.fps)) % m.at.length : i];
  const k = unit(), back = p.swim?.open?.back ?? 0;
  const bob = Math.sin(time * 2.4) * 1.5;
  // (at the top each move sits on its waterline; under it, and in the air, he is where his body is)
  const y = move === 'under' ? p.y - 30 : p.swim!.surfaceY + (p.y - SWIM.float - p.swim!.surfaceY) * 0.9 - LIFT[move] * (1 - back) + 4 * back + bob;
  ctx.save();
  ctx.translate(p.x, y);
  ctx.scale(p.facing, 1);
  if (rot) ctx.rotate(rot);
  ctx.globalAlpha *= heroBlinkAlpha(p, time);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // (turned onto his back he turns about his middle, a little under the waterline of the upright pose)
  const ay = m.ay + (move === 'tread' ? 18 * back : 0);
  drawSheet(ctx, heroCoatSheet(img!), fx, fy, m.w, m.h, -m.ax * k, -ay * k, m.w * k, m.h * k);
  ctx.restore();
  return true;
}
