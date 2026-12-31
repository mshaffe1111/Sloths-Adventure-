/**
 * A boss's lair is its home, so every boss that has one gets its own look: a darker, re-coloured backdrop with something huge
 * behind the fight, a raised dais with glowing runes under it, things the creature lives among (bones, eggs), carved pillars outside
 * the fence and a dark vignette over everything. All of it is drawn in code from the world's own backdrop, so it can be tried
 * before any new painting exists.
 *
 * Three layers, drawn by the engine in this order:
 *   back   screen space, right after the world's parallax backdrop (darken, glow, the great shape behind the arena, light shafts)
 *   world  in the world, after the ground and ledges and before the fighters (dais, runes, bones, eggs, pillars)
 *   front  screen space, last (vignette and the cave ceiling)
 */

import { drawVenomBack, drawVenomFront, drawVenomWorld } from './lairVenom.ts';
import { drawVenomObjects } from './lairVenomObjects.ts';
import { drawCrocBack, drawCrocFront, drawCrocWorld } from './lairCroc.ts';
import { drawCrocObjects } from './lairCrocObjects.ts';
import { drawProwlerBack, drawProwlerFront, drawProwlerWorld } from './lairProwler.ts';
import { drawProwlerObjects } from './lairProwlerObjects.ts';
import { drawSovereignBack, drawSovereignFront, drawSovereignWorld } from './lairSovereign.ts';
import { drawSovereignObjects } from './lairSovereignObjects.ts';
import { drawQueenBack, drawQueenFront, drawQueenWorld } from './lairQueen.ts';
import { drawQueenObjects } from './lairQueenObjects.ts';
import { drawReaverBack, drawReaverFront, drawReaverWorld } from './lairReaver.ts';
import { drawReaverObjects } from './lairReaverObjects.ts';
import { drawWarcampBack, drawWarcampFront, drawWarcampWorld } from './lairWarcamp.ts';
import { drawWarcampObjects } from './lairWarcampObjects.ts';
import type { Platform, TreeStructure, Vine } from './types.ts';

export type LairKind = 'venom' | 'croc' | 'prowler' | 'sovereign' | 'queen' | 'reaver' | 'warcamp';

/**
 * A lair that owns its scene paints the entire backdrop itself (no world parallax underneath) and draws the trees, vines and ledges
 * in its own style (drawLairObjects), so nothing in the room looks like the stage before it. Every one of them owns its scene.
 */
export function lairOwnsScene(kind: LairKind): boolean {
  return kind === 'venom' || kind === 'croc' || kind === 'prowler' || kind === 'sovereign' || kind === 'queen' || kind === 'reaver' || kind === 'warcamp';
}

/** the trees, vines and ledges of a lair that owns its scene, in its own style */
export function drawLairObjects(ctx: CanvasRenderingContext2D, kind: LairKind, platforms: Platform[], vines: Vine[], trees: TreeStructure[], cam: { x: number; y: number; viewportWidth: number; viewportHeight: number }, time: number) {
  if (kind === 'venom') drawVenomObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'croc') drawCrocObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'prowler') drawProwlerObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'sovereign') drawSovereignObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'queen') drawQueenObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'reaver') drawReaverObjects(ctx, platforms, vines, trees, cam, time);
  else if (kind === 'warcamp') drawWarcampObjects(ctx, platforms, vines, trees, cam, time);
}

export interface LairView {
  /** camera top-left in the world, and the size of the view in world units */
  x: number;
  y: number;
  vw: number;
  vh: number;
}

export interface LairArena {
  left: number;
  right: number;
  floor: number;
}

/** 1. the creature's own place, behind the fight */
export function drawLairBack(ctx: CanvasRenderingContext2D, kind: LairKind, v: LairView, a: LairArena, time: number, bossX: number, phase = 1) {
  if (kind === 'prowler') return drawProwlerBack(ctx, v, a, time, bossX, phase);
  if (kind === 'sovereign') return drawSovereignBack(ctx, v, a, time, bossX, phase);
  if (kind === 'queen') return drawQueenBack(ctx, v, a, time, bossX, phase);
  if (kind === 'reaver') return drawReaverBack(ctx, v, a, time, bossX, phase);
  if (kind === 'warcamp') return drawWarcampBack(ctx, v, a, time, bossX, phase);
  if (kind === 'venom') return drawVenomBack(ctx, v, a, time, bossX);
  if (kind === 'croc') return drawCrocBack(ctx, v, a, time, bossX, phase);
}

/** 2. in the world: the dais, runes, the things the creature lives among, and carved pillars outside the fence */
export function drawLairWorld(ctx: CanvasRenderingContext2D, kind: LairKind, a: LairArena, view: LairView, time: number) {
  if (kind === 'prowler') return drawProwlerWorld(ctx, a, view, time);
  if (kind === 'sovereign') return drawSovereignWorld(ctx, a, view, time);
  if (kind === 'queen') return drawQueenWorld(ctx, a, view, time);
  if (kind === 'reaver') return drawReaverWorld(ctx, a, view, time);
  if (kind === 'warcamp') return drawWarcampWorld(ctx, a, view, time);
  if (kind === 'venom') return drawVenomWorld(ctx, a, view, time);
  if (kind === 'croc') return drawCrocWorld(ctx, a, view, time);
}

/** 3. over everything: a dark vignette and the cave's own ceiling, so the eye goes to the fight */
export function drawLairFront(ctx: CanvasRenderingContext2D, kind: LairKind, v: LairView, time: number) {
  if (kind === 'prowler') return drawProwlerFront(ctx, v, time);
  if (kind === 'sovereign') return drawSovereignFront(ctx, v, time);
  if (kind === 'queen') return drawQueenFront(ctx, v, time);
  if (kind === 'reaver') return drawReaverFront(ctx, v, time);
  if (kind === 'warcamp') return drawWarcampFront(ctx, v, time);
  if (kind === 'venom') return drawVenomFront(ctx, v, time);
  if (kind === 'croc') return drawCrocFront(ctx, v, time);
}
