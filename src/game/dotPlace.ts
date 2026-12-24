/**
 * dotPlace — DOT'S PLACE, one row a stretch of a level (World 6; ENG-W6MUD): how near she stays while he is in it.
 *   near    this many px from him, behind and up (NEAR.ear: at his ear; NEAR.feet: nine feet back, to the px), or 'gone': she is not there
 *   first   DOT GOES FIRST: she flies to the next safe place the level names, lands, waits until he is there, and flies on; at the last one she
 *           does not fly on. However long he takes she waits; put back by a fall, he finds her at the next place on from where he stands
 *   sits    she sits at one place, there from the start and however far off he is (6-4: on the door). `sleeps`: once this moment has come and he is not
 *           by her she is asleep; he comes within `wakes` px and she is awake, and stays so (DOT_WAKES, for her line)
 * OVER WATER she is over its top, always: he swims, he dives, she goes along above him; where rock comes down to the water she waits at its edge
 * till he comes up again. A hummingbird does not get wet.
 * Off every row she is as she always was: there when she speaks (DotGuide.tsx). Her place is worked out here, pure; pieces/dotPlacePiece.ts
 * flies and draws her. She keeps off him, off what may hurt him, and inside the picture. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

/** how near: at his ear (clear of his arms and pack), and nine feet (he is 89 px and stands three foot eight) */
export const NEAR = { ear: 62, feet: 216, least: 56, most: 320 } as const;

export interface DotSpot { x: number; floor: number }
export interface DotRow {
  x0: number;
  x1: number;
  /** only while his feet are between these (a stretch over another one). Unset: at any height */
  y0?: number;
  y1?: number;
  near?: number | 'gone';
  first?: readonly DotSpot[];
  sits?: DotSpot;
  /** `sits` only: the moment she has fallen asleep by (its name as Say.on's); and how near he wakes her (px; WAKES unset) */
  sleeps?: string;
  wakes?: number;
}
/** she has woken: a line may wait on it (Say.on) */
export const DOT_WAKES = 'dot:wakes';
export const dotMoments = (beats: ReadonlyArray<{ dot?: readonly DotRow[] }>): string[] => (beats.some((b) => b.dot?.some((d) => d.sleeps)) ? [DOT_WAKES] : []);
/** how near he wakes her; how far over the water's top she keeps her middle (px); how high her middle is as she lies asleep;
 *  rock up to this far over the water's top she flies over, taller she waits at (px) */
export const WAKES = 150, OVER_WATER = 40, LIES = 17, OVER_ROCK = 150;
/** her flight: px/s, its least and most (s), its arc (px); how near him counts as there (px across, up and down); her beat before she is off again (s) */
export const FLY = { v: 430, least: 0.42, most: 0.95, arc: 46, near: 78, feet: 34, beat: 0.16 } as const;
/** one hop of hers, at the most: what an upright phone shows him of the way ahead, and up and down (px) */
export const HOP_WIDE = 290, HOP_HIGH = 260;
/** he has not moved on for this long (s): she hops where she sits, this often (s) */
export const IDLE = { after: 4, every: 1.5 } as const;
/** half her box (px), and how high over her floor her middle is as she sits */
export const DOT_HALF = { w: 34, h: 26 } as const, SIT = 25;
/** how far in from the picture's side she keeps her middle (px): whole, wings and all */
export const EDGE = 48;

export const rowAt = (rows: readonly DotRow[], x: number, y: number): DotRow | undefined => rows.find((r) => x >= r.x0 && x < r.x1 && (r.y0 === undefined || y >= r.y0) && (r.y1 === undefined || y <= r.y1));

export interface Box { x0: number; y0: number; x1: number; y1: number }
/** his box: she is never put on it */
export const himBox = (x: number, y: number): Box => ({ x0: x - 30, y0: y - 96, x1: x + 30, y1: y });
export const hitsBox = (x: number, y: number, b: Box): boolean => x + DOT_HALF.w > b.x0 && x - DOT_HALF.w < b.x1 && y + DOT_HALF.h > b.y0 && y - DOT_HALF.h < b.y1;

/**
 * where she wants to be beside him: `side` (-1 left of him, 1 right) x `near`, by his head; inside the picture (`view`); out of anything hard, over it;
 * off every box in `off` (dangers): up over it, or, with no room there, close over his head
 */
export function besideHim(px: number, py: number, side: -1 | 1, near: number, view: Box, hard: readonly Platform[], off: readonly Box[], out: { x: number; y: number }, /** the water's top at an x, where there is any */ wet?: (x: number) => number | undefined): void {
  // (as far as she stays, back AND up: an upright phone shows 150 px behind him, and 150 back and 155 up is nine feet all the same)
  // (the picture is still on its way to him: her place is by him, not by it)
  const inIt = px > view.x0 && px < view.x1;
  let x = inIt ? Math.max(view.x0 + EDGE, Math.min(view.x1 - EDGE, px + side * near)) : px + side * near;
  let y = py - Math.max(88, Math.sqrt(Math.max(0, near * near - (x - px) * (x - px))));
  // (at the picture's edge she still never sits on him: then she is over him)
  if (Math.abs(x - px) < NEAR.least) y = Math.min(y, py - 96 - DOT_HALF.h);
  for (const p of hard) if (!p.broken && p.type !== 'fragile' && x > p.x - 12 && x < p.x + p.width + 12 && y > p.y - DOT_HALF.h && y < p.y + p.height && p.y > py - 420) y = p.y - DOT_HALF.h - 6;
  for (const b of off) if (hitsBox(x, y, b)) y = Math.min(y, b.y0 - DOT_HALF.h - 4);
  if (y < view.y0 + DOT_HALF.h) {
    y = view.y0 + DOT_HALF.h;
    if (off.some((b) => hitsBox(x, y, b))) { x = px; y = Math.max(view.y0 + DOT_HALF.h, py - 96 - DOT_HALF.h - 4); }
  }
  // (last, and over all of it: never in the water, though the picture has gone down with him and she is out of it)
  const top = wet?.(x);
  if (top !== undefined) {
    y = Math.min(y, top - OVER_WATER);
    for (const p of hard) if (!p.broken && p.type !== 'fragile' && x > p.x - 12 && x < p.x + p.width + 12 && p.y >= top - OVER_ROCK && p.y < top && y > p.y - DOT_HALF.h) y = p.y - DOT_HALF.h - 6;
  }
  out.x = x; out.y = y;
}

/** the place she waits for him at when he stands at (x, y): the end of the leg of her way he is nearest to (0: the first place) */
export function nextFor(spots: readonly DotSpot[], x: number, y: number): number {
  let best = 0, d = Infinity;
  for (let i = 0; i < spots.length; i++) {
    const b = spots[i], a = spots[i - 1];
    if (!a) { const q = Math.hypot(b.x - x, b.floor - y); if (q < d) { d = q; best = q < FLY.near ? 1 : 0; } continue; }
    const vx = b.x - a.x, vy = b.floor - a.floor, u = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.floor) * vy) / (vx * vx + vy * vy || 1)));
    const q = Math.hypot(a.x + vx * u - x, a.floor + vy * u - y);
    if (q < d - 0.01) { d = q; best = u > 0.999 ? i + 1 : i; }
  }
  return Math.min(best, spots.length - 1);
}

/** is there rock over the water's top here, taller than she flies over (OVER_ROCK): she cannot go along (she waits at its edge) */
export const roofed = (x: number, top: number, hard: readonly Platform[]): boolean => rockTop(x, top, hard) < top - OVER_ROCK;
/** the top of the rock standing out of the water here (the water's top is `top`); Infinity: none */
export function rockTop(x: number, top: number, hard: readonly Platform[]): number {
  let y = Infinity;
  for (const p of hard) if (!p.broken && p.type === 'solid' && p.x < x + DOT_HALF.w && p.x + p.width > x - DOT_HALF.w && p.y < top - 8 && p.y + p.height > top - OVER_WATER - DOT_HALF.h) y = Math.min(y, p.y);
  return y;
}

/** what is wrong with a level's rows for her, in words (direct/lay.ts throws them); [] when they are right. `rings`: where things come up (ringsUp.ts) */
export function dotFaults(rows: readonly DotRow[], platforms: readonly Platform[], rings: readonly number[], width: number, moments?: ReadonlySet<string>): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `Dot's place at x ${r.x0}-${r.x1}`;
    if (!(r.x1 > r.x0) || r.x0 < 0 || r.x1 > width) bad.push(`${name} runs out of the level`);
    if ([r.near, r.first, r.sits].filter((q) => q !== undefined).length !== 1) bad.push(`${name}: say near or first or sits, one of them`);
    if ((r.sleeps !== undefined || r.wakes !== undefined) && !r.sits) bad.push(`${name}: she sleeps only where she sits`);
    if (r.sleeps !== undefined && moments && !moments.has(r.sleeps)) bad.push(`${name}: she sleeps once '${r.sleeps}' has come, no moment this level's rows publish`);
    if (r.wakes !== undefined && !(r.wakes >= 60 && r.wakes <= 400)) bad.push(`${name}: he wakes her from ${r.wakes} px: 60 to 400`);
    if (r.sits && !platforms.some((p) => p.type === 'solid' && !p.broken && !p.mud && Math.abs(p.y - r.sits!.floor) < 1.5 && r.sits!.x >= p.x + 14 && r.sits!.x <= p.x + p.width - 14)) bad.push(`${name}: she sits at x ${r.sits.x}, on no firm floor at y ${r.sits.floor}, 14 px or more in from its ends`);
    if (typeof r.near === 'number' && !(r.near >= NEAR.least && r.near <= NEAR.most)) bad.push(`${name}: near ${r.near}: ${NEAR.least} to ${NEAR.most} px, or 'gone'`);
    for (const q of rows.slice(i + 1)) if (q.x0 < r.x1 && q.x1 > r.x0 && (q.y0 ?? -1e9) < (r.y1 ?? 1e9) && (q.y1 ?? 1e9) > (r.y0 ?? -1e9)) bad.push(`${name} overlaps her place at x ${q.x0}-${q.x1}`);
    const first = r.first;
    if (!first) return;
    if (first.length < 2) bad.push(`${name}: going first takes two places or more`);
    first.forEach((s, k) => {
      const at = `${name}: her place ${k + 1} (x ${s.x})`, on = platforms.find((p) => p.type === 'solid' && !p.broken && !p.mud && Math.abs(p.y - s.floor) < 1.5 && s.x >= p.x + 20 && s.x <= p.x + p.width - 20);
      if (!on) bad.push(`${at} is on no firm floor at y ${s.floor}, 20 px or more in from its ends`);
      if (s.x < r.x0 || s.x > r.x1) bad.push(`${at} is outside the row`);
      const w = k ? first[k - 1] : { x: r.x0, floor: s.floor };
      if (Math.abs(s.x - w.x) > HOP_WIDE || Math.abs(s.floor - w.floor) > HOP_HIGH) bad.push(`${at} is ${Math.round(Math.abs(s.x - w.x))} px on and ${Math.round(Math.abs(s.floor - w.floor))} px up or down from ${k ? 'the last' : 'the row\'s start'}: ${HOP_WIDE} and ${HOP_HIGH} at the most, or an upright phone does not show her land`);
      for (const x of rings) if (Math.abs(x - s.x) < 60) bad.push(`${at} is where something comes up (x ${x}): she would send him onto it`);
    });
  });
  return bad;
}
