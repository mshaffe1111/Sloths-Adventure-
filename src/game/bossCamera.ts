/**
 * How wide a view a boss fight opens to (engine.ts bossFrame turns it into the zoom): just far enough that both fighters fit, within
 * limits that keep Pokey a readable size. Pure, so the tests can check what a phone screen shows of a fight.
 */
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';

/** the share of the screen's height the bar at the top covers (the boss bar and the hearts) */
export const HUD_SHARE = 0.19;

/** a sky boss's painted top (wings raised) above her feet, in her own heights (measured off the Sovereign's dive at 844x390) */
export const SKY_TOP = 1.0;

export interface BossViewIn {
  /** the screen, css px, and the level's height */
  w: number;
  h: number;
  levelH: number;
  /** the hero's and the boss's middles, and the boss's size and height above the floor */
  px: number;
  bx: number;
  bw: number;
  bh: number;
  air: number;
  arenaW: number;
  frameArena?: boolean;
  frameAir?: boolean;
  floorAt?: number;
  /** upright, open at least this wide (world units): a boss's refuges, so they all fit (frameRefuges) */
  minW?: number;
  /** the world width a screen shows outside a boss fight: landscape is this tall, portrait this wide */
  worldViewH: number;
  portraitViewW: number;
}

/** the screen's usual scale (css px per world unit) */
export function baseScale(o: Pick<BossViewIn, 'w' | 'h' | 'levelH' | 'worldViewH' | 'portraitViewW'>): number {
  const portrait = o.h > o.w;
  const base = portrait ? Math.max(o.w / o.portraitViewW, o.h / o.levelH) : o.h / o.worldViewH;
  return Math.max(0.5, Math.min(1.8, base));
}

/** the width of world the view should show */
export function bossViewWidth(o: BossViewIn): number {
  const portrait = o.h > o.w;
  const baseViewW = o.w / baseScale(o);
  let need = o.frameArena && !portrait ? o.arenaW + 120 : Math.abs(o.px - o.bx) + 440 + Math.max(0, o.bw - 140) * 0.6;
  if (o.frameAir) {
    // a sky boss (the Sovereign): her head reaches ~230 past her middle, so both ends of her and the hero fit; and the view also opens
    // far enough up to show her when she climbs, under the bar at the top of the screen
    need = Math.max(need, Math.max(o.px, o.bx + 230) - Math.min(o.px, o.bx - 230) + 140);
    // (her painted top, wings raised, is about her own height above her feet: SKY_TOP, plus a little air under the bar)
    const above = o.air + o.bh * SKY_TOP + 20;
    need = Math.max(need, (above / ((o.floorAt ?? 0.7) - HUD_SHARE)) * (o.w / o.h));
  }
  // upright, the hero stays a readable size: the view never opens wider than ~720 units (a sky boss, whose openings are spread wider, 860)
  // (sideways, a sky boss may open a little wider than the arena so she stays under the bar on a long, low phone)
  const widest = portrait ? Math.max(baseViewW, o.frameAir ? 860 : 720) : o.arenaW + (o.frameAir ? 320 : 200);
  if (portrait && o.minW) need = Math.max(need, o.minW);
  return Math.max(baseViewW, Math.min(need, widest));
}

/** the left edge of the view: midway between them, but never letting the hero slip off the edge */
export function bossViewX(px: number, bx: number, vw: number): number {
  const tx = (px + bx) / 2 - vw / 2;
  return Math.max(px + 70 - vw, Math.min(px - 70, tx));
}

/**
 * Keep a stretch of the arena (the refuges a boss's attacks are dodged from) in the view when it fits: the view moves no further than
 * it must from where it wanted to be (2026-10-26, QA gate: upright, on every lunge Venom's camera slid his tree off the left edge).
 */
export function keepInView(tx: number, vw: number, x0: number, x1: number, margin = 10): number {
  if (x1 - x0 + margin * 2 > vw) return tx;
  return Math.min(x0 - margin, Math.max(x1 + margin - vw, tx));
}

/**
 * FRAMING A GIANT (a walking creature five times his height, gait.ts; pieces/gaitPiece.ts asks through PieceHost.frame): how much
 * wider than usual the view opens (1 = the usual view; the engine divides its zoom by it) so a box holding him and the part of the
 * creature that matters now fits in the clear view: across the view, and between the HUD band and the foot his body is kept above.
 * Never wider than GIANT_FRAME.max: he stays a readable size (upright that is this file's 720-unit rule, 1.64 of a 440-unit view).
 */
export const GIANT_FRAME = {
  /** the widest the view opens for a framed box */
  max: 1.65,
  /** px of air kept round the box, across and over it */
  padX: 40,
  padY: 24,
  /** how fast it eases out and back (1/s): a look-back's ease-out reads as the camera breathing out, never a cut */
  rateOut: 2.2,
  rateIn: 1.4,
} as const;

/**
 * NEARER, SIDEWAYS (ENG-W6HERD, the lead 12-29: in a wide empty hall Pokey stood 46 px high, for a frame could only open). A box that asks for it (FocusBox.near) gets the nearest view that holds it: no nearer than an
 * upright phone shows the same paint (so it stays sharp), and never so wide that he is smaller than NEAR.px on the glass: what does not fit then is the room's box asking for too much (nearHolds says how much it may).
 * `usual`: css px a unit in the usual view; `short`: the glass's shorter side (css px). As shares of the usual view, for frameWide
 */
export const NEAR = { px: 60, /** he stands so high (units) */ pokey: 79 } as const;
export const nearLimits = (usual: number, short: number): { least: number; most: number } => { const least = Math.min(1, usual / (short / PORTRAIT_VIEW_W)); return { least, most: Math.max(least, (usual * NEAR.pokey) / NEAR.px) }; };
/** the biggest box `near` can hold on this glass (units), `band` the HUD's css px */
export const nearHolds = (w: number, h: number, band: number, footShare: number): { w: number; h: number } => { const k = NEAR.px / NEAR.pokey; return { w: w / k - 2 * GIANT_FRAME.padX - 8, h: (h * footShare - band) / k - 2 * GIANT_FRAME.padY }; };

export function frameWide(usualVw: number, usualVh: number, band: number, footShare: number, box: { x0: number; x1: number; y0: number; y1: number; wide?: number; close?: number }, near?: { least: number; most: number }): number {
  // (a hair over the pad the view is then placed with, keepInView: a box that only just fits is still placed)
  const across = (box.x1 - box.x0 + 2 * GIANT_FRAME.padX + 8) / usualVw;
  // (the clear height: from under the HUD band to the foot line; the band is css px, so it grows with the view)
  const tall = (box.y1 - box.y0 + 2 * GIANT_FRAME.padY) / (usualVh * footShare - band);
  if (near) return Math.max(near.least, Math.min(near.most, Math.max(across, tall)));
  return Math.max(box.close ?? 1, Math.min(box.wide ?? GIANT_FRAME.max, Math.max(across, tall)));
}

/** ease the widening toward its target (the swing camera's ease, cameraFollow.ts swingWideEase, at this frame's rates, or the box's own) */
export function frameWideEase(k: number, target: number, dt: number, rate?: number): number {
  const n = k + (target - k) * Math.min(1, dt * (rate ?? (target > k ? GIANT_FRAME.rateOut : GIANT_FRAME.rateIn)));
  return Math.abs(target - n) < 0.002 ? target : n;
}
