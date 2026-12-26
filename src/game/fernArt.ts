/**
 * fernArt — how THE FERNS look (fernPiece.ts, ENG-36F).
 *
 * PAINTED (Hugging Face, the lead's cut pieces, reference/art/hf36; each baked ONCE at load, sized against Pokey, 89 px): the fern (ONE
 * picture for right, wrong and rude ferns: all ferns look alike), the hollow's mouth (the low black hole behind a fern door), the leaf
 * puff (a wrong fern's crouch; a warmer copy, baked once, for the rude fern's sneeze), the small hollow (a pocket room's back wall), the
 * glowworm grotto (the back wall of a hollow laid `back: 'grotto'`, ENG-36G) and the glowing mushrooms (a dark's trail, ENG-36G).
 * Until a piece's picture is in, its painter draws nothing: no code-drawn stand-in ships.
 *
 * CODE TOUCHES (small, STAGE-RULES §4): the glint (warm gold, steady, while the fern is lit), the dew's one white flash on a wrong fern,
 * the shake of a puff or a search, the door's PARTING (the fern's two halves swung apart from its middle), and a hollow's cover (a soft
 * shadow over the room, made once and stretched: it fades as he goes in). The search ring and HOLD DOWN are the Hush Fern's (findArt.ts),
 * on every search fern alike.
 */
import { drawSearchHint } from './findArt.ts';
import { glowPic } from './glow.ts';
import { dewShow, foundShow, MUSHROOM, puffShow, THINGS, type FernRun, type Hollow, type SearchFern, type ThingId } from './fernPiece.ts';
import type { Collectible } from './types.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';
import { thingUrl } from './thingArt.ts';

type Pic = HTMLCanvasElement;
/** the painted pieces, by name; their drawn height (world px, the lead's README: fern ~0.9 Pokey, mouth ~1.3, puff ~0.7), and the
 *  backdrop's bake height (it is stretched over a room's back wall) */
export type FernPiece = 'fern' | 'mouth' | 'puff' | 'puffWarm' | 'hollow' | 'grotto' | 'mushroom';
type Loaded = Exclude<FernPiece, 'puffWarm'>;
export const FERN_ART_H: Record<Loaded, number> = { fern: 80, mouth: 115, puff: 60, hollow: 240, grotto: 240, mushroom: MUSHROOM.h };
const baked: Record<FernPiece, Pic | null> = { fern: null, mouth: null, puff: null, puffWarm: null, hollow: null, grotto: null, mushroom: null };
/** the two back walls' own pictures, as loaded (each hollow's wall is baked from these at its box's size: wallBake) */
const walls: Partial<Record<'hollow' | 'grotto', HTMLImageElement>> = {};
const U = (n: string) => new URL(`../assets/w3-36/${n}`, import.meta.url).href;
/** the pictures (the catalog's rows w3-36#*: the lead's Hugging Face cut, reference/art/hf36/cut) */
const URLS: Record<Loaded, string> = {
  fern: U('fern.webp'),
  mouth: U('hollow-mouth.webp'),
  puff: U('leaf-puff.webp'),
  hollow: U('hollow-small.webp'),
  grotto: U('grotto.webp'),
  mushroom: U('glow-mushrooms.webp'),
};
let started = false;
/** Grandma's things, painted (the lead's hf36 cut, 128 px tall): their url (the counter's chip and the end card show them as pictures),
 *  and each baked once for the find's pop-up at THING_H world px */
export const THING_H = 34;
const things: Partial<Record<ThingId, Pic>> = {};
/** the rock face (the lead's round 2, rock-face.webp, 512 x 395 opaque): drawn once into each cover's outline, scaled to cover it */
const FACE_URL = U('rock-face.webp');

/** load and bake every piece (once a page; a piece that fails to load stays undrawn) */
export function warmFernArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const id of THINGS) {
    const img = new Image();
    img.onload = () => {
      const h = THING_H * 2, w = Math.max(1, Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      things[id] = c;
    };
    img.src = thingUrl(id);
  }
  const face = new Image();
  face.onload = () => setCoverFace(face);
  face.src = FACE_URL;
  for (const [k, url] of Object.entries(URLS) as Array<[Loaded, string]>) {
    const img = new Image();
    img.onload = () => {
      // (baked once to its drawn size, x2 for a sharp phone: never scaled from the big cut every frame)
      const h = FERN_ART_H[k] * 2;
      const w = Math.max(1, Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      if (!g) return;
      g.drawImage(img, 0, 0, w, h);
      baked[k] = c;
      if (k === 'hollow' || k === 'grotto') walls[k] = img;
      if (k === 'puff') {
        // (the rude fern's sneeze: the same puff, warmer, baked once)
        const wc = document.createElement('canvas');
        wc.width = w;
        wc.height = h;
        const wg = wc.getContext('2d');
        if (!wg) return;
        wg.drawImage(c, 0, 0);
        wg.globalCompositeOperation = 'source-atop';
        wg.fillStyle = 'rgba(232, 170, 96, 0.45)';
        wg.fillRect(0, 0, w, h);
        baked.puffWarm = wc;
      }
    };
    img.src = url;
  }
}
export const fernArtReady = (k: FernPiece): boolean => !!baked[k];

/** THE HOUR on a fern and its leaves (skyHours.ts): laid lighter than on the wood it grows on, so a fern to search still stands out; one copy, made once an hour */
const FERN_HOUR = 0.9, houred = new Map<FernPiece, Pic>();
let houredFor = '';
function inHour(k: FernPiece): Pic | undefined {
  const p = baked[k], hour = skyHour();
  if (!p || !hour) return p ?? undefined;
  if (houredFor !== skyHourKey()) { houredFor = skyHourKey(); houred.clear(); }
  const had = houred.get(k);
  if (had) return had;
  const c = document.createElement('canvas'), g = ((c.width = p.width), (c.height = p.height), c.getContext('2d')), [r, gr, b, a] = hour.wood;
  if (!g) return p;
  g.drawImage(p, 0, 0);
  layHour(g, [r, gr, b, a * FERN_HOUR], 0, 0, c.width, c.height);
  houred.set(k, c);
  return c;
}
/** under the title card: a stage's fern in its hour, so none is made in play */
export function settleFerns(): void { for (const k of ['fern', 'puff', 'puffWarm'] as const) inHour(k); }

/** a piece drawn at its world size (x `scale`), centred on x, its foot at `foot` */
function blit(ctx: CanvasRenderingContext2D, k: FernPiece, x: number, foot: number, scale = 1): boolean {
  const p = k === 'puff' || k === 'puffWarm' ? inHour(k) : baked[k];
  if (!p) return false;
  const h = (p.height / 2) * scale, w = (p.width / 2) * scale;
  ctx.drawImage(p, x - w / 2, foot - h, w, h);
  return true;
}

/** where the glint sits on the fern (px from its foot): high in its fronds */
const GLINT = { dx: 6, up: 54, size: 84, star: 11 } as const;
/** the dew's sparkles (px from its foot) */
const DEW: ReadonlyArray<readonly [number, number]> = [[-26, 30], [4, 58], [26, 26], [-6, 44]];

/** a reused search-hint view (drawSearchHint reads only `search` and `near`): nothing allocated a frame */
const hint = { search: 0, near: false } as unknown as Collectible;

/** one search fern: its picture (parted once a found door), its puff, its glint or dew, and the search hint (`search`/`near`: the relic's) */
export function drawSearchFern(ctx: CanvasRenderingContext2D, f: SearchFern, r: FernRun, search: number, near: boolean, t: number): void {
  const p = inHour('fern');
  if (!p) return;
  const h = p.height / 2, w = p.width / 2;
  const puff = puffShow(r, t);
  const shake = Math.max(puff, search > 0 ? 0.6 : 0);
  ctx.save();
  if (r.part > 0) {
    // the door's fern parts: its two halves swung apart from its middle, about its foot, the passage between them
    const swing = r.part * 0.42;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(f.x + side * r.part * 10, f.y);
      ctx.rotate(side * swing);
      ctx.beginPath();
      ctx.rect(side < 0 ? -w / 2 : 0, -h, w / 2, h);
      ctx.clip();
      ctx.drawImage(p, -w / 2, -h, w, h);
      ctx.restore();
    }
  } else {
    // (a shake: the fronds shiver about the foot)
    ctx.translate(f.x, f.y);
    if (shake > 0) ctx.transform(1, 0, Math.sin(t * 24) * 0.1 * shake, 1 + Math.sin(t * 31) * 0.03 * shake, 0, 0);
    ctx.drawImage(p, -w / 2, -h, w, h);
  }
  ctx.restore();
  ctx.save();
  if (puff > 0) {
    // the puff: a wrong fern's leaves, a rude fern's warmer sneeze; up and out as it fades
    ctx.globalAlpha = puff;
    blit(ctx, f.holds === 'rude' ? 'puffWarm' : 'puff', f.x + (f.holds === 'rude' ? 14 : 0), f.y - 20 - (1 - puff) * 26, 0.8 + (1 - puff) * 0.5);
  }
  if (r.glint > 0.01) {
    // the glint: warm gold, steady while the light is on it
    ctx.globalAlpha = r.glint;
    ctx.drawImage(glowPic('#ffc95a', 'fly'), f.x + GLINT.dx - GLINT.size / 2, f.y - GLINT.up - GLINT.size / 2, GLINT.size, GLINT.size);
    star(ctx, f.x + GLINT.dx, f.y - GLINT.up, GLINT.star, '#fff3c8');
    star(ctx, f.x + GLINT.dx, f.y - GLINT.up, GLINT.star * 0.45, '#ffffff');
  }
  const d = dewShow(r, t);
  if (d > 0) {
    // the dew: one white flash, brief
    ctx.globalAlpha = d;
    ctx.drawImage(glowPic('#ffffff'), f.x - 60, f.y - 100, 120, 120);
    for (const [dx, up] of DEW) star(ctx, f.x + dx, f.y - up, 5 + 6 * d, '#ffffff');
  }
  ctx.restore();
  if (r.part > 0) return;
  hint.search = search;
  hint.near = near;
  ctx.save();
  ctx.translate(f.x, f.y - 26);
  drawSearchHint(ctx, hint, t);
  ctx.restore();
}

/** the found thing: its painted icon pops up out of its fern and rises over the find's words (engine.ts "GRANDMA'S <NAME>!"); drawn in
 *  front of everything but the veil, so a hollow's rock never hides it */
export function drawFoundThing(ctx: CanvasRenderingContext2D, f: SearchFern, r: FernRun, t: number): void {
  const rise = foundShow(r, t);
  const pic = f.thing ? things[f.thing] : undefined;
  if (rise < 0 || !pic) return;
  ctx.save();
  const pop = Math.min(1, rise / 0.12), k = 0.6 + 0.4 * pop + 0.08 * Math.sin(Math.min(1, rise / 0.25) * Math.PI);
  ctx.globalAlpha = rise > 0.75 ? (1 - rise) / 0.25 : 1;
  const ph = THING_H * k, pw = (pic.width / pic.height) * ph;
  const y = f.y - 96 - rise * 40;
  ctx.drawImage(glowPic('#ffe7a0'), f.x - ph, y - ph * 1.5, ph * 2, ph * 2);
  ctx.drawImage(pic, f.x - pw / 2, y - ph, pw, ph);
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, col: string): void {
  const k = s * 0.3;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + k, y - k); ctx.lineTo(x + s, y); ctx.lineTo(x + k, y + k);
  ctx.lineTo(x, y + s); ctx.lineTo(x - k, y + k); ctx.lineTo(x - s, y); ctx.lineTo(x - k, y - k);
  ctx.closePath();
  ctx.fill();
}

/** a fern door's passage: the painted mouth (the low black hole) at the door, its foot on the floor (puzzlePlay.ts drawFernPassage) */
export function drawHollowMouth(ctx: CanvasRenderingContext2D, x: number, foot: number): boolean {
  return blit(ctx, 'mouth', x, foot + 6);
}

/**
 * A HOLLOW'S BACK WALL (ENG-36G round 2, the lead 2:16 PM: never stretched, no hard edge, no glow of its own). Both walls (the small
 * hollow, the glowworm grotto) are 1344 x 768 paintings; a room's box can be anything from about 3:1 (a pocket room) to 6:1 (3-6's last
 * hollow, 1700 x 300). How it is fitted, in world px:
 *   - its FLOOR on the room's floor (the painting's foreground ground is its bottom edge): every fit is anchored to the bottom;
 *   - its CEILING kept: at least `keep` of the painting's height shows (its top 12% is bare rock over the first row of lights), so the
 *     glowworm roof and the floor line both show in any box;
 *   - a box the painting covers keeping that much: one picture, scaled to cover, centred across, the overflow cropped;
 *   - a wider box: the picture scaled so `keep` of it fills the height, repeated across MIRRORED from the middle out (the original in
 *     the middle; each neighbour its mirror, so every join meets itself: no seam), each copy keeping the picture's shape;
 *   - then darkened once by `shade` (it sits in the cave's light: the veil, Dot's lamp and the room's glowworms light it, it does not
 *     glow), and its four sides feathered (`feather` px; the floor's `floorFeather`) into the dark round it.
 * Baked once a room (and again if its picture changes), at up to 2x for a phone's screen, never wider than 4096 px.
 */
export const WALL = { keep: 0.88, shade: 0.46, feather: 48, floorFeather: 10 } as const;
/** one copy of the painting in a wall: its source rect (picture px) and where it lands across the box (world px; every copy fills the
 *  box's height), mirrored or not */
export interface WallTile { sx: number; sy: number; sw: number; sh: number; dx: number; dw: number; flip: boolean }
/** how a picture `picW` x `picH` fills a box `boxW` x `boxH` (WALL; pure: the tests read it) */
export function wallTiles(boxW: number, boxH: number, picW: number, picH: number): WallTile[] {
  const cover = Math.max(boxW / picW, boxH / picH);
  if (boxH / (picH * cover) >= WALL.keep - 1e-9) {
    const sw = boxW / cover, sh = boxH / cover;
    return [{ sx: (picW - sw) / 2, sy: picH - sh, sw, sh, dx: 0, dw: boxW, flip: false }];
  }
  const sh = picH * WALL.keep, s = boxH / sh;
  return mirroredTiles(boxW, picW, s, picH - sh, sh);
}

/** copies of a picture drawn at scale `s` (its source rows sy..sy+sh filling the box's height), across a box `boxW` wide: the original
 *  in the middle, each neighbour its mirror, so every join meets itself (no seam) */
function mirroredTiles(boxW: number, picW: number, s: number, sy: number, sh: number): WallTile[] {
  const tw = picW * s;
  const out: WallTile[] = [];
  const mid = (boxW - tw) / 2;
  const n = Math.ceil((boxW / 2 - tw / 2) / tw) + 1;
  for (let i = -n; i <= n; i++) {
    const dx = mid + i * tw, d0 = Math.max(0, dx), d1 = Math.min(boxW, dx + tw);
    if (d1 - d0 < 0.5) continue;
    const flip = Math.abs(i) % 2 === 1;
    // (a mirrored copy shows its source right to left: the box's d0 is the picture's (dx + tw - d0) / s from its left)
    const sx = flip ? (dx + tw - d1) / s : (d0 - dx) / s;
    out.push({ sx, sy, sw: (d1 - d0) / s, sh, dx: d0, dw: d1 - d0, flip });
  }
  return out;
}

/**
 * How a rock cover's painted face fills a cover `boxW` x `boxH` (ENG-36R job 7, the lead's ruling (a), 12-11): at ITS OWN SCALE, never
 * stretched past it: scale max(1, boxH / picH) (never smaller than its own pixels; taller only as the box is taller), its floor on the
 * cover's floor, the picture itself at the mouth's side and copies on across the width, each mirrored (every join meets itself, as a back
 * wall's do). One
 * picture scaled to cover a 1700 px hollow blew it up 3.86x: its moss tuft became a flat lime shape at 3-6's last door. Pure: tests read it.
 */
export function faceTiles(boxW: number, boxH: number, picW: number, picH: number, from: 'left' | 'right' = 'left'): WallTile[] {
  const s = Math.max(1, boxH / picH), sh = boxH / s, sy = picH - sh, tw = picW * s;
  // (the picture itself at the MOUTH's side (`from`: where he stands to see the cover), the mirrored copies on into the room: the first
  //  join is a whole face (about 570 px) in from the mouth, never at the door he looks at)
  const out: WallTile[] = [];
  for (let i = 0; i * tw < boxW - 0.5; i++) {
    const a = i * tw, b = Math.min(boxW, a + tw), w = b - a;
    const flip = i % 2 === 1;
    // (the part of copy i that is in the box: from its mouth-side edge; a mirrored copy shows the picture's far edge first)
    const sxL = flip ? picW - w / s : 0;
    // (from the right: the same row mirrored across the box, each copy flipped and placed from the right edge)
    out.push({ sx: sxL, sy, sw: w / s, sh, dx: from === 'left' ? a : boxW - b, dw: w, flip: from === 'left' ? flip : !flip });
  }
  return from === 'left' ? out : out.reverse();
}

const wallBakes = new WeakMap<Hollow, { c: HTMLCanvasElement; src: HTMLImageElement }>();
/** a room's wall, baked: its copies, darkened, its edges feathered (once a room) */
function wallBake(h: Hollow): HTMLCanvasElement | null {
  const src = walls[h.back === 'grotto' ? 'grotto' : 'hollow'];
  if (!src) return null;
  const had = wallBakes.get(h);
  if (had && had.src === src) return had.c;
  if (typeof document === 'undefined') return null;
  const W = h.x1 - h.x0, H = h.floor - h.top + 4, k = Math.min(2, 4096 / W);
  const c = document.createElement('canvas');
  c.width = Math.ceil(W * k);
  c.height = Math.ceil(H * k);
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(k, k);
  const pw = src.naturalWidth || src.width, ph = src.naturalHeight || src.height;
  for (const t of wallTiles(W, H, pw, ph)) {
    if (!t.flip) g.drawImage(src, t.sx, t.sy, t.sw, t.sh, t.dx, 0, t.dw, H);
    else {
      g.save();
      g.translate(t.dx + t.dw, 0);
      g.scale(-1, 1);
      g.drawImage(src, t.sx, t.sy, t.sw, t.sh, 0, 0, t.dw, H);
      g.restore();
    }
  }
  // (in the cave's light, not a light of its own)
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(3, 9, 12, ${WALL.shade})`;
  g.fillRect(0, 0, W, H);
  // (the four edges feathered into the dark: each side's band faded out to nothing at the box's edge)
  g.globalCompositeOperation = 'destination-out';
  const F = Math.min(WALL.feather, W / 4, H / 3), B = WALL.floorFeather;
  const band = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, 'rgba(0, 0, 0, 1)');
    gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.fillRect(rx, ry, rw, rh);
  };
  band(0, 0, F, 0, 0, 0, F, H);
  band(W, 0, W - F, 0, W - F, 0, F, H);
  band(0, 0, 0, F, 0, 0, W, F);
  band(0, H, 0, H - B, 0, H - B, W, B);
  g.globalCompositeOperation = 'source-over';
  wallBakes.set(h, { c, src });
  return c;
}

/** a pocket room's back wall, painted (the small hollow; the glowworm grotto for a hollow laid `back: 'grotto'`), fitted to its box
 *  (WALL): drawn behind him and the room's things */
export function drawHollowBack(ctx: CanvasRenderingContext2D, h: Hollow): void {
  const c = wallBake(h);
  if (c) ctx.drawImage(c, h.x0, h.top, h.x1 - h.x0, h.floor - h.top + 4);
}

/** a glowing mushroom's own warm halo (a code touch, STAGE-RULES §4): across, and its strength; under the veil, its light opens on it */
const SPORE = { size: 46, a: 0.5, up: 16 } as const;
/**
 * the glowing mushrooms (ENG-36G; GeneratedStage.glowMushrooms): each painted ~0.4 Pokey tall, its foot on its floor, a small warm halo
 * behind it, a slow breath each its own (by its x); only those between `x0` and `x1` (the view, world px). Drawn behind him, under the
 * veil: its own light in the veil (fernPiece.ts mushroomLight) is what shows it in the dark
 */
export function drawGlowMushrooms(ctx: CanvasRenderingContext2D, list: ReadonlyArray<{ x: number; y: number }>, x0: number, x1: number, t: number): void {
  const p = baked.mushroom;
  if (!p) return;
  const halo = glowPic('#7fe8e0');
  const h = p.height / 2, w = p.width / 2;
  ctx.save();
  for (const m of list) {
    if (m.x + w < x0 || m.x - w > x1) continue;
    const breath = 0.85 + 0.15 * Math.sin(t * 1.3 + m.x * 0.05);
    ctx.globalAlpha = SPORE.a * breath;
    ctx.drawImage(halo, m.x - SPORE.size / 2, m.y - SPORE.up - SPORE.size / 2, SPORE.size, SPORE.size);
    ctx.globalAlpha = 1;
    ctx.drawImage(p, m.x - w / 2, m.y - h + 2, w, h);
  }
  ctx.restore();
}

/** the rock face's picture (the lead's rock-face.webp, when it lands), and a cover's own bake: its outline follows the room */
let rockFace: CanvasImageSource | null = null;
let faceVer = 0;
/** a painted face for the covers (tiled inside each cover's outline); each cover is baked again the next time it is drawn */
export function setCoverFace(pic: CanvasImageSource | null): void {
  rockFace = pic;
  faceVer++;
}
/** the fern door's mouth as the cover leaves it open: the painted mouth's half width past the door's middle, and its height (world px) */
const MOUTH_OPEN = { right: 30, up: 108 } as const;
/** how far a cover's outline reaches over the rock round the room, and its feather (world px) */
const COVER = { over: 26, feather: 9 } as const;
const coverBakes = new WeakMap<Hollow, { c: HTMLCanvasElement; ver: number; x: number; y: number }>();

/** a wobble along an edge: the same for the same place every time (no random), 0..1 */
const wob = (k: number): number => 0.5 + 0.3 * Math.sin(k * 0.071) + 0.2 * Math.sin(k * 0.19 + 1.3);

/**
 * the cover's outline (world px), round the room and over its ceiling's rock, never past its mouth: a fern door's mouth stays open (the
 * painted mouth is drawn there), and over the door the cover reaches back over the gate's rock to the door's own top
 */
function coverPath(g: CanvasRenderingContext2D, h: Hollow, ox: number, oy: number): void {
  const o = COVER.over;
  const left = h.x0 - o, right = h.x1 + o, top = h.top - o;
  const pts: Array<[number, number]> = [];
  // (up the left side, along the top, down the right side; each edge wobbles inward up to 12 px)
  const leftFoot = h.cover === 'rock' && h.mouth === 'left' ? h.x0 + MOUTH_OPEN.right : left;
  if (h.cover === 'rock' && h.mouth === 'left') {
    pts.push([leftFoot, h.floor], [leftFoot, h.floor - MOUTH_OPEN.up]);
    pts.push([h.x0 - 90 - o * 0.5, h.floor - MOUTH_OPEN.up - 4]);
  } else pts.push([left + 6, h.floor]);
  for (let y = h.floor - MOUTH_OPEN.up - 30; y > top; y -= 22) pts.push([left + 12 * wob(y) - (h.cover === 'rock' && h.mouth === 'left' ? 90 - o : 0), y]);
  for (let x = left; x < right; x += 26) pts.push([x, top + 12 * wob(x)]);
  for (let y = top; y < h.floor; y += 22) pts.push([right - 12 * wob(y + 400), y]);
  pts.push([right - 6, h.floor]);
  g.beginPath();
  g.moveTo(pts[0][0] - ox, pts[0][1] - oy);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] - ox, pts[i][1] - oy);
  g.closePath();
}

/** a cover baked once (and again when the rock face lands): its outline filled, the face tiled in it, its edge feathered */
function coverBake(h: Hollow): { c: HTMLCanvasElement; ver: number; x: number; y: number } | null {
  const had = coverBakes.get(h);
  if (had && had.ver === faceVer) return had;
  if (typeof document === 'undefined') return null;
  const pad = 120 + COVER.feather * 2;
  const x = h.x0 - pad, y = h.top - pad;
  const c = had?.c ?? document.createElement('canvas');
  c.width = Math.ceil(h.x1 - h.x0 + pad * 2);
  c.height = Math.ceil(h.floor - h.top + pad + 4);
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, c.width, c.height);
  // (the feather: the outline drawn blurred once, at the bake; then the face kept only inside it)
  g.filter = `blur(${COVER.feather}px)`;
  g.fillStyle = h.cover === 'rock' ? '#161611' : '#0e140e';
  coverPath(g, h, x, y);
  g.fill();
  g.filter = 'none';
  // (the bottom edge is the ground: solid to the floor, not feathered)
  g.save();
  coverPath(g, h, x, y);
  g.clip();
  g.fillRect(0, h.floor - y - COVER.feather * 2, c.width, COVER.feather * 2 + 4);
  g.restore();
  if (rockFace && h.cover === 'rock') {
    g.globalCompositeOperation = 'source-atop';
    // (the face at its own scale, copied across mirrored, its floor on the cover's floor: faceTiles; never stretched to the cover's width)
    const fw = (rockFace as { width: number }).width, fh = (rockFace as { height: number }).height;
    for (const t of faceTiles(c.width, c.height, fw, fh, h.mouth === 'right' ? 'right' : 'left')) {
      if (!t.flip) g.drawImage(rockFace, t.sx, t.sy, t.sw, t.sh, t.dx, 0, t.dw, c.height);
      else {
        g.save();
        g.translate(t.dx + t.dw, 0);
        g.scale(-1, 1);
        g.drawImage(rockFace, t.sx, t.sy, t.sw, t.sh, 0, 0, t.dw, c.height);
        g.restore();
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  const out = { c, ver: faceVer, x, y };
  coverBakes.set(h, out);
  return out;
}

/** a hollow's cover, `shown` 0..1: in front of him, its outline following the room, faded as he goes in */
export function drawHollowCover(ctx: CanvasRenderingContext2D, h: Hollow, shown: number): void {
  if (shown <= 0.01) return;
  const b = coverBake(h);
  if (!b) return;
  ctx.save();
  ctx.globalAlpha = shown;
  ctx.drawImage(b.c, b.x, b.y);
  ctx.restore();
}
