/**
 * protoArt — Matt's painted props: World 1's three Gemini sheets (2026-10-23, the hand-built 1-6 and every World 1 stage), and each
 * other world's own ground and climbing sheets as they arrive (kitAtlasData.ts).
 *
 * The log, the rock, the golden seed, the leaf curtain, the branches (whole, creaking, snapped), the perch, the earth banks, the moss
 * floor and the root wall. Every draw returns false until the atlas has loaded, and the caller then draws the old shapes.
 */
import { brokenColumns, HANGS, hangSide, openRock, type HangSide } from './openRock.ts'; // (ENG-W6LEAF)
import { climbLook, loadClimb, stoneColumn } from './climbStone.ts';
import { drawShortSlab, loadShortSlabs, slabsIn } from './shortSlab.ts';
import { w6Deck } from './w6Deck.ts';
import { drawW6Trunk, warmW6Trunk } from './w6TrunkArt.ts'; // (ENG-W6HERD)
import { drawLeafPiece } from './leafSprites.ts';
import { drawW5, drawW5Trunk } from './w5Art.ts';
import { drawHungSilk } from './hungSilk.ts';
import { capBox, drawW3Cap } from './w3CapsArt.ts';
import { drawPickup, pickupReady } from './pickupSprites.ts';
import { stageLooks } from './stagePlan.ts';
import { drawW1Pits, paintedBank, sideOverHollow, waterAcross } from './w1Pits.ts';
import { bankList, narrowPosts } from './narrowBank.ts';
import { drawLivePosts } from './livePostArt.ts';
import { drawHurtBeds } from './hurtBeds.ts';
import { drawHollowLog } from './w1NewArt.ts';
import { drawCutArt } from './w1CutArt.ts';
import { drawCrumbleTile } from './crumbleArt.ts';
import { SHOWS_BREAK, breaks, drawCrumbs, dryBough } from './dryBough.ts';
import { shakeOffset as breakShake } from './spanArt.ts';
import { drawW7TempleWall, groundUnder, HIGH_LEDGE, highLedge, meetsHigher, standLine } from './w7TempleArt.ts';
import { drawW7Face } from './w7FaceArt.ts';
import { drawW810Face } from './w810FaceArt.ts';
import { shakeOffset } from './spanArt.ts';
import { drawFallsPillar } from './w4FallsArt.ts';
import { GORGE_ART, gorgePic, warmGorgeArt } from './gorgeArt.ts';
import type { Collectible, Platform } from './types.ts';
import { sheetEpoch, trackAtlas } from './atlasLoader.ts';
import { sheetAddress, skinOn } from './sheetSkin.ts';
import { PROTO_FRAMES, type ProtoFrame } from './protoAtlasData.ts';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { leansOnFirst, SWING_LIANA_FROM_W1 } from './firstKit.ts'; // (ENG-W6LEAF)
import { frameFoot } from './art/inventory.ts';
import { assignRockLooks, isPaintedRock, KIT_BOULDER, rockFramesOf, rockSheet, ROCK_SEAT, type RockLook } from './rockLooks.ts';
import { PROTO2_FRAMES } from './proto2AtlasData.ts';
import { PROTO3_FRAMES } from './proto3AtlasData.ts';
import { groundSheetIn, DEPTH_DARK, DEPTH_STRIP, END_TURF, lipShadeRows, endPieceIn, drawEnd, drawLip, drawHangSide, drawSoil, shadeSoil, drawUnderside as drawHungUnderside, shadeLip, endFace, warmGround, soilTopAt, SOIL_TUCK, offSquare, setPaintBox, type DepthAt, warmEnd, earthBack } from './groundPaint.ts';
import { drawLipShelf } from './lipShelf.ts';
import { GROUND_FRAMES } from './groundAtlasData.ts';
import { canvasLost } from './canvasLost.ts';
import { isLean } from './lean.ts'; // (ENG-LIGHT)
import { standOff } from './restView.ts'; // (ENG-LIGHT)
import { unwalled } from './courtWall.ts';
import { css, hourAtPlace, hourId, hourNear, layHour, skyHour, skyHourKey, type SkyHour } from './skyHours.ts'; // (ENG-W6A)
import { drawW8Fungus } from './w8FungusArt.ts';
import { drawRoostBough } from './batArt.ts';
import { ceilingsFor, ceilingsOver, ceilingsOverSpan, clipAbove, clipAboveLines, drawUnderside, underCeiling, underReach, viewFloor, type Ceiling, type StackZone, type UpperWater } from './groundStack.ts';
import { riverPaintFoot } from './riverArt.ts';

/** the painted World 1 kit on every World 1 stage (saved on the device): off by default while testers play */
export function paintedKitEnabled(): boolean {
  // the game's platforms since 2026-10-24 (Matt tested them): `?paint=0` shows the old drawn ones
  try {
    return !(typeof location !== 'undefined' && /[?&]paint=0\b/.test(location.search));
  } catch {
    return true;
  }
}
/*
 * One kit per world. World 1's atlas (props-atlas.webp, PROTO_FRAMES) has every piece, the log, the seed and the leaf curtain too; another
 * world's atlas (kits/w<N>.webp, KIT_FRAMES) has its own ground and climbing pieces, and anything it lacks comes from World 1's.
 */
let kitWorld = 1;
/** which world's kit the painted layer draws (the engine sets it when a stage starts) */
export function setKitWorld(w: number) {
  kitWorld = hasKit(w) ? w : 1;
  stageWorld = w;
  if (w === 6) warmW6Trunk(); // (ENG-W6HERD)
  if (w === 7) loadShortSlabs();
  if (w === 7) loadClimb(); // (its green way up is in before the first climb comes into view: asked for only then, 7-2's one climb stood there in the kit's brown vines first)
}
/** the world being played (World 1 paints its pits: w1Pits.ts) */
let stageWorld = 1;
/** trunks drawn behind a stage's boughs that are scenery, not climbs (1-1's canopy: no bough floats with nothing holding it) */
/** `art: 'plain'`: the bare kapok (trunkPlain), so neighbouring trees never share one trunk picture and vine wrap (the mixer's 1-5, S-4) */
import { fitTrunks, type DecoTrunk } from './trunkFit.ts';
import { drawDrapedPair } from './pairArt.ts';
import { drawHungVine } from './hungVine.ts';
import { drawFieldVine } from './vineFieldArt.ts';
import { cachedLinearGradient } from './gradCache.ts';
import { devicePx, frameCopy } from './frameCopy.ts';
import { DRESS_FOOT, cachedBake, footCut, type DressFoot } from './columnDress.ts';
import { inkContext, type InkBox } from './inkBox.ts';
import { inkParts, stampParts, type InkPart } from './inkCells.ts';
export { fitTrunks };
type DecoLeaves = { x: number; y: number; w: number; flip?: boolean; kind?: 'bushWide' | 'fernClump' | 'bushTall' };
let decoTrunks: ReadonlyArray<DecoTrunk> = [];
/** the leafy clumps the boughs' free ends tuck into (1-1's canopy), drawn behind the boughs */
let decoLeaves: ReadonlyArray<DecoLeaves> = [];
export function setDecoTrunks(t: ReadonlyArray<DecoTrunk> | undefined, leaves?: ReadonlyArray<DecoLeaves>, platforms?: readonly Platform[], water?: ReadonlyArray<{ x0: number; x1: number; y: number }>) {
  decoTrunks = platforms ? fitTrunks(t ?? [], platforms, water ?? []) : t ?? [];
  decoLeaves = leaves ?? [];
}
/** a step down to the next bank this short (px) is a plinth's: its painted end stops at the lower bank's top with no fade */
const SHORT_STEP = 60;
/** a step this low on a narrow bank's other side leaves it no pillar: its rock goes over into the earth as a wide bank's does */
const SOFT_STEP = 120;
let groundOn = false;
/** whether this stage paints its banks (engine.ts paintKit): the drawn ground then leaves them to the painted soil (bankPainted) */
/** the zones the stage's lay stacks a leg under another (groundStack.ts stackZonesOf; engine.ts sets them at a stage's start): over each,
 *  the upper leg's soil ends at a ceiling (ENG-GROUND). None on a stage whose lay stacks no leg: it draws exactly as before */
let stackZones: readonly StackZone[] = [];
/** the stage's rivers (its x0..x1 and surface), set with the zones: a bank's underside that ends beside an upper leg's river runs on
 *  under the river's own (riverUnderside), so its end is not open to the air (the painted corner goes only where it is) */
let stackRivers: ReadonlyArray<{ x0: number; x1: number; surfaceY: number }> = [];
/** the same rivers as the ceilings see them: each with the foot of its own paint (an upper leg's pool is never cut above its bed) */
let stackWaters: readonly UpperWater[] = [];
export function setGroundStacks(z: readonly StackZone[] | undefined, rivers?: ReadonlyArray<{ x0: number; x1: number; surfaceY: number; safe?: unknown }>) {
  stackZones = z ?? [];
  stackRivers = stackZones.length ? rivers ?? [] : [];
  stackWaters = stackRivers.map((r) => ({ x0: r.x0, x1: r.x1, top: r.surfaceY, foot: riverPaintFoot(r.surfaceY, !!(r as { safe?: unknown }).safe) }));
}
/** THE GROUND'S SLOPES: he walks one on a fine stair of thin floors (roller.ts), and the ground under it is painted here, whole, from the thin end of the floor above it (`head` px) to its foot, with the
 *  soil and lip of the banks it runs between: into the ground's own squares, so it costs a frame nothing. engine.ts sets them at a stage's start; none: the ground is drawn exactly as before */
export interface GroundSlope { x0: number; x1: number; y0: number; y1: number; head: number }
let groundSlopes: readonly GroundSlope[] = [];
export function setGroundSlopes(q: readonly GroundSlope[] | undefined): void { groundSlopes = q ?? []; }
/** whether the slopes stand in painted ground now (else who laid them draws his own) */
export const slopesPainted = (): boolean => groundSlopes.length > 0 && groundOn && protoArtReady() && warmGround(kitWorld);
const slopeSpan = (q: GroundSlope): [number, number] => (q.y1 > q.y0 ? [q.x0 - q.head, q.x1] : [q.x0, q.x1 + q.head]);
/** does any ground's paint reach the square `size` wide at x, y: a bank's (its soil on down out of sight, its lip and ends up to 140 over it and 300 past it), or a slope's (under a long one lies no bank for 960 px,
 *  and a square in its middle was taken for empty: a hole in 7-7's way down, 12-24) */
export const groundIn = (banks: ReadonlyArray<{ x: number; y: number; width: number }>, slopes: readonly GroundSlope[], x: number, y: number, size: number): boolean =>
  banks.some((p) => p.x - 300 < x + size && p.x + p.width + 300 > x && p.y - 140 < y + size) || slopes.some((q) => slopeSpan(q)[0] - 10 < x + size && slopeSpan(q)[1] + 10 > x && Math.min(q.y0, q.y1) - 140 < y + size);
/** the ground of one slope: its soil on in the world's own tiles, its lip leaned with it; the banks at both ends are closed towards it (drawGround) */
function drawSlopeGround(ctx: CanvasRenderingContext2D, q: GroundSlope, view: { x0: number; x1: number; y0?: number; y1?: number }): void {
  const w = kitWorld, [a, b] = slopeSpan(q), top = Math.min(q.y0, q.y1), foot = Math.max((view.y1 ?? 0) + 40, Math.max(q.y0, q.y1) + 60), t0 = soilTopAt(w, q.y0), t1 = soilTopAt(w, q.y1);
  if (offSquare(a - 10, top - 140, b + 10, Infinity)) return;
  ctx.save(); ctx.beginPath(); ctx.moveTo(a - 1, t0); ctx.lineTo(q.x0, t0); ctx.lineTo(q.x1, t1); ctx.lineTo(b + 1, t1); ctx.lineTo(b + 1, foot); ctx.lineTo(a - 1, foot); ctx.closePath(); ctx.clip();
  const sy = (q.y0 + q.y1) / 2, x0 = Math.max(a - 1, view.x0 - 20), x1 = Math.min(b + 1, view.x1 + 20);
  drawSoil(ctx, w, x0, x1, top, foot + 2, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, true, groundDepth ?? undefined);
  ctx.restore();
  // (its lip: along the thin end as it lies, then leaned down the slope; the strip runs on from the world's origin, so no joint shows)
  const lip = (l: number, r: number, y: number, k: number) => {
    if (r - l < 1) return;
    ctx.save(); if (k) ctx.transform(1, k, 0, 1, 0, -k * l);
    ctx.beginPath(); ctx.rect(l - 0.5, y - 120, r - l + 1, 260); ctx.clip();
    drawLip(ctx, w, l - 1, r + 1, y, view); shadeLip(ctx, w, Math.max(l - 1, view.x0 - 20), Math.min(r + 1, view.x1 + 20), y, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, groundDepth ?? undefined);
    ctx.restore();
  };
  lip(a - 1, q.x0, q.y0, 0); lip(q.x0, q.x1, q.y0, (q.y1 - q.y0) / (q.x1 - q.x0)); lip(q.x1, b + 1, q.y1, 0);
}
/**
 * The ceilings over a river of an upper leg (its surface above the line all along x0..x1), or null: engine.ts drawRivers ends the river's
 * water, bed and soil there (clipAboveLines) and draws the underside on its soil (riverUnderside), as each bank's earth ends (drawGround).
 * The out leg's still pools ran down to the race leg as columns of earth over its banks and planks (ENG-GROUND-b, 2-7's re-shoot at
 * x 15350 and the join). None where no leg is stacked, and none for the lower leg's own rivers (under the line).
 */
export function riverLid(platforms: Platform[], x0: number, x1: number, surfaceY: number): Ceiling[] | null {
  if (!stackZones.length) return null;
  const banks = groundLook === 'bough' ? platforms.filter((p) => !p.broken && boughPiece(p)) : groundBanks(platforms);
  const cs = ceilingsFor(platforms, banks, bankSig(banks), stackZones, stackWaters);
  const over = cs.length ? ceilingsOverSpan(x0, x1, surfaceY, cs) : [];
  return over.length ? over : null;
}
/**
 * The lowest the view over x0..x1 may frame while he stands at (heroX, feetY) on an upper leg's earth: the soil's end under it, less the
 * underside's band (groundStack.ts viewFloor; engine.ts's camera, DRESS-27c). Null where no leg is stacked or he stands over no ceiling.
 */
export function stackViewFloor(platforms: Platform[], x0: number, x1: number, heroX: number, feetY: number): number | null {
  if (!stackZones.length) return null;
  const banks = groundLook === 'bough' ? platforms.filter((p) => !p.broken && boughPiece(p)) : groundBanks(platforms);
  const cs = ceilingsFor(platforms, banks, bankSig(banks), stackZones, stackWaters);
  return cs.length ? viewFloor(cs, x0, x1, heroX, feetY, underReach(kitWorld)) : null;
}
/** a lidded river's underside over its own x0..x1 (between its banks, whose own undersides meet it there): the banks' painted strip or
 *  stand-in (groundStack.ts drawUnderside), drawn after the river's clip is lifted so the strip's roots hang below the line */
export function riverUnderside(ctx: CanvasRenderingContext2D, lid: readonly Ceiling[], x0: number, x1: number, view: { x0: number; x1: number }) {
  drawUnderside(ctx, kitWorld, { x: x0, width: x1 - x0 }, lid, view);
}
export { clipAboveLines };
export function setGroundPaint(on: boolean) {
  groundOn = on;
}
/** a bank the painted ground covers whole (drawProtoScene's banks, not a moss floor), once its sheets are in */
export function bankPainted(p: Platform): boolean {
  return groundOn && (p.height >= 90 || !!p.soil) && !p.push && !p.broken && !p.art && protoArtReady() && warmGround(kitWorld);
}
// (a rock the painted layer draws, and each rock's look: rockLooks.ts, R-165.338)
export { isPaintedRock };
// (engine-core, 11-05: only on a piece a builder marks, pit: 'drop', which only the mixer's stages do; every live stage keeps terrain's
// earth under its painted rocks until taking this to every stage is its own tested change, R-165.46)
export function rockPainted(p: Platform): boolean {
  return groundOn && isPaintedRock(p) && p.pit === 'drop' && !p.broken && protoArtReady();
}
/** whether a world has its own painted kit yet */
export function hasKit(w: number): boolean {
  return w === 1 || !!KIT_FRAMES[w];
}
/** whether the painted layer is drawing a world's own kit (true) or World 1's (false) */
function ownKit(): boolean {
  return kitWorld !== 1;
}
const imgs = new Map<number, HTMLImageElement>();
const ready = new Set<number>();
/** the address of a world's kit sheet (World 1's is the full props atlas) */
export function kitUrl(w: number): string {
  return sheetAddress(w, 'kit'); // (sheetSkin.ts)
}
function load(w: number) {
  if (imgs.has(w) || typeof Image === 'undefined') return;
  const im = new Image();
  imgs.set(w, im);
  const url = kitUrl(w);
  trackAtlas(im, url, () => { ready.add(w); }, () => { imgs.delete(w); }, () => { imgs.delete(w); ready.delete(w); });
}
// Matt's second World 1 sheet set (2026-10-23): the kapok trunk with a hollow, a plain trunk, and the hiding bushes
let img2: HTMLImageElement | null = null;
let ready2 = false;
/** the second sheet's address (sheetWarm.ts: a stage with bushes or hollow trunks asks for it as it starts) */
export const PROTO2_URL = new URL('../assets/proto/props2-atlas.webp', import.meta.url).href;
function load2() {
  if (img2 || typeof Image === 'undefined') return;
  const im = new Image();
  img2 = im;
  trackAtlas(im, PROTO2_URL, () => { ready2 = true; }, () => { img2 = null; }, () => { img2 = null; ready2 = false; });
}
/** start loading the second sheet */
export function warmProto2() {
  load2();
}
/** a piece of the second sheet so it fills the box (x, y, w, h); false until it has loaded */
function blit2(ctx: CanvasRenderingContext2D, n: keyof typeof PROTO2_FRAMES, x: number, y: number, w: number, h: number): boolean {
  load2();
  if (!ready2 || !img2) return false;
  const f = PROTO2_FRAMES[n];
  ctx.drawImage(img2, f.x, f.y, f.w, f.h, x, y, w, h);
  return true;
}

/**
 * A hollow in a climb trunk (1-4's secret): the painted trunk section with its round opening, centred on the trunk at height y (the
 * opening's middle). `glow` (he is close): the variant with warm light inside, so something is plainly in there.
 */
export function drawHollowArt(ctx: CanvasRenderingContext2D, x: number, y: number, glow: boolean): boolean {
  const f = PROTO2_FRAMES.hollow;
  // a little wider than the stacked trunk (84), the way a kapok swells where it is hollow
  const w = 104;
  const h = (w * f.h) / f.w;
  // the opening's middle sits 47% of the way down the painting
  return blit2(ctx, glow ? 'hollowGlow' : 'hollow', x - w / 2, y - h * 0.47, w, h);
}

/**
 * A hiding bush (1-7): Matt's painted bushes, drawn in front of Pokey. `inside`: he is in it, so it is drawn a little see-through
 * (the player can still find him) and rustles when he moves. Returns false until the sheet has loaded.
 */
export function drawBushArt(ctx: CanvasRenderingContext2D, b: { x: number; w: number; y: number; kind: 'tall' | 'wide' | 'fern'; hanging?: boolean }, inside: boolean, rustle: number, t: number, moss = 0): boolean {
  load2();
  if (!ready2 || !img2) return false;
  const n = b.kind === 'tall' ? 'bushTall' : b.kind === 'wide' ? 'bushWide' : 'fernClump';
  const f = PROTO2_FRAMES[n];
  const h = (b.w * f.h) / f.w;
  ctx.save();
  // (a hanging bush first gets the vine strands it hangs by, up to the rope just above it)
  if (b.hanging) {
    ctx.strokeStyle = '#3d5a22';
    ctx.lineWidth = 2.5;
    for (const u of [0.28, 0.5, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(b.x + b.w * u, b.y - 4);
      ctx.quadraticCurveTo(b.x + b.w * u + 4, b.y + 6, b.x + b.w * u, b.y + 16);
      ctx.stroke();
    }
  }
  // see-through enough with him inside that the player can still find him; more as the moss comes over him (1-7: green Pokey behind
  // green leaves at 0.62 was a ghost nobody could find, ENG-E1's stills), so the moss tint and the sloth both read
  if (inside) ctx.globalAlpha = 0.62 - 0.2 * Math.max(0, Math.min(1, moss));
  // anchored at the bottom middle (a hanging bush at its top middle), leaning a touch when he rustles it
  const ax = b.x + b.w / 2, ay = b.hanging ? b.y : b.y + 6;
  ctx.translate(ax, ay);
  ctx.transform(1, 0, Math.sin(t * 22) * 0.05 * rustle, 1, 0, 0);
  if (b.hanging) blit2(ctx, n, -b.w / 2, 0, b.w, h);
  else blit2(ctx, n, -b.w / 2, -h, b.w, h);
  ctx.restore();
  return true;
}

/** a bush's drawn height (for the fallback shape) */
export function bushHeight(b: { w: number; kind: 'tall' | 'wide' | 'fern' }): number {
  const f = PROTO2_FRAMES[b.kind === 'tall' ? 'bushTall' : b.kind === 'wide' ? 'bushWide' : 'fernClump'];
  return (b.w * f.h) / f.w;
}

// Matt's long-branch sheet (2026-10-24): 1-8's chase
let img3: HTMLImageElement | null = null;
let ready3 = false;
/** the long-branch sheet (a chase's sections, cracked and broken: drawChaseSection) */
export const PROTO3_URL = new URL('../assets/proto/props3-atlas.webp', import.meta.url).href;
function load3() {
  if (img3 || typeof Image === 'undefined') return;
  const im = new Image();
  img3 = im;
  trackAtlas(im, PROTO3_URL, () => { ready3 = true; }, () => { img3 = null; }, () => { img3 = null; ready3 = false; });
}
/** start loading the long-branch sheet (a stage that lays a chase: stageManifest.ts builtStageKeys 'props3', got in behind the card) */
export function warmProto3() {
  load3();
}

/**
 * One section of 1-8's long branch: the repeating log (every other one mirrored, so the joins never show), the cracked log ahead of
 * the collapse, or the branch's tip. The log's moss line sits on the walkable top. False until the sheet has loaded.
 */
export function drawChaseSection(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; chaseTip?: boolean }, cracked: boolean, mirror: boolean, dy = 0): boolean {
  load3();
  if (!ready3 || !img3) return false;
  // (a bough stage: every section is the bough itself, by world x, so standing ground and falling sections are one branch; the tip keeps
  // its own shape at the bough's thickness, ENG-LOOK2)
  // (its tip, the lead's (h): the bough's own bark tapering to a rounded end at the lip, never the sheet's differently painted tip)
  if (groundLook === 'bough') return drawBoughSection(ctx, p as Platform, dy, !!p.chaseTip);
  const f = PROTO3_FRAMES[p.chaseTip ? 'chaseTip' : cracked ? 'chaseCrack' : 'chaseSeg'];
  // the log is drawn 60 px thick on a 222 px section (the painted proportions); the tip keeps its own shape at the same scale
  const k = groundLook === 'bough' ? BOUGH_THICK / 80 : p.width / 370;
  const w = f.w * k, h = f.h * k;
  const top = p.y + 2 - f.top * k + dy;
  ctx.save();
  if (mirror && !p.chaseTip) {
    ctx.translate(p.x + p.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img3, f.x, f.y, f.w, f.h, 0, top, p.width, h);
  } else ctx.drawImage(img3, f.x, f.y, f.w, f.h, p.x, top, p.chaseTip ? w : p.width, h);
  ctx.restore();
  return true;
}

// Matt's crown of a giant tree (2026-10-24): the end of 1-8, where the shrine stands
let crownImg: HTMLImageElement | null = null;
let crownReady = false;
/** the crown painting's walkable moss line (px down from its top, at its own size) and the part of its width that is flat */
const CROWN = { w: 1200, h: 577, top: 128, flat: 0.9 };

/** a tree's crown to stand on: the painting's moss line on the walkable top, its trunk going on down out of view */
export function drawCrownArt(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number }): boolean {
  if (!crownImg && typeof Image !== 'undefined') {
    const im = new Image();
    crownImg = im;
    trackAtlas(im, new URL('../assets/proto/crown.webp', import.meta.url).href, () => { crownReady = true; }, () => { crownImg = null; }, () => { crownImg = null; crownReady = false; });
  }
  if (!crownReady || !crownImg) return false;
  const w = p.width / CROWN.flat;
  const k = w / CROWN.w;
  ctx.drawImage(crownImg, p.x - (w - p.width) / 2, p.y - CROWN.top * k, w, CROWN.h * k);
  return true;
}

/*
 * The Long Branch's bough (ENG-LOOK2; the lead's three conditions on ENG-CL's mock, 11-14): on a stage whose world data says
 * `ground.look: 'bough'` (GeneratedStage.groundLook) every bank and every chase section is drawn as ONE painted bough along its top (the
 * Hugging Face piece src/assets/w1-18/hf18-bough.webp, cut by tools/art/hfbough/cut.py): MASS, its bark BOUGH_THICK under the walkable
 * moss line (1.2x Pokey's drawn 89.1), a rounded shaded underside over the mist, never soil and never a flat plank; tiled by WORLD x, every
 * other tile mirrored, so banks, sections and the bake all meet with no seam and no repeat side by side. A bank's free end (nothing meets it
 * at its height) is the sheet's broken end (chaseBrokenL/R at the bough's thickness), never a square notch.
 */
let groundLook: 'bough' | undefined;
/** the stage's ground look (the engine sets it where the stage starts, from GeneratedStage.groundLook) */
export function setGroundLook(look: 'bough' | undefined) {
  if (look === groundLook) return;
  groundLook = look;
  releaseGroundChunks();
}
export const boughLook = () => groundLook === 'bough';
/** a piece a bough stage draws as the bough: plain ground he stands on, any depth from 40 px (a climb-out step drew as a grey stone block
 *  with soil beside the bark, the lead's (j): one material), never a piece with its own look or its own rule */
export function boughPiece(p: Platform): boolean {
  return p.type === 'solid' && !p.chase && !p.push && !p.art && !p.hollow && !p.lily && !p.drift && !p.lift && !p.ride && p.height >= 40
    && p.crumbleAfter === undefined && p.creak === undefined && p.regrowAt === undefined && p.pillar === undefined && p.style !== 'log' && p.style !== 'branch';
}
/** the sheet at its own size: `rows` variants stacked, each `w` x `h`, any one following any other (they share one join, cut.py); the
 *  walkable moss line (`top`, px down a row) and the bark's thickness under it at the joins (`body`; each swells a little between them) */
export const BOUGH = { w: 600, h: 266, top: 16, body: 220, rows: 3 } as const;
/** the bark's drawn thickness under the moss line (world px): 1.2x Pokey's drawn 89.1 (D41), the lead's MASS condition */
export const BOUGH_THICK = 107;
let boughImg: HTMLImageElement | null = null;
let boughReady = false;
function loadBough() {
  if (boughImg || typeof Image === 'undefined') return;
  const im = new Image();
  boughImg = im;
  trackAtlas(im, new URL('../assets/w1-18/hf18-bough.webp', import.meta.url).href, () => { boughReady = true; }, () => { boughImg = null; }, () => { boughImg = null; boughReady = false; });
}
export function warmBough() {
  loadBough();
}
/** the variant a tile of the bough draws (its index by world x, hashed: no run of one variant reads as a repeat) */
const boughRow = (n: number) => (Math.abs(Math.imul(n, 2654435761) >> 7) % BOUGH.rows);
/**
 * The bough along a top at `y` from x0 to x1 (world px), drawn by world x: each tile one of the sheet's variants (no mirroring: a mirrored
 * seam printed a chevron in the grain, the lead's (f)). `taper` (a branch's TIP): from 0 at x0 to 1 at x1 the bark under the moss line
 * thins to a third, the moss line kept, drawn in 3 px slices live (12 px read as stairs) and one device px in a bake (`smooth`, ART-18
 * (l): 3 px stepped the underside and the grain). `body` (a stair's stub, ART-18 (m)): the bark under the moss line drawn this much of
 * its thickness, the moss line kept. False until its picture is in.
 */
export function drawBough(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, dy = 0, taper = false, body = 1, smooth = false): boolean {
  loadBough();
  if (!boughReady || !boughImg || x1 <= x0) return false;
  const k = BOUGH_THICK / BOUGH.body;
  const tw = BOUGH.w * k, h = BOUGH.h * k, up = BOUGH.top * k;
  const top = y - up + dy;
  // (a taper's slices: 3 px live; `smooth` (a bake, ART-18 (l)) one device px, so neither the underside nor the bark's grain steps from
  // slice to slice (3 px slices printed a saw on both); the moss line, which never tapers, one drawImage a tile; each slice drawn one
  // slice wider so the next covers the seam)
  const m = smooth && typeof ctx.getTransform === 'function' ? ctx.getTransform().a : 0;
  const step = taper ? (m > 0 ? 1 / m : 3) : Infinity, ov = taper ? step : 0;
  const fAt = (x: number) => body * (taper ? 1 - 0.68 * Math.pow(x - x0 < 0 ? 0 : (x - x0) / (x1 - x0), 1.4) : 1);
  for (let n = Math.floor(x0 / tw); n * tw < x1; n++) {
    const t0 = n * tw, sy = boughRow(n) * BOUGH.h;
    const sa = Math.max(x0, t0), sb = Math.min(x1, t0 + tw);
    if (sb - sa < 0.25) continue;
    if (!taper && body === 1) {
      ctx.drawImage(boughImg, (sa - t0) / k, sy, (sb - sa) / k, BOUGH.h, sa, top, sb - sa, h);
      continue;
    }
    ctx.drawImage(boughImg, (sa - t0) / k, sy, (sb - sa) / k, BOUGH.top, sa, top, sb - sa, up);
    for (let a = sa; a < sb - 0.01; ) {
      const b = Math.min(sb, a + step);
      const u0 = (a - t0) / k, u1 = (b - t0) / k;
      const o = Math.min(ov, t0 + tw - b), uo = o / k;
      ctx.drawImage(boughImg, u0, sy + BOUGH.top, u1 - u0 + uo, BOUGH.h - BOUGH.top, a, top + up, b - a + o, (h - up) * fAt((a + b) / 2));
      a = b;
    }
  }
  return true;
}
/** a torn end's splinters: down the bough's face (0 its moss line, 1 its underside), how far each point stands out past the end (px) */
const TEAR: ReadonlyArray<readonly [number, number]> = [[-0.3, -10], [-0.08, 6], [0.05, 26], [0.16, 8], [0.3, 30], [0.4, 12], [0.52, 4], [0.63, 24], [0.74, 10], [0.86, 20], [0.97, 2], [1.25, -12]];
/**
 * One end of a bank on a bough stage, drawn by ERASING into the baked square (never on the live screen: it would cut the backdrop):
 * `torn`, splintered (a pit's side, the lead's (b): never a square notch), its splinters up to 30 px past the end, shuffled by x so no two
 * ends match; else `living`, a rounded end cap (the far tree's branch past the tip, the higher bough at a step: never torn).
 */
function eraseBoughEnd(ctx: CanvasRenderingContext2D, x: number, y: number, right: boolean, torn: boolean, width = Infinity, T = BOUGH_THICK, xr?: readonly [number, number]) {
  const prev = ctx.globalCompositeOperation;
  // (`xr`: the piece's own drawn x range; the erase never reaches past it into a piece drawn before it, ART-18: a higher stair step's
  // end cut a straight notch out of the lower step beside it)
  ctx.save();
  if (xr) {
    ctx.beginPath();
    ctx.rect(xr[0], y - 400, xr[1] - xr[0], T + 800);
    ctx.clip();
  }
  ctx.globalCompositeOperation = 'destination-out';
  const s = right ? 1 : -1;
  ctx.beginPath();
  if (torn) {
    const h = Math.abs(Math.round(x) * 2654435761) % 7;
    ctx.moveTo(x + s * 80, y - 0.4 * T);
    for (const [f, d] of TEAR) ctx.lineTo(x + s * (d + ((h * (f * 10 + 3)) % 9) - 4), y + f * T);
    ctx.lineTo(x + s * 80, y + 1.4 * T);
    ctx.closePath();
    ctx.fill();
  } else {
    // (the part of the end box outside the cap's ellipse, clipped to the box: unclipped, evenodd also cut the ellipse's inner half)
    // (a narrow step's cap no wider than a third of it: the rounding never eats the step)
    // (ART-18 (k): a real round end, its middle half the drawn thickness down and its height the thickness, so the moss line and the
    // underside both round off; ENG-LOOK2's ry 0.62 T at 0.45 T left a near-vertical cut with only its corners rounded)
    const r = Math.min(T * 0.5, width / 3), cx = x - s * r, cy = y + T * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(right ? cx : cx - r * 2, y - 80, r * 2, T + 160);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(right ? cx : cx - r * 2, y - 80, r * 2, T + 160);
    ctx.ellipse(cx, cy, r, T * 0.54, 0, 0, Math.PI * 2);
    ctx.fill('evenodd');
    ctx.restore();
  }
  ctx.globalCompositeOperation = prev;
  ctx.restore();
}
type BoughEnd = { right: boolean; x: number; kind: 'joined' | 'under' | 'living' | 'torn' };
/** what meets each end of a bank or section on a bough stage (`joins`: the banks and the chase's sections, the fallen left out): the same
 *  height, joined; another bough touching it, a STEP (the lower runs on 30 px under the higher, whose end is living); nothing, a free end:
 *  torn at a fall, living on the far tree's branch (pit 'drop', layTip) */
function boughEnds(p: Platform, joins: readonly Platform[], x0 = p.x, x1 = p.x + p.width): [BoughEnd, BoughEnd] {
  const touching = (x: number) => joins.filter((q) => q !== p && !q.broken && q.x <= x + 2 && q.x + q.width >= x - 2 && Math.abs(q.y - p.y) <= BOUGH_THICK + 60);
  const end = (right: boolean): BoughEnd => {
    const x = right ? x1 : x0;
    const t = touching(x);
    if (t.some((q) => Math.abs(q.y - p.y) <= 3)) return { right, x, kind: 'joined' };
    if (t.some((q) => q.y < p.y - 3)) return { right, x, kind: 'under' };
    if (t.length) return { right, x, kind: 'living' };
    return { right, x, kind: p.pit === 'drop' && !right ? 'living' : 'torn' };
  };
  return [end(false), end(true)];
}
const endReach = (e: BoughEnd) => (e.kind === 'under' ? 30 : e.kind === 'torn' ? 32 : 0);
/** a stair step's stub: narrower than this (world px, two thicknesses) it is its own short branch, never a slab (ART-18 (m)) */
export const BOUGH_STUB_MAX = BOUGH_THICK * 2;
/** a stub's bark under its moss line, of the bough's full thickness: the mist shows between the steps of a stair */
export const BOUGH_STUB_BODY = 0.6;
/** one stretch of a bank the bough draws: from x0 to x1 (the part no higher piece stands on), a stub or the full bough, and its ends */
export interface BoughSpan { x0: number; x1: number; stub: boolean; l: BoughEnd['kind']; r: BoughEnd['kind'] }
/**
 * Where bank `p` shows (ART-18 (m), the lead's stair ruling): only the part of its top no higher piece of `joins` stands on (a piece over
 * it whose body reaches down to it), so a stair's stacked steps never draw as one merged slab. A shown stretch narrower than BOUGH_STUB_MAX
 * is a stub: its own short branch, both ends rounded (joined only where a piece at its height meets it), never run on under another, its
 * bark BOUGH_STUB_BODY thick; a wider one is the bough with boughEnds' ends at the stretch's own edges.
 */
export function boughSpans(p: Platform, joins: readonly Platform[]): BoughSpan[] {
  const cover = joins
    .filter((q) => q !== p && !q.broken && q.y < p.y - 3 && q.y + q.height >= p.y - 3 && q.x < p.x + p.width && q.x + q.width > p.x)
    .map((q) => [Math.max(p.x, q.x), Math.min(p.x + p.width, q.x + q.width)] as const)
    .sort((a, b) => a[0] - b[0]);
  const out: BoughSpan[] = [];
  let at = p.x;
  for (const [a, b] of [...cover, [p.x + p.width, p.x + p.width] as const]) {
    if (a - at >= 1) {
      const [l, r] = boughEnds(p, joins, at, a);
      const stub = a - at < BOUGH_STUB_MAX;
      const round = (k: BoughEnd['kind']) => (stub && k !== 'joined' ? 'living' : k);
      out.push({ x0: at, x1: a, stub, l: round(l.kind), r: round(r.kind) });
    }
    at = Math.max(at, b);
  }
  return out;
}
/**
 * Every bank of a bough stage: the bough along its top (the lowest first, so a higher bough lies over a lower one) and its ends
 * (boughEnds). The ends are erased only in a baked square (`erase`): the live fallback draws them plain until the squares are in.
 */
function drawBoughGround(ctx: CanvasRenderingContext2D, banks: Platform[], joins: readonly Platform[], view: { x0: number; x1: number }, erase = false) {
  for (const p of [...banks].sort((a, b) => b.y - a.y)) {
    if (p.x + p.width < view.x0 - 160 || p.x > view.x1 + 160) continue;
    // (only where no higher piece stands on it; a narrow stretch is a stair's stub, ART-18 (m): boughSpans)
    for (const sp of boughSpans(p, joins)) {
      const l: BoughEnd = { right: false, x: sp.x0, kind: sp.l }, r: BoughEnd = { right: true, x: sp.x1, kind: sp.r };
      const body = sp.stub ? BOUGH_STUB_BODY : 1;
      drawBough(ctx, sp.x0 - endReach(l), sp.x1 + endReach(r), p.y, 0, false, body);
      // (every end on screen is shaped, never a vertical cut (the lead's (g)): an end that runs on under a higher bough is rounded where it
      // shows below it; a stub's ends are rounded, its cap a third of it at most, never eaten to a sliver)
      if (erase) {
        for (const e of [l, r]) {
          if (e.kind === 'joined') continue;
          const torn = e.kind === 'torn' && sp.x1 - sp.x0 >= BOUGH_END_MIN;
          eraseBoughEnd(ctx, e.kind === 'under' ? e.x + (e.right ? 30 : -30) : e.x, p.y, e.right, torn, sp.x1 - sp.x0, BOUGH_THICK * body, [sp.x0 - endReach(l), sp.x1 + endReach(r)]);
        }
      }
    }
  }
}
const BOUGH_END_MIN = 160;
/** a chase section on a bough stage with an end of its own (a pit beside it, a step): its bough and ends baked once into a small canvas at
 *  the screen's scale, rebuilt when what meets its ends changes (a neighbour falls); every other section is the plain bough */
const secBakes = new WeakMap<Platform, { key: string; cv: HTMLCanvasElement; x: number; y: number }>();
function drawBoughSection(ctx: CanvasRenderingContext2D, p: Platform, dy: number, tip = false): boolean {
  // (a tumbling tip, a piece of debris drawn about its own middle: the taper alone, live, a few slices for the moment it falls)
  if (tip && !boughJoins.includes(p)) return drawBough(ctx, p.x, p.x + p.width, p.y + BOUGH_THICK * 0.2, dy, true);
  const [l, r0] = boughEnds(p, boughJoins);
  // (a tip's far end is the branch's living end: rounded, never torn)
  const r: BoughEnd = tip ? { ...r0, kind: 'living' } : r0;
  const plain = !tip && l.kind === 'joined' && r.kind === 'joined';
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const x0 = p.x - endReach(l), x1 = p.x + p.width + endReach(r);
  if (plain || !m || typeof document === 'undefined' || Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return drawBough(ctx, x0, x1, p.y, dy);
  if (!boughReady) return drawBough(ctx, x0, x1, p.y, dy);
  const scale = m.a;
  const key = `${scale.toFixed(3)}|${l.kind}|${r.kind}|${tip}|${sheetEpoch.n}`;
  let b = secBakes.get(p);
  if (!b || b.key !== key || canvasLost(b.cv, 'bough section')) {
    const bx = x0 - 40, by = p.y - 60;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((x1 - x0 + 80) * scale);
    cv.height = Math.ceil((BOUGH_THICK + 160) * scale);
    const g = cv.getContext('2d');
    if (!g) return drawBough(ctx, x0, x1, p.y, dy);
    g.setTransform(scale, 0, 0, scale, -bx * scale, -by * scale);
    if (tip) {
      drawBough(g, x0, p.x + 30, p.y);
      const tc = tipTaper(p, p.x + 30, x1, scale);
      if (tc) g.drawImage(tc.cv, tc.x, tc.y, tc.cv.width / scale, tc.cv.height / scale);
      else drawBough(g, p.x + 30, x1, p.y, 0, true);
    } else drawBough(g, x0, x1, p.y);
    for (const e of [l, r]) if (e.kind !== 'joined') eraseBoughEnd(g, e.kind === 'under' ? e.x + (e.right ? 30 : -30) : e.x, p.y, e.right, e.kind === 'torn' && p.width >= BOUGH_END_MIN, p.width);
    b = { key, cv, x: bx, y: by };
    secBakes.set(p, b);
  }
  ctx.drawImage(b.cv, b.x, b.y + dy, b.cv.width / scale, b.cv.height / scale);
  return true;
}
/** a tip's tapered bark, baked once per section and scale (one device px slices, ART-18 (l)), so a section re-bake when what meets its
 *  ends changes (a neighbour falls, mid-chase) costs one drawImage, never the slices again */
const tipBakes = new WeakMap<Platform, { scale: number; epoch: number; cv: HTMLCanvasElement; x: number; y: number }>();
function tipTaper(p: Platform, xa: number, xb: number, scale: number): { cv: HTMLCanvasElement; x: number; y: number } | null {
  const t = tipBakes.get(p);
  if (t && t.scale === scale && t.epoch === sheetEpoch.n && !canvasLost(t.cv, 'bough tip')) return t;
  const bx = xa - 4, by = p.y - 60;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((xb - xa + 8) * scale);
  cv.height = Math.ceil((BOUGH_THICK + 160) * scale);
  const g = cv.getContext('2d');
  if (!g) return null;
  g.setTransform(scale, 0, 0, scale, -bx * scale, -by * scale);
  if (!drawBough(g, xa, xb, p.y, 0, true, 1, true)) return null;
  const out = { scale, epoch: sheetEpoch.n, cv, x: bx, y: by };
  tipBakes.set(p, out);
  return out;
}
/** the mist under a bough stage's branches (ENG-CL's note 3: under the bough the backdrop's own ground strip showed): a pale band from the
 *  stage's bough line down, thickening to near solid, drawn behind the ground from one baked strip (one drawImage a frame, no gradient) */
let mistStrip: HTMLCanvasElement | null = null;
let mistLine: { of: readonly Platform[]; y: number } | null = null;
const MIST = { rgb: '198,208,203', fall: 420 } as const;
function drawBoughMist(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], banks: Platform[], view: { x0: number; x1: number; y1?: number }) {
  if (typeof document === 'undefined') return;
  if (!mistLine || mistLine.of !== platforms) {
    // (the stage's bough line: its banks' commonest top, the median, read once per stage)
    const tops = banks.map((q) => q.y).sort((a, b) => a - b);
    mistLine = { of: platforms, y: tops.length ? tops[tops.length >> 1] : 0 };
  }
  if (!mistStrip || canvasLost(mistStrip, 'bough mist')) {
    mistStrip = document.createElement('canvas');
    mistStrip.width = 4;
    mistStrip.height = 256;
    const g = mistStrip.getContext('2d');
    if (!g) return;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, `rgba(${MIST.rgb},0)`);
    gr.addColorStop(0.35, `rgba(${MIST.rgb},0.55)`);
    gr.addColorStop(0.75, `rgba(${MIST.rgb},0.86)`);
    gr.addColorStop(1, `rgba(${MIST.rgb},0.94)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
  }
  const top = mistLine.y + BOUGH_THICK * 0.35;
  const bottom = (view.y1 ?? top + 2000) + 40;
  if (bottom <= top) return;
  const x0 = view.x0 - 40, w = view.x1 - view.x0 + 80;
  ctx.drawImage(mistStrip, 0, 0, 4, 256, x0, top, w, Math.min(MIST.fall, bottom - top));
  if (bottom > top + MIST.fall) ctx.drawImage(mistStrip, 0, 255, 4, 1, x0, top + MIST.fall, w, bottom - top - MIST.fall);
}
/** what a bough stage's banks join (the engine sets it with the look: every solid, the chase's sections included) */
let boughJoins: readonly Platform[] = [];
export function setBoughJoins(ps: readonly Platform[]) {
  boughJoins = ps;
}

/** one half of a section breaking away (drawn in its own rotated frame by the caller) */
export function drawChaseBroken(ctx: CanvasRenderingContext2D, right: boolean, x: number, y: number, w: number, h: number): boolean {
  load3();
  if (!ready3 || !img3) return false;
  const f = PROTO3_FRAMES[right ? 'chaseBrokenR' : 'chaseBrokenL'];
  ctx.drawImage(img3, f.x, f.y, f.w, f.h, x, y, w, h);
  return true;
}

/** start loading the kit sheets a stage in world `w` draws (the world's own, and World 1's where it leans on it: firstKit.ts), before the stage starts */
export function warmKit(w: number) {
  if (leansOnFirst(w)) load(1);
  if (w !== 1 && hasKit(w)) load(w);
}
export function protoArtReady() {
  const first = leansOnFirst(kitWorld);
  if (first) load(1);
  if (kitWorld !== 1) load(kitWorld);
  return (!first || ready.has(1)) && (kitWorld === 1 || ready.has(kitWorld));
}
/** World 1's sheet, for one of the few pictures only it has (firstKit.ts); asked for by who draws one, and by the level that holds one before it opens */
export const warmFirstKit = (): void => load(1);
export function firstKitReady(): boolean {
  load(1);
  return ready.has(1);
}

type Name = keyof typeof PROTO_FRAMES;
/** the picture and the rect of piece `n`: this world's own when it has one, else World 1's */
function frameOf(n: Name): { img: HTMLImageElement; f: ProtoFrame } {
  const own = kitWorld !== 1 ? KIT_FRAMES[kitWorld]?.[n] : undefined;
  if (own && ready.has(kitWorld)) return { img: imgs.get(kitWorld)!, f: own };
  return { img: imgs.get(1)!, f: PROTO_FRAMES[n] };
}
/** a kit piece as this stage shows it: on one that stands in an hour of its own (skyHours.ts, ENG-W6A), cut once from its sheet and gone the hour's way; else frameOf.
 *  Raw while a square of ground is painted: the hour is laid over the whole square after (paintTile) */
const dressed = new Map<string, HTMLCanvasElement>();
let dressedIn = '', painting = false;
function pieceOf(n: Name, x?: number, y?: number): { img: CanvasImageSource; f: { x: number; y: number; w: number; h: number } } {
  const at = frameOf(n), hour = x === undefined ? skyHour() : hourNear(x, y);
  if (!hour || painting || typeof document === 'undefined' || !(at.img?.naturalWidth > 0)) return at;
  if (dressedIn !== skyHourKey()) { dressedIn = skyHourKey(); dressed.clear(); }
  const key = `${kitWorld}:${n}:${hourId(hour)}`, f = { x: 0, y: 0, w: Math.ceil(at.f.w), h: Math.ceil(at.f.h) };
  let c = dressed.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = f.w; c.height = f.h;
    const g = c.getContext('2d');
    if (!g) return at;
    g.drawImage(at.img, at.f.x, at.f.y, at.f.w, at.f.h, 0, 0, at.f.w, at.f.h);
    layHour(g, hour.wood, 0, 0, f.w, f.h);
    dressed.set(key, c);
  }
  return { img: c, f };
}
/** draw frame `n` so it fills the box (x, y, w, h) */
function blit(ctx: CanvasRenderingContext2D, n: Name, x: number, y: number, w: number, h: number) {
  // (where its x is the world's: a canvas moved to the piece gives a place near 0, the level's first hour)
  const { img, f } = pieceOf(n, x + w / 2, y + h / 2);
  ctx.drawImage(img, f.x, f.y, f.w, f.h, x, y, w, h);
}
/** frame `n` at width w, keeping its shape, with its bottom at y and centred on cx */
function stand(ctx: CanvasRenderingContext2D, n: Name, cx: number, bottom: number, w: number) {
  const { f } = frameOf(n);
  const h = (w * f.h) / f.w;
  blit(ctx, n, cx - w / 2, bottom - h, w, h);
}

/** the climbs that stand in a column dress (columnDress.ts dressFeet; engine.ts sets them as a stage starts): drawn down behind its foam */
let climbFeet: readonly DressFoot[] = [];
/** each such climb's fading foot, baked once (a stage's few climbs; cleared as the next stage sets its feet) */
const footBakes = new Map<string, HTMLCanvasElement>();
export function setClimbFeet(f: readonly DressFoot[]) {
  climbFeet = f;
  footBakes.clear();
  perchBakes.clear();
}
/** frame `n` stacked up a column from `foot` to `top`, `w` wide with its shape kept, centred on cx; the top piece cut by its source box,
 *  so nothing is clipped (DRESS-27: a porch post; a clip each was 28 clips a frame at 2-7's porches, PERFORMANCE-RULES limit 19). False
 *  until the kit has loaded */
export function drawKitColumn(ctx: CanvasRenderingContext2D, n: Name, cx: number, top: number, foot: number, w: number): boolean {
  if (!protoArtReady() || foot <= top) return false;
  const { img, f } = pieceOf(n);
  const h = (w * f.h) / f.w;
  for (let y = foot - h; ; y -= h - 2) {
    if (y <= top) {
      const cut = top - y;
      ctx.drawImage(img, f.x, f.y + (f.h * cut) / h, f.w, f.h - (f.h * cut) / h, cx - w / 2, top, w, h - cut);
      return true;
    }
    ctx.drawImage(img, f.x, f.y, f.w, f.h, cx - w / 2, y, w, h);
  }
}
/** [ENG-W5F] the kit's great tree (its 'wall' picture, roots and all) standing on `foot`, `w` wide, up to `top`: once whole, and above it its upper part again and again, every other one upside down, so that bark meets
 *  its own bark. False until the kit has loaded */
export function drawKitTree(ctx: CanvasRenderingContext2D, cx: number, top: number, foot: number, w: number): boolean {
  if (!protoArtReady() || foot <= top) return false;
  const { img, f } = pieceOf('wall'), k = w / f.w, x = cx - w / 2, part = f.h * 0.42, h = part * k;
  for (let y = foot - f.h * k - h, over = true; y + h > top; y -= h, over = !over) {
    ctx.save(); ctx.translate(x, over ? y + h : y); ctx.scale(1, over ? -1 : 1); ctx.drawImage(img, f.x, f.y + 2, f.w, part - 2, 0, -1, w, h + 2); ctx.restore();
  }
  ctx.drawImage(img, f.x, f.y + 2, f.w, f.h - 2, x, foot - f.h * k, w, f.h * k);
  return true;
}
/** one piece of the painted World 1 kit filling a box (the journal's demo scenes); false until the kit has loaded */
export function drawKitPiece(ctx: CanvasRenderingContext2D, n: Name, x: number, y: number, w: number, h: number): boolean {
  if (!protoArtReady()) return false;
  blit(ctx, n, x, y, w, h);
  return true;
}

/**
 * Where each world's painted liana runs, as shares of its picture (measured from the sheets): the strand's middle across the picture
 * (`ax`), how wide the strand is (`strand`), and the top and bottom pieces that keep their shape while the middle stretches to the
 * vine's length (`capT`, `capB`). `lift`: how much of the picture's top sits above the point the vine hangs from (World 1's branch stub).
 */
const LIANA_FIT: Record<number, { ax: number; strand: number; capT: number; capB: number; lift: number }> = {
  1: { ax: 0.61, strand: 0.2, capT: 0.18, capB: 0.2, lift: 0.08 },
  2: { ax: 0.54, strand: 0.25, capT: 0.33, capB: 0.24, lift: 0 },
  3: { ax: 0.5, strand: 0.25, capT: 0.28, capB: 0.12, lift: 0.04 },
  4: { ax: 0.55, strand: 0.15, capT: 0.12, capB: 0.28, lift: 0.04 },
  // (its loose end: LOOSE_END; the caps are its head and its end)
  6: { ax: 0.52, strand: 0.22, capT: 0.2225, capB: 0.1944, lift: 0.029 },
};
const LIANA_DEFAULT = { ax: 0.5, strand: 0.22, capT: 0.16, capB: 0.16, lift: 0.04 };
let lianaTops = true;
/** whether a swinging liana draws its own leafy clump at the top (off where the stage hangs its vines from painted boughs, 2-4) */
export function setLianaTops(on: boolean) {
  lianaTops = on;
}
/**
 * A painted liana that ends in a LOOP hangs with a LOOSE END instead (the lead, 12-23: no rope or liana in a children's game ends in a loop; ENG-W6STROKE):
 * its head (down to `head`, a share of the painting's height), one half turn of its two strands (`turn` tall) laid `n` times, the last `end` of them drawn
 * in to a point. By world; the others are the lead's to say
 */
const LOOSE_END: Record<number, { head: number; turn: number; n: number; end: number }> = { 6: { head: 0.31, turn: 0.135, n: 8, end: 2 } };
const loose = new Map<string, { img: HTMLCanvasElement; f: { x: number; y: number; w: number; h: number } }>();
/** the liana `f` of `img` with its loose end, made once a world; null where there is no canvas to make it on */
function looseEnd(w: number, img: CanvasImageSource, f: { x: number; y: number; w: number; h: number }, ax: number) {
  const key = `${w}|${skyHourKey()}`, had = loose.get(key), hour = skyHour();
  if (had && had.img.width) return had;
  const L = LOOSE_END[w], u = Math.round(f.h * L.turn), top = Math.round(f.h * L.head), over = Math.round(u * 0.3), h = top + u * L.n, from = h - u * L.end;
  const make = (x: number, y: number) => { const c = document.createElement('canvas'); c.width = x; c.height = y; return c; };
  const c = make(Math.ceil(f.w), h), whole = make(c.width, h + over), bit = make(c.width, u + over), g = c.getContext('2d'), q = whole.getContext('2d'), b = bit.getContext('2d');
  if (!g || !q || !b) return null;
  // (a half turn, its upper edge coming in softly over the one before it)
  const l = f.w * (ax - 0.22), sw = f.w * 0.46; // (the strand alone, not the head's fringe)
  b.drawImage(img, f.x + l, f.y + top - over, sw, u + over, l, 0, sw, u + over);
  const soft = b.createLinearGradient(0, 0, 0, over);
  soft.addColorStop(0, 'rgba(0, 0, 0, 0)'); soft.addColorStop(1, 'rgba(0, 0, 0, 1)');
  b.globalCompositeOperation = 'destination-in';
  b.fillStyle = soft;
  b.fillRect(0, 0, c.width, u + over);
  q.drawImage(img, f.x, f.y, f.w, top, 0, 0, f.w, top);
  for (let i = 0; i < L.n; i++) q.drawImage(bit, 0, top - over + i * u);
  g.drawImage(whole, 0, 0, c.width, from, 0, 0, c.width, from);
  // (row by row toward the strand's own middle, thin and thinner)
  for (let y = from; y < h; y += 2) { const v = (y - from) / (h - from), k = Math.max(0.04, 1 - v * v * 0.5 - v * 0.46), m = ax * f.w; g.drawImage(whole, 0, y, c.width, 2, m - m * k, y, c.width * k, 2.2); }
  // (its wood in the stage's hour: skyHours.ts. One hour's at a time)
  if (hour) layHour(g, hour.wood, 0, 0, c.width, h);
  for (const q of loose.values()) q.img.width = 0;
  loose.clear();
  whole.width = bit.width = 0;
  const made = { img: c, f: { x: 0, y: 0, w: f.w, h } };
  loose.set(key, made);
  return made;
}
/** a world's loose-ended liana made before play (stageReady.ts), or the first one seen would make it in a frame */
export function warmLooseEnd(): void {
  if (!LOOSE_END[kitWorld] || !protoArtReady()) return;
  const { img, f } = frameOf('liana');
  if (img === imgs.get(kitWorld)) looseEnd(kitWorld, img, f, LIANA_FIT[kitWorld].ax);
}
/** how thick a swing liana's strand is drawn, in world units */
const LIANA_THICK = 15;

/**
 * A swinging liana in the world's own painted style (Matt, 2026-10-24: the drawn braid looked out of place next to the painted
 * kit): the painting turns with the vine about the point it hangs from, its top and bottom keep their shape and the twisted middle
 * stretches to the vine's length. A painted leafy clump hides where it hangs from. False until the kit has loaded.
 */
export function drawSwingLianaArt(ctx: CanvasRenderingContext2D, v: { x: number; topY: number; bottomY: number; id: number }, ang: number): boolean {
  if (!protoArtReady()) return false;
  // World 2's painted rope (a coil at the top and a loop at the bottom) read as a noose, and World 9's is a swing seat on two ropes:
  // those worlds swing on World 1's jungle liana instead
  const borrow = SWING_LIANA_FROM_W1.has(kitWorld);
  if (borrow && !firstKitReady()) return false;
  const at = borrow ? { img: imgs.get(1)!, f: PROTO_FRAMES.liana } : frameOf('liana');
  const own = !borrow && kitWorld !== 1 && !!KIT_FRAMES[kitWorld]?.liana && at.img === imgs.get(kitWorld);
  const fit = (own ? LIANA_FIT[kitWorld] : LIANA_FIT[1]) ?? LIANA_DEFAULT;
  const { img, f } = (own && LOOSE_END[kitWorld] && looseEnd(kitWorld, at.img, at.f, fit.ax)) || at;
  const k = LIANA_THICK / (fit.strand * f.w);
  const w = f.w * k;
  const len = v.bottomY - v.topY;
  const topH = f.h * fit.capT * k, botH = f.h * fit.capB * k;
  const lift = f.h * fit.lift * k;
  const midH = Math.max(10, len + lift - topH - botH);
  const sy0 = f.y, sy1 = f.y + f.h * fit.capT, sy2 = f.y + f.h * (1 - fit.capB);
  // (World 5: the vine comes down out of the great trees over the screen, where the leafy clump alone hung in the sky)
  if (kitWorld === 5 && lianaTops) lianaStrand(ctx, v.x, v.topY - 1300, v.topY + 4);
  ctx.save();
  ctx.translate(v.x, v.topY);
  ctx.rotate(-ang);
  const x0 = -fit.ax * w;
  // (each piece overlaps the next by a pixel so no seam shows)
  ctx.drawImage(img, f.x, sy0, f.w, sy1 - sy0, x0, -lift, w, topH + 1);
  ctx.drawImage(img, f.x, sy1, f.w, sy2 - sy1, x0, -lift + topH, w, midH + 1);
  ctx.drawImage(img, f.x, sy2, f.w, f.y + f.h - sy2, x0, -lift + topH + midH, w, botH);
  ctx.restore();
  // the leafy clump it hangs from (the painted bush, hung upside down from the canopy)
  load2();
  // (none in World 5: its vine goes on up, and the clump sat on it like an umbrella)
  const bush = ready2 && lianaTops && kitWorld !== 5 ? img2 : null;
  if (bush) {
    const b = PROTO2_FRAMES.bushWide;
    const bw = 150 + (Math.abs(v.id) % 3) * 16;
    const bh = (bw * b.h) / b.w;
    ctx.save();
    ctx.translate(v.x + ((Math.abs(v.id) % 2) * 2 - 1) * 10, v.topY + 6);
    ctx.scale(Math.abs(v.id) % 2 ? -1 : 1, -1);
    ctx.drawImage(bush, b.x, b.y, b.w, b.h, -bw / 2, -bh * 0.35, bw, bh);
    ctx.restore();
  }
  return true;
}

/** a straight run of the painted liana's twisted middle from y0 to y1, its middle at x, `k` its thickness's share (World 5: up a climb's trunk,
 *  and over a swinging one, on up out of sight) */
export function lianaStrand(ctx: CanvasRenderingContext2D, x: number, y0: number, y1: number, k = 1) {
  const own = kitWorld !== 1 && !!KIT_FRAMES[kitWorld]?.liana, { img, f } = frameOf('liana');
  const fit = (own ? LIANA_FIT[kitWorld] : LIANA_FIT[1]) ?? LIANA_DEFAULT, s = (LIANA_THICK / (fit.strand * f.w)) * k;
  const sy = f.y + f.h * fit.capT, sh = f.h * (1 - fit.capT - fit.capB), n = Math.max(1, Math.round((y1 - y0) / (sh * s))), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) ctx.drawImage(img, f.x, sy, f.w, sh, x - fit.ax * f.w * s, y0 + i * h - 0.5, f.w * s, h + 1);
}

/** the leaves on a World 5 climb's vine, at its top and (`low`) its foot: the leaf, where (px from the strand's end), its width, its turn */
const CLIMB_LEAVES: ReadonlyArray<readonly [string, number, number, number, number, boolean]> = [
  ['green_A01_3', -9, 1, 22, 0.7, false], ['green_A02_3', 9, 2, 22, -0.6, false], ['green_A09_0', 0, -5, 17, 0.1, false],
  ['green_A02_3', -8, 0, 20, 0.9, true], ['green_A01_3', 8, 1, 20, -0.8, true],
];

/** the hollow log, with a puff of dust while it is moving */
export function drawLogArt(ctx: CanvasRenderingContext2D, p: Platform, moving: boolean): boolean {
  if (!protoArtReady() || !firstKitReady()) return false;
  // the painted log sits a little proud of its box: the moss and the twig stick up above the top
  const f = frameOf('log').f;
  const w = p.width * 1.08;
  const h = (w * f.h) / f.w;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 30, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(p.x + p.width / 2, p.y + p.height + 2, p.width * 0.55, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  blit(ctx, moving ? 'logPush' : 'log', p.x + p.width / 2 - w / 2, p.y + p.height - h + 4, w, h);
  ctx.restore();
  return true;
}

/** each painted rock's look this stage (rockLooks.ts assignRockLooks: by id, never the same beside), by platform id */
let rockLooks = new Map<number, RockLook>();
/** the stage is starting: its painted rocks take their looks from the kit world's rock pictures (engine.ts, after setKitWorld) */
export function setRockLooks(platforms: readonly Platform[]) {
  rockLooks = assignRockLooks(platforms, rockFramesOf(kitWorld).length);
}
/** the sheets beyond the kit that rock pictures are cut from, by address (loaded with the stage: stagePreload.ts 'rocks:<w>') */
const rockImgs = new Map<string, HTMLImageElement>();
const rockReady = new Set<string>();
/** start loading a sheet a world's rocks are cut from; whether it is in */
export function rockSheetReady(url: string): boolean {
  if (!rockImgs.has(url) && typeof Image !== 'undefined') {
    const im = new Image();
    rockImgs.set(url, im);
    trackAtlas(im, url, () => { rockReady.add(url); }, () => { rockImgs.delete(url); }, () => { rockImgs.delete(url); rockReady.delete(url); });
  }
  return rockReady.has(url) && !!rockImgs.get(url);
}

/**
 * The low mossy rock the log stops against, and every painted rock to hop: one of its world's rock pictures, plain or mirrored, as
 * the stage assigned it (rockLooks.ts). Each is as wide as the kit boulder, its seat where the boulder's seat lies (the collider is
 * unchanged), and its bottom bedded a little into the ground under it. A picture whose sheet is not in yet draws as the kit boulder.
 */
export function drawRockArt(ctx: CanvasRenderingContext2D, p: Platform): boolean {
  if (!protoArtReady()) return false;
  const b = frameOf('boulder');
  // (World 4's little rocks to hop, art 'rock': sized by their height, a little over it, so the painted top is where he stands)
  const w = p.art === 'rock' ? ((p.height + 10) * b.f.w) / b.f.h : p.width * 1.15;
  const cx = p.x + p.width / 2;
  const bottom = p.y + p.height + 3;
  const look = rockLooks.get(p.id) ?? { frame: 0, flip: false };
  const ids = rockFramesOf(kitWorld);
  const id = ids[look.frame] ?? KIT_BOULDER;
  const sheet = look.frame > 0 ? rockSheet(id) : undefined;
  const img = sheet && rockSheetReady(sheet.url) ? rockImgs.get(sheet.url)! : null;
  if (look.flip) {
    ctx.save();
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  if (img && sheet) {
    // (seated where the kit boulder's seat lies at this width: its mean top across the middle, ROCK_SEAT)
    const hb = (w * b.f.h) / b.f.w;
    const seatY = bottom - hb + hb * (ROCK_SEAT[ids[0]] ?? 0);
    const f = sheet.f;
    const h = (w * f.h) / f.w;
    const top = seatY - h * (ROCK_SEAT[id] ?? ROCK_SEAT[ids[0]] ?? 0);
    ctx.drawImage(img, f.x, f.y, f.w, f.h, cx - w / 2, top, w, h);
  } else {
    stand(ctx, 'boulder', cx, bottom, w);
  }
  if (look.flip) ctx.restore();
  return true;
}

export function drawSeedArt(ctx: CanvasRenderingContext2D, c: Collectible, t: number, world = 1, mini = 1): boolean {
  // (a stage's own golden find where its plan row names one, StageSpec.looks: 1-5's guarana bunch, the inventory's hf1113/guarana-golden;
  //  the warm glow under it is the golden seed's own)
  const own = stageLooks(world, mini).find;
  if (own && !pickupReady(own)) return false;
  if (!own && (!protoArtReady() || !firstKitReady())) return false;
  const bob = Math.sin(t * 2.2 + c.bobPhase) * 4;
  if (own) {
    ctx.save();
    const g = ctx.createRadialGradient(c.x, c.y + bob, 2, c.x, c.y + bob, 40);
    g.addColorStop(0, 'rgba(255, 226, 120, 0.7)');
    g.addColorStop(1, 'rgba(255, 200, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y + bob, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(c.x, c.y + bob);
    drawPickup(ctx, own, 38, Math.sin(t * 1.6 + c.bobPhase) * 0.06);
    ctx.restore();
    return true;
  }
  ctx.save();
  const glow = ctx.createRadialGradient(c.x, c.y + bob, 2, c.x, c.y + bob, 40);
  glow.addColorStop(0, 'rgba(255, 226, 120, 0.75)');
  glow.addColorStop(1, 'rgba(255, 200, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(c.x, c.y + bob, 40, 0, Math.PI * 2);
  ctx.fill();
  stand(ctx, 'seed', c.x, c.y + bob + 20, 30);
  const s = (Math.sin(t * 4 + c.bobPhase) + 1) / 2;
  ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * s})`;
  ctx.beginPath();
  ctx.arc(c.x - 5, c.y + bob - 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return true;
}

/** the leaf curtain over the nook: thick, then parted as Pokey comes close (a crossfade) */
export function drawCurtainArt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, near: number): boolean {
  if (!protoArtReady() || !firstKitReady()) return false;
  ctx.save();
  ctx.globalAlpha = 1 - near;
  blit(ctx, 'curtain', x, y, w, h);
  ctx.globalAlpha = near * 0.9;
  blit(ctx, 'curtainOpen', x, y, w, h);
  ctx.restore();
  return true;
}

/**
 * Where a painted piece's solid top starts (`top`, a share of its height), the share of its width that row covers (`l` to `r`), and the
 * widest the body below it runs (`L` to `R`: a plank seen a little from above is a deck, its top edge narrower than its front edge)
 */
export interface PaintSpan { top: number; l: number; r: number; L: number; R: number }
/**
 * The solid top of a picture from its alpha (w x h, RGBA): the first row it fills across most of its width, and where that row's
 * paint starts and ends; and the widest the body below runs (rows filled across a third of the width or more). Null when no row is full.
 */
export function paintSpan(a: ArrayLike<number>, w: number, h: number): PaintSpan | null {
  let out: PaintSpan | null = null;
  for (let y = 0; y < h; y++) {
    let n = 0, l = -1, r = -1;
    for (let x = 0; x < w; x++) {
      if (a[(y * w + x) * 4 + 3] <= 40) continue;
      n++;
      if (l < 0) l = x;
      r = x + 1;
    }
    if (!out) {
      if (n > w * 0.6) out = { top: y / h, l: l / w, r: r / w, L: l / w, R: r / w };
    } else if (n > w / 3) {
      out.L = Math.min(out.L, l / w);
      out.R = Math.max(out.R, r / w);
    }
  }
  return out;
}
const spanCache = new Map<string, PaintSpan | null>();
const measure = (n: Name): PaintSpan | null => measureFrame(frameOf(n), n);
function measureFrame({ img, f }: { img: HTMLImageElement; f: ProtoFrame }, n: string): PaintSpan | null {
  const key = `${img.src}#${n}`;
  if (spanCache.has(key)) return spanCache.get(key)!;
  let v: PaintSpan | null = null;
  try {
    const c = document.createElement('canvas');
    const w = Math.min(160, f.w), h = Math.round((f.h * w) / f.w);
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, w, h);
    v = paintSpan(g.getImageData(0, 0, w, h).data, w, h);
  } catch {
    /* no canvas to measure on */
  }
  spanCache.set(key, v);
  return v;
}
/**
 * Where the solid top of a painted piece starts, as a share of its height: the first row the picture fills across most of its
 * width. A branch painting carries a bromeliad and moss tufts above the bark, so lining the picture's top edge up with the walkable
 * top left Pokey standing on the air above the log (Matt, 2026-10-23). Measured once per picture; each world's kit has its own.
 */
function solidTop(n: Name, fallback: number): number {
  return measure(n)?.top ?? fallback;
}

/** one slice of a picture drawn into a box: from share `sx` of its width, `sw` wide, to x `dx`, `dw` wide */
export interface Slice { sx: number; sw: number; dx: number; dw: number }
/**
 * How a branch picture (fw x fh, drawn h tall) is laid along a collider, so its painted ends sit on the collider's ends. (QA 2026-10-29,
 * 2-6 ?layout=7: Pokey stood a few px past a plank's end, in the air. World 2's plank is a deck seen a little from above: its top edge
 * runs over 15-87% of the picture, its front edge the whole width. Stretched edge to edge on the collider, the top edge, where his feet
 * are drawn, ended 20-90 px short of each end; fitted to the top edge instead, the front edges ran 40-60 px past and closed the 55-85 px
 * hop gaps on screen.) The two ends keep their painted shape (drawn at the picture's own scale, h / fh, whatever the plank's length:
 * stretched, a long plank's slanted end grew with it) and only the middle stretches; the collider's end sits halfway along the slant,
 * between the top edge and the front edge, so at the end he stands on the slant and a hop gap shows (about 13 px of slant each side
 * on World 2's plank). With no measure, the whole picture as before, 6 px past each end.
 */
export function branchSlices(p: Pick<Platform, 'x' | 'width'>, span: PaintSpan | null, fw: number, fh: number, h: number): Slice[] {
  if (!span) return [{ sx: 0, sw: 1, dx: p.x - 6, dw: p.width + 12 }];
  const k = (fw * h) / fh; // px drawn per share of the picture's width, at its own scale
  const mL = (span.l + span.L) / 2, mR = (span.r + span.R) / 2;
  const cL = Math.min(0.35, span.l + 0.03), cR = Math.min(0.35, 1 - span.r + 0.03);
  const x0 = p.x - mL * k, x1 = p.x + p.width + (1 - mR) * k;
  const mid = x1 - cR * k - (x0 + cL * k);
  if (mid < 0.1 * (1 - cL - cR) * k) {
    // (a plank too short for its two ends at their own size: the whole picture, the slant's middle on the collider's ends)
    const w = p.width / Math.max(0.3, mR - mL);
    return [{ sx: 0, sw: 1, dx: p.x - mL * w, dw: w }];
  }
  return [
    { sx: 0, sw: cL, dx: x0, dw: cL * k },
    { sx: cL, sw: 1 - cL - cR, dx: x0 + cL * k, dw: mid },
    { sx: 1 - cR, sw: cR, dx: x1 - cR * k, dw: cR * k },
  ];
}

/** the ground a broken bough's halves come down on (world y; Infinity over an open drop): the highest solid top under any of each half */
export function landsOn(p: Platform, platforms: readonly Platform[]): [number, number] {
  const under = (x0: number, x1: number) => Math.min(Infinity, ...platforms.filter((q) => q !== p && q.type === 'solid' && !q.broken && q.y > p.y && q.x < x1 - 6 && q.x + q.width > x0 + 6).map((q) => q.y));
  return [under(p.x, p.x + p.width / 2), under(p.x + p.width / 2, p.x + p.width)];
}
/** a half that has landed lies there and is gone in this long (s) */
const LAIN = 0.35;
/** a bough that shows it will break before he stands on it (dryBough.ts) */
const showsBreak = (p: Platform): boolean => SHOWS_BREAK.has(kitWorld) && breaks(p);
export function drawBranchArt(ctx: CanvasRenderingContext2D, p: Platform, state: 'whole' | 'creak' | 'snapped', since: number, land?: readonly [number, number]): boolean {
  if (!protoArtReady()) return false;
  // (a world whose shelves are cut from its own ground sheet: the lip and bank end over the banks' soil, one baked sprite, lipShelf.ts)
  if (state === 'whole' && drawLipShelf(ctx, kitWorld, p)) return true;
  // (World 6's thin floors are old deck planks, w6Deck.ts: whole or cracked in one picture, cut where a neighbour's begins)
  if (kitWorld === 6 && state !== 'snapped') {
    const d = w6Deck(p, state);
    if (d) {
      const x0 = Math.max(d.x, p.drawX0 ?? -Infinity), x1 = Math.min(d.x + d.w, p.drawX1 ?? Infinity), k = d.cv.width / d.w;
      if (x1 > x0) ctx.drawImage(d.cv, (x0 - d.x) * k, 0, (x1 - x0) * k, d.cv.height, x0, d.y, x1 - x0, d.h);
      return true;
    }
  }
  // (a bough that will break, in a world that borrows World 1's log: the dry one, cracked before he stands on it, and its halves)
  const dry = state !== 'whole' && showsBreak(p) && !KIT_FRAMES[kitWorld]?.branchCreak;
  const f = frameOf('branch').f;
  // the painted branch is thicker than the walkable strip: its top lines up with the platform top
  const h = Math.max(30, Math.min(54, (p.width * f.h) / f.w)) * (p.thick ?? 1);
  // the bark's top on the walkable top (2 px down, so his feet sink into the moss a touch rather than hover)
  const name: Name = state === 'creak' ? 'branchCreak' : 'branch';
  const own = dry ? dryBough('bough') : null;
  const y = p.y + 2 - (own ? measureFrame(own, 'dry')?.top ?? 0.29 : solidTop(name, 0.29)) * h;
  if (state === 'snapped') {
    const half1 = (n: 'snapL' | 'snapR', w: number, ht: number) => {
      const deck = kitWorld === 6 ? w6Deck(p, n === 'snapL' ? 'left' : 'right') : null;
      if (deck) { ctx.drawImage(deck.cv, n === 'snapL' ? 0 : deck.cv.width / 2 - 12, 0, deck.cv.width / 2 + 12, deck.cv.height, -deck.w / 4 - (n === 'snapL' ? 0 : 8), 0, deck.w / 2 + 8, deck.h); return; }
      const d = dry ? dryBough(n) : null;
      if (d) ctx.drawImage(d.img, d.f.x, d.f.y, d.f.w, d.f.h, -w * 0.5, 0, w, ht * 1.3);
      else blit(ctx, n, -w * 0.5, 0, w, ht * 1.3);
    };
    if (since > 1.4) return true;
    const half = p.width / 2;
    // (`land`: over ground a half comes down on it and is gone; it fell on through, a pale end of wood standing out of the bank's earth)
    const fall = (n: 'snapL' | 'snapR', x: number, g: number, turn: number, floor: number) => {
      const far = floor - y - h * 0.9, drop = g * since * since, down = drop >= far, at = down ? Math.sqrt(Math.max(0, far) / g) : since;
      const a = down ? 1 - (since - at) / LAIN : 1 - since / 1.4;
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1 - at / 1.4, a);
      ctx.translate(x, y + Math.min(drop, Math.max(0, far)));
      ctx.rotate(turn * at);
      half1(n, half, h);
      ctx.restore();
    };
    fall('snapL', p.x + half * 0.5, 1100, 0.35, land?.[0] ?? Infinity);
    fall('snapR', p.x + half * 1.5, 1210, -0.4, land?.[1] ?? Infinity);
    return true;
  }
  // (World 7's short slabs have pictures of their own length: the one carved ledge pressed into them was a scribble, shortSlab.ts)
  if (kitWorld === 7 && state === 'whole' && !p.bare && p.drawX0 === undefined && p.drawX1 === undefined) {
    const n = slabsIn(p.width, h * ledgeShape()), one = p.width / n;
    if (n > 1) {
      // (the dark between two of them: they are narrower at the waist, and the bright sky stood in every joint like a slot)
      ctx.fillStyle = '#23211e';
      for (let i = 1; i < n; i++) ctx.fillRect(p.x + i * one - 8, p.y + h * 0.12, 16, h * 0.72);
      for (let i = 0; i < n; i++) drawLedgeStone(ctx, p.x + i * one, p.x + (i + 1) * one, p.y, h);
      return true;
    }
    if (shortLedge(ctx, p.x, p.x + p.width, y, h)) return true;
  }
  const { img, f: fr } = own ?? frameOf(name);
  // (each slice 0.5 px wider, so no hairline of background shows between them)
  // (bare: only the bark, from just above the walkable top down; the painted plant and moss above it left out)
  // (bare: from just above the walkable top down; and a painted end cut where a neighbour's begins a hop away: drawX0/drawX1)
  const cut = p.bare || p.drawX0 !== undefined || p.drawX1 !== undefined;
  if (cut) {
    const cx0 = p.drawX0 ?? p.x - 80, cx1 = p.drawX1 ?? p.x + p.width + 80;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx0, p.bare ? p.y + 1 : y - 40, cx1 - cx0, (p.bare ? h + 12 : h + 60));
    ctx.clip();
  }
  // (from a copy of the bough near the size it is drawn: a room of thin ledges drew thirty pieces a frame shrunk to a third, 5-9; frameCopy.ts)
  // (piece by piece: a long bough's ends are drawn small while its middle is stretched to its length)
  const px = devicePx(ctx);
  for (const c of branchSlices(p, own ? measureFrame(own, 'dry') : measure(name), fr.w, fr.h, h)) {
    const s = frameCopy(img, fr, Math.max(h / fr.h, c.dw / (c.sw * fr.w)) * px);
    ctx.drawImage(s.img, s.x + c.sx * s.w, s.y, c.sw * s.w, s.h, c.dx, y, c.dw + 0.5, h);
  }
  if (cut) ctx.restore();
  return true;
}

/** World 7: the ledge's painted ends on x0 and x1, its picture's top at y, h tall, where that is shorter than it is painted. False: it is not, or the short ones are not in */
function shortLedge(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, h: number): boolean {
  const { f } = frameOf('branch'), span = measure('branch'), k = (f.w * h) / f.h, mL = span ? (span.l + span.L) / 2 : 0.03, mR = span ? (span.r + span.R) / 2 : 0.97;
  return drawShortSlab(ctx, x0 - mL * k, y, x1 - x0 + (mL + 1 - mR) * k, h, f.w);
}
/** one of this world's own ledges as ONE stone in a row of them (beamArt.ts): its painted ends on x0 and x1, its top on y, drawn h tall, in one picture. False while the art is not in */
export function drawLedgeStone(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, h: number): boolean {
  if (!protoArtReady()) return false;
  if (kitWorld === 7 && shortLedge(ctx, x0, x1, y + 2 - solidTop('branch', 0.29) * h, h)) return true;
  const { img, f } = frameOf('branch'), span = measure('branch'), mL = span ? (span.l + span.L) / 2 : 0.03, mR = span ? (span.r + span.R) / 2 : 0.97, w = (x1 - x0) / Math.max(0.3, mR - mL);
  const s = frameCopy(img, f, Math.max(h / f.h, w / f.w) * devicePx(ctx));
  ctx.drawImage(s.img, s.x, s.y, s.w, s.h, x0 - mL * w, y + 2 - solidTop('branch', 0.29) * h, w, h);
  return true;
}
/** how wide this world's ledge is painted for each unit it is tall */
export const ledgeShape = (): number => { const { f } = frameOf('branch'); return f.w / f.h; };

/** how far the frame's walk span runs past each end of the box, so its painted rim tucks under nothing (world units) */
const PERCH_TUCK = 4;
/** body rule (c): the share of the frame's body under its walk line that stays solid before it fades out into the air */
const PERCH_FADE_FROM = 0.4;
/** body rule (c): how far under the walk line the climb trunk starts to pass in front of the body, and over how much it comes in soft
 *  (world units): the stump's top, where he stands, stays over the trunk's top */
const PERCH_TRUNK_IN = 6, PERCH_TRUNK_SOFT = 14;
/** a FRONT body over its climb trunk (the lead's ruling 12-03 on ENG-PERCH-e's pair): whole across the trunk's drawn width, its painted
 *  bottom eased out into the trunk over this many world units (a short soft edge, not a hard cut on the post), in PERCH_FRONT_STEPS steps
 *  of the frame's own alpha raised (15: 255 / 15 = 17 exactly, so the steps sum to whole with no 8-bit shortfall) */
const PERCH_FRONT_EDGE = 8, PERCH_FRONT_STEPS = 15;
/** each perch body, baked once (the frame at its painted size, the climb trunk cut out of it, its lower part faded): kept by world, scale,
 *  the trunk's place in it and where it ends; cleared as each stage starts (setClimbFeet), baked again if the phone takes it back */
const perchBakes = new Map<string, HTMLCanvasElement>();
/**
 * The perch at the top of a climb trunk (R-165.687): its frame placed by its own footing in the inventory, its walk line on the piece's
 * top (perchY), its walk span over the climb (trunkX) inside the box (perchLeft to perchRight). It covers the box (PERCH_TUCK past each
 * end) where it can, but is never drawn past its painted size (k <= 1: no blur) nor past its row's scale against Pokey (R-165.107):
 * the rest of the box is drawn as the bough it is (`bough`, drawBranchArt: the piece's own style), its top on the same floor, running
 * in behind the stump's body (cut at the stump's middle on a side the stump closes), so he never stands on air.
 * Body rule (c) (the lead, 12-03): the body runs down whole at its scale, BEHIND the climb trunk it stands on (the trunk, drawn before
 * it, shows through where the trunk's own picture is cut out of the body, from just under the walk line down); where it would end in
 * open air (the climb's foot, `footY`, under its bottom) it fades out over its lower part, never cut flat in the air; where the floor
 * meets it first it fades out at the floor. One baked picture a perch (cachedBake), one drawImage a frame.
 */
export function drawPerchArt(ctx: CanvasRenderingContext2D, trunkX: number, perchY: number, perchRight: number, perchLeft: number, bough?: Platform, footY?: number): boolean {
  if (!protoArtReady()) return false;
  const own = kitWorld !== 1 && !!KIT_FRAMES[kitWorld]?.perch && ready.has(kitWorld);
  // (the frame's footing as the inventory has it; a frame the catalog gives none is not drawn, never placed by a guess)
  const foot = frameFoot(own ? `src/assets/kits/w${kitWorld}.webp` : 'src/assets/proto/props-atlas.webp', 'perch');
  if (!foot) return false;
  const { img, f } = frameOf('perch');
  const lo = perchLeft - PERCH_TUCK, hi = perchRight + PERCH_TUCK;
  const k = Math.min((hi - lo) / (foot.x1 - foot.x0), 1, foot.maxH !== null ? foot.maxH / f.h : 1);
  const s = (foot.x1 - foot.x0) * k;
  const L = Math.max(lo, Math.min(hi - s, trunkX - s / 2));
  if (L + s < hi - 0.5 || L > lo + 0.5) {
    if (!bough) return false;
    const mid = L + s / 2;
    drawBranchArt(ctx, { ...bough, drawX0: L <= lo + 0.5 ? mid : bough.drawX0, drawX1: L + s >= hi - 0.5 ? mid : bough.drawX1 }, 'whole', 0);
  }
  const dx = L - foot.x0 * k, dy = perchY - foot.y * k;
  // (baked only once both sheets have decoded: a bake made before would keep an empty picture; the climb foot's rule, canBake)
  const tImg = frameOf('trunk').img;
  const canBake = typeof document !== 'undefined' && img.complete && img.naturalWidth > 0 && tImg.complete && tImg.naturalWidth > 0 && (kitWorld === 1 || ready.has(kitWorld));
  // (the climb's pieces as the trunk loop lays them, counted up from its foot: the cut's first piece in frame px, so the trunk cut out is
  //  the trunk drawn, rung for rung on a see-through climb)
  const tf = frameOf('trunk').f, th = (84 * tf.h) / tf.w;
  const phase = footY === undefined ? 0 : ((((footY + 10 - th - dy) / k) % ((th - 6) / k)) + (th - 6) / k) % ((th - 6) / k);
  const shown = pieceOf('perch');
  const baked = canBake ? perchBody(shown.img, shown.f, k, foot.y, (trunkX - dx) / k, footY === undefined ? f.h : (footY - dy) / k, phase, foot.meets === 'front') : null;
  if (baked) ctx.drawImage(baked, dx, dy, f.w * k, f.h * k);
  // (no 2D context to bake in, or the sheets still decoding: the frame whole this frame, as before rule c)
  else ctx.drawImage(shown.img, shown.f.x, shown.f.y, shown.f.w, shown.f.h, dx, dy, f.w * k, f.h * k);
  return true;
}

/** the perch body baked at the frame's painted size (rule c): the frame, the climb trunk (`tx`, frame px) cut out of it (unless `front`: its
 *  row meets the climb in front, the lead's pick 12-03) from just under its
 *  walk line (`wy`) down, its pieces at the trunk loop's own places (`phase`: the first piece's top, frame px, mod one piece's step),
 *  and faded out to nothing by `end` (frame px: its bottom in open air, or the floor where the floor meets it) */
function perchBody(img: CanvasImageSource, f: { x: number; y: number; w: number; h: number }, k: number, wy: number, tx: number, end: number, phase: number, front: boolean): HTMLCanvasElement | null {
  const stop = Math.max(wy + 4, Math.min(f.h, end));
  const key = `${kitWorld}:${skyHourKey()}:${f.x}:${f.y}:${k.toFixed(3)}:${Math.round(tx)}:${Math.round(stop)}:${Math.round(phase)}:${front ? 'f' : 'b'}`;
  return cachedBake(perchBakes, key, () => {
    const cv = document.createElement('canvas');
    cv.width = f.w;
    cv.height = f.h;
    const c2 = cv.getContext('2d');
    if (!c2) return null;
    c2.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    // the climb trunk in front of the body: its own picture (the width the climb draws it, 84) cut out, coming in soft from under the rim
    // (none where its row meets the climb in FRONT: the body whole over the trunk's top, its lower part fading into the trunk below)
    if (!front) c2.globalCompositeOperation = 'destination-out';
    const t = frameOf('trunk');
    const tw = 84 / k, th = (tw * t.f.h) / t.f.w;
    const top = wy + PERCH_TRUNK_IN / k, soft = PERCH_TRUNK_SOFT / k;
    const steps = 4;
    for (let i = 0; i < (front ? 0 : steps); i++) {
      c2.save();
      c2.beginPath();
      c2.rect(0, top + (soft * i) / steps, f.w, i < steps - 1 ? soft / steps : f.h);
      c2.clip();
      c2.globalAlpha = (i + 1) / steps;
      for (let y = phase - (th - 6 / k); y < f.h; y += th - 6 / k) if (y + th > top) c2.drawImage(t.img, t.f.x, t.f.y, t.f.w, t.f.h, tx - tw / 2, y, tw, th);
      c2.restore();
    }
    // its lower part faded out to nothing by `stop` (solid to PERCH_FADE_FROM of the body under the walk line), only where it would end in
    // open air: a FRONT body stays whole across the climb trunk's drawn width under the walk line (its box, not its picture: the picture's
    // vine loops past its bark cut a loop-shaped solid patch into the faded margin, the purple smudge on 1-4), so the trunk and the vine
    // painted on it are hidden under the stump, never a half-see-through ghost through the fade (W1's ghost vine, the lead 12-03); its
    // painted bottom there eases out into the trunk over PERCH_FRONT_EDGE (the frame's own alpha raised by up to that, a step at a time:
    // the edge follows the stump's real bottom); beside the trunk it fades into the air as before
    const g = c2.createLinearGradient(0, 0, 0, f.h);
    const from = wy + PERCH_FADE_FROM * (stop - wy);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(Math.min(1, from / f.h), 'rgba(0,0,0,1)');
    g.addColorStop(Math.min(1, (from + 0.55 * (stop - from)) / f.h), 'rgba(0,0,0,0.35)');
    g.addColorStop(Math.min(1, stop / f.h), 'rgba(0,0,0,0)');
    if (stop < f.h) g.addColorStop(1, 'rgba(0,0,0,0)');
    const mask = front ? document.createElement('canvas') : null;
    const m2 = mask?.getContext('2d') ?? null;
    if (mask && m2) {
      mask.width = f.w;
      mask.height = f.h;
      // (the fade everywhere but the trunk's box under the walk line; nothing is cut: a front row has no cut)
      const bx0 = Math.max(0, tx - tw / 2), bx1 = Math.min(f.w, tx + tw / 2);
      m2.fillStyle = g;
      m2.fillRect(0, 0, f.w, wy);
      m2.fillRect(0, wy, bx0, f.h - wy);
      m2.fillRect(bx1, wy, f.w - bx1, f.h - wy);
      m2.save();
      m2.beginPath();
      m2.rect(bx0, wy, bx1 - bx0, f.h - wy);
      m2.clip();
      m2.globalCompositeOperation = 'lighter';
      m2.globalAlpha = 1 / PERCH_FRONT_STEPS;
      const r = PERCH_FRONT_EDGE / k;
      for (let i = 1; i <= PERCH_FRONT_STEPS; i++) m2.drawImage(img, f.x, f.y, f.w, f.h, 0, -(r * i) / PERCH_FRONT_STEPS, f.w, f.h);
      m2.restore();
    }
    c2.globalCompositeOperation = 'destination-in';
    if (mask && m2) c2.drawImage(mask, 0, 0, f.w, f.h);
    else {
      c2.fillStyle = g;
      c2.fillRect(0, 0, f.w, f.h);
    }
    return cv;
  });
}

/**
 * The repeats of a strip `tw` wide (overlapping 2) laid from `from` to `to` that a view from `x0` to `x1` shows: the first repeat's x and
 * the end, so a long bank draws the few repeats on screen, not all of them (a 1-2 ground bank is 5,700 px: 34 repeats a frame, where a
 * 320-wide phone shows 3 or 4). The repeats stay where they would be counted from `from`, so nothing shifts as the view moves.
 */
export function stripSpan(from: number, to: number, tw: number, x0 = -Infinity, x1 = Infinity): { start: number; end: number } {
  const step = tw - 2;
  const skip = Math.max(0, Math.floor((x0 - tw - from) / step));
  return { start: from + skip * step, end: Math.min(to, x1) };
}

/** how drawGround paints a bank's sides (drawBankArt): each side open (its painted end) or closed (straight down where the next bank meets
 *  it), the lower bank a side steps down to, and the rest drawBankArt's comments name */
export interface BankOpen {
  left: boolean; right: boolean; leftStep?: number; rightStep?: number; bare?: boolean; lipless?: boolean; shadeFrom?: number; underL?: number; underR?: number;
  /** how far down this bank's earth runs on under the higher bank with its lip (underFoot): to where that bank's own soil takes over */
  footL?: number; footR?: number;
  /** open space under the bank down to a lower bank (soilHangs): its soil stops at its own bottom, over a painted underside (R-165.441) */
  underside?: boolean;
  /** a higher bank stands against this side (GAPS_MENDED's worlds): the lip's band goes over into the earth there (groundPaint.ts earthBack) */
  wallL?: boolean; wallR?: boolean;
  /** [ENG-W6TIDE] a closed side with open air beside it for a way down: under a piece that hangs from it, to the next one or the floor (nooks) */
  nookL?: ReadonlyArray<readonly [number, number]>; nookR?: ReadonlyArray<readonly [number, number]>;
}
/** [ENG-W6TIDE] the open stretches [from, to] down bank p's side, between what hangs on it and what lies at its foot. A side was open or closed, whole: under
 *  a hanging piece the wall came down as one ruler line, 6-4's two ends. Only in a stage with an hour of its own (World 6) */
function nooks(p: Platform, banks: readonly Platform[], side: 'l' | 'r', hangs: boolean): Array<readonly [number, number]> | undefined {
  const at = banks.filter((q) => q !== p && !q.soil && Math.abs(side === 'l' ? q.x + q.width - p.x : p.x + p.width - q.x) < 2 && q.y + q.height > p.y).sort((a, b) => a.y - b.y), out: Array<readonly [number, number]> = [];
  let foot = Infinity;
  for (const q of at) { if (q.y - foot >= SOIL_ROOM) out.push([foot, q.y]); foot = foot === Infinity ? q.y + q.height : Math.max(foot, q.y + q.height); }
  // (what hangs itself, held only at its top: from its neighbour's foot down it is an open end)
  if (hangs && foot !== Infinity && p.y + p.height - foot >= NOOK_END) out.push([foot, p.y + p.height]);
  return out.length ? out : undefined;
}
/** an open end's least height under what holds it (px) */
const NOOK_END = 24;
/** how far the wall stands back from its line in such a stretch, `y` between a and b: broken earth, never a ruler; none where it meets the piece over it and
 *  where the floor's sand meets it */
function nookIn(y: number, a: number, b: number, x: number, end = false): number {
  const s = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
  const n = 0.5 + 0.26 * Math.sin(y / 23 + x) + 0.16 * Math.sin(y / 9.1 + x * 1.7) + 0.08 * Math.sin(y / 4.3 + 0.6);
  // (an open end leans back all the way down, and rounds into its underside: soilOutline)
  if (end) return (4 + 14 * n) * s((y - a) / 22) + 26 * Math.pow(Math.max(0, Math.min(1, (y - a) / Math.max(1, b - a))), 1.4);
  return (8 + 16 * n) * s((y - a) / 26) * s((b - y) / 22);
}

/** room for him under a bank: his collider's height (engine.ts, 48) */
export const SOIL_ROOM = 48;
/** a bank's soil over a lower bank's top by no more than this is where the two soils meet (a unit past an end, either side), not over it */
export const SOIL_JOIN = 3;
/** how far up into an open end's face a bank's underside rounds, and over how much of its width (world units) */
const UNDER_CORNER = 30, UNDER_ROUND = 110;
/** the underside's line: up to this far above the bank's bottom in clumps, never under it (his head clears the drawn soil under it) */
const UNDER_WOB = 18;
/** what hangs this far over a bank's top is over it, not beside it (px) */
const HANGS_CLEAR = 40;
/** how much of the underside's turf (groundPaint.ts drawUnderside) is tucked up under the soil's edge (world units) */
const UNDER_HIDE = 4;
/** how far up from the underside its shade reaches (world units) */
const UNDER_SHADE = 50;
/** the underside's line at x for a bank whose bottom is `foot` (world-anchored, so two touching banks' undersides meet with no step) */
/** how far up into an open end's face the underside rounds on bank p (less on a short bank) */
const underRoom = (p: Platform) => Math.max(4, Math.min(UNDER_CORNER, (p.height - 6) / 3));
const underY = (x: number, foot: number) => foot - UNDER_WOB * (0.5 + 0.28 * Math.sin(x / 47 + 1.3) + 0.14 * Math.sin(x / 19 + 4.1) + 0.08 * Math.sin(x / 7.3 + 2.2));

/**
 * How far back the rock faces of a narrow bank open on both sides may stand from its ends (undefined: as far as painted). A painted face curves
 * back in by 53 on its way down and the soil under it carries on from there, so on a bank 124 wide the two came within 18 of each other: a
 * thin twisted ribbon under a block of rock (5-4 x 6840, 5-9's two). Held, the bank is one pillar, some two thirds of its own width or more
 * all the way down; from 130 wide the hold is let go, and it is gone at PILLAR_WIDE. GAPS_MENDED's worlds only.
 */
const PILLAR_WIDE = 240;
/** in open water: a bank this wide keeps over half its top at any depth with its faces as painted; and the most a held one's face stands back */
const WATER_BANK = 320, PILLAR_BACK = 34;
let openWater = false;
/** a slim pillar of open water that hangs, open on both sides, is a ROOT: from `from` px over its foot at the most (a share of its height on a short one) it grows thin to a tip `past` px
 *  under it. It ended in a round stub in the open water (6-7's roots; READ-1 and the lead, 12-23). Up to `wide` px wide and from `tall` px tall. */
const ROOT_TIP = { wide: 100, tall: 160, from: 64, share: 0.4, past: 36 } as const;
function rootTip(w: number, p: Platform, open: BankOpen): number | undefined {
  if (!standsInWater() || !open.underside || standsOnThin(p) || p.width > ROOT_TIP.wide || p.height < ROOT_TIP.tall || pillarHold(w, p, open) === undefined) return undefined;
  return Math.min(ROOT_TIP.from, p.height * ROOT_TIP.share);
}
/** the stage starting lays open water (GeneratedStage.openWater): its narrow banks stand in deep water, whatever hour it has or none (engine.ts) */
export function setOpenWaterBanks(on: boolean, platforms: readonly Platform[] = []): void { openWater = on; thinFloors = on ? platforms.filter((p) => p.type === 'solid' && p.height < 50) : []; }
/** the thin floors of that stage (a channel's planks): what comes down onto one stands on it. They are no banks, so `bankOpen` never sees them */
let thinFloors: readonly Platform[] = [];
const standsOnThin = (p: Platform): boolean => thinFloors.some((q) => Math.abs(q.y - p.y - p.height) < 6 && q.x < p.x + p.width / 2 && q.x + q.width > p.x + p.width / 2);
/** most banks stand alone in open water here: they are held as pillars (pillarHold) */
const standsInWater = (): boolean => openWater || !!skyHour();
export function pillarHold(w: number, p: Platform, open: { left: boolean; right: boolean; bare?: boolean }): number | undefined {
  // (a stage of open water, or in an hour of its own, where most banks stand alone in it: held at every width whose two faces would take half of it, and
  //  closer, ENG-W6A)
  if (standsInWater() && open.left && open.right && !open.bare) return p.width < WATER_BANK ? Math.max(4, Math.min(PILLAR_BACK, Math.round(0.12 * p.width))) : undefined;
  if (!GAPS_MENDED.has(w) || !open.left || !open.right || open.bare || p.width >= PILLAR_WIDE) return undefined;
  return Math.max(4, Math.round((0.12 * p.width) / Math.min(1, (PILLAR_WIDE - p.width) / (PILLAR_WIDE - 130))));
}

/**
 * How far in from bank p's open end its rock may go over into the earth (drawEnd's `room`; undefined: as painted, no soft side). A pillar's two
 * rocks meet and stay as they are, but over a low step on its other side the bank is earth all the way across. GAPS_MENDED's worlds only.
 */
function endRoom(w: number, p: Platform, open: BankOpen, right: boolean, hold: number | undefined): number | undefined {
  const other = right ? open.leftStep : open.rightStep;
  if (!GAPS_MENDED.has(w) || !(hold === undefined || (other !== undefined && other - p.y < SOFT_STEP))) return undefined;
  return (right ? open.left : open.right) ? Infinity : p.width;
}
/** the soft sides of a stage's bank ends made ahead, under its title card (stageReady.ts): up to 4 ms a kind, some 30 in 5-1 */
export function warmEnds(platforms: readonly Platform[]) {
  if (!GAPS_MENDED.has(kitWorld) || !protoArtReady() || !warmGround(kitWorld)) return;
  const banks = platforms.filter((p) => (p.height >= 50 || p.soil) && bankPainted(p));
  for (const p of banks) {
    const open = bankOpen(p, banks)?.open;
    if (!open || open.bare) continue;
    for (const right of [false, true]) {
      if (!(right ? open.right : open.left)) continue;
      const hold = pillarHold(kitWorld, p, open), room = endRoom(kitWorld, p, open, right, hold), step = right ? open.rightStep : open.leftStep;
      if (room !== undefined) warmEnd(kitWorld, right ? p.x + p.width : p.x, room, step !== undefined && step - p.y < SHORT_STEP ? step - p.y : Infinity, hold);
    }
  }
}

/** does one of the stage's rocks hang so that its side is seen in columns (openRock.ts hangSide)? Asked once, as a stage starts */
export const hangsInColumns = (platforms: readonly Platform[]): boolean => { if (!openRock()) return false; const B = groundBanks(platforms); return B.some((p) => { if (p.height < HANGS) return false; const how = bankOpen(p, B); return !!how && !!soilOutline(kitWorld, p, how.open, p.y + p.height + 2000).sides; }); };
/**
 * The outline drawBankArt cuts a bank's soil to, as one closed path (its top under the lip, each side, its bottom), and the soil's x range.
 * The soil runs down to `viewBottom` (out of sight), or, with `open.underside`, stops at the bank's own bottom: there the sides stop where
 * the underside meets them (an open end's face rounding into it) and the underside runs between them with a soft wobble (R-165.441).
 * Exported, as the regions the paint gate reads (groundSoil): the soil a gate judges is the soil drawn.
 */
export function soilOutline(w: number, p: Platform, open: BankOpen, viewBottom: number): {
  pts: Array<[number, number]>; x0: number; x1: number; bottom: number;
  /** (World 9) that line in broken columns: openRock.ts */
  stone?: ReturnType<typeof brokenColumns>;
  /** ... and its open sides, in columns as well */
  sides?: HangSide[];
  /** with `open.underside`: where the underside runs, and its line */
  under?: { xl: number; xr: number; edge: (x: number) => number };
  /** a hung root (rootTip): where it begins to grow thin */
  thin?: number;
} {
  const foot = p.y + p.height;
  const bottom = open.underside ? foot : Math.max(foot, viewBottom);
  const soilTop = soilTopAt(w, p.y);
  // the outline of the bank's soil: straight down where it meets the next bank (a unit under it, so no hairline), the end's face where
  // it drops away
  // (a side that steps down to a lower bank: the end's face only down to that bank's top, then straight down under it, where the two
  // banks' soils are the one world-anchored texture and meet with no join)
  // (a closed side under a higher bank's undercut face: the soil runs on under it as far as the lip does, down to where that bank's own
  // soil runs straight down. The lip's band fades out onto the earth behind it, so with none there the notch showed the backdrop as a
  // square hole at the foot of every tall step, in every world: ENG-STEPFOOT)
  const side = (right: boolean): Array<[number, number]> => {
    const x = right ? p.x + p.width : p.x, d = right ? 1 : -1;
    if (!(right ? open.right : open.left)) {
      const run = (right ? open.underR : open.underL) ?? 0, to = right ? open.footR : open.footL;
      const own: Array<[number, number]> = [[x + d, soilTop], [x + d, bottom]], nook = right ? open.nookR : open.nookL;
      if (nook) {
        const line: Array<[number, number]> = [[x + d, soilTop]];
        for (const [a, b] of nook) if (open.underside && b === foot) { line.push([x + d, a - 4]); for (let y = a; y < foot + 1; y += 4) line.push([x - d * nookIn(y, a - 4, foot, x, true), y]); return line; } else { const y0 = a - UNDER_WOB, y1 = b - 16; line.push([x + d, y0]); for (let y = y0 + 4; y < y1; y += 4) line.push([x - d * nookIn(y, y0, y1, x), y]); line.push([x + d, y1]); }
        return [...line, [x + d, bottom]];
      }
      if (!run || to === undefined || to <= soilTop || to >= (open.underside ? foot - UNDER_CORNER : bottom)) return own;
      return [[x + d * run, soilTop], [x + d * run, to], [x + d, to], [x + d, bottom]];
    }
    const step = right ? open.rightStep : open.leftStep;
    const face = endFace(w, x, p.y, bottom, right, right ? p.x : p.x + p.width, pillarHold(w, p, open));
    if (step === undefined) return face;
    // (a short step, a plinth: the face stops at the lower bank's top; the full end's fade into the air left a see-through box)
    const cut = faceCut(p.y, step, lipGone(w));
    const pts = face.filter((q) => q[1] < cut);
    return [...pts, [pts.length ? pts[pts.length - 1][0] : x, cut], [x + d, cut], [x + d, bottom]];
  };
  let R = side(true);
  let L = side(false);
  const clampY = (pt: [number, number]): [number, number] => [pt[0], Math.max(soilTop, pt[1])];
  if (!open.underside) {
    const pts: Array<[number, number]> = [clampY(L[0]), ...R.map(clampY), [R[R.length - 1][0], bottom + 2], [L[L.length - 1][0], bottom + 2]];
    for (let i = L.length - 1; i >= 0; i--) pts.push(clampY(L[i]));
    return { pts, x0: Math.min(...L.map((q) => q[0])), x1: Math.max(...R.map((q) => q[0])), bottom };
  }
  // (the underside: each side down to where it meets it, an open end's face rounding into it UNDER_CORNER up, a closed side at its line)
  const tip = rootTip(w, p, open), room = tip ?? underRoom(p);
  const upTo = (pts: Array<[number, number]>, openSide: boolean): Array<[number, number]> => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const end = openSide ? foot - room : underY(x, foot);
      if (y < end) { out.push(pts[i]); continue; }
      const prev = out[out.length - 1];
      if (!prev) out.push([x, end]);
      else out.push([prev[0] + ((x - prev[0]) * (end - prev[1])) / (y - prev[1] || 1), end]);
      return out;
    }
    return out;
  };
  const ends = (nook?: ReadonlyArray<readonly [number, number]>) => !!nook && nook[nook.length - 1][1] === foot;
  R = upTo(R, open.right || ends(open.nookR)).map(clampY);
  L = upTo(L, open.left || ends(open.nookL)).map(clampY);
  const [xr, yr] = R[R.length - 1], [xl, yl] = L[L.length - 1];
  const dR = yr - underY(xr, foot), dL = yl - underY(xl, foot);
  // (a pillar's two corners each round over its own half, as one round foot: over UNDER_ROUND both lifted its middle, a notch with a horn
  //  either side, 5-9 x 1720)
  // (one that stands on a channel's planks goes down to them, and a hand in behind their edge)
  if (standsInWater() && standsOnThin(p) && open.left && open.right) {
    const low = foot + 3, all: Array<[number, number]> = [L[0], ...R, [xr + 3, low], [xl - 3, low]];
    for (let i = L.length - 1; i >= 0; i--) all.push(L[i]);
    return { pts: all, x0: Math.min(...all.map((q) => q[0])), x1: Math.max(...all.map((q) => q[0])), bottom: low, under: { xl, xr, edge: () => low }, thin: foot - room };
  }
  const slim = pillarHold(w, p, open) !== undefined, round = slim ? Math.min(UNDER_ROUND, Math.max(4, (xr - xl) / 2)) : UNDER_ROUND;
  const ease = (t: number) => (t >= 1 ? 0 : slim ? 1 - Math.sqrt(1 - (1 - Math.max(0, t)) ** 2) : 0.5 + 0.5 * Math.cos(Math.PI * t));
  const edge = (x: number) => Math.max(soilTop + 4, underY(x, foot) + dR * ease((xr - x) / round) + dL * ease((x - xl) / round));
  // (a root hanging in the water grows thin to its tip, a little to one side, and the tip hangs on under the wood he meets)
  if (tip !== undefined) {
    // (its middle goes on swaying as it did, then bends off; it keeps its body a good way down, with a knot or two, and is thin only near the end)
    const mid = (xl + xr) / 2, half = (xr - xl) / 2, y0 = (yl + yr) / 2, low = foot + ROOT_TIP.past, way = Math.sin(p.x * 0.37) < 0 ? -1 : 1;
    const at = (u: number, side: -1 | 1): [number, number] => [mid + way * (half * 0.75 * u ** 1.7 - 4 * Math.sin(u * 5)) + side * (half * (1 - u) ** 0.62 * (1 + 0.09 * Math.sin(u * 11 + side + p.x)) + 1.5 * (1 - u)), y0 + (low - y0) * u];
    const line: Array<[number, number]> = [];
    for (let n = 1; n < 28; n++) line.push(at(n / 28, 1));
    for (let n = 28; n > 0; n--) line.push(at(n / 28, -1));
    const point = (x: number) => { const u = Math.max(0, 1 - Math.abs(x - mid) / Math.max(1, half)); return y0 + (low - y0) * u ** 1.4; };
    const all: Array<[number, number]> = [L[0], ...R, ...line];
    for (let i = L.length - 1; i >= 0; i--) all.push(L[i]);
    return { pts: all, x0: Math.min(...all.map((q) => q[0])), x1: Math.max(...all.map((q) => q[0])), bottom: low, under: { xl, xr, edge: point }, thin: foot - tip };
  }
  // (World 9's open rock ends in broken columns: openRock.ts)
  if (openRock() && !slim && p.height >= HANGS && open.left && open.right) {
    const way = Math.floor(p.x / 10) & 1, sides = [hangSide(p.x, 1, soilTop, foot, way), hangSide(p.x + p.width, -1, soilTop, foot, way + 1)], [a, b] = sides;
    const stone = brokenColumns(a.to, b.to, (x) => underY(x, foot)), line = [...a.line, ...stone.line, ...b.line.slice().reverse()];
    return { pts: [...b.line, ...stone.line.slice().reverse(), ...a.line.slice().reverse()], x0: p.x, x1: p.x + p.width, bottom, under: { xl: a.to, xr: b.to, edge: (x) => underY(x, foot) }, stone: { line, seams: stone.seams }, sides };
  }
  if (openRock() && !slim) {
    // (the columns end where the two sides are a little over them, and each side goes straight down to its last column: they ended at the block's full width, and where a side had drawn in, the corner stood out as a spur)
    const near = (side: ReadonlyArray<[number, number]>, x: number) => side.filter((q) => q[1] < edge(x) - 44), Ln = near(L, xl), Rn = near(R, xr), x0 = Ln.length > 1 ? Ln[Ln.length - 1][0] : xl, x1 = Rn.length > 1 ? Rn[Rn.length - 1][0] : xr;
    const stone = brokenColumns(x0, x1, edge), all: Array<[number, number]> = [L[0], ...(Rn.length > 1 ? Rn : R.filter((q) => q[1] < stone.line[stone.line.length - 1][1])), ...stone.line.slice().reverse()], left = Ln.length > 1 ? Ln : L.filter((q) => q[1] < stone.line[0][1]);
    for (let i = left.length - 1; i >= 0; i--) all.push(left[i]);
    return { pts: all, x0: Math.min(...L.map((q) => q[0])), x1: Math.max(...R.map((q) => q[0])), bottom, under: { xl, xr, edge }, stone };
  }
  const under: Array<[number, number]> = [];
  for (let x = xr - (slim ? 1 : 4); x > xl + (slim ? 0.5 : 2); x -= slim ? 1.5 : 4) under.push([x, edge(x)]);
  const pts: Array<[number, number]> = [L[0], ...R, ...under];
  for (let i = L.length - 1; i >= 0; i--) pts.push(L[i]);
  return { pts, x0: Math.min(...L.map((q) => q[0])), x1: Math.max(...R.map((q) => q[0])), bottom, under: { xl, xr, edge } };
}

/** whether (x, y) is inside a closed outline (even-odd, as the canvas fills it) */
export function insideOutline(pts: ReadonlyArray<[number, number]>, x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** how many whole units of b's top, or of the room for him over it (SOIL_ROOM), a soil outline covers (R-165.441) */
export function soilCover(pts: ReadonlyArray<[number, number]>, b: Platform, air?: (x: number, y: number) => boolean): number {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  if (y0 > b.y) return 0;
  let n = 0;
  for (let x = Math.max(x0, b.x) + 0.5; x < Math.min(x1, b.x + b.width); x += 1)
    if ([b.y - 1, b.y - SOIL_ROOM / 2, b.y - SOIL_ROOM + 1].some((y) => insideOutline(pts, x, y) && !air?.(x, y))) n++;
  return n;
}

const hangsMemo = new WeakMap<Platform, { sig: number; r: boolean }>();
/**
 * R-165.441: whether bank p's soil, run on down out of sight, would cover a lower bank's top or the room for him over it (more than where two
 * soils meet, SOIL_JOIN) with a gap of at least his height between them: open space under p down to a floor. drawGround paints the banks
 * lowest first, so that soil was painted over the floor: SHIPPED 1-4's summit bank stood as one dark column the whole height of the
 * climb, through the sky, cutting the start floor's lip, and 2-6's top bank erased a lower porch's lip. Such a bank's soil stops at its own
 * bottom over a painted underside. A tuck (a gap under his height: a pit's floor under its walls) is not open space and runs on as before.
 */
export function soilHangs(p: Platform, open: BankOpen, banks: readonly Platform[], sig = bankSig(banks)): boolean {
  const hit = hangsMemo.get(p);
  if (hit && hit.sig === sig) return hit.r;
  const foot = p.y + p.height;
  const under = banks.filter((q) => q !== p && q.y - foot >= SOIL_ROOM && Math.min(p.x + p.width + 2, q.x + q.width) - Math.max(p.x - 2, q.x) > SOIL_JOIN);
  let r = false;
  if (under.length) {
    const { pts } = soilOutline(kitWorld, p, { ...open, underside: false }, Math.max(...under.map((q) => q.y)) + 2);
    r = under.some((q) => soilCover(pts, q) > SOIL_JOIN);
  }
  hangsMemo.set(p, { sig, r });
  return r;
}

/** the broken columns' ink, as the soil's own: along their feet, and up between them, thinning out */
function inkColumns(ctx: CanvasRenderingContext2D, stone: ReturnType<typeof brokenColumns>): void {
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#121414'; ctx.lineWidth = 2.6; ctx.beginPath();
  stone.line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  for (const q of stone.seams) for (let k = 0; k < 4; k++) { ctx.globalAlpha = 0.85 - 0.2 * k; ctx.lineWidth = 2.2 - 0.35 * k; ctx.beginPath(); ctx.moveTo(q.x + 0.6 * k, q.y - (q.up * k) / 4); ctx.lineTo(q.x + 0.6 * (k + 1), q.y - (q.up * (k + 1)) / 4); ctx.stroke(); }
  ctx.restore();
}
/** where a soil's outline (soilOutline: down its right side, up its left) stands at a height, left and right */
function soilEnds(pts: ReadonlyArray<readonly [number, number]>): { left: (y: number) => number; right: (y: number) => number } {
  const k = pts.reduce((m, q, i) => (q[1] > pts[m][1] ? i : m), 0), R = pts.slice(1, k + 1), L = pts.slice(k + 1).reverse();
  const at = (line: ReadonlyArray<readonly [number, number]>) => (y: number): number => { const i = line.findIndex((q) => q[1] >= y); if (i <= 0) return line[i < 0 ? line.length - 1 : 0][0]; const [ax, ay] = line[i - 1], [bx, by] = line[i]; return ax + ((bx - ax) * (y - ay)) / (by - ay || 1); };
  return { left: at(L), right: at(R) };
}
/**
 * A bank of earth (hf-art-ground, 2026-10-29; polish report VI-8): the world's painted soil (groundPaint.ts) from the bank's top all the way
 * down, darkening with depth, the painted top lip along it, and where it drops away the painted bank end, its face carrying on down with a
 * wobble (never a ruler-straight cut). A moss floor (`moss`) is the World 1 kit's moss strip. `view`: only what is on screen.
 * (`open.underside`, R-165.441: open space under it down to a lower bank: the soil stops at its own bottom, shaded under it, the lip's
 * hanging roots under it, its ends faded into the soil above it)
 */
export function drawBankArt(
  ctx: CanvasRenderingContext2D, p: Platform, open: BankOpen, moss: boolean, viewBottom = 0, view?: { x0: number; x1: number; y0?: number },
  high?: { foot: number; runTop: number; left: boolean; right: boolean; underLeft?: boolean; underRight?: boolean },
): boolean {
  if (!protoArtReady()) return false;
  if (moss) {
    const { f } = frameOf('mossStrip');
    const th = 46, tw = (th * f.w) / f.h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x - (open.left ? 26 : 1), p.y - 30, p.width + (open.left ? 26 : 1) + (open.right ? 26 : 1), th + 40);
    ctx.clip();
    const { start, end } = stripSpan(Math.floor((p.x - (open.left ? 18 : 0)) / (tw - 2)) * (tw - 2), p.x + p.width + 18, tw, view?.x0, view?.x1);
    for (let x = start; x < end; x += tw - 2) blit(ctx, 'mossStrip', x, p.y - 14, tw, th);
    ctx.restore();
    return true;
  }
  const w = kitWorld;
  if (!warmGround(w)) return false;
  const soilTop = soilTopAt(w, p.y);
  const outline = soilOutline(w, p, open, viewBottom);
  const { bottom } = outline;
  // (its underside: the lip's own turf underside and roots along the soil's bottom edge, under the soil drawn next, whose edge covers where
  // it starts)
  const un = outline.under;
  if (un && outline.thin === undefined && !outline.stone) drawHungUnderside(ctx, w, [p.x, p.y, p.width, p.height, un.xl, un.xr].map(Math.round).join(','), un.xl, un.xr, un.edge, UNDER_HIDE);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...outline.pts[0]);
  for (let i = 1; i < outline.pts.length; i++) ctx.lineTo(...outline.pts[i]);
  ctx.closePath();
  ctx.clip();
  let { x0, x1 } = outline;
  if (view) {
    x0 = Math.max(x0, view.x0 - 20);
    x1 = Math.min(x1, view.x1 + 20);
  }
  // (its darkening with depth is the bank's own: from about where the middle of the view is when he stands on it to full dark where the
  // bottom of that view is, so the soil looks the same however the view is placed and can be painted once: groundChunks)
  // (`shadeFrom`: a hollow's hurt floor darkens from its lower lip's top, as its banks' soil does: from its own top it stood as a lighter
  // block under the thorns, the lead 11-12)
  const sy = open.shadeFrom ?? p.y;
  drawSoil(ctx, w, x0, x1, soilTop, bottom + 2, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, !outline.sides, groundDepth ?? undefined);
  // (its sides' columns stand before the stone, and take its shade with it)
  if (outline.sides) { for (const q of outline.sides) drawHangSide(ctx, w, q); shadeSoil(ctx, w, x0, x1, soilTop, bottom + 2, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, groundDepth ?? undefined); }
  // (World 7, inside the soil's outline: a bank other than a high ledge with Matt's painted roots and statues set into its soil,
  // w7FaceArt.ts)
  if (w === 7 && view && high === undefined) drawW7Face(ctx, p, bottom, view);
  // (Worlds 8-10: pieces painted into their own soil, set into the face: w810FaceArt.ts)
  if (w >= 8 && view) drawW810Face(ctx, w, p, bottom, view);
  // (its underside in shade, as under an overhang: from nothing UNDER_SHADE up to the world's deep tone at its edge)
  const deep = open.underside ? GROUND_FRAMES[w]?.deep : undefined;
  if (deep && typeof ctx.createLinearGradient === 'function') {
    const gr = ctx.createLinearGradient(0, bottom - UNDER_SHADE, 0, bottom);
    gr.addColorStop(0, `rgba(${deep[0]},${deep[1]},${deep[2]},0)`);
    gr.addColorStop(1, `rgba(${deep[0]},${deep[1]},${deep[2]},0.7)`);
    ctx.fillStyle = gr;
    ctx.fillRect(x0, bottom - UNDER_SHADE, x1 - x0, UNDER_SHADE + 2);
  }
  ctx.restore();
  if (outline.stone) inkColumns(ctx, outline.stone);
  // (a World 7 high ledge is faced with the old temple's carved wall to its own edge, w7TempleArt.ts; the painted end then wraps its
  // soil round the wall's corner, over the stone, where the soil's outline slopes back in: inside that outline the corner showed the
  // backdrop through, the lead's QA 2026-10-29)
  if (w === 7 && view && high !== undefined && !drawW7TempleWall(ctx, p, bottom, view, high.foot, viewBottom, high.runTop, high, { bottom: sy + DEPTH_BELOW * depthView, top: sy - DEPTH_ABOVE * depthView, depthAt: groundDepth ?? undefined }, soilEnds(outline.pts))) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.width, bottom - p.y);
    ctx.clip();
    drawW7Face(ctx, p, bottom, view);
    ctx.restore();
  }
  // the top lip, under the end pieces' own lip corners (`bare`: a pit's low step, too narrow for the end pieces, which are wider than it
  // and see-through below their rims: its soil keeps the end's wobbling face and the lip runs to its ends)
  // (`lipless`: a hollow's hurt floor, the bottom of a hole: its grass lip stood under the thorns as a lit slab with a straight foot,
  // the lead 11-12. Its soil runs on under the hollow's rounded floor, w1Pits.ts)
  // (`underL`/`underR`: a higher bank stands on that side, and the lip runs that far on under it, drawn before it: its soil covers the
  // lip, all but where its end face curves back in above the floor, which showed the backdrop as a box with a straight side, W1C 11-12)
  const la = open.left && !open.bare ? p.x + 30 : p.x - 1 - (open.underL ?? 0);
  const lb = open.right && !open.bare ? p.x + p.width - 30 : p.x + p.width + 1 + (open.underR ?? 0);
  if (!open.lipless) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(la, p.y - 120, lb - la, 260);
    ctx.clip();
    drawLip(ctx, w, la, lb, p.y, view, openRock() && !open.bare ? { left: !!open.left, right: !!open.right } : undefined);
    // (its band takes the soil's darkening, so the band's straight bottom does not stand lighter than the soil under it: shadeLip)
    shadeLip(ctx, w, view ? Math.max(la, view.x0 - 20) : la, view ? Math.min(lb, view.x1 + 20) : lb, p.y, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, groundDepth ?? undefined);
    ctx.restore();
  }
  const end = (right: boolean, step?: number) => {
    const x = right ? p.x + p.width : p.x;
    // (only an end on screen: a long bank's far end is thousands of units off)
    if (view && (x < view.x0 - 260 || x > view.x1 + 260)) return;
    const short = step !== undefined && step - p.y < SHORT_STEP;
    // (the rock darkened with depth as this bank's soil is: drawSoil's view above, the ground's line where there is one)
    const depth: [number, number] = groundDepth ? groundDepth(x) : [sy - DEPTH_ABOVE * depthView, sy + DEPTH_BELOW * depthView];
    const cut = step === undefined ? undefined : short ? step : step + 26;
    // (over an underside the rock fades into the soil by where the face rounds into it: the piece runs 300 down, and is not cut to the
    // soil's outline, so below that it hung in the air)
    const lift = open.underside ? outline.thin ?? outline.bottom - underRoom(p) : undefined;
    // (GAPS_MENDED: on a bank shorter than the piece, each end's turf keeps to its own half; the rock under it, close along its face, is
    //  whole: cut too, it left a straight edge down the bank's middle; and under a low step on its other side, whose piece stops there,
    //  it takes the bank's whole width, or the soil showed between them as a thin line)
    const own = (GAPS_MENDED.has(w) || standsInWater()) && open.left && open.right && p.width < endPieceIn(w, x), hold = pillarHold(w, p, open);
    // (and a wide bank's rock goes over into the earth in clods, on a bank against a higher one no further in than its own back)
    const room = endRoom(w, p, open, right, hold);
    if (own) {
      ctx.save();
      ctx.beginPath();
      // (each its own half, as far down as the other's rock goes; under a step on the other side, the bank's whole width, and once that
      //  step's soil is beside it, all of it)
      const past = right ? open.leftStep : open.rightStep, full = past === undefined ? Infinity : past + 26;
      const m = past === undefined ? p.y + 400 : past - p.y < SHORT_STEP ? past : past - 20;
      // (outward only as far as the turf and its jelly go, 56 at the most; the roots under it go further)
      const turf = Math.min(m, p.y + END_TURF);
      ctx.rect(right ? p.x + p.width / 2 : p.x - 56, p.y - 200, p.width / 2 + 56, turf - p.y + 200);
      ctx.rect(right ? p.x + p.width / 2 : p.x - 300, turf, p.width / 2 + 300, m - turf);
      if (past !== undefined) {
        const low = Math.max(m, p.y + END_TURF);
        ctx.rect(right ? p.x : p.x - 56, m, p.width + 56, low - m);
        ctx.rect(right ? p.x : p.x - 300, low, p.width + 300, Math.max(0, full - low));
        ctx.rect(p.x - 300, full, p.width + 600, 700);
      }
      ctx.clip();
    }
    if (lift !== undefined && (cut === undefined || cut > lift)) {
      // (open rock: what stands out past the soil's side breaks off over the underside; it faded out there in the open air)
      const un = outline.stone && outline.under, d = right ? 1 : -1, xe = un ? (right ? un.xr : un.xl) : 0, up = lift - 50;
      if (un) { ctx.save(); ctx.beginPath(); ctx.moveTo(xe - d * 400, p.y - 200); ctx.lineTo(xe + d * 200, p.y - 200); ctx.lineTo(xe + d * 200, up - 60); ctx.lineTo(xe + d * 30, up - 22); ctx.lineTo(xe - d * 1, up); ctx.lineTo(xe - d * 1, lift + 60); ctx.lineTo(xe - d * 400, lift + 60); ctx.closePath(); ctx.clip(); }
      drawEnd(ctx, w, x, p.y, right, lift, Math.min(46, (lift - p.y) / 2), depth, hold, room);
      if (un) ctx.restore();
    }
    // (a pillar's rock goes out into its soil slowly: it stopped as a block)
    else drawEnd(ctx, w, x, p.y, right, cut ?? (hold === undefined ? undefined : p.y + 246), short ? 0 : cut === undefined && hold !== undefined ? 95 : undefined, depth, hold, room);
    if (own) ctx.restore();
  };
  if (open.bare) return true;
  // (under the end pieces: their turf lies over it, and their rock's own soft side keeps clear of the wall)
  for (const right of [false, true]) {
    if (!(right ? open.wallR : open.wallL)) continue;
    earthBack(ctx, w, right ? p.x + p.width : p.x, right ? -1 : 1, p.y, (right ? open.left : open.right) ? p.width * 0.45 : p.width / 2, sy + DEPTH_BELOW * depthView, sy - DEPTH_ABOVE * depthView, groundDepth ?? undefined);
  }
  if (open.right) end(true, open.rightStep);
  if (open.left) end(false, open.leftStep);
  // (a World 7 high ledge's corner over a drop: the lip rounds over it, the painted end cut just under the lip, over the soil wrap)
  if (high?.right && !open.right && (!view || (p.x + p.width > view.x0 - 260 && p.x + p.width < view.x1 + 260))) drawEnd(ctx, w, p.x + p.width, p.y, true, p.y + 46, 18);
  if (high?.left && !open.left && (!view || (p.x > view.x0 - 260 && p.x < view.x1 + 260))) drawEnd(ctx, w, p.x, p.y, false, p.y + 46, 18);
  return true;
}

/**
 * The face of a river bank behind a climb (2-6, the village dug into the bank): the world's painted soil across the view, shaded back so
 * the porches and posts in front stand out, with the grassy lip along its top. False until the sheets have loaded.
 */
/**
 * True when drawEarthWall will paint the whole view this frame: its sheets are in and the wall reaches past every edge of the view by
 * more than `slack` (the world's shake and snap, in world units, which move the wall against the screen). Its soil is opaque, so
 * nothing drawn before it can show: the caller leaves the backdrop and the layers behind the wall undrawn (PERFORMANCE-RULES §8, the
 * overdraw on 2-6's climb, ENG-26r). drawEarthWall draws from 10 units outside the view, so `slack` must stay under 10.
 */
export function earthWallCovers(wall: { x0: number; x1: number; top: number; bottom: number }, view: { x0: number; x1: number; y0: number; y1: number }, slack: number): boolean {
  if (!(slack < 10)) return false;
  if (wall.x0 > view.x0 - 10 || wall.x1 < view.x1 + 10 || wall.top > view.y0 - 10 || wall.bottom < view.y1 + 10) return false;
  return protoArtReady() && warmGround(kitWorld);
}

export function drawEarthWall(ctx: CanvasRenderingContext2D, wall: { x0: number; x1: number; top: number; bottom: number }, view: { x0: number; x1: number; y0: number; y1: number }): boolean {
  if (!protoArtReady() || !warmGround(kitWorld)) return false;
  const a = Math.max(wall.x0, view.x0 - 10), b = Math.min(wall.x1, view.x1 + 10);
  const top = Math.max(wall.top, view.y0 - 10), bottom = Math.min(wall.bottom, view.y1 + 10);
  if (b <= a || bottom <= top) return true;
  if (drawWallChunks(ctx, wall, view, a, b, top, bottom)) {
    if (wall.top >= view.y0 - 60 && wall.top <= view.y1 + 60) drawLip(ctx, kitWorld, a, b, wall.top, view);
    return true;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(a, top, b - a, bottom - top);
  ctx.clip();
  drawSoil(ctx, kitWorld, a, b, top, bottom, view.y1, view.y0);
  // set back: darker, so the climb in front reads clearly
  ctx.fillStyle = 'rgba(28, 18, 8, 0.36)';
  ctx.fillRect(a, top, b - a, bottom - top);
  ctx.restore();
  // the grassy lip where the bank meets the sky
  if (wall.top >= view.y0 - 60 && wall.top <= view.y1 + 60) drawLip(ctx, kitWorld, a, b, wall.top, view);
  return true;
}

/**
 * The bank face behind 2-6's climb, painted once into squares like the ground (drawGroundChunks): its soil, the blob darkening and the
 * set-back shade are all fixed to the world, so they are baked; only the darkening with depth follows the view, and is drawn live as one
 * gradient. It used to be four full-screen layers every frame (the soil, the blob field stretched ~46x, the gradient and the shade).
 * The set-back shade over the live darkening is folded into the gradient's colour: shade over (X darkened by g toward D) equals
 * (X shaded) darkened by g toward D * 0.64 + shade * 0.36, the same pixels.
 */
const WALL_SET_BACK: [number, number, number, number] = [28, 18, 8, 0.36];
let wallChunks: { key: string; tiles: Map<string, HTMLCanvasElement | null>; order: string[]; epoch: Map<string, number>; at: Map<string, number>; last: number } | null = null;
function drawWallChunks(
  ctx: CanvasRenderingContext2D, wall: { x0: number; x1: number; top: number; bottom: number }, view: { x0: number; x1: number; y0: number; y1: number },
  a: number, b: number, top: number, bottom: number,
): boolean {
  if (typeof document === 'undefined' || typeof ctx.getTransform !== 'function') return false;
  const m = ctx.getTransform();
  if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6 || !(m.a > 0) || Math.abs(m.a - m.d) > 1e-6) return false;
  const scale = m.a;
  const deep = GROUND_FRAMES[kitWorld]?.deep;
  if (!deep) return false;
  // (a sheet that arrived since is not in the key: the squares are painted again a few a frame, sheetsSince; nor is the scale, R-165.650:
  // each square keeps the scale it was painted at and is drawn scaled until the zoom holds, as the ground's, drawGroundChunks)
  const key = `${kitWorld}|${wall.x0},${wall.x1},${wall.top},${wall.bottom}|${skyHourKey()}`;
  if (!wallChunks || wallChunks.key !== key) {
    releaseWallChunks();
    wallChunks = { key, tiles: new Map(), order: [], epoch: new Map(), at: new Map(), last: scale };
  }
  const c = wallChunks;
  const held = Math.abs(scale - c.last) <= 1e-4 * scale;
  c.last = scale;
  const cx0 = Math.floor(a / CHUNK), cx1 = Math.floor((b - 1e-6) / CHUNK);
  const cy0 = Math.floor(top / CHUNK), cy1 = Math.floor((bottom - 1e-6) / CHUNK);
  let budget = CHUNK_BUDGET;
  let missing = false;
  const stale: string[] = [];
  for (let cy = cy0; cy <= cy1; cy++)
    for (let cx = cx0; cx <= cx1; cx++) {
      const k = cx + ',' + cy;
      if (c.tiles.has(k) && !canvasLost(c.tiles.get(k), 'bank square')) {
        if (c.tiles.get(k) && (c.epoch.get(k) !== sheetEpoch.n || (held && c.at.get(k) !== scale))) stale.push(k);
        continue;
      }
      if (budget-- <= 0) {
        missing = true;
        continue;
      }
      if (!c.tiles.has(k)) c.order.push(k);
      c.tiles.set(k, paintWallTile(wall, cx, cy, scale));
      c.epoch.set(k, sheetEpoch.n);
      c.at.set(k, scale);
    }
  budget = sheetsSince(c, stale, budget, (cx, cy) => paintWallTile(wall, cx, cy, scale), scale);
  const side = Math.ceil((CHUNK + 2 * CHUNK_PAD) * scale);
  const keep = Math.max(8, Math.floor(CHUNK_BYTES / 2 / (side * side * 4)));
  for (let i = 0; i < c.order.length && c.order.length > keep; ) {
    const k = c.order[i];
    const [x, y] = k.split(',').map(Number);
    if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) {
      i++;
      continue;
    }
    freeTile(c.tiles.get(k));
    c.tiles.delete(k);
    c.epoch.delete(k);
    c.at.delete(k);
    c.order.splice(i, 1);
  }
  // (a square never painted yet: only those squares are drawn live this frame, clipped to them, the soil with its set-back shade as the
  // live wall always was; a square with a tile at any scale is never drawn live, R-165.650)
  if (missing) {
    ctx.save();
    ctx.beginPath();
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) if (!c.tiles.has(cx + ',' + cy)) ctx.rect(cx * CHUNK, cy * CHUNK, CHUNK, CHUNK);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(a, top, b - a, bottom - top);
    ctx.clip();
    drawSoil(ctx, kitWorld, a, b, top, bottom, view.y1, view.y0);
    ctx.fillStyle = 'rgba(28, 18, 8, 0.36)';
    ctx.fillRect(a, top, b - a, bottom - top);
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  if (missing) {
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) if (c.tiles.has(cx + ',' + cy)) ctx.rect(cx * CHUNK, cy * CHUNK, CHUNK, CHUNK);
    ctx.clip();
    ctx.beginPath();
  }
  ctx.rect(a, top, b - a, bottom - top);
  ctx.clip();
  for (let cy = cy0; cy <= cy1; cy++)
    for (let cx = cx0; cx <= cx1; cx++) {
      const k = cx + ',' + cy;
      const cv = c.tiles.get(k);
      if (!cv) continue;
      const s = c.at.get(k) ?? scale;
      ctx.drawImage(cv, CHUNK_PAD * s, CHUNK_PAD * s, CHUNK * s, CHUNK * s, cx * CHUNK, cy * CHUNK, CHUNK, CHUNK);
    }
  // the darkening with depth, by the view (drawSoil's, with the set-back shade folded into its colour)
  const [sr, sg, sb, sa] = WALL_SET_BACK;
  const col = `${Math.round(deep[0] * (1 - sa) + sr * sa)},${Math.round(deep[1] * (1 - sa) + sg * sa)},${Math.round(deep[2] * (1 - sa) + sb * sa)}`;
  const y0 = view.y0 + (view.y1 - view.y0) * 0.5;
  if (bottom > y0) {
    // (its span is the view's lower half: built once per view height at the origin and drawn translated to the view, gradCache.ts;
    // the context is saved above and restored below, so the translation ends with it)
    const h = view.y1 - y0;
    ctx.translate(0, y0);
    ctx.fillStyle = cachedLinearGradient(ctx, 0, 0, 0, h, [[0, `rgba(${col},0)`], [1, `rgba(${col},${DEPTH_DARK})`]]);
    const t = Math.max(top, y0);
    ctx.fillRect(a, t - y0, b - a, Math.min(bottom, view.y1) - t);
    if (bottom > view.y1) {
      ctx.fillStyle = `rgba(${col},${DEPTH_DARK})`;
      ctx.fillRect(a, h, b - a, bottom - view.y1);
    }
  }
  ctx.restore();
  return true;
}

function paintWallTile(wall: { x0: number; x1: number; top: number; bottom: number }, cx: number, cy: number, scale: number): HTMLCanvasElement | null {
  const x = cx * CHUNK, y = cy * CHUNK;
  const a = Math.max(wall.x0, x - CHUNK_PAD), b = Math.min(wall.x1, x + CHUNK + CHUNK_PAD);
  const top = Math.max(wall.top, y - CHUNK_PAD), bottom = Math.min(wall.bottom, y + CHUNK + CHUNK_PAD);
  if (b <= a || bottom <= top) return null;
  const size = Math.ceil((CHUNK + 2 * CHUNK_PAD) * scale);
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.setTransform(scale, 0, 0, scale, -(x - CHUNK_PAD) * scale, -(y - CHUNK_PAD) * scale);
  g.beginPath();
  g.rect(a, top, b - a, bottom - top);
  g.clip();
  // (the soil and its blobs, with no darkening by depth: a view far below everything turns it off; it is drawn live over the squares)
  drawSoil(g, kitWorld, a, b, top, bottom, 1e9, 1e9);
  const [sr, sg, sb, sa] = WALL_SET_BACK;
  g.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${sa})`;
  g.fillRect(a, top, b - a, bottom - top);
  const hour = skyHour();
  if (hour) layHour(g, hour.earth, a, top, b - a, bottom - top, hour.pale);
  return cv;
}

function releaseWallChunks() {
  if (wallChunks) for (const cv of wallChunks.tiles.values()) freeTile(cv);
  wallChunks = null;
}

/** kits whose root wall has no moss on its top: it starts under the bank's own grass, or its bare bark stands over it as a strip (8-5's cliffs; ART-W6, 12-25) */
const BARE_WALL: ReadonlySet<number> = new Set([8]);
/** the face of the high canopy wall: the painted root wall, once, from its mossy lip down to the ground */
export function drawWallArt(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, w: number): boolean {
  if (!protoArtReady()) return false;
  blit(ctx, 'wall', x - 14, top - 14, w + 14, bottom - top + 30);
  return true;
}

/** a world with its own kit paints every thin ledge with its own piece (a drifting river log and a spring keep their own look) */
function thinKit(p: Platform): boolean {
  return p.height < 50 && !p.push && !p.lily && !p.art && !p.soil && p.type !== 'drift' && p.type !== 'bouncy';
}
/** which of the stage's platforms the painted props draw (the rest keep the drawn look) */
export function paintedPlatforms(platforms: Platform[]): Set<number> {
  const out = new Set<number>();
  for (const p of platforms) {
    // (a chase section is drawn only by its chase drawer, never painted as ground too: pieces/chasePiece.ts)
    if (p.chase) continue;
    // (a bough stage's ground is all the bough's, its thin steps too: the default pass draws none of it)
    if (groundLook === 'bough' && boughPiece(p)) out.add(p.id);
    else if (p.push) out.add(p.id);
    else if (p.height < 50 && (p.style === 'branch' || (ownKit() && thinKit(p)))) out.add(p.id);
    // (a piece's own block is its piece's to draw: 7-9's floors are 50 deep, and a boulder as wide as each lay behind them)
    else if ((p.height === 50 && p.style === 'moss_stone' && p.art !== 'kit') || p.art === 'rock') out.add(p.id);
    // (a hollow log: Matt's painted hollow log, w1NewArt.ts)
    else if (p.hollow) out.add(p.id);
    // (a cut World 1 piece: the art director's, w1CutArt.ts)
    else if (p.cut) out.add(p.id);
  }
  return out;
}

/**
 * A pit's inside in shadow: cool, from nothing at the banks' lips to darkest on its floor, darker toward its walls, and spilling 40 units
 * under each bank's face, where the end's undercut shows it as a soft contact shadow under the lip. Each stretch of the pit's surface
 * (its floor, a step standing on it) is shaded down to its own top and fades out just under it: the soil under the surface is the
 * banks' own soil, one piece with theirs.
 */
/**
 * gen2 World 1's dip pocket (ownLook: only w1Finish sets it, so no other stage draws differently): a narrow piece sunk between two higher
 * banks it touches. Drawn bare, its soil edge to edge under its lip: with end pieces, which are wider than it and see-through below
 * their rims, it read as a grey window in the soil (the lead, 11-06, Roll B x 3671)
 */
export const POCKET_W = 140;
/** how far past a pocket's ends its soil runs, under its lip */
const POCKET_SIDE = 40;
export function isPocket(p: Platform, banks: readonly Platform[]): boolean {
  if (!p.ownLook || p.width >= POCKET_W) return false;
  const side = (right: boolean) => banks.some((q) => q !== p && q.y < p.y - 20 && Math.abs(right ? q.x - (p.x + p.width) : q.x + q.width - p.x) < 4);
  return side(false) && side(true);
}

/**
 * The worlds whose gaps are mended: the shade in a gap's sides comes in and goes out softly (its three flat bands drew faint level lines
 * across the gap), and a narrow bank's two end pieces each keep to their own half (each is some 170 long: on a bank narrower than that
 * the far part of its turf hung in the air past the bank's other side), and a step set into a floor ends at it (floorThrough). World 5 alone for now: Worlds 6 to 10 join as they are rebuilt,
 * no live stage changes its look before (the lead, 12-22; both seen at 5-1 x 5220).
 */
export const GAPS_MENDED: ReadonlySet<number> = new Set([5]);
/** the walls' shadow down a gap from `top` to its surface `fl`, as [from, to, strength] rows: in over 60, whole, out over the last 90 */
export function shadeSteps(top: number, fl: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [], ease = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
  const inn = Math.min(60, (fl - top) * 0.4), off = Math.min(90, (fl - top) * 0.6);
  for (let y = top; y < fl; ) {
    const flat = y >= top + inn && y < fl - off, to = flat ? fl - off : Math.min(fl, y + 2);
    out.push([y, to, ease((y + 1 - top) / inn) * ease((fl - y - 1) / off)]);
    y = to;
  }
  return out;
}

/** whether a pit's opening has a stretch with no piece of ground under it, wide enough to fall through (px) */
export function openBeside(o: { x0: number; x1: number; pieces: ReadonlyArray<{ x: number; width: number }> }, least = 24): boolean {
  let at = o.x0;
  for (const p of [...o.pieces].sort((a, b) => a.x - b.x)) {
    if (p.x - at >= least) return true;
    at = Math.max(at, p.x + p.width);
  }
  return o.x1 - at >= least;
}

function pitShade(ctx: CanvasRenderingContext2D, o: { x0: number; x1: number; top: number; pieces: Platform[] }) {
  const SH = '12,18,32';
  const x0 = o.x0 - 40, x1 = o.x1 + 40;
  // the surface: each piece where no higher piece covers it
  const covered: Array<[number, number]> = [];
  const segs: Array<[number, number, number]> = [];
  for (const p of [...o.pieces].sort((a, b) => a.y - b.y)) {
    let parts: Array<[number, number]> = [[Math.max(x0, p.x), Math.min(x1, p.x + p.width)]];
    for (const [ca, cb] of covered) parts = parts.flatMap(([a, b]) => (cb <= a || ca >= b ? [[a, b]] : [[a, ca], [cb, b]].filter(([u, v]) => v - u > 1)) as Array<[number, number]>);
    for (const [a, b] of parts) if (b - a > 1) segs.push([a, b, p.y]);
    covered.push([p.x, p.x + p.width]);
  }
  // (the ends of the opening, beyond the pieces, take the nearest stretch's depth)
  segs.sort((a, b) => a[0] - b[0]);
  if (segs.length) {
    segs[0][0] = x0;
    segs[segs.length - 1][1] = x1;
  }
  ctx.save();
  for (const [a, b, fy] of segs) {
    const y1 = fy + 50;
    const g = ctx.createLinearGradient(0, o.top, 0, y1);
    g.addColorStop(0, `rgba(${SH},0)`);
    g.addColorStop((fy - o.top) / (y1 - o.top), `rgba(${SH},0.56)`);
    g.addColorStop(1, `rgba(${SH},0)`);
    ctx.fillStyle = g;
    // (feathered over its outer 40 units each side, under the banks' faces: a hard edge showed where a face curves in)
    for (let u = a; u < b; u += 5) {
      if (offSquare(u, o.top, u + 5, y1)) continue;
      const d = Math.min(u - x0, x1 - (u + 5));
      ctx.globalAlpha = Math.max(0, Math.min(1, (d + 2.5) / 40));
      ctx.fillRect(u, o.top, Math.min(5, b - u), y1 - o.top);
    }
  }
  ctx.globalAlpha = 1;
  // the walls' shadow, fading out toward the surface in three bands
  const fl = Math.min(...segs.map((q) => q[2]));
  const soft = GAPS_MENDED.has(kitWorld) || skinOn() /* (a level in its own colours, 8-9: a level line stood under the banks' tops where the shade began; the lead, 12-26) */ ? shadeSteps(o.top, fl) : null;
  const bands: Array<[number, number, number]> = [[o.top + 20, fl - 60, 1], [fl - 60, fl - 30, 0.6], [fl - 30, fl, 0.3]];
  for (const [a, b] of [[x0, o.x0 + 70], [x1, o.x1 - 70]] as const) {
    const h = ctx.createLinearGradient(a, 0, b, 0);
    h.addColorStop(0, `rgba(${SH},0)`);
    h.addColorStop(40 / 110, `rgba(${SH},0.4)`);
    h.addColorStop(1, `rgba(${SH},0)`);
    ctx.fillStyle = h;
    for (const [ya, yb, al] of soft ?? bands) {
      if (yb <= ya || offSquare(Math.min(a, b), ya, Math.max(a, b), yb)) continue;
      ctx.globalAlpha = al;
      ctx.fillRect(Math.min(a, b), ya, Math.abs(b - a), yb - ya);
    }
  }
  ctx.restore();
}

/**
 * The vine painted on this world's trunk piece, on its own: its olive strands kept, the trunk's stone and the outlines at its sides
 * taken out, cut once (per kit world) so it can climb the waterfall set's pillar instead (ProtoSceneState.pillars)
 */
const vines = new Map<number, HTMLCanvasElement | null>();

/**
 * THE ROCK CLIMB (ENG-42A P9, the lead's look 32): in these worlds a free-standing climb is a column of the painted cliff (the gorge face,
 * gorgeArt.ts 'face', the same picture as 4-1's face) with its sides in shade and a broken, uneven top, and the kit's vine over it. The
 * kit's own trunk there was a flat pale-blue box: it read as a placeholder and, level with a ledge, as more ledge (4-85, 4-86, 4-89, and
 * every generated World 4 stage's climbs). Until the face picture loads, the kit's trunk as before.
 */
const ROCK_CLIMBS = new Set([4]);
/** the column's broken top: its depth (px) under the climb's top, the points across it, and the side shade's width (a share) and depth */
export const ROCK_CLIMB = { cap: 46, teeth: 7, shade: 0.3, dark: 0.72, scale: 0.45, dim: 0.16, line: 2.2 } as const;
/* (`scale`: the face picture drawn at this share of its size, so a column 84 px wide crosses its cracks and slabs, not one smooth slab
 *  (at full size it read as a flat pale panel: ENG-42A's after stills, 4-85); `dim`: a shade over the whole column, so it sits back from
 *  the lit ledges; `line`: the rock's dark outline down both sides, the kit's own cartoon line) */
/** each column's broken top (by its strip of the face picture), baked once: the face picture cut to the jagged edge, shaded, outlined */
const rockCaps = new Map<string, HTMLCanvasElement | null>();
const rockHash = (n: number) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
/** the jagged top of a column `w` wide (shares across, depth under its top in px): never flat, its highest points under its sides' tops */
export function rockTop(w: number, seed: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const n = ROCK_CLIMB.teeth;
  for (let i = 0; i <= n; i++) {
    const h = rockHash(seed * 7 + i);
    // (the two sides lowest, then teeth and notches by turns between them: no two neighbours level, so no step of it is a floor)
    const d = i === 0 || i === n ? ROCK_CLIMB.cap - 3 - h * 3 : i % 2 ? 6 + h * 10 : 22 + h * 12;
    pts.push([(i / n) * w, Math.round(d * 10) / 10]);
  }
  return pts;
}
/** the side shade, one strip baked once a width (dark at both sides, clear in the middle) */
const rockShades = new Map<number, HTMLCanvasElement | null>();
function rockShade(w: number): HTMLCanvasElement | null {
  if (rockShades.has(w)) return rockShades.get(w)!;
  let cv: HTMLCanvasElement | null = null;
  if (typeof document !== 'undefined') {
    cv = document.createElement('canvas');
    cv.width = Math.round(w);
    cv.height = 4;
    const g = cv.getContext('2d');
    if (g) {
      const gr = g.createLinearGradient(0, 0, cv.width, 0);
      gr.addColorStop(0, `rgba(10,18,28,${ROCK_CLIMB.dark})`);
      gr.addColorStop(ROCK_CLIMB.shade, `rgba(10,18,28,${ROCK_CLIMB.dim})`);
      gr.addColorStop(1 - ROCK_CLIMB.shade, `rgba(10,18,28,${ROCK_CLIMB.dim})`);
      gr.addColorStop(1, `rgba(10,18,28,${ROCK_CLIMB.dark})`);
      g.fillStyle = gr;
      g.fillRect(0, 0, cv.width, cv.height);
      // (its outline down both sides)
      g.fillStyle = 'rgba(16,24,34,0.9)';
      g.fillRect(0, 0, ROCK_CLIMB.line, cv.height);
      g.fillRect(cv.width - ROCK_CLIMB.line, 0, ROCK_CLIMB.line, cv.height);
    } else cv = null;
  }
  rockShades.set(w, cv);
  return cv;
}
/** a strip of the face picture `w` wide (world px), from `sx` across it (world px of the face tile), drawn from y0 to y1 at x */
function faceStrip(ctx: CanvasRenderingContext2D, pic: HTMLImageElement, sx: number, x: number, y0: number, y1: number, w: number) {
  const T = { w: GORGE_ART.face.w * ROCK_CLIMB.scale, h: GORGE_ART.face.h * ROCK_CLIMB.scale };
  const kx = pic.naturalWidth / T.w, ky = pic.naturalHeight / T.h;
  for (let ty = Math.floor(y0 / T.h) * T.h; ty < y1; ty += T.h) {
    const a = Math.max(y0, ty), b = Math.min(y1, ty + T.h);
    if (b <= a) continue;
    ctx.drawImage(pic, sx * kx, (a - ty) * ky, w * kx, (b - a) * ky, x, a, w, b - a);
  }
}
/** the column's broken top, baked once a strip (null until the picture is in or with no canvas) */
function rockCap(pic: HTMLImageElement, sx: number, w: number, seed: number): HTMLCanvasElement | null {
  const key = `${sx}:${w}:${seed}`;
  if (rockCaps.has(key)) return rockCaps.get(key)!;
  if (typeof document === 'undefined') return null;
  const k = 2;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * k);
  cv.height = Math.round((ROCK_CLIMB.cap + 24) * k);
  const g = cv.getContext('2d');
  if (!g) return null;
  g.scale(k, k);
  faceStrip(g, pic, sx, 0, 0, ROCK_CLIMB.cap + 24, w);
  const sh = rockShade(w);
  if (sh) g.drawImage(sh, 0, 0, w, ROCK_CLIMB.cap + 24);
  const pts = rockTop(w, seed);
  // (cut to the broken edge, then its dark outline: the rock's own line, as the gorge's lips are drawn)
  g.globalCompositeOperation = 'destination-in';
  g.beginPath();
  g.moveTo(0, ROCK_CLIMB.cap + 24);
  for (const [x, y] of pts) g.lineTo(x, y);
  g.lineTo(w, ROCK_CLIMB.cap + 24);
  g.closePath();
  g.fill();
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(16,24,34,0.85)';
  g.lineWidth = 2.2;
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  rockCaps.set(key, cv);
  return cv;
}
/** a climb's rock column from `top` (its broken top's highest point) down to `bottom`, `w` wide about cx; false until the face is in.
 *  `flat`: its top carries a perch he stands on, so it is cut level there with the rock's line along it (teeth under his feet read as
 *  spikes: live 4-2's perches, ENG-42A's after stills) */
function drawRockColumn(ctx: CanvasRenderingContext2D, cx: number, w: number, top: number, bottom: number, flat = false): boolean {
  warmGorgeArt();
  const pic = gorgePic('face');
  if (!pic || bottom <= top) return false;
  const seed = Math.round(cx);
  const sx = Math.floor(rockHash(seed) * (GORGE_ART.face.w * ROCK_CLIMB.scale - w));
  if (flat) {
    const x = cx - w / 2;
    faceStrip(ctx, pic, sx, x, top, bottom, w);
    const sh = rockShade(w);
    if (sh) ctx.drawImage(sh, x, top, w, bottom - top);
    ctx.fillStyle = 'rgba(16,24,34,0.85)';
    ctx.fillRect(x, top, w, 2.2);
    return true;
  }
  const cap = rockCap(pic, sx, w, seed);
  if (!cap) return false;
  const x = cx - w / 2;
  faceStrip(ctx, pic, sx, x, top + ROCK_CLIMB.cap, bottom, w);
  const sh = rockShade(w);
  if (sh) ctx.drawImage(sh, x, top + ROCK_CLIMB.cap, w, bottom - top - ROCK_CLIMB.cap);
  ctx.drawImage(cap, x, top, w, ROCK_CLIMB.cap + 24);
  return true;
}
function trunkVine(): HTMLCanvasElement | null {
  if (vines.has(kitWorld)) return vines.get(kitWorld)!;
  const { img, f } = frameOf('trunk');
  let out: HTMLCanvasElement | null = null;
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas');
    cv.width = f.w;
    cv.height = f.h;
    const g = cv.getContext('2d', { willReadFrequently: true });
    if (g) {
      g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
      try {
        const d = g.getImageData(0, 0, f.w, f.h);
        const px = d.data;
        for (let i = 0; i < px.length; i += 4) {
          const x = (i / 4) % f.w;
          const r = px[i], gg = px[i + 1], b = px[i + 2];
          const olive = gg >= b && gg > 40;
          const dark = r + gg + b < 150;
          // (the vine's own outline is dark too: kept away from the column's two sides, where the stone's outline runs)
          const inside = x > f.w * 0.14 && x < f.w * 0.86;
          if (!(olive || (dark && inside))) px[i + 3] = 0;
        }
        g.putImageData(d, 0, 0);
        out = cv;
      } catch {
        out = null;
      }
    }
  }
  vines.set(kitWorld, out);
  return out;
}

export interface ProtoSceneState {
  /** World 5: the light a trunk at x stands in, a colour laid on its bark (w5LightLook.ts barkAt) */
  barkAt?: (x: number) => string | null;
  /** when each crumbling branch broke (game time) */
  brokeAt: Map<number, number>;
  /** game time each log last moved */
  movedAt: Map<number, number>;
  /** the climb trunks are the wet stone pillar of World 4's waterfall set with the trunk's own vine over it (4-3, by its falls) */
  pillars?: boolean;
  /** 4-1's PAINTED GORGE FACE boxes (pieces/gorgePiece.ts; GeneratedStage.gorge.faces): a climb standing on a face is its vine alone,
   *  on the painted rock, never the kit's stone pillar in front of it (it read as a flat pale slab on the face: ENG-41A, the lead's look 26) */
  faces?: ReadonlyArray<{ x0: number; x1: number; top: number; bottom: number }>;
}

/** the view height the soil's darkening is laid out for (world units; the engine sets it from the view: setDepthView) */
let depthView = 900;
/** where the view's middle and bottom fall above and below the walking line he stands on (cameraFollow.ts FRAME.feetAt 0.55) */
const DEPTH_ABOVE = 0.55;
const DEPTH_BELOW = 0.45;
export function setDepthView(vh: number) {
  if (vh > 0) depthView = vh;
}
/** how far either side of a spot the ground line takes in (world units): the darkening's line eases from one bank's top to the next over this */
const LINE_REACH = 240;
/**
 * The line the soil's darkening is laid out from along the ground (paintTile sets it while it paints a square): at each x, the tops of the banks
 * within LINE_REACH, each weighed by how much of that reach it covers, so the line eases across a pit or a step instead of jumping at a
 * bank's edge (a pit's floor darkened from its own, lower top was a lighter column between the banks: the W3 bands, 2026-10-30).
 * A hung bank (open space under it, R-165.441) is left out.
 */
let groundDepth: DepthAt | null = null;
export function groundLine(banks: Platform[], cs: readonly Ceiling[] = []): DepthAt {
  // (a hung bank, R-165.441, is not the ground: its top, 10,000 units over 1-4's start floor, pulled that floor's line up and its soil's
  // darkening stepped at LINE_REACH from the summit, a lighter block with a straight side under the start)
  const sig = bankSig(banks);
  const tops = banks.filter((q) => !q.soil && !bankOpen(q, banks, sig, cs)?.open.underside);
  const at = easedLine(tops);
  return (x) => {
    const y = at(x);
    return [y - DEPTH_ABOVE * depthView, y + DEPTH_BELOW * depthView];
  };
}
/** the tops within LINE_REACH of x, each weighed by how much of that reach it covers; past every top's reach, the nearest top (the line
 *  before R-165.487 eased it: the input easedLine eases, and the plant the gate tests rebuild the old line from) */
export function meanLine(tops: readonly Platform[], x: number): number {
  let sum = 0, wt = 0, near = Infinity, nearY = 0;
  for (const q of tops) {
    const o = Math.min(x + LINE_REACH, q.x + q.width) - Math.max(x - LINE_REACH, q.x);
    if (o > 0) {
      sum += q.y * o;
      wt += o;
    } else {
      const d = Math.max(q.x - x, x - q.x - q.width);
      if (d < near) { near = d; nearY = q.y; }
    }
  }
  return wt > 0 ? sum / wt : nearY;
}
/**
 * R-165.487: the most the line moves from one DEPTH_STRIP strip to the next (world units). The weighed mean alone moved 49-73 in one
 * strip where a bank starts with only a sliver of another top in reach (2-7's bank starts, a faint straight edge in the soil). The
 * lead's planted steps: 24 shows nothing, 32-48 faint, 64 plain; the line moves at most 24 a strip, one under it here because each
 * strip's view is rounded to a unit as it is drawn (groundPaint.ts depthRuns). Gate: tools/engine/paintFall.ts depthSteps.
 */
export const DEPTH_EASE = 23;
let eased: { key: string; at: (x: number) => number } | null = null;
/**
 * The mean line eased: read at every strip's middle over the tops' span, then held to DEPTH_EASE a strip from both sides (the mean of
 * the least line over it and the greatest under it that move no more than that: the same line wherever it already eases, a ramp
 * centred on a steep step), joined straight between strips. Built once per set of tops (the squares of one stage share it).
 */
function easedLine(tops: readonly Platform[]): (x: number) => number {
  const key = tops.map((q) => `${q.x},${q.y},${q.width}`).join(';');
  if (eased?.key === key) return eased.at;
  if (!tops.length) return () => meanLine(tops, 0);
  let lo = Infinity, hi = -Infinity;
  for (const q of tops) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); }
  const i0 = Math.floor((lo - LINE_REACH) / DEPTH_STRIP) - 1, n = Math.ceil((hi + LINE_REACH) / DEPTH_STRIP) + 2 - i0;
  const mid = (i: number) => (i0 + i) * DEPTH_STRIP + DEPTH_STRIP / 2;
  const up = new Float64Array(n), dn = new Float64Array(n);
  for (let i = 0; i < n; i++) up[i] = dn[i] = meanLine(tops, mid(i));
  for (let i = 1; i < n; i++) { up[i] = Math.max(up[i], up[i - 1] - DEPTH_EASE); dn[i] = Math.min(dn[i], dn[i - 1] + DEPTH_EASE); }
  for (let i = n - 2; i >= 0; i--) { up[i] = Math.max(up[i], up[i + 1] - DEPTH_EASE); dn[i] = Math.min(dn[i], dn[i + 1] + DEPTH_EASE); }
  const ys = up.map((u, i) => (u + dn[i]) / 2);
  const at = (x: number) => {
    const t = (x - DEPTH_STRIP / 2) / DEPTH_STRIP - i0;
    if (t <= 0) return ys[0];
    if (t >= n - 1) return ys[n - 1];
    const i = Math.floor(t);
    return ys[i] + (ys[i + 1] - ys[i]) * (t - i);
  };
  eased = { key, at };
  return at;
}

/** the openings of a stage's ground that are shaded as pits (`vis`: only the pieces it says) */
export function pitsOf(banks: readonly Platform[], cs: ReturnType<typeof groundCeilings>, vis: (p: Platform) => boolean = () => true): Map<string, { x0: number; x1: number; top: number; pieces: Platform[] }> {
  // the pits: a piece with a bank 60 or more higher on either side, close by. Their inside is shaded (pitShade) once the pieces in them
  // are drawn and before the banks either side, so a gap reads as a gap and not as more of the same lit soil
  const tall = banks.filter((q) => q.height >= 90 && !q.soil);
  const pits = new Map<string, { x0: number; x1: number; top: number; pieces: Platform[] }>();
  if (openRock()) return pits; // (in the sun: openRock.ts)
  for (const p of banks) {
    if (!vis(p)) continue;
    // (a hollow's hurt floor, gen2 pit 'hurt': its hole is painted whole by World 1's pit painter, w1Pits.ts. This shade's straight sides
    // stood under its thorns as a blue-grey box, the lead 11-12)
    if (p.pit === 'hurt') continue;
    if (p.bed) continue; // [ENG-W6TIDE] (the bed of an open water is no pit's floor: the shade lay across the clear water as a dark band)
    // (a piece of a stacked lower leg is no pit's floor between two banks of the leg over it)
    const near = cs.length && underCeiling(p, cs) ? tall.filter((q) => !ceilingsOver(q, cs).length) : tall;
    // (nor a floor a wall of earth hangs in the air over: 5-9's rooms stand over one another, and a floor 600 px up shaded a straight-sided box of the
    //  sky under it, 12-22; 6-4's pillar over the sea's bed did it too, 12-23; so did 7-3's gate, high over its court, DIRECT-61, 12-24. Worlds 5 and 7 and the stages in an hour
    //  of their own: the others' towers are unread)
    const walls = kitWorld === 5 || kitWorld === 7 || skyHour() ? near.filter((q) => q.y + q.height >= p.y - 40) : near;
    const L = walls.filter((q) => q.y <= p.y - 60 && q.x + q.width <= p.x + p.width + 2 && q.x + q.width >= p.x - 300).sort((a, b) => b.x + b.width - (a.x + a.width))[0];
    const R = walls.filter((q) => q.y <= p.y - 60 && q.x >= p.x - 2 && q.x <= p.x + p.width + 300).sort((a, b) => a.x - b.x)[0];
    if (!L || !R) continue;
    const x0 = L.x + L.width, x1 = R.x;
    if (x1 - x0 < 20 || x1 - x0 > 700) continue;
    const k = `${Math.round(x0)}|${Math.round(x1)}`;
    const o = pits.get(k);
    if (o) o.pieces.push(p);
    else pits.set(k, { x0, x1, top: Math.max(L.y, R.y), pieces: [p] });
  }
  // (a low pier standing in an open drop is no pit's floor: the shade, laid from lip to lip down to the pier's top, hung over the open air
  // beside it as a grey band with a dead level foot, 5-4 x 6900; the drop's own mist is its depth, w5GapMist.ts)
  if (GAPS_MENDED.has(kitWorld) || skyHour()) for (const [k, o] of pits) if (openBeside(o) || o.pieces.some((q) => q.lit)) pits.delete(k);
  return pits;
}
/**
 * The ground: the pits' shade and every bank of earth (its soil cut to its outline, its lip and its ends) that `view` takes in.
 * Nothing in it moves, so the frame draws it from groundChunks; this paints it.
 */
function drawGround(ctx: CanvasRenderingContext2D, platforms: Platform[], banks: Platform[], view: { x0: number; x1: number; y0?: number; y1?: number }) {
  const vis = (p: Platform) => p.x + p.width > view.x0 - 80 && p.x < view.x1 + 80;
  // (a leg the lay stacks under another: the upper leg's earth ends at a ceiling over it, groundStack.ts. None where no leg is stacked)
  const cs = groundCeilings(platforms, banks);
  const pits = pitsOf(banks, cs, vis);
  const shaded = new Set<string>();
  const shadeUpTo = (y: number) => {
    // (a pit the stage's drawn water fills is water, not a dark hollow: its shade stood over the creek as a see-through box with straight
    // sides, Matt's still, 11-05)
    for (const [k, o] of pits) if (!shaded.has(k) && o.top >= y - 2) { shaded.add(k); if (!waterAcross(o.x0, o.x1)) pitShade(ctx, o); }
  };
  // (the lowest first: a pit's floor and its step go under the banks either side, whose faces then cover their ends)
  const sig = bankSig(banks);
  for (const p of paintOrder(banks)) {
    if (!vis(p)) continue;
    shadeUpTo(p.y);
    // (none of its paint in this square: paintTile's own reach, 300 past its ends and 140 over its top, and on down out of sight)
    if (offSquare(p.x - 300, p.y - 140, p.x + p.width + 300, Infinity)) continue;
    const plain = bankOpen(p, banks, sig, cs);
    if (!plain) continue;
    // (a slope begins or ends at this bank: closed there, the slope's own ground runs on from it)
    const meets = (x: number, end: 0 | 1) => groundSlopes.some((q) => Math.abs(x - slopeSpan(q)[end]) < 2);
    const how = groundSlopes.length ? { ...plain, open: { ...plain.open, left: plain.open.left && !meets(p.x, 1), right: plain.open.right && !meets(p.x + p.width, 0) } } : plain;
    // (a bank a stacked leg runs under: all its paint is clipped clear of the air under the ceiling, its underside drawn on its soil)
    const over = cs.length ? ceilingsOver(p, cs) : [];
    if (over.length) {
      ctx.save();
      clipAbove(ctx, over, p.x - 400, p.x + p.width + 400, p.y - 400, Math.max(view.y1 ?? 0, ...over.map((c) => Math.max(...c.ys))) + 400);
    }
    // (a World 7 high ledge: its foot, the floor beside it, and whether no bank touches it at all)
    const high = kitWorld === 7 ? highLedge(p, banks) : undefined;
    // (World 7's high ledges are faced with the temple wall: no root wall beside it)
    if (how.isWall && !high) {
      const wallBottom = banks.find((q) => Math.abs(q.x + q.width - p.x) < 2)!.y + SOIL_TUCK;
      drawWallArt(ctx, p.x + (BARE_WALL.has(kitWorld) ? 14 : 0) /* [ENG-W5F] (its flared foot stood out past the cliff, a pale blue notch in the corner: READ-1, 12-25) */, p.y + (BARE_WALL.has(kitWorld) ? 34 : 0), wallBottom, 230);
    }
    // (every bank, moss floors too, is the painted ground: the moss strip is for the journal's small scenes)
    // (a World 7 high ledge's sides over a floor HIGH_LEDGE or more below: the soil wraps round the wall's corner there, w7TempleArt.ts)
    const drop = (side: 'l' | 'r') => {
      const q = banks.find((o) => o !== p && (side === 'l' ? Math.abs(o.x + o.width - p.x) < 2 : Math.abs(p.x + p.width - o.x) < 2));
      return !q || q.y - p.y >= HIGH_LEDGE;
    };
    const wall = high && { ...high, left: drop('l'), right: drop('r'), ...meetsHigher(p, banks) };
    // (one that stands on ground ends at its line)
    const on = wall ? groundUnder(p, banks) : undefined;
    if (on) { ctx.save(); ctx.beginPath(); standLine(p, on, wall!).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); }
    drawBankArt(ctx, p, how.open, false, view.y1 ?? 0, view, wall || undefined);
    if (on) ctx.restore();
    if (over.length) {
      ctx.restore();
      // (its underside AFTER the ceiling's clip, over its own x span only: the painted strip's edge on the line and its roots hanging
      // below it; drawn inside the soil's clip they were cut off at the line, the lead's ruling for ART-UNDER, ENG-GROUND-b)
      // (an end with no upper bank or upper river beside it is open to the air: the painted corner turns the underside up into its end
      // face there; of two banks ending together, the wider draws it)
      const open = (side: 'l' | 'r') => {
        const ex = side === 'l' ? p.x : p.x + p.width, out = side === 'l' ? ex - 4 : ex + 4;
        if (banks.some((q) => q !== p && (q.x <= out && q.x + q.width >= out ? ceilingsOver(q, cs).length > 0 : (side === 'l' ? q.x + q.width : q.x) === ex && q.width > p.width))) return false;
        return !stackRivers.some((r) => r.x0 <= out && r.x1 >= out && ceilingsOverSpan(r.x0, r.x1, r.surfaceY, cs).length > 0);
      };
      drawUnderside(ctx, kitWorld, p, over, view, { l: open('l'), r: open('r') });
    }
  }
  for (const q of groundSlopes) if (slopeSpan(q)[1] > view.x0 - 80 && slopeSpan(q)[0] < view.x1 + 80) drawSlopeGround(ctx, q, view);
  // (gen2 World 1's dip pockets, over the banks: painted soil edge to edge under their lip, so a pocket reads as a soil hollow, not a
  // grey window; isPocket needs ownLook, which only gen2 World 1 sets, so every other stage draws as before)
  // (painted here, into the ground's squares, its darkening laid from the ground line as its banks' is: drawn live over the squares,
  // laid from the view, it stood as a lighter box with straight sides between 1-1's earth pillars, and moved with the camera: R-165.129)
  for (const p of banks) {
    if (!vis(p) || !isPocket(p, banks)) continue;
    const bottom = Math.max(p.y + p.height, (view.y1 ?? 0) + 40);
    ctx.save();
    ctx.beginPath();
    // (under its lip the soil runs on under the banks' end faces either side, which curve in and left the backdrop showing below them)
    ctx.rect(p.x - 2, p.y + 6, p.width + 4, 14);
    ctx.rect(p.x - POCKET_SIDE, p.y + 20, p.width + 2 * POCKET_SIDE, bottom - p.y - 20);
    ctx.clip();
    drawSoil(ctx, kitWorld, p.x - POCKET_SIDE, p.x + p.width + POCKET_SIDE, p.y + 6, bottom, view.y1 ?? 0, view.y0, true, groundDepth ?? undefined);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x - 1, p.y - 120, p.width + 2, 260);
    ctx.clip();
    drawLip(ctx, kitWorld, p.x - 1, p.x + p.width + 1, p.y, view);
    shadeLip(ctx, kitWorld, Math.max(p.x - 1, view.x0 - 20), Math.min(p.x + p.width + 1, view.x1 + 20), p.y, view.y1 ?? 0, view.y0, groundDepth ?? undefined);
    ctx.restore();
  }
  // the floor's lip runs on under a short raised bank (stepFootLips), over the foot of its end pieces, cut clean at the floor's top
  for (const f of stepFootLips(banks)) {
    if (f.x1 < view.x0 - 80 || f.x0 > view.x1 + 80 || offSquare(f.x0 - 2, f.y - 120, f.x1 + 2, f.y + 140)) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(f.x0, f.y - 120, f.x1 - f.x0, 260);
    // (and 2 units on past each end from the floor's top down, where the lip is solid: the run's soil comes a unit out over each floor's
    // lip there, and a clip edge at the end alone left a dark hairline down the band)
    ctx.rect(f.x0 - 2, f.y - 1, f.x1 - f.x0 + 4, 141);
    ctx.clip();
    drawLip(ctx, kitWorld, f.x0 - 2, f.x1 + 2, f.y, view);
    shadeLip(ctx, kitWorld, Math.max(f.x0 - 2, view.x0 - 20), Math.min(f.x1 + 2, view.x1 + 20), f.y, f.y + DEPTH_BELOW * depthView, f.y - DEPTH_ABOVE * depthView, groundDepth ?? undefined);
    ctx.restore();
  }
  shadeUpTo(-Infinity);
}

/** the banks of earth drawGround paints (w1Pits.ts paintedBank) on a stage that is not a bough stage: drawProtoScene draws these, and the
 *  paint gate reads the same list (R-165.441, paintFall.ts soilOvers), so the soil it judges is the soil drawn */
/** the stacked legs' ceilings over the painted ground (groundStack.ts ceilingsFor, from the zones engine.ts sets at a stage's start):
 *  drawGround clips each bank's earth clear of the air under them, and the paint gate reads the same (tools/engine/paintFall.ts).
 *  None where no leg is stacked. */
export function groundCeilings(platforms: readonly Platform[], banks: readonly Platform[] = groundBanks(platforms)): Ceiling[] {
  return stackZones.length ? ceilingsFor(platforms, banks, bankSig(banks), stackZones, stackWaters) : [];
}

/**
 * THE GROUND'S COVER (ENG-47DRAW): the highest world y below which the painted ground's opaque soil spans the whole of [x0, x1], or
 * Infinity where it does not (a gap, a pit, water, a hung bank, a stage drawing its ground some other way). A bank's soil runs on down
 * out of sight (paintTile), so under a bank, from COVER.top under its top, nothing drawn before the ground can show: the backdrop band
 * (scenery.ts renderScenery: the strips, their feet, the mist and the lane's pool) stops there. Each bank counts inside its soil's own
 * outline (soilOutline, as drawBankArt clips it: an open end's face wobbles and curves), COVER.edge in from it. Left out: a stage with stacked legs (a
 * ceiling hangs banks over air), a bough stage, World 1's hurt pits and dip pockets, a bank drawGround does not paint itself, a broken one.
 * The banks are read once per platform list (no allocation per frame; only `broken` is read each frame).
 */
export const COVER = { top: 40, deep: 4000, edge: 8 } as const;
/** (the banks counted, one entry a band, in coverSpan's order) */
let coverFor: readonly Platform[] | null = null;
let coverLen = -1;
let coverBanks: Platform[] = [];
/** each counted bank's span: x0, x1, top (world units), in coverBanks' order */
let coverSpan: Float64Array = new Float64Array(0);
function coverBuild(platforms: readonly Platform[]) {
  coverFor = platforms;
  coverLen = platforms.length;
  coverBanks = [];
  const rows: number[] = [];
  if (groundLook !== 'bough' && !stackZones.length) {
    const banks = groundBanks(platforms);
    const sig = bankSig(banks);
    for (const p of banks) {
      if (p.pit === 'hurt' || isPocket(p, banks) || (kitWorld === 7 && highLedge(p, banks))) continue;
      const how = bankOpen(p, banks, sig);
      if (!how || how.open.underside) continue;
      // (the soil's own outline, as drawBankArt clips it (soilOutline: a closed side straight down, an open end its face, a step's face down
      //  to the lower bank's top and straight under it), read in bands: from COVER.top under the top, and from under each side's step;
      //  in each band the soil spans from its left side's furthest-in x to its right side's, at every depth in the band and below)
      const o = soilOutline(kitWorld, p, how.open, p.y + COVER.deep);
      const n = o.pts.length;
      const levels = [p.y + COVER.top];
      for (const st of [how.open.leftStep, how.open.rightStep]) if (st !== undefined) levels.push(faceCut(p.y, st, lipGone(kitWorld)) + COVER.edge);
      for (const L of levels) {
        let x0 = -Infinity, x1 = Infinity;
        for (let i = 0; i < n; i++) {
          const [x, y] = o.pts[i];
          // (a point in the band, or the one just above it on its side: the segment that crosses into the band)
          const next = o.pts[(i + 1) % n], prev = o.pts[(i - 1 + n) % n];
          if (!(y >= L || next[1] >= L || prev[1] >= L)) continue;
          if (x < p.x + p.width / 2) x0 = Math.max(x0, x);
          else x1 = Math.min(x1, x);
        }
        // (COVER.edge in from a face; a closed side is straight a unit past the end, under the next bank's, which does the same: the two
        //  soils overlap there by design, no edge between them)
        const a = x0 === p.x - 1 ? x0 : x0 + COVER.edge, b = x1 === p.x + p.width + 1 ? x1 : x1 - COVER.edge;
        if (b > a) { rows.push(a, b, L); coverBanks.push(p); }
      }
    }
  }
  coverSpan = Float64Array.from(rows);
}
/** (ENG-LIGHT) SOLID WATER covers as soil does: a water's painted body is drawn over the backdrop from its top to `foot`, solid (openWaterPiece.ts covers). Between two banks
 *  their soil and its water together hide all of it: a third of an upright view in World 6, drawn in full and then covered. World px, live: a tide moves its top */
export interface WaterCover { x0: number; x1: number; top: number; foot: number; /** (ENG-W6LEAF) it is painted over the floors too, not only over the backdrop (7-8's tower draws its own): a water never says so, floors stand in front of it */ floors?: true }
/** (ENG-W6LEAF) does one thing painted over the floors hide the whole view: then no ground and no ledge is painted under it for nobody */
export const hidesFloors = (covers: readonly WaterCover[], x: number, y: number, w: number, h: number): boolean => covers.some((q) => q.floors === true && q.top <= y && q.foot >= y + h && q.x0 <= x && q.x1 >= x + w);
/** how far down the view, x0..x1, soil and water together hide everything: soil spans in threes (x0, x1, top), `n` of them; Infinity: somewhere they do not */
export function coverLow(soil: ArrayLike<number>, n: number, gone: (i: number) => boolean, water: readonly WaterCover[], x0: number, x1: number, y1: number): number {
  const at = (x: number): number => {
    let best = Infinity, top = Infinity;
    for (let i = 0; i < n; i++) if (!gone(i) && soil[i * 3] <= x && soil[i * 3 + 1] > x && soil[i * 3 + 2] < best) best = soil[i * 3 + 2];
    // (water whose picture ends over the view's foot counts only where soil lies under it by then)
    for (const w of water) if (w.x0 <= x && w.x1 > x && w.top < top && (w.foot >= y1 || w.foot >= best)) top = w.top;
    return Math.min(best, top);
  };
  // (it changes only where a span starts or ends)
  let low = at(x0);
  for (let i = 0; i < n * 3 && low < Infinity; i++) if (i % 3 < 2 && soil[i] >= x0 && soil[i] < x1) low = Math.max(low, at(soil[i]));
  for (const w of water) if (low < Infinity) for (const x of [w.x0, w.x1]) if (x >= x0 && x < x1) low = Math.max(low, at(x));
  return low;
}
export function groundCoverTop(platforms: readonly Platform[], x0: number, x1: number, water: readonly WaterCover[] = [], y1 = Infinity): number {
  if (!protoArtReady() || !warmGround(kitWorld)) return Infinity;
  if (platforms !== coverFor || platforms.length !== coverLen) coverBuild(platforms);
  const n = coverBanks.length, S = coverSpan;
  if (water.length) return coverLow(S, n, (i) => !!coverBanks[i].broken, water, x0, x1, y1);
  // (the cover at x: the highest top of a counted bank over x; the row is the lowest of those across [x0, x1]. It changes only where a
  //  span starts or ends, so it is read at x0 and at each span's ends inside [x0, x1])
  let worst = -Infinity;
  for (let c = -1; c < 2 * n; c++) {
    const x = c < 0 ? x0 : S[(c >> 1) * 3 + (c & 1)];
    if (x < x0 || x >= x1 || (c >= 0 && coverBanks[c >> 1].broken)) continue;
    let best = Infinity;
    for (let i = 0; i < n; i++) if (!coverBanks[i].broken && S[i * 3] <= x && S[i * 3 + 1] > x && S[i * 3 + 2] < best) best = S[i * 3 + 2];
    if (best > worst) worst = best;
    if (worst === Infinity) return Infinity;
  }
  return worst;
}

export function groundBanks(platforms: readonly Platform[]): Platform[] {
  // (a bank narrower than Pokey: a sliver flush with the bank it continues is drawn as that bank's own end, one box; a post standing alone
  // is left to livePostArt.ts, drawn at the end of the scene: narrowBank.ts, R-165.440, the look follows the collider)
  return bankList(platforms, platforms.filter(paintedBank));
}

/** the order drawGround paints the banks in: the lowest first (a pit's floor and its step go under the banks either side, whose faces then
 *  cover their ends) */
export function paintOrder(banks: readonly Platform[]): Platform[] {
  return [...banks].sort((a, b) => b.y - a.y);
}

/**
 * How drawGround paints bank p among the banks: its sides (BankOpen) and whether it faces a yard as a wall; null where it is not painted
 * itself (a pit's wall under a bank's end is that bank's soil already).
 */
export function bankOpen(p: Platform, banks: readonly Platform[], sig = bankSig(banks), cs: readonly Ceiling[] = []): { open: BankOpen; isWall: boolean } | null {
  // (a pit's wall under a bank's end is that bank's soil already)
  if (p.soil && banks.some((q) => q !== p && !q.soil && Math.abs(q.y + q.height - p.y) < 3 && q.x <= p.x + 2 && q.x + q.width >= p.x + p.width - 2)) return null;
  // (a side is closed where the next bank meets it, or where a piece stands right on top of its end: a pit's floor runs on under the
  // walls, and its end pieces' lip corners showed through the banks' undercut faces above it)
  const touches = (side: 'l' | 'r') => {
    const ex = side === 'l' ? p.x : p.x + p.width;
    // (in a stage with an hour of its own, World 6: not by what hangs clear over it, its end in line with this one's. Closed, the band ran on past the end and stopped on a cut, half a stump with it: 6-4)
    return banks.some((q) => q !== p && !(skyHour() && q.y + q.height <= p.y - HANGS_CLEAR) && ((q.y <= p.y + 2 && (side === 'l' ? Math.abs(q.x + q.width - p.x) < 2 : Math.abs(p.x + p.width - q.x) < 2)) ||
      (q.y < p.y && q.y + q.height >= p.y - 4 && q.x <= ex + 1 && q.x + q.width >= ex - 1)));
  };
  // the high canopy: a wall face on the side that faces the yard
  // (a hollow's hurt floor, gen2 pit 'hurt', 150-170 down, is the floor of a pit, not a yard: the bank beside it keeps its painted face,
  // as the bank across the pit does; as a wall it stood as one straight cut line down the pit's side, EN-W's stills 11-11)
  // ([ENG-W6TIDE] nor in a stage with an hour of its own, World 6: its banks' left sides are torn earth as their right ones are; a high bank there stood in one ruler line)
  // (nor in World 9's open rock, openRock.ts: both its sides are torn)
  const wallish = !openRock() && !EARTH_FACED.has(kitWorld) && !skyHour() && banks.some((q) => q !== p && q.pit !== 'hurt' && !q.bed /* (a water's bed, ENG-SWIM: its bank has its own painted face) */ && Math.abs(q.x + q.width - p.x) < 2 && q.y - p.y > 150);
  // (a side whose neighbour is lower is a step down to it, not a drop)
  // (a low step standing on a pit's floor steps down to the floor it stands on, its end faded out into the floor's soil)
  const floor = p.soil ? banks.find((q) => q !== p && Math.abs(q.y - (p.y + p.height)) < 3 && q.x <= p.x + 2 && q.x + q.width >= p.x + p.width - 2)?.y : undefined;
  const lower = (side: 'l' | 'r') => {
    const step = stepDownTo(p, banks, side), under = GAPS_MENDED.has(kitWorld) ? floorThrough(p, banks, side) : undefined;
    return (step !== undefined && under !== undefined ? Math.min(step, under) : step ?? under) ?? floor;
  };
  // (a side over a hollow's hurt floor (gen2 pit 'hurt') is closed: its soil runs straight down to the floor, and the hollow's inside,
  // its torn lips and its thorn bed are drawn over it by World 1's pit painter, w1Pits.ts. Open, its end's face was cut back under the
  // end piece down to the floor and the pit showed a box-shaped cave there and a grey-green sliver, EN-W's Roughs 1-3, 11-11)
  const overHollow = (side: 'l' | 'r') => sideOverHollow(p, banks, side);
  const lips = p.pit === 'hurt' ? banks.filter((q) => q !== p && q.y < p.y && (Math.abs(q.x + q.width - p.x) < 2 || Math.abs(p.x + p.width - q.x) < 2)).map((q) => q.y) : [];
  const open: BankOpen = { left: !touches('l') && !wallish && !overHollow('l'), right: !touches('r') && !overHollow('r'), leftStep: lower('l'), rightStep: lower('r'), bare: !!p.soil || isPocket(p, banks), lipless: p.pit === 'hurt', shadeFrom: lips.length ? Math.max(...lips) : undefined, footL: underFoot(p, banks, false, sig, cs), footR: underFoot(p, banks, true, sig, cs) };
  if (GAPS_MENDED.has(kitWorld)) {
    if (!open.left && banks.some((q) => q !== p && q.y < p.y - 2 && Math.abs(q.x + q.width - p.x) < 2)) open.wallL = true;
    if (!open.right && banks.some((q) => q !== p && q.y < p.y - 2 && Math.abs(p.x + p.width - q.x) < 2)) open.wallR = true;
  }
  // (the lip runs further than LIP_UNDER only with earth behind it)
  open.underL = Math.min(lipUnder(p, banks, false), open.footL === undefined ? LIP_UNDER : Infinity);
  open.underR = Math.min(lipUnder(p, banks, true), open.footR === undefined ? LIP_UNDER : Infinity);
  // (R-165.441: open space under it down to a lower bank: its soil stops at its own bottom, over a painted underside)
  // (never a bank a stacked leg's ceiling runs under: its earth runs on down to the ceiling's line, where drawGround clips it and draws
  // the ceiling's own underside, groundStack.ts. Hung as well, its soil stopped at its own bottom over a second underside with the
  // backdrop between the two: 2-7's upper leg once the soil fix met the release's stacked legs, INT-R5d 11-25. The ceiling owns its end)
  if (!(cs.length && ceilingsOver(p, cs).length) && soilHangs(p, open, banks, sig)) open.underside = true;
  if (skyHour()) { if (!open.left) open.nookL = nooks(p, banks, 'l', !!open.underside); if (!open.right) open.nookR = nooks(p, banks, 'r', !!open.underside); }
  // (A HUNG BANK IS NO WALL, ENG-THORN 12-04: a wall's face runs from its lip down to its yard, so it needs earth all the way; a bank
  // whose soil stops at its own bottom over open space has none. Without this, on a way down (storeys stacked in one column of x) a
  // 90 px bank hanging in the shaft read as a wall over any bank, however many storeys below, whose end shared its x: on 3-1 a thorn
  // bank's root wall was drawn stretched 7,500 px down the shaft, a smear through every storey under it. Its left end is then an end
  // like its right: open unless a bank meets it or a hollow lies under it)
  const isWall = wallish && !open.underside;
  if (wallish && !isWall) open.left = !touches('l') && !overHollow('l');
  return { open, isWall };
}

/**
 * The ground's soil as drawGround paints it (R-165.441's gate reads it, tools/engine/paintFall.ts soilOvers): every painted bank's soil
 * outline in paint order, run on down to `deep` where it runs out of sight, then the dip pockets' soil, painted after every bank. Set the
 * stage's paint state first (kit world: the end faces are each world's own).
 */
export function groundSoil(banks: readonly Platform[], deep = Math.max(0, ...banks.map((q) => q.y + q.height)) + 100, cs: readonly Ceiling[] = []): Array<{ p: Platform; pts: Array<[number, number]> }> {
  const sig = bankSig(banks);
  const out: Array<{ p: Platform; pts: Array<[number, number]> }> = [];
  for (const p of paintOrder(banks)) {
    const how = bankOpen(p, banks, sig, cs);
    if (how) out.push({ p, pts: soilOutline(kitWorld, p, how.open, deep).pts });
  }
  // (a dip pocket's soil, edge to edge under its lip: drawGround's second pass)
  for (const p of banks) {
    if (!isPocket(p, banks)) continue;
    const a = p.x - POCKET_SIDE, b = p.x + p.width + POCKET_SIDE, t = p.y + 6, d = Math.max(p.y + p.height, deep);
    out.push({ p, pts: [[p.x - 2, t], [p.x + p.width + 2, t], [p.x + p.width + 2, p.y + 20], [b, p.y + 20], [b, d], [a, d], [a, p.y + 20], [p.x - 2, p.y + 20]] });
  }
  return out;
}

/** one bank's soil outline as drawGround paints it, run on down to `deep` (groundSoil's own row for it); null: it paints none */
export function bankSoil(p: Platform, banks: readonly Platform[], deep: number, cs: readonly Ceiling[] = []): Array<[number, number]> | null {
  const how = bankOpen(p, banks, bankSig(banks), cs);
  return how && soilOutline(kitWorld, p, how.open, deep).pts;
}

/** how far apart, or one in under the other, two banks' ends may be and still meet: a hand-laid floor runs 2 in under the banks beside it
 *  (5-9's jelly floor, 1538 under a bank ending at 1540). At "less than 2" the bank did not see it, and its undercut face ran on down
 *  beside the floor's straight side: a dark slit to the bottom of the view (ENG-STEPFOOT; the same at one foot of 4-5) */
export const STEP_MEET = 2.01;
/**
 * The top of the floor that runs on under p past its end on that side: a low step set into a floor laid right through under it (5-4, x 2130
 * on the pit floor 1700 to 2200). No bank ENDS there, so stepDownTo sees none, and the step's rock ran on down through the floor's soil
 * as a grey strip, 150 and more under the grass. GAPS_MENDED's worlds only (bankOpen); a floor past p's own bottom is not under it but far
 * below, with open space between.
 */
export function floorThrough(p: Platform, banks: readonly Platform[], side: 'l' | 'r'): number | undefined {
  const end = side === 'l' ? p.x : p.x + p.width;
  let y: number | undefined;
  for (const q of banks) if (q !== p && q.y > p.y + 2 && q.y <= p.y + p.height && q.x < end - STEP_MEET && q.x + q.width > end + STEP_MEET && (y === undefined || q.y < y)) y = q.y;
  // (never as a plinth's short step, cut clean at its neighbour's top: here the floor's soil goes on under the face, which fades into it)
  return y === undefined ? undefined : Math.max(y, p.y + SHORT_STEP);
}
/**
 * The top of the bank p's end steps down to on that side: of the lower banks that meet the end, the HIGHEST, the one that stands against
 * its face (R-165.344, FIX-TAB). The first one in the list was taken: where a step stands on the floor at a wall's foot (1-6's stair of
 * stones), that was the floor, so the wall's end face and its soil's cut-back ran down to the floor's top past the step, and the notch
 * between them was left to the floor's lip run under the wall: a grass tab hanging under the painted stone in front (100 in World 1).
 */
export function stepDownTo(p: Platform, banks: readonly Platform[], side: 'l' | 'r'): number | undefined {
  let y: number | undefined;
  for (const q of banks) {
    if (q === p || q.y <= p.y + 2 || Math.abs(side === 'l' ? q.x + q.width - p.x : p.x + p.width - q.x) > STEP_MEET) continue;
    if (y === undefined || q.y < y) y = q.y;
  }
  return y;
}
/** the worlds whose high banks keep their own painted earth end on the side over a yard, never the kit's root wall: World 5's wall picture is
 *  a beige trunk, the wrong wood beside its earth and cut straight at its foot (5-1, 5-4: the lead, 12-22) */
const EARTH_FACED: ReadonlySet<number> = new Set([5]);
/** where a bank's end face stops, stepping down from top to a lower bank at `step`: a short step (a plinth) at that bank's top, else
 *  24 under it, or where the floor's lip has faded out if that is lower (`lipGone`); below that the bank's soil runs straight down at its end (drawBankArt) */
export const faceCut = (top: number, step: number, lipGone = 24): number => (step - top < SHORT_STEP ? step : step + Math.max(24, lipGone));
/** how far under a floor's line world w's lip has faded wholly into the earth behind it (lipShadeRows): a face cut above that cut the
 *  floor's lip off in a straight line at the step's foot (Worlds 2, 7 and 10, whose band runs 33 to 45 down: ENG-STEPFOOT) */
const lipGone = (w: number): number => Math.ceil(lipShadeRows(w, 0)?.[2] ?? 24);

/** how far a floor's lip runs on under a higher bank beside it, at least (world units; further where that bank's face stands back further) */
export const LIP_UNDER = 60;
/** the higher bank whose end stands on floor p's end on that side, the lowest of them, whose face comes down to it (none: undefined, or p is a pit's step or a hollow's floor) */
function bankOver(p: Platform, banks: readonly Platform[], right: boolean): Platform | undefined {
  if (p.soil || p.pit === 'hurt') return undefined;
  let q: Platform | undefined;
  for (const o of banks) {
    if (o === p || o.soil || o.pit === 'hurt' || o.y >= p.y - 2 || Math.abs(right ? o.x - (p.x + p.width) : o.x + o.width - p.x) > STEP_MEET) continue;
    if (!q || o.y > q.y) q = o;
  }
  return q;
}
/** the furthest in from its end that bank q's painted face stands between two heights (endFace, as soilOutline cuts the soil to it) */
function faceBack(q: Platform, right: boolean, y0: number, y1: number, hold?: number): number {
  const x = right ? q.x + q.width : q.x, pts = endFace(kitWorld, x, q.y, y1 + 40, right, right ? q.x : q.x + q.width, hold);
  let back = 0;
  for (let i = 0; i < pts.length; i++) {
    // (a point between the two, or the one next past either: the face's lines run on to it)
    if ((pts[i + 1]?.[1] ?? Infinity) < y0 || (pts[i - 1]?.[1] ?? -Infinity) > y1) continue;
    back = Math.max(back, right ? x - pts[i][0] : pts[i][0] - x);
  }
  return back;
}
/** whether bank q hangs with its own bottom above `y` (soilHangs): under it there is air, not its earth */
function hangsOver(q: Platform, y: number, banks: readonly Platform[], sig: number, cs: readonly Ceiling[]): boolean {
  return q.y + q.height - UNDER_CORNER < y && !!bankOpen(q, banks, sig, cs)?.open.underside;
}
/**
 * How far down floor p's earth runs on under the higher bank on that side: just past where that bank's face stops and its own soil runs
 * straight down (faceCut), when it steps down to p. None where that leaves no notch: a short step's face stops at p's top, a face that
 * stops at a step standing on p (stepDownTo) never comes down to it, and under a bank hung over open space there is only air.
 */
function underFoot(p: Platform, banks: readonly Platform[], right: boolean, sig: number, cs: readonly Ceiling[]): number | undefined {
  const q = bankOver(p, banks, right);
  if (!q || stepDownTo(q, banks, right ? 'l' : 'r') !== p.y) return undefined;
  const cut = faceCut(q.y, p.y, lipGone(kitWorld));
  return cut > p.y && !hangsOver(q, cut + 2, banks, sig, cs) ? cut + 2 : undefined;
}
/** how far p's lip runs on under the higher bank on that side (0: none there, or p is a pit's step or a hollow's floor) */
export function lipUnder(p: Platform, banks: readonly Platform[], right: boolean): number {
  const q = bankOver(p, banks, right);
  if (!q) return 0;
  // (its face stops at a step standing on p, never down at p itself: stepDownTo)
  // (under a pillar it stops short of the other side's face: run on as far as elsewhere it came out there, a loose square of earth, 5-8 x 1690)
  const o = (GAPS_MENDED.has(kitWorld) && q.width < PILLAR_WIDE) || standsInWater() ? bankOpen(q, banks)?.open : undefined, hold = o && pillarHold(kitWorld, q, o);
  const most = hold === undefined ? q.width : q.width * 0.6;
  if (stepDownTo(q, banks, right ? 'l' : 'r') !== p.y) return Math.min(LIP_UNDER, most);
  // (as far as its face stands back from its end, and 4 past it: World 1's by 94 at the foot of a 400 step)
  const cut = faceCut(q.y, p.y, lipGone(kitWorld)), run = Math.max(LIP_UNDER, Math.ceil(faceBack(q, !right, q.y, cut, hold)) + 4);
  return Math.min(run, most);
}

/**
 * Where a floor's lip runs on under a short raised bank (R-165.146): a run of touching banks standing less than SHORT_STEP above a floor,
 * with the floor at the same height on both sides. The run's end pieces are cut clean at the floor's top for the floor's lip to cover
 * (drawBankArt), but each floor's lip stopped at its own end, so under the run its moss band was missing: a bare soil box with straight
 * sides and a straight foot along the floor's lip line (W1C's 1-3 stills, the lead 11-12). Drawn after the banks, over the run's foot.
 * (Only between two floors: a run that ends at a drop or a wall has its own painted end there.)
 */
export interface StepLip { x0: number; x1: number; y: number }
export function stepFootLips(banks: readonly Platform[]): StepLip[] {
  const out: StepLip[] = [];
  const floorish = (q: Platform) => !q.soil && q.pit !== 'hurt';
  const nextTo = (q: Platform) => banks.filter((o) => o !== q && floorish(o) && Math.abs(o.x - (q.x + q.width)) < 2);
  for (const a of banks) {
    if (!floorish(a)) continue;
    let at = a, n = 0;
    for (;;) {
      const nx = nextTo(at);
      const up = nx.find((o) => o.y < a.y - 2 && o.y > a.y - SHORT_STEP);
      if (up && !nx.some((o) => o.y <= a.y + 2 && o !== up)) {
        at = up;
        if (++n > 40) break;
        continue;
      }
      const b = nx.find((o) => Math.abs(o.y - a.y) < 2);
      if (n > 0 && b) out.push({ x0: a.x + a.width, x1: b.x, y: a.y });
      break;
    }
  }
  return out;
}

// ───────────────────────────── the ground, painted once ─────────────────────────────
/**
 * The ground is painted once into squares and each frame only stamps the squares in view (PERFORMANCE-RULES.md §2.1). Painted live, every
 * bank cut its curved outline, laid its soil tiles, darkening and shading, its lip and its ends 30 times a second: the new painted ground
 * took the Pixel, the Samsung and an old OnePlus from ~29.7 fps to ~27 (10-19 on the OnePlus) the night it shipped (QA, 2026-10-30).
 * A square is painted before the view reaches it (the ring), and where the view jumps past its ring (into the next hall, a put-back) all it needs at once:
 * NOTHING OF THE GROUND IS EVER DRAWN LIVE BESIDE ITS SQUARES (ENG-W6BASKET, 12-24: three squares a frame were painted and the whole ground drawn live round them till they were done,
 * 7-9 at every hall 20 to 37 screens of picture a frame for five frames). It is painted again when the view's scale or height changes or a sheet arrives (a few a frame, the old
 * squares drawn meanwhile: sheetsSince); and when a floor comes, goes or moves, the squares it stands in at once, those near it a few a frame, and no other (groundTouched).
 */
const CHUNK = 256;
/** painted a little past each side, so the soil, lip and end pieces that cross a square's edge are whole in it */
const CHUNK_PAD = 2;
/**
 * the painted squares' memory, at most (the oldest out of view go first): 36 squares at 2x, but only 12 at 3.5x, where each is ~3.4 MB.
 * The squares on screen are always kept, whatever this says (PERFORMANCE-RULES.md §2.13: the 4 GB OnePlus)
 */
const CHUNK_BYTES = 40 * 1024 * 1024;
/** squares painted per frame at most of those that can wait: the ring's, and those painted again */
const CHUNK_BUDGET = 3;
/**
 * WHAT CAN BE SEEN of the picture (world px): a circle, the black iris round it, or nothing at all (r 0) where a piece has all of it dark; null: everything (engine.ts, setGroundSeen).
 * After a jump of the view the squares under the black are painted UNSEEN a frame, the nearest to the circle first, and not all in one frame: 7-9 at every hall 46 to 72 ms in one
 * (ENG-W6BASKET, the lead, 12-24). What the circle touches is there at once, as ever
 */
export interface GroundSeen { x: number; y: number; r: number }
let groundSeen: GroundSeen | null = null;
export function setGroundSeen(seen: GroundSeen | null): void { groundSeen = seen; }
const UNSEEN = 5;
/** how many squares past each edge of the view are painted ahead of it with the budget left over (drawGroundChunks: the ring) */
const CHUNK_RING = 1;
/** a view is held once it has stood quite still for this many frames (a level drawn lean) */
const HELD = 4;
interface GroundChunks {
  key: string;
  plats: Platform[];
  /** the banks they were painted from */
  sig: number;
  banks: readonly GroundRect[];
  /** the lips that ran on under steps then (stepFootLips) */
  lips: readonly StepLip[];
  tiles: Map<string, HTMLCanvasElement | null>;
  order: string[];
  /** the sheets' count (sheetEpoch) each square was painted at */
  epoch: Map<string, number>;
  /** the screen scale each square was painted at (R-165.650: a zooming camera keeps its squares, drawn scaled until painted again) */
  at: Map<string, number>;
  /** the squares painted while the world's ground picture was still on its way: what stands on the ground is in them, the ground is not */
  bare: Set<string>;
  /** the view height (depthView, rounded) each square's darkening was laid out for: it follows the zoom as the scale does */
  dv: Map<string, number>;
  /** the scale and view height the last frame was drawn at: squares of another are painted again only once the zoom holds */
  last: number;
  lastDv: number;
  /** for how many frames both have been the very same (a level drawn lean) */
  still?: number;
  /** the ring of squares painted ahead of the view: what it was last looked at for, and whether it was whole then */
  ring: { cx0: number; cx1: number; cy0: number; cy1: number; epoch: number; scale: number; dv: number; whole: boolean; pace: RingPace };
  /** (lean) the ground as it will be once a floor that is about to go has gone (groundGoes): by which banks, where it looks another way, and its squares made so far */
  next?: { from: number; sig: number; at: ReadonlyArray<readonly [number, number]>; tiles: Map<string, { cv: HTMLCanvasElement | null; at: number; dv: number; epoch: number }> };
}
let chunks: GroundChunks | null = null;
/**
 * (ENG-LIGHT, 12-25) A FLOOR IS ABOUT TO GO (7-4's, that cracks for a second under him): on a lean level the squares it stands in are painted without it one a frame meanwhile, and changed for the
 * old ones in the frame it goes. All of them were painted in that frame: held upright the whole screen, 12 squares, 80 to 113 ms. The painter is the same one, so is the picture.
 */
let goes: ReadonlySet<number> | null = null;
export function groundGoes(ids: readonly number[] | null): void { goes = ids?.length ? new Set(ids) : null; dropNext(); }
function dropNext(): void { if (chunks?.next) { for (const q of chunks.next.tiles.values()) freeTile(q.cv); chunks.next = undefined; } }
/** (for the test: how many squares are ready) */
export const groundReady = (): number => chunks?.next?.tiles.size ?? 0;
/** the ring's pace: the view's last edges, the fastest it has lately moved in a frame (world units), and whether the ring has been whole
 *  since the view last jumped, a sheet came in or the zoom changed (until then it fills as fast as the budget lets it) */
interface RingPace { x0: number; y0: number; x1: number; y1: number; fast: number; settled: boolean }
/**
 * How many of the ring's squares to paint this frame. He runs some 25 frames before the view reaches the next column of the ring, and its
 * squares were painted three in the one frame all the same: a frame of 26 ms took 36, 12 took 29, 24 took 97 (5-1 sideways and upright, 1-6;
 * ENG-STEPFOOT 12-22), a hitch every 256 units of every run. So one a frame, or as many as get each square (`gaps`: how far the view is from
 * each unpainted one, nearest first) done a frame before a view moving `fast` units a frame reaches it.
 */
export function ringQuota(gaps: readonly number[], fast: number, left: number): number {
  let need = 1;
  if (fast > 0) for (let i = 0; i < gaps.length; i++) need = Math.max(need, Math.ceil((i + 1) / Math.max(1, Math.floor(gaps[i] / fast) - 1)));
  return Math.min(left, need);
}

/**
 * Squares painted before a sheet arrived (stale, in view) are painted again within this frame's budget, and the old ones drawn until
 * then. Any sheet arriving (a pad's ripple, a creature's) used to be in the squares' key: every square was thrown away at once and the
 * whole ground drawn live for the frames it took to paint them again (2-2 sideways, ~5 screens more a frame for 4+ frames: FIX-22b).
 * Returns the budget left.
 */
function sheetsSince(
  c: { tiles: Map<string, HTMLCanvasElement | null>; epoch: Map<string, number>; at: Map<string, number> }, stale: string[], budget: number,
  paint: (cx: number, cy: number) => HTMLCanvasElement | null, scale: number,
): number {
  for (const k of stale) {
    if (budget <= 0) break;
    budget--;
    const [cx, cy] = k.split(',').map(Number);
    const old = c.tiles.get(k);
    c.tiles.set(k, paint(cx, cy));
    c.epoch.set(k, sheetEpoch.n);
    c.at.set(k, scale);
    freeTile(old);
  }
  return budget;
}

const freeTile = (cv: HTMLCanvasElement | null | undefined) => {
  if (cv) cv.width = cv.height = 0;
};
/** the oldest painted square outside cx0..cx1, cy0..cy1 is let go (the ring's room when the cap is full); false: there is none */
function dropFarSquare(c: GroundChunks, cx0: number, cx1: number, cy0: number, cy1: number): boolean {
  for (let i = 0; i < c.order.length; i++) {
    const k = c.order[i], cv = c.tiles.get(k);
    if (!cv) continue;
    const cut = k.indexOf(','), x = Number(k.slice(0, cut)), y = Number(k.slice(cut + 1));
    if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) continue;
    freeTile(cv);
    c.tiles.delete(k);
    c.epoch.delete(k);
    c.at.delete(k);
    c.dv.delete(k);
    c.order.splice(i, 1);
    return true;
  }
  return false;
}
/** let go of the painted ground (a new stage, or the art released when play leaves a world) */
export function releaseGroundChunks() {
  dropNext();
  goes = null;
  if (chunks) for (const cv of chunks.tiles.values()) freeTile(cv);
  chunks = null;
  releaseWallChunks();
}

function bankSig(banks: readonly Platform[]): number {
  let h = banks.length;
  for (const p of banks) h = (Math.imul(h, 31) + Math.round(p.x * 7 + p.y * 13 + p.width * 17 + p.height * 19)) | 0;
  return h;
}

/** a bank as the ground's squares know it: what its paint goes by, and nothing that lives on (the list holds the stage's own objects, and one that moves moves in it) */
interface GroundRect { x: number; y: number; w: number; h: number; is: string }
const groundRects = (banks: readonly Platform[]): GroundRect[] => banks.map((p) => ({ x: p.x, y: p.y, w: p.width, h: p.height, is: `${p.x},${p.y},${p.width},${p.height},${p.soil ?? ''},${p.pit ?? ''},${p.bed ?? ''}` }));
/** so far past its ends a bank's paint reaches, and so far off its own ends' look goes by another bank (px): paintTile's 300 */
const GROUND_NEAR = 300;
/**
 * WHERE THE GROUND LOOKS ANOTHER WAY once some of its banks are not what they were: `at`, where they stand or stood themselves, their paint's own reach round them; and `near`, every bank within
 * GROUND_NEAR of one of them, whole (its ends, its wall, its underside go by who stands beside it), and the gap on to the next bank (a pit goes by both its walls, the soil's darkening by the
 * nearest top). Spans of x: a bank's soil runs on down out of sight. Null: as it was
 */
export function groundTouched(was: readonly GroundRect[], now: readonly GroundRect[], lips: { was: readonly StepLip[]; now: readonly StepLip[] } = { was: [], now: [] }): { at: Array<[number, number]>; near: Array<[number, number]> } | null {
  const a = new Map<string, number>(), changed: GroundRect[] = [];
  for (const q of was) a.set(q.is, (a.get(q.is) ?? 0) + 1);
  for (const q of now) { const n = a.get(q.is) ?? 0; if (n) a.set(q.is, n - 1); else changed.push(q); }
  for (const q of was) { const n = a.get(q.is) ?? 0; if (n) { a.set(q.is, n - 1); changed.push(q); } }
  if (!changed.length) return null;
  const all = [...was, ...now], at: Array<[number, number]> = [], near: Array<[number, number]> = [];
  for (const c of changed) {
    at.push([c.x - 60, c.x + c.w + 60]);
    let l = c.x, r = c.x + c.w;
    for (const q of all) if (q.x < c.x + c.w + GROUND_NEAR && q.x + q.w > c.x - GROUND_NEAR) { l = Math.min(l, q.x); r = Math.max(r, q.x + q.w); }
    let before = -Infinity, after = Infinity;
    for (const q of all) { if (q.x + q.w <= l) before = Math.max(before, q.x + q.w); if (q.x >= r) after = Math.min(after, q.x); }
    near.push([Math.min(l, before) - GROUND_NEAR, Math.max(r, after) + GROUND_NEAR]);
  }
  // (a floor's lip runs on under raised steps, many in a row, to the floor of its height past them: a step far along may end it, 1-6. Found by the pixel test, 12-24)
  const is = (q: StepLip) => `${q.x0},${q.x1},${q.y}`, one = new Set(lips.was.map(is)), two = new Set(lips.now.map(is));
  for (const q of [...lips.was, ...lips.now]) if (!one.has(is(q)) || !two.has(is(q))) near.push([q.x0 - 60, q.x1 + 60]);
  return { at, near };
}

function drawGroundChunks(ctx: CanvasRenderingContext2D, platforms: Platform[], banks: Platform[], view: { x0: number; x1: number; y0?: number; y1?: number }): boolean {
  if (typeof document === 'undefined' || typeof ctx.getTransform !== 'function' || view.y0 === undefined || view.y1 === undefined) return false;
  const m = ctx.getTransform();
  // (only a plain scale and shift: squares can't be stamped under a turn or a skew)
  if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6 || !(m.a > 0) || Math.abs(m.a - m.d) > 1e-6) return false;
  const scale = m.a;
  // (a sheet that arrived since is not in the key: those squares are painted again a few a frame, the old ones drawn meanwhile, sheetsSince.
  // Nor are the scale and the view height (R-165.650): an eased zoom changed both every frame, every square was thrown away and the whole
  // ground drawn live, 3-1's sky pull at 23.8 gradients a frame; each square keeps what it was painted at and is drawn scaled until the
  // zoom holds, then painted again within the budget)
  // (in an hour of its own every square is painted for the view AT REST, and drawn smaller while the view stands off: 6-9 stands off at each leaf he hangs on, and every square on
  //  the screen was painted anew each time it held, three a frame. restView.ts)
  const off = skyHour() ? standOff() : 1, was = chunks?.last ?? 0, atDepth = depthView / off;
  // (the very number they were painted at: a view that comes back to rest comes back a ten-millionth off, and every square on the screen was painted again for that)
  const paintAt = skyHour() && Math.abs(scale * off - was) <= 1e-6 * was ? was : scale * off;
  const dvNow = Math.round(atDepth);
  const key = `${kitWorld}|${groundLook ?? ''}|${skyHourKey()}`, sig = bankSig(banks);
  // (the soil's darkening goes by the view's height: a square for the view at rest is darkened for that one)
  const square = (cx: number, cy: number, by = platforms, of = banks) => { const now = depthView; depthView = atDepth; const cv = paintTile(by, of, cx, cy, paintAt); depthView = now; return cv; };
  // (a bough's joins and a stacked leg's ceilings go by more than the banks beside them: there all of it is painted again)
  if (!chunks || chunks.key !== key || ((chunks.sig !== sig || chunks.plats !== platforms) && (groundLook === 'bough' || stackZones.length > 0))) {
    releaseGroundChunks();
    chunks = { key, plats: platforms, sig, banks: groundRects(banks), lips: stepFootLips(banks), tiles: new Map(), order: [], epoch: new Map(), at: new Map(), bare: new Set(), dv: new Map(), last: paintAt, lastDv: dvNow, ring: { cx0: NaN, cx1: NaN, cy0: NaN, cy1: NaN, epoch: -1, scale: 0, dv: NaN, whole: false, pace: { x0: view.x0, y0: view.y0, x1: view.x1, y1: view.y1, fast: 0, settled: false } } };
  }
  const c = chunks;
  /** squares to be painted again though no sheet came: a bank near them is another */
  let hit: ReturnType<typeof groundTouched> = null;
  if (c.sig !== sig) {
    const now = groundRects(banks);
    const lips = stepFootLips(banks);
    hit = groundTouched(c.banks, now, { was: c.lips, now: lips });
    c.banks = now;
    c.lips = lips;
    c.sig = sig;
  }
  // (the ground's own picture has come: what was painted without it is no square yet, and all in view are painted at once. They counted as painted, and were done again one a frame: 9-6, whose
  //  ground comes last, began on a slow phone with its grass and its mud in the air over the lava. The lead, 12-30)
  const soil = groundSheetIn(kitWorld);
  if (soil && c.bare.size) { for (const k of c.bare) if (c.tiles.has(k)) { freeTile(c.tiles.get(k)); c.tiles.delete(k); c.epoch.delete(k); c.at.delete(k); c.dv.delete(k); c.order.splice(c.order.indexOf(k), 1); } c.bare.clear(); c.ring.whole = false; }
  c.plats = platforms;
  const ready = hit && c.next?.sig === sig ? c.next.tiles : null;
  if (hit) for (const k of [...c.tiles.keys()]) {
    const x = Number(k.slice(0, k.indexOf(','))) * CHUNK, on = (L: ReadonlyArray<readonly [number, number]>) => L.some(([l, r]) => l < x + CHUNK + CHUNK_PAD && r > x - CHUNK_PAD);
    // (where it stood itself at once, and an empty square near it is looked at anew; the rest near it is drawn as it was till its turn comes)
    if (on(hit.at) || (!c.tiles.get(k) && on(hit.near))) { freeTile(c.tiles.get(k)); c.tiles.delete(k); c.epoch.delete(k); c.at.delete(k); c.dv.delete(k); c.order.splice(c.order.indexOf(k), 1); } else if (on(hit.near)) c.epoch.set(k, -1);
  }
  if (hit) c.ring.whole = false;
  // (drawn lean, lean.ts: held is HELD, some frames at the very same scale. A view eases to its end by less each frame, and long before it is there it moved less than a ten-thousandth a
  //  frame: 7-4's was taken for held 6 frames too soon, every square in sight painted, and all of them again when it was there: 20 frames of 55 ms)
  const lean = isLean();
  c.still = Math.abs(paintAt - c.last) <= 1e-7 * paintAt && dvNow === c.lastDv ? (c.still ?? 0) + 1 : 0;
  const held = lean ? c.still >= HELD : Math.abs(paintAt - c.last) <= 1e-4 * paintAt && dvNow === c.lastDv;
  c.last = paintAt;
  c.lastDv = dvNow;
  const cx0 = Math.floor(view.x0 / CHUNK), cx1 = Math.floor(view.x1 / CHUNK);
  const cy0 = Math.floor(view.y0 / CHUNK), cy1 = Math.floor(view.y1 / CHUNK);
  // (after a jump of the view all it needs are painted at once; what is under the black in its turn)
  let made = 0;
  const stale: string[] = [], hidden: Array<{ cx: number; cy: number; far: number }> = [];
  const make = (cx: number, cy: number) => {
    const k = cx + ',' + cy, q = ready?.get(k), as = q && q.at === paintAt && q.dv === dvNow && q.epoch === sheetEpoch.n && !(q.cv && canvasLost(q.cv, 'ground square')) ? q : null;
    if (!c.tiles.has(k)) c.order.push(k);
    const cv = as ? as.cv : square(cx, cy);
    if (as) ready!.delete(k);
    else if (cv) made++;
    if (!soil) c.bare.add(k);
    c.tiles.set(k, cv);
    c.epoch.set(k, sheetEpoch.n);
    c.at.set(k, paintAt);
    c.dv.set(k, dvNow);
  };
  for (let cy = cy0; cy <= cy1; cy++)
    for (let cx = cx0; cx <= cx1; cx++) {
      const k = cx + ',' + cy;
      // (a square the phone took back is painted again)
      if (c.tiles.has(k) && !canvasLost(c.tiles.get(k), 'ground square')) {
        // (an empty square, where no ground reaches, takes no sheet and has no scale)
        if (c.tiles.get(k) && (c.epoch.get(k) !== sheetEpoch.n || (held && (c.at.get(k) !== paintAt || c.dv.get(k) !== dvNow)))) stale.push(k);
        continue;
      }
      if (groundSeen) {
        const [x, y] = [cx * CHUNK, cy * CHUNK], far = Math.hypot(Math.max(x - groundSeen.x, 0, groundSeen.x - x - CHUNK), Math.max(y - groundSeen.y, 0, groundSeen.y - y - CHUNK));
        if (groundSeen.r <= 0 || far > groundSeen.r) { hidden.push({ cx, cy, far }); continue; }
      }
      make(cx, cy);
    }
  if (hit) { goes = null; dropNext(); }
  hidden.sort((a, b) => a.far - b.far);
  let waits = 0;
  for (const { cx, cy } of hidden) if (made < UNSEEN) make(cx, cy); else waits++;
  let left = waits ? 0 : sheetsSince(c, stale, Math.max(0, (lean ? 1 : CHUNK_BUDGET) - made), (cx, cy) => (c.dv.set(cx + ',' + cy, dvNow), square(cx, cy)), paintAt);
  if (lean && goes && groundLook !== 'bough' && !stackZones.length) {
    const stays = (p: Platform) => !goes!.has(p.id), plats = platforms.filter(stays), then = banks.filter(stays);
    if (c.next?.from !== sig) {
      dropNext();
      c.next = { from: sig, sig: bankSig(then), at: groundTouched(c.banks, groundRects(then))?.at ?? [], tiles: new Map() };
    }
    const N = c.next!;
    // (one a frame, the first there is: what is in view as it goes is what counts)
    for (let cy = cy0; left > 0 && cy <= cy1; cy++)
      for (let cx = cx0; left > 0 && cx <= cx1; cx++) {
        const k = cx + ',' + cy, x = cx * CHUNK, q = N.tiles.get(k);
        if ((q && q.at === paintAt && q.dv === dvNow && q.epoch === sheetEpoch.n) || !N.at.some(([l, r]) => l < x + CHUNK + CHUNK_PAD && r > x - CHUNK_PAD)) continue;
        if (q) freeTile(q.cv);
        N.tiles.set(k, { cv: square(cx, cy, plats, then), at: paintAt, dv: dvNow, epoch: sheetEpoch.n });
        if (N.tiles.get(k)!.cv) left--;
      }
  }
  // (the oldest squares out of view go once too many are kept)
  const side = Math.ceil((CHUNK + 2 * CHUNK_PAD) * paintAt);
  const keep = Math.max(8, Math.floor(CHUNK_BYTES / (side * side * 4)));
  // (an empty square, where no ground reaches, costs nothing, so only painted ones count; the empty ones are capped at 400 entries)
  let painted = 0;
  for (const cv of c.tiles.values()) if (cv) painted++;
  // (THE RING: with the budget this frame has left, the squares just OUTSIDE the view are painted before the view reaches them. A row
  //  of squares is wider than the budget, so a row that scrolled in unpainted put the WHOLE ground on the screen live for a frame, 70
  //  gradients and three frames' worth of drawing, at every 256 px the view travelled (3-1's sky, ENG-31FIX's layout 6). Never drawn live: a square is missing now only after the view jumps. The memory cap holds: once it is full (it is,
  //  after any travel) a ring square takes the place of the oldest square FARTHER off than the ring, and where the view and its ring
  //  alone fill the cap the ring stops there)
  //  (a ring that is whole is not looked at again until the view moves a square, a sheet arrives or the zoom changes: no keys are made
  //  for it on the frames between)
  const R = c.ring, pace = R.pace;
  // (a jump of the view past its ring, a respawn, is no speed: the squares it leaves missing set the pace by themselves)
  const [dl, dr, du, dd] = [pace.x0 - view.x0, view.x1 - pace.x1, pace.y0 - view.y0, view.y1 - pace.y1]; // (each edge's way outward)
  const moved = Math.max(Math.abs(dl), Math.abs(dr), Math.abs(du), Math.abs(dd));
  pace.fast = Math.max(moved <= 2 * CHUNK ? moved : 0, pace.fast * 0.9);
  pace.x0 = view.x0;
  pace.x1 = view.x1;
  pace.y0 = view.y0;
  pace.y1 = view.y1;
  if (made >= CHUNK_BUDGET || R.epoch !== sheetEpoch.n || R.scale !== paintAt || R.dv !== dvNow) pace.settled = false;
  if (R.cx0 !== cx0 || R.cx1 !== cx1 || R.cy0 !== cy0 || R.cy1 !== cy1 || R.epoch !== sheetEpoch.n || R.scale !== paintAt || R.dv !== dvNow) {
    R.cx0 = cx0; R.cx1 = cx1; R.cy0 = cy0; R.cy1 = cy1; R.epoch = sheetEpoch.n; R.scale = paintAt; R.dv = dvNow;
    R.whole = false;
  }
  // (while the zoom eases, a square never painted is painted all the same, at the scale of the moment: left out, as it was, every column a
  //  roll brought in was missing, drawn live for two frames each, 4-3 and 6-1 upright. The ring is looked at again once the zoom holds)
  if (!R.whole) {
    // (the ring's squares still to paint, the nearest to the view first; an empty square is known for good; a painted one is painted again
    //  only if a sheet arrived since or the zoom has changed)
    const todo: Array<{ cx: number; cy: number; gap: number }> = [];
    for (let cy = cy0 - CHUNK_RING; cy <= cy1 + CHUNK_RING; cy++)
      for (let cx = cx0 - CHUNK_RING; cx <= cx1 + CHUNK_RING; cx++) {
        if (cy >= cy0 && cy <= cy1 && cx >= cx0 && cx <= cx1) continue;
        const k = cx + ',' + cy;
        if (c.tiles.has(k) && (!held || !c.tiles.get(k) || (c.epoch.get(k) === sheetEpoch.n && c.at.get(k) === paintAt && c.dv.get(k) === dvNow))) continue;
        // (a side the view is not moving toward is far off: its squares wait for those he is coming to, whatever the distance)
        const side = (out: boolean, gap: number, d: number) => (!out ? 0 : d > 0 ? gap : gap + 2 * CHUNK);
        todo.push({ cx, cy, gap: Math.max(side(cx > cx1, cx * CHUNK - view.x1, dr), side(cx < cx0, view.x0 - (cx + 1) * CHUNK, dl), side(cy > cy1, cy * CHUNK - view.y1, dd), side(cy < cy0, view.y0 - (cy + 1) * CHUNK, du)) });
      }
    // (of squares about as near, the lower first: the ground is there)
    todo.sort((a, b) => Math.floor(a.gap / 16) - Math.floor(b.gap / 16) || b.cy - a.cy);
    if (pace.settled || !held) left = ringQuota(todo.map((q) => q.gap), pace.fast, left);
    // (whole: every square of it looked at with budget to spare, or the cap has no room left to make)
    R.whole = true;
    for (const { cx, cy } of todo) {
      if (left <= 0) { R.whole = false; break; }
      const k = cx + ',' + cy, old = c.tiles.get(k);
      if (!old && painted >= keep) {
        if (!dropFarSquare(c, cx0 - CHUNK_RING, cx1 + CHUNK_RING, cy0 - CHUNK_RING, cy1 + CHUNK_RING)) break;
        painted--;
      }
      if (!c.tiles.has(k)) c.order.push(k);
      const cv = square(cx, cy);
      if (!soil) c.bare.add(k);
      c.tiles.set(k, cv);
      c.epoch.set(k, sheetEpoch.n);
      c.at.set(k, paintAt);
      c.dv.set(k, dvNow);
      if (old) freeTile(old);
      else if (cv) painted++;
      // (an empty square took no painting: it is not charged to the budget)
      if (cv) left--;
    }
    if (!held) R.whole = false;
    else if (R.whole) pace.settled = true;
  }
  for (let i = 0; i < c.order.length && (painted > keep || c.order.length > 400); ) {
    const k = c.order[i];
    const cv = c.tiles.get(k);
    const [x, y] = k.split(',').map(Number);
    if ((x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) || (!cv && c.order.length <= 400)) {
      i++;
      continue;
    }
    if (cv) painted--;
    freeTile(cv);
    c.tiles.delete(k);
    c.epoch.delete(k);
    c.at.delete(k);
    c.dv.delete(k);
    c.order.splice(i, 1);
  }
  // (drawn lean: a square lands between two px of the screen, and is drawn a little smaller or larger while the view moves, so it went through the finest filter: plain, no eye tells
  //  the two apart, 3 to 6 ms of 7-4's tower)
  const fine = ctx.imageSmoothingQuality;
  if (lean) ctx.imageSmoothingQuality = 'low';
  for (let cy = cy0; cy <= cy1; cy++)
    for (let cx = cx0; cx <= cx1; cx++) {
      const k = cx + ',' + cy;
      const cv = c.tiles.get(k);
      if (!cv) continue;
      const s = c.at.get(k) ?? paintAt;
      // (a square its paint never reached is not drawn: it holds no pixel (inkContext's box, null). Where a bank's end or top crosses
      //  the view, the squares over the open air beside it are painted and were stamped whole every frame: 4-42's basin, 6 of its 15
      //  squares, half a screen a frame for nothing (drawcheck's drawImageScreens, ENG-PERF47). A square with paint is stamped whole as
      //  ever: cut to its box, the GPU sampled the cut square differently, up to 6 of 255 inside the soil, the uncut A/B)
      if (squareInk.get(cv) === null) continue;
      // (one that is mostly air, only where its paint is: ENG-W6LEAF)
      stampParts(ctx, cv, squareParts.get(cv), m, CHUNK_PAD * s, CHUNK_PAD * s, CHUNK * s, CHUNK * s, cx * CHUNK, cy * CHUNK, CHUNK, CHUNK);
    }
  ctx.imageSmoothingQuality = fine;
  return true;
}

/** how far over a bank's top its light begins (its turf stands up there), and how far under it it is gone (world px) */
const HOUR_EDGE = { up: 34, down: 46, /** and how far from a bank standing on it it dies away */ die: 90 } as const;
/** a square is so many columns where the hour turns */
const HOUR_COLUMNS = 6;
/** ... and in rows, where it passes over in some hundred px: a step no eye finds */
const HOUR_ROWS = 24;
/** the hour on a square of ground: its colour on the earth, then its light along every top he walks on */
function layGroundHour(g: CanvasRenderingContext2D, hour: SkyHour, banks: readonly Platform[], b: { x0: number; y0: number; x1: number; y1: number }) {
  layHour(g, hour.earth, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, hour.pale);
  g.globalCompositeOperation = 'source-atop';
  for (const p of banks) {
    if (p.y - HOUR_EDGE.up > b.y1 || p.y + HOUR_EDGE.down < b.y0) continue;
    // (an open end's turf hangs over past it, and over a lower bank beside it; where another goes on as high or higher, that one has its own top)
    const on = (x: number, y = p.y + 12) => banks.some((q) => q !== p && q.x <= x && q.x + q.width >= x && q.y < y && q.y + q.height > p.y - HOUR_EDGE.up);
    const wall = { l: on(p.x - 4, p.y - 4), r: on(p.x + p.width + 4, p.y - 4) };
    // (only the parts of it that show: none under a bank that stands on it)
    let open: Array<[number, number]> = [[on(p.x - 4) ? p.x : p.x - 30, on(p.x + p.width + 4) ? p.x + p.width : p.x + p.width + 30]];
    for (const q of banks) if (q !== p && q.y < p.y - 1 && q.y + q.height > p.y - 4) open = open.flatMap(([l, r]) => (q.x >= r || q.x + q.width <= l ? [[l, r]] : [[l, q.x], [q.x + q.width, r]]) as Array<[number, number]>).filter(([l, r]) => r - l > 1);
    const s = g.createLinearGradient(0, p.y - HOUR_EDGE.up, 0, p.y + HOUR_EDGE.down);
    for (const [u, k] of [[0, 0.5], [0.36, 0.8], [0.44, 1], [0.56, 0.5], [1, 0]] as const) s.addColorStop(u, css(hour.edge, k));
    g.fillStyle = s;
    for (const [l, r] of open) {
      // (toward a bank standing on it, or higher beside it, the light dies away, in steps no eye finds: ended at that bank's side it drew the side as a ruled box)
      const dl = l > p.x + 1 || wall.l ? HOUR_EDGE.die : 0, dr = r < p.x + p.width - 1 || wall.r ? HOUR_EDGE.die : 0, w = Math.min(r - l, HOUR_EDGE.die) / HOUR_EDGE.die;
      const put = (x0: number, x1: number, k: number) => { const q0 = Math.max(x0, b.x0), q1 = Math.min(x1, b.x1), t = Math.max(b.y0, p.y - HOUR_EDGE.up), e = Math.min(b.y1, p.y + HOUR_EDGE.down); if (q1 > q0 && e > t && k > 0) { g.globalAlpha = k; g.fillRect(q0, t, q1 - q0, e - t); } };
      const L = l + dl * w * (dr ? 0.5 : 1), R = r - dr * w * (dl ? 0.5 : 1), n = 16;
      put(L, R, 1);
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, e = k * k * (3 - 2 * k); if (dl) put(l + ((L - l) * i) / n, l + ((L - l) * (i + 1)) / n, e); if (dr) put(r - ((r - R) * (i + 1)) / n, r - ((r - R) * i) / n, e); }
      g.globalAlpha = 1;
    }
  }
  g.globalCompositeOperation = 'source-over';
}

/** one square of ground painted at the screen's pixel size, or null where no ground reaches it */
function paintTile(platforms: Platform[], banks: Platform[], cx: number, cy: number, scale: number): HTMLCanvasElement | null {
  const x = cx * CHUNK, y = cy * CHUNK;
  // (a bank's soil runs on down out of sight, its lip and end pieces stand up to ~130 above its top and out ~260 past its ends; a bough
  // stage's bough only reaches its own thickness and a little under)
  if (groundLook === 'bough') {
    if (!banks.some((p) => p.x - 120 < x + CHUNK && p.x + p.width + 120 > x && p.y - 40 < y + CHUNK && p.y + BOUGH_THICK + 60 > y)) return null;
  } else if (!groundIn(banks, groundSlopes, x, y, CHUNK)) return null;
  const size = Math.ceil((CHUNK + 2 * CHUNK_PAD) * scale);
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g0 = cv.getContext('2d');
  if (!g0) return null;
  // (painted through inkContext: the square keeps the box its paint reaches, squareInk; one whose paint reached nothing is never stamped)
  const ink = inkContext(g0);
  const g = ink.ctx;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.setTransform(scale, 0, 0, scale, -(x - CHUNK_PAD) * scale, -(y - CHUNK_PAD) * scale);
  // (the soil's darkening follows the ground line only here, painted once into the square: drawn live, a frame whose squares are not
  // all painted yet keeps one gradient a bank, PERFORMANCE-RULES §8's per-frame limit)
  painting = true;
  if (groundLook === 'bough') {
    drawBoughGround(g, banks, boughJoins, { x0: x - CHUNK_PAD - 300, x1: x + CHUNK + CHUNK_PAD + 300 }, true);
  } else {
    groundDepth = groundLine(banks, groundCeilings(platforms, banks));
    setPaintBox({ x0: x - CHUNK_PAD - 1, y0: y - CHUNK_PAD - 1, x1: x + CHUNK + CHUNK_PAD + 1, y1: y + CHUNK + CHUNK_PAD + 1 });
    drawGround(g, platforms, banks, { x0: x - CHUNK_PAD - 300, x1: x + CHUNK + CHUNK_PAD + 300, y0: y - CHUNK_PAD, y1: y + CHUNK + CHUNK_PAD + 4 });
    groundDepth = null;
    setPaintBox(null);
  }
  painting = false;
  // (the stage's hour, on the paint alone: skyHours.ts. The box above is the paint's own, so the hour goes on past the ink reader)
  if (skyHour()) {
    const L = x - CHUNK_PAD - 1, R = x + CHUNK + CHUNK_PAD + 1, y0 = y - CHUNK_PAD - 1, y1 = y + CHUNK + CHUNK_PAD + 1;
    // (where the hour turns as he goes, by the place's own, in columns cut on whole px of the square: a step between two is under one of 255)
    const n = hourAtPlace(L) === hourAtPlace(R) ? 1 : HOUR_COLUMNS, cut = (i: number) => (i <= 0 ? L : i >= n ? R : x - CHUNK_PAD + Math.round((size * i) / n) / scale);
    // (and where what lies below stands in another hour than what is above, hourRow.ts HourOut, in rows cut the same way)
    const m = hourAtPlace(L, y0) === hourAtPlace(L, y1) ? 1 : HOUR_ROWS, row = (i: number) => (i <= 0 ? y0 : i >= m ? y1 : y - CHUNK_PAD + Math.round((size * i) / m) / scale);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) layGroundHour(g0, hourAtPlace((cut(i) + cut(i + 1)) / 2, (row(j) + row(j + 1)) / 2)!, banks, { x0: cut(i), y0: row(j), x1: cut(i + 1), y1: row(j + 1) });
  }
  squareInk.set(cv, ink.box(INK_MARGIN));
  squareParts.set(cv, inkParts(ink.cells));
  return cv;
}
/** (TEST, tools: the painted squares with their scale and ink box, to read that every pixel left undrawn is clear) */
export function groundSquaresInk(): Array<{ k: string; cv: HTMLCanvasElement; s: number; box: InkBox | null | undefined; pad: number; chunk: number }> {
  const c = chunks;
  if (!c) return [];
  const out = [];
  for (const [k, cv] of c.tiles) if (cv) out.push({ k, cv, s: c.at.get(k) ?? 0, box: squareInk.get(cv), pad: CHUNK_PAD, chunk: CHUNK });
  return out;
}
/** each painted square's ink box (inkContext, its own pixels), or null where its paint reached nothing: that square is not stamped */
const squareInk = new WeakMap<HTMLCanvasElement, InkBox | null>();
/** the parts of it that have paint; null: it is stamped whole */
const squareParts = new WeakMap<HTMLCanvasElement, readonly InkPart[] | null>();
/** clear pixels kept round a square's ink box (the pixel check reads that no paint lies outside it: inkverify.cjs) */
const INK_MARGIN = 4;

/** a platform the branch loop may draw as a PERCH (drawPerchArt) over a climb's top: its own filter (R-165.687) */
function perchable(p: Platform): boolean {
  return !p.push && !p.art && p.height < 50 && (p.style === 'branch' || (ownKit() && thinKit(p)));
}
/** the climb `v`'s top carries the perch `p`: the branch loop's match (the climb's top under the piece, within 4; a short, sound piece:
 *  a creaky limb keeps its own notched bough look, gen2/creak.ts). The climb loop ends such a climb at the perch's walk line (R-165.692) */
function perchOver(v: { x: number; topY: number }, p: Platform): boolean {
  return v.x >= p.x && v.x <= p.x + p.width && Math.abs(v.topY + 2 - p.y) < 4 && p.width <= 220 && p.type !== 'fragile';
}

/**
 * The painted layer of the hand-built stage, drawn after the ground: the bank tops, the moss floors and the root wall over the drawn
 * ground, then the branches, perches, the rock and the log. Returns false (draw nothing) until the atlas is loaded.
 */
export function drawProtoScene(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  trees: Array<{ x: number; topY: number }>,
  vines: Array<{ vineType?: string; x: number; topY: number; bottomY?: number; rope?: boolean; pair?: number; field?: unknown; off?: boolean; kit?: boolean; holds?: true; hung?: number }>,
  t: number,
  view: { x0: number; x1: number; y0?: number; y1?: number },
  st: ProtoSceneState,
  /** drawn over the ground's soil, behind the trunks and every ledge (engine.ts: the pieces' 'back' layer, a water wheel in front of the
   *  earth and behind its jetty and street) */
  afterGround?: () => void,
): boolean {
  if (!protoArtReady()) return false;
  // (World 7's walls of old court stone are their own piece's to paint: SCOUT-W6)
  platforms = unwalled(platforms);
  // (up and down too: a tall stage's branches and trunks above or below the screen were drawn every frame, PERF-F 2026-10-30;
  // 200 over for the art that hangs past a platform's box)
  const vy0 = view.y0 ?? -Infinity, vy1 = view.y1 ?? Infinity;
  const vis = (p: Platform) => p.x + p.width > view.x0 - 80 && p.x < view.x1 + 80 && p.y + p.height > vy0 - 200 && p.y < vy1 + 200;
  // (the banks of earth: w1Pits.ts paintedBank, the same rule its pits' walls are found by; on a bough stage never a chase section: the
  // chase draws its own, live, and the baked squares stay whole while it falls)
  const banks = groundLook === 'bough' ? platforms.filter((p) => !p.broken && boughPiece(p)) : groundBanks(platforms);
  // World 1's pits (R-6.38): the drop under the ground (its shade, floors and steps draw over it), the lips and leaf bed over it
  // (a bough stage: no pit is painted; a gap in the bough is air over the mist, its ends the bough's own, drawBoughGround)
  const bough = groundLook === 'bough';
  if (bough) drawBoughMist(ctx, platforms, banks, view);
  if (stageWorld === 1 && !bough) drawW1Pits(ctx, platforms, view, 'under');
  if (!drawGroundChunks(ctx, platforms, banks, view)) {
    if (bough) drawBoughGround(ctx, banks, boughJoins, view);
    else drawGround(ctx, platforms, banks, view);
  }
  if (stageWorld === 1 && !bough) drawW1Pits(ctx, platforms, view, 'over', drawChaseBroken);
  afterGround?.();
  // the climb trunks: the painted kapok trunk with its vine, stacked from the ground up to the branch it reaches
  const tf = frameOf('trunk').f;
  // (each climb runs 30 px past its top, tucked up under the bough it reaches; a climb whose top carries a PERCH ends at the perch's walk
  //  line: past it, the trunk's top showed over a short perch's rim, cut flat, a slab behind him on every short-topped perch, R-165.692.
  //  Fungus shelves and roost boughs draw their own brackets and keep the tuck)
  const perchTops = platforms.filter((p) => perchable(p) && p.style !== 'fungus_shelf' && p.style !== 'roost_branch');
  for (const v of vines) {
    // (a vine hanging down a cliff is not a trunk: its stage draws it)
    if (v.vineType !== 'tree_climb' || v.rope || v.x < view.x0 - 120 || v.x > view.x1 + 120) continue;
    // (a way up held down by a shut gate's bough is not there to see or take until the bough opens: vineField.ts ClusterGate.ways)
    if (v.off && !v.kit) continue;
    const bottom = (v as { bottomY?: number }).bottomY ?? v.topY + 300;
    const perchTop = perchTops.find((p) => perchOver(v, p))?.y;
    // (a climb laid with holds goes up UNDER the ledge at its top, however long that ledge is: joined to it, no sawn end stands over the floor)
    const under = perchTop ?? (v.holds ? platforms.find((p) => perchable(p) && v.x >= p.x && v.x <= p.x + p.width && Math.abs(v.topY - p.y) < 4)?.y : undefined);
    const top = under ?? v.topY - 30;
    if (bottom + 14 < vy0 - 40 || top > vy1 + 40) continue;
    // (a draped pair is a liana thrown over the bough, not a trunk: pairArt.ts)
    if (v.pair) {
      drawDrapedPair(ctx, v.x, v.topY, bottom, v.pair);
      continue;
    }
    // (a vine field's vines hang free from the bough, one vine a hand: vineFieldArt.ts)
    if (v.field) {
      drawFieldVine(ctx, v.x, v.topY, bottom);
      continue;
    }
    if (v.hung !== undefined) {
      drawHungVine(ctx, v.x, v.topY, bottom, v.hung);
      continue;
    }
    const tw = 84;
    const th = (tw * tf.h) / tf.w;
    // (a climb standing in a column dress goes down behind the falls' white water: drawn solid to its cut, then fading out, nothing
    //  under that; the dress behind shows its own foam round the pole's foot. columnDress.ts DRESS_FOOT, DRESS-27)
    const foot = climbFeet.find((f) => Math.abs(f.x - v.x) < 1 && Math.abs(f.floor - bottom) < 1);
    const cut = foot ? footCut(foot) : null;
    const end = cut ? cut.solid : bottom + 14;
    // (World 7's own: an old column with two roots wound round it, climbStone.ts; the kit's pillar was cut flat at both ends)
    if (climbLook(v, kitWorld, !!cut || !!st.pillars) === 'column' && stoneColumn(ctx, v.x, top, bottom, vy0, vy1, under !== undefined)) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(v.x - tw, top, tw * 2, end - top);
    ctx.clip();
    // (World 5: its own great trunk, a real sawn top and a rooted foot, with a liana up it: the borrowed pole was cut flat at both ends)
    if (kitWorld === 5 && !cut) {
      ctx.restore();
      if (drawW5Trunk(ctx, v.x, top - 8, bottom, 78, vy0, vy1, st.barkAt?.(v.x))) {
        lianaStrand(ctx, v.x, Math.max(top + 26, vy0 - 260), bottom - 6, 0.8);
        // (its two ends are in leaf: a run of the strand alone was cut flat)
        for (const [key, dx, dy, w, rot, low] of CLIMB_LEAVES) drawLeafPiece(ctx, key, v.x + dx, (low ? bottom - 8 : top + 26) + dy, w, 0, { rot });
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(v.x - tw, top, tw * 2, end - top);
      ctx.clip();
    }
    // (ENG-W6HERD: World 6's own broken mangrove, splinters at its top and roots at its foot: w6TrunkArt.ts)
    if (kitWorld === 6 && !cut && !st.pillars) {
      ctx.restore();
      // (a ledge over its top: no break stands up through it. Under a plank, thin, it stops behind the plank itself; a bough hides its tuck)
      const lid = platforms.find((p) => !p.broken && v.x >= p.x && v.x <= p.x + p.width && Math.abs(v.topY - p.y) < 8);
      if (drawW6Trunk(ctx, v.x, under ?? (lid && lid.style !== 'branch' ? lid.y + 6 : top), bottom, 74, vy0, vy1, under !== undefined || !!lid)) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(v.x - tw, top, tw * 2, end - top);
      ctx.clip();
    }
    const onFace = !!st.faces?.some((f) => v.x >= f.x0 && v.x <= f.x1 && top >= f.top && bottom <= f.bottom);
    const vine = onFace ? trunkVine()
      : st.pillars && drawFallsPillar(ctx, v.x, tw, top, bottom + 14) ? trunkVine()
      : ROCK_CLIMBS.has(kitWorld) && drawRockColumn(ctx, v.x, tw, top, bottom + 14, perchTop !== undefined) ? trunkVine() : null;
    // (on a face and its vine not cut yet: nothing this frame, never the slab)
    if (onFace && !vine) {
      ctx.restore();
      continue;
    }
    // (the pieces stay where they were, counted up from the ground; only those on screen are drawn)
    const pieces = (y0: number, y1: number) => {
      for (let y = bottom + 10 - th; y > top - th; y -= th - 6) {
        if (y > Math.min(vy1 + 20, y1) || y + th < Math.max(vy0 - 20, y0)) continue;
        if (vine) ctx.drawImage(vine, v.x - tw / 2, y, tw, th);
        else blit(ctx, 'trunk', v.x - tw / 2, y, tw, th);
      }
    };
    pieces(top, end);
    ctx.restore();
    // (its fading foot: baked once, the pole's own pieces under a soft gradient, then one draw a frame: strips drawn one by one showed
    //  seams between them against the white water)
    if (cut && end < vy1 + 20 && end + DRESS_FOOT.fade > vy0 - 20) {
      const key = `${kitWorld}:${v.x}:${bottom}:${vine ? 1 : 0}`;
      const canBake = typeof document !== 'undefined' && (kitWorld === 1 || ready.has(kitWorld));
      const baked = !canBake ? footBakes.get(key) ?? null : cachedBake(footBakes, key, () => {
        const k = 2;
        const cv = document.createElement('canvas');
        cv.width = tw * 2 * k;
        cv.height = DRESS_FOOT.fade * k;
        const c2 = cv.getContext('2d');
        if (!c2) return null;
        c2.scale(k, k);
        c2.translate(-(v.x - tw), -end);
        for (let y = bottom + 10 - th; y > top - th; y -= th - 6) {
          if (y > end + DRESS_FOOT.fade || y + th < end) continue;
          if (vine) c2.drawImage(vine, v.x - tw / 2, y, tw, th);
          else blit(c2, 'trunk', v.x - tw / 2, y, tw, th);
        }
        c2.setTransform(1, 0, 0, 1, 0, 0);
        c2.globalCompositeOperation = 'destination-in';
        const g = c2.createLinearGradient(0, 0, 0, cv.height);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        cut.strips.forEach(([y, h, a]) => g.addColorStop(Math.min(1, (y + h / 2 - end) / DRESS_FOOT.fade), `rgba(0,0,0,${a})`));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c2.fillStyle = g;
        c2.fillRect(0, 0, cv.width, cv.height);
        return cv;
      });
      if (baked) ctx.drawImage(baked, v.x - tw, end, tw * 2, DRESS_FOOT.fade);
    }
  }
  // the scenery trunks: the same painted kapok, set back in the shade (darker), so it reads as the tree behind and not a climb
  for (const v of decoTrunks) {
    if (v.x < view.x0 - 260 || v.x > view.x1 + 260 || v.bottomY < vy0 - 40 || v.topY > vy1 + 40) continue;
    const plain = v.art === 'plain';
    const pf = plain ? PROTO2_FRAMES.trunkPlain : tf;
    const tw = 84 * (v.w ?? 1);
    const th = (tw * pf.h) / pf.w;
    const y0 = Math.max(v.topY, vy0 - 40), y1 = Math.min(v.bottomY, vy1 + 40);
    ctx.save();
    ctx.beginPath();
    ctx.rect(v.x - tw, y0, tw * 2, y1 - y0);
    ctx.clip();
    // (opaque: see-through, the pieces' overlaps showed as rings; at 1.6-2.6 times a climb trunk's width it reads as a kapok, not a climb)
    // (the pieces overlap by their painted cap, scaled with the trunk: at 2x the plain 6 px left a cut ring showing between them)
    const lap = Math.max(6, th * 0.12);
    for (let y = v.bottomY - th; y > v.topY - th; y -= th - lap) {
      if (y > vy1 + 20 || y + th < vy0 - 20) continue;
      if (!plain || !blit2(ctx, 'trunkPlain', v.x - tw / 2, y, tw, th)) blit(ctx, 'trunk', v.x - tw / 2, y, tw, th);
    }
    ctx.restore();
  }
  // the leafy clumps the boughs' free ends tuck into (World 1's painted bush), behind the boughs
  if (decoLeaves.length) {
    load2();
    if (ready2 && img2) {
      for (const l of decoLeaves) {
        if (l.x < view.x0 - 200 || l.x > view.x1 + 200 || l.y < vy0 - 200 || l.y > vy1 + 200) continue;
        // (World 1's three foliage pieces, not one bush stamped at every end: the quality supervisor, 11-04)
        const b = PROTO2_FRAMES[l.kind ?? 'bushWide'];
        const bh = (l.w * b.h) / b.w;
        ctx.save();
        ctx.translate(l.x, l.y);
        if (l.flip) ctx.scale(-1, 1);
        ctx.drawImage(img2, b.x, b.y, b.w, b.h, -l.w / 2, -bh * 0.62, l.w, bh);
        ctx.restore();
      }
    }
  }
  // branches (a perch where a climb trunk ends under one)
  // (a draped pair hangs over a plain bough: no kapok perch at its top, pairArt.ts)
  const tops = vines.filter((v) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field);
  for (const p of platforms) {
    if (!vis(p) || !perchable(p) || p.planks || p.hung === 'board') continue; // (a plank walk and a hung board are their piece's to draw: pieces/plankPiece.ts)
    // (World 8's fungus steps and knot perches: the painted brackets, w8FungusArt.ts)
    // (World 3's glowing grotto caps on the shelf hops, their stalks grown down to whatever is under them: w3CapsArt.ts)
    if (p.style === 'fungus_shelf' && kitWorld === 3) {
      const sx = capBox(p).stalkX;
      let floor: number | undefined;
      for (const q of platforms) if (q !== p && !q.broken && q.y > p.y + 20 && q.x <= sx && q.x + q.width >= sx && (floor === undefined || q.y < floor)) floor = q.y;
      if (drawW3Cap(ctx, p, floor)) continue;
    }
    if (p.style === 'fungus_shelf' && drawW8Fungus(ctx, p)) continue;
    if (p.style === 'roost_branch' && drawRoostBough(ctx, p)) continue;
    // (a creaky limb at a trunk's top keeps its own notched look: drawn as a perch it read as a sound branch, gen2/creak.ts; perchOver)
    const trunk = tops.find((v) => perchOver(v, p));
    // (World 5's climb is its own great trunk with a liana all the way up: the borrowed perch laid its pole's body over the top half, a pale patch with
    //  straight edges across the bark, and the liana ended under it in nothing. The ledge alone, the trunk going up under it)
    if (trunk && kitWorld !== 5) {
      drawPerchArt(ctx, trunk.x, p.y, p.x + p.width, p.x, p, trunk.bottomY ?? trunk.topY + 300);
      continue;
    }
    // (World 7's crumbling tiles: Matt's painted crumble frames, crumbleArt.ts; their falling pieces are zoneArt's drawCrumbleTiles)
    if (p.crumbleAfter !== undefined && !p.broken) {
      const [dx, dy] = shakeOffset(p, t);
      if (drawCrumbleTile(ctx, p, t, dx, dy)) continue;
    }
    if (p.type === 'fragile') {
      if (p.broken) {
        // (a limb that is a drop trap's load falls as the load, castArt.ts drawTraps: no snapped halves)
        if ((p as { trapLoad?: true }).trapLoad) continue;
        if (!st.brokeAt.has(p.id)) st.brokeAt.set(p.id, t);
        drawBranchArt(ctx, p, 'snapped', t - st.brokeAt.get(p.id)!, SHOWS_BREAK.has(kitWorld) ? landsOn(p, platforms) : undefined);
      } else {
        st.brokeAt.delete(p.id);
        // (a creaking limb, World 1's: 1-2's rotten wood, 1-4's limbs, 1-5's snap twigs, shows its creaking crack before he steps on it:
        // a kid has to see it will break, STAGE-RULES §5b item 3)
        // (and in a world of SHOWS_BREAK every bough that breaks: its cracked picture from the start, shaking and dropping crumbs once he lands)
        if (showsBreak(p) && p.fragileTimer !== undefined) {
          const [dx, dy] = breakShake(p, t);
          ctx.save();
          ctx.translate(dx, dy);
          drawBranchArt(ctx, p, 'creak', 0);
          ctx.restore();
          drawCrumbs(ctx, p, (p.creak ?? 1.1) - p.fragileTimer, 26);
        } else drawBranchArt(ctx, p, p.fragileTimer !== undefined || p.creak !== undefined || showsBreak(p) ? 'creak' : 'whole', 0);
        // (one hung by silk, World 5: its threads go when it breaks and are back when it is)
        if (p.hung) drawHungSilk(ctx, p, vy0 - 20);
      }
      continue;
    }
    drawBranchArt(ctx, p, 'whole', 0);
    if (p.hung) drawHungSilk(ctx, p, vy0 - 20);
  }
  for (const p of platforms) {
    if (!vis(p)) continue;
    if (p.art === 'stumps') { for (const [x, flip] of [[0.27, true], [0.73, false]] as const) drawW5(ctx, 'mossRoot2', p.x + p.width * x + (flip ? 5 : -5), p.y + p.height + 6, (p.height + 8) * 1.36, { flip }); }
    else if (p.cut) drawCutArt(ctx, p);
    else if (isPaintedRock(p)) drawRockArt(ctx, p);
    else if (p.hollow) drawHollowLog(ctx, p);
  }
  for (const p of platforms) {
    if (!vis(p) || !p.push || p.art) continue; // (a pushed boulder is World 4's to paint: w4Play.ts)
    drawLogArt(ctx, p, t - (st.movedAt.get(p.id) ?? -9) < 0.2);
  }
  // (a narrow bank standing alone: its post, over the cut pieces and rocks, under what rests on it: livePostArt.ts, R-165.440)
  if (!bough) drawLivePosts(ctx, narrowPosts(platforms), view);
  // (a hollow whose piece names its hurt floor's art, in a world with no pit painter of its own: its thorn bed or moss, hurtBeds.ts. Drawn
  // after the shelves: a wall-less bed's piece IS the world's shelf (pipeline.ts, NO BED FLOATS), and drawn under it Easy's moss hid behind
  // the slab, a plain shelf that sets him back (ENG-THORN box 4's stills). World 1's hollows name no art here: nothing drawn for them)
  drawHurtBeds(ctx, platforms, view);
  void trees;
  return true;
}
