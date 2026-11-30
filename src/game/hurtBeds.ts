/**
 * The world-agnostic hurt-bed painter (ENG-THORN, R-165.604): a hollow's hurt floor (gen2 WorldManifest.hurtFloor, a piece marked
 * `pit: 'hurt'` wall to wall between two banks) drawn by the art family its piece names (Platform.floorArt), never by a world number.
 * A world with a pit painter of its own (WorldManifest.pitPainter, today World 1's w1Pits.ts) keeps it: its hurt floors carry no
 * floorArt (or a look w1Pits draws itself), so nothing here draws on them. A world with none (World 3) gets its hurt floor's art stamped
 * on the piece by the lay (pipeline.ts, the hurt branch) and drawn here, over the ground.
 *
 * The pictures are ones that ship and that the master catalogue allows in the world (src/game/art/inventory/w3.json):
 *  - 'w3-thorn': the cut brambles w1-thorn-bramble-long and -b (rows tagged for worlds 3, 6, 10, 1; grounded; scale 0.63), the same
 *    files World 1's thorn bed draws, laid by the same bake (w1Pits.ts bakeThorns: 210 / 170 px wide, about 82 px tall against Pokey's
 *    drawn 89.1, feet sunk 34 px into the floor), so a thorn reads as one before he touches it (STAGE-RULES §4, painted art).
 *  - 'w3-moss': the grotto kit's moss strip (w3#mossStrip, kits/w3.webp 0,1072 585x157, "in game"): Easy's soft hollow, nothing that
 *    looks like it hurts.
 * Each hollow is baked once (one canvas); a frame draws one image per hollow in view (PERFORMANCE-RULES §1).
 */
import type { Platform } from './types.ts';
import { bakeThorns, hollowSpan, hurtPits, thornBedSpan, THORN_BED, THORN_LIFT, type PitGap } from './w1Pits.ts';

const BRAMBLE_LONG = new URL('../assets/props/pits/w1-thorn-long.webp', import.meta.url).href;
const BRAMBLE_LOW = new URL('../assets/props/pits/w1-thorn-low.webp', import.meta.url).href;
const KIT_W3 = new URL('../assets/kits/w3.webp', import.meta.url).href;

export interface HurtBed {
  /** the shipped files it draws from */
  files: readonly string[];
  /** 'brambles': two pictures laid side by side wall to wall (bakeThorns); 'strip': one frame of a sheet tiled along the floor's top */
  kind: 'brambles' | 'strip';
  /** a strip's frame on its sheet (x, y, w, h) and the row of it that sits on the floor's top (px of the frame) */
  frame?: readonly [number, number, number, number];
  rest?: number;
  /** does it look like it hurts (a hurt bed must; a soft one must not) */
  hurts: boolean;
}

/** every hurt floor art a world names: World 1's row is listed so the registry covers it (w1Pits.ts draws World 1's, with its pit look) */
export const HURT_BEDS: Record<string, HurtBed> = {
  'w1-thorn': { files: [BRAMBLE_LONG, BRAMBLE_LOW], kind: 'brambles', hurts: true },
  'w3-thorn': { files: [BRAMBLE_LONG, BRAMBLE_LOW], kind: 'brambles', hurts: true },
  'w3-moss': { files: [KIT_W3], kind: 'strip', frame: [0, 1072, 585, 157], rest: 59, hurts: false },
};

/** a moss strip tile's width in world px (its height follows its frame: about 54 px, the floor's top 20 px down it) */
export const STRIP_TILE = 200;

const pics = new Map<string, HTMLImageElement>();
const pic = (url: string): HTMLImageElement | undefined => {
  let im = pics.get(url);
  if (!im && typeof Image !== 'undefined') {
    im = new Image();
    im.src = url;
    pics.set(url, im);
  }
  return im && im.complete && im.naturalWidth > 0 ? im : undefined;
};

/** a hollow's art: its piece's own, else the caller's (a test's toy) */
const artOf = (g: PitGap, art?: string) => g.look ?? art;
const hollowsCache = new WeakMap<readonly Platform[], PitGap[]>();
/**
 * every hurt floor on the stage: the hollows World 1's finder reads (w1Pits.ts hurtPits: a wall on a side reaching down to the floor), and
 * a WALL-LESS one, a hurt floor that names its art with no bank reaching it (a tower's: its lips are 24 px branches, ENG-THORN's probe on
 * 3-1's way down), its bed on its own width (`lone`)
 */
const hollowsOf = (platforms: readonly Platform[]) => {
  let v = hollowsCache.get(platforms);
  if (!v) {
    const walled = hurtPits(platforms);
    const lone = platforms.filter((f) => f.pit === 'hurt' && !f.broken && !!f.floorArt && !walled.some((g) => g.x0 === f.x && g.floor === f.y))
      .map((f): PitGap & { lone: true } => ({ x0: f.x, x1: f.x + f.width, top: f.y, kind: 'hurt', floor: f.y, lipL: false, lipR: false, walls: [f.y, f.y], look: f.floorArt, lone: true }));
    hollowsCache.set(platforms, (v = [...walled, ...lone]));
  }
  return v;
};
const isLone = (g: PitGap) => (g as PitGap & { lone?: boolean }).lone === true;
/** a wall-less bed's pictures overhang its floor by this much a side (px), no more: the brambles stand on the floor, never on air */
export const LONE_OVERHANG = 6;
/** a wall-less bed's moss runs this far past the bed each side, fading out over it (px): the soft floor itself is all full moss */
export const STRIP_FEATHER = 16;
/** how far a wall-less bed's moss hangs down the shelf's face under the floor's top (px): within the world's 24 px shelf */
export const LONE_MOSS_DEPTH = 22;

/**
 * THE DANGER READ (ENG-THORN-h, R-165.604; STAGE-RULES §5b 3: a hazard looks dangerous, a safe thing looks safe). Baked once with the bed,
 * never per frame. The world's dark covers a bed like anything else: unlit it stays dark (revealing it is the light's job); lit, it reads:
 *  - THORN_RIM: a pale rim on every top-facing edge of the brambles, strongest at their tips and fading down them, so the spines catch
 *    the light as sharp points at phone size (the painted art kept under it);
 *  - MOSS_SHEEN: Easy's moss lifted to a fresh green with a soft pale sheen along its top: a cushion, clearly not a plain mossy shelf.
 * World 1's own pits (w1Pits.ts) are never drawn here, so they do not move.
 */
export const THORN_RIM = { colour: 'rgb(255, 243, 224)', alpha: 1, dy: 4, fall: 0.8 } as const;
/**
 * THORN_TIP (the lead's ruling on box 8's lit sheet: upright at phone size the rimmed brambles still read as brown twigs): a warm
 * red-brown accent on the top-facing ends of the brambles, deeper than the rim and laid UNDER it, fading down them, so each spine reads
 * pale point, red-brown thorn, brown cane: 'spiky, it hurts'. Laid at part alpha, so the painted art shows through it.
 */
export const THORN_TIP = { colour: 'rgb(204, 66, 36)', alpha: 0.85, dy: 10, fall: 0.6 } as const;
export const MOSS_SHEEN = { colour: 'rgb(232, 255, 196)', alpha: 0.75, dy: 5, fall: 1, lift: 'brightness(1.65) saturate(1.5)' } as const;

/** a pale rim on `c`'s top-facing edges (the shape less itself moved `dy` down), fading to nothing `fall` of the way down; in place */
function rimLight(c: HTMLCanvasElement, rim: { colour: string; alpha: number; dy: number; fall: number }): void {
  if (typeof document === 'undefined' || !c.width || !c.height) return;
  const r = document.createElement('canvas');
  r.width = c.width;
  r.height = c.height;
  const k = r.getContext('2d'), ck = c.getContext('2d');
  if (!k || !ck) return;
  k.drawImage(c, 0, 0);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = rim.colour;
  k.fillRect(0, 0, r.width, r.height);
  k.globalCompositeOperation = 'destination-out';
  k.drawImage(c, 0, rim.dy);
  k.globalCompositeOperation = 'destination-in';
  const fade = k.createLinearGradient(0, 0, 0, r.height * rim.fall);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  k.fillStyle = fade;
  k.fillRect(0, 0, r.width, r.height);
  ck.save();
  ck.globalAlpha = rim.alpha;
  ck.globalCompositeOperation = 'source-atop';
  ck.drawImage(r, 0, 0);
  ck.restore();
}
/** a picture with a canvas filter applied, made once per picture and filter (a filter per bake cost milliseconds on its first frame) */
const liftedPics = new Map<string, CanvasImageSource>();
function liftOnce(im: HTMLImageElement, filter: string): CanvasImageSource {
  const key = `${im.src}|${filter}`;
  let v = liftedPics.get(key);
  if (!v) {
    const c = typeof document === 'undefined' ? null : document.createElement('canvas'), k = c?.getContext('2d');
    if (c && k) {
      c.width = im.width;
      c.height = im.height;
      k.filter = filter;
      k.drawImage(im, 0, 0);
      k.filter = 'none';
    }
    liftedPics.set(key, (v = c && k ? c : im));
  }
  return v;
}

/** a wall-less floor's thorn bed: the brambles scaled to the floor's width, standing on its top, their feet sunk and faded into it */
function bakeLone(g: PitGap, longPic: HTMLImageElement, lowPic: HTMLImageElement): { c: HTMLCanvasElement; ox: number; oy: number } | null {
  if (typeof document === 'undefined') return null;
  // (lifted as World 1's thorn bed is, w1Pits.ts THORN_LIFT: unlifted, the brambles read as a dark tangle in the grotto, ENG-THORN-g's stills)
  const long = { im: liftOnce(longPic, THORN_LIFT), width: longPic.width, height: longPic.height }, low = { im: liftOnce(lowPic, THORN_LIFT), width: lowPic.width, height: lowPic.height };
  const w = g.x1 - g.x0 + LONE_OVERHANG * 2, n = Math.max(1, Math.round(w / (THORN_BED.low * 0.7)));
  const bw = Math.min(THORN_BED.long, (w / n) * 1.35), tall = Math.ceil((bw * Math.max(long.height / long.width, low.height / low.width)) + 2);
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = tall;
  const k = c.getContext('2d');
  if (!k) return null;
  for (let i = 0; i < n; i++) {
    const im = i % 2 === 0 ? long : low, bh = (bw * im.height) / im.width, x = (w - bw) * (n === 1 ? 0.5 : i / (n - 1));
    k.drawImage(im.im, x, tall - bh, bw, bh);
  }
  rimLight(c, THORN_TIP);
  rimLight(c, THORN_RIM);
  k.globalCompositeOperation = 'destination-out';
  const sink = Math.min(THORN_BED.sink, tall * 0.3), f = k.createLinearGradient(0, tall - sink - 4, 0, tall);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(1, 'rgba(0,0,0,1)');
  k.fillStyle = f;
  k.fillRect(0, tall - sink - 4, c.width, sink + 4);
  return { c, ox: g.x0 - LONE_OVERHANG, oy: (g.floor ?? g.top) + sink - tall };
}
const baked = new WeakMap<PitGap, { c: HTMLCanvasElement; ox: number; oy: number } | null>();

function bakeStrip(g: PitGap, bed: HurtBed, sheet: CanvasImageSource): { c: HTMLCanvasElement; ox: number; oy: number } | null {
  const [fx, fy, fw, fh] = bed.frame!, th = (STRIP_TILE * fh) / fw, lift = (STRIP_TILE * (bed.rest ?? 0)) / fw;
  const [s0, s1] = isLone(g) ? [g.x0 - STRIP_FEATHER, g.x1 + STRIP_FEATHER] : thornBedSpan(g), ox = Math.floor(s0), W = Math.ceil(s1 - ox) + 2;
  // (a wall-less bed lies on a shelf (pipeline.ts, NO BED FLOATS): its moss hangs over the shelf's face, never below it, where the frame's
  // stone band showed as a dark smear under the slab, box 4's stills)
  const H = isLone(g) ? Math.ceil(lift + LONE_MOSS_DEPTH) : Math.ceil(th) + 2;
  if (typeof document === 'undefined' || W <= 0) return null;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const k = c.getContext('2d');
  if (!k) return null;
  // (a soft bed's moss lifted to a fresh green, MOSS_SHEEN: the soft cushion reads apart from the shelf's own darker moss)
  if (!bed.hurts) k.filter = MOSS_SHEEN.lift;
  for (let x = -((g.x0 * 7) % 60); x < W; x += STRIP_TILE * 0.92) k.drawImage(sheet, fx, fy, fw, fh, x, 0, STRIP_TILE, th);
  k.filter = 'none';
  if (!bed.hurts) rimLight(c, MOSS_SHEEN);
  // (a wall-less bed's moss (ENG-THORN box 4): no bank hides its ends, and the canvas cut the tiles straight there, so Easy's moss read as a
  // hard-edged dark box (the lead's ruling on box 3's stills). Its ends fade out over STRIP_FEATHER px each side, outside the bed's own
  // width, so the moss lies on the shelf under it as a cushion, full over the soft floor and soft-edged past it)
  if (isLone(g)) {
    k.globalCompositeOperation = 'destination-out';
    for (const [a, b] of [[0, STRIP_FEATHER], [W, W - STRIP_FEATHER]] as const) {
      const fade = k.createLinearGradient(a, 0, b, 0);
      fade.addColorStop(0, 'rgba(0,0,0,1)');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      k.fillStyle = fade;
      k.fillRect(Math.min(a, b), 0, STRIP_FEATHER, H);
    }
    const foot = k.createLinearGradient(0, H - 8, 0, H);
    foot.addColorStop(0, 'rgba(0,0,0,0)');
    foot.addColorStop(1, 'rgba(0,0,0,1)');
    k.fillStyle = foot;
    k.fillRect(0, H - 8, W, 8);
    k.globalCompositeOperation = 'source-over';
  }
  return { c, ox, oy: (g.floor ?? g.top) - lift };
}

/**
 * Draw every hollow in view whose art this painter has a row for. `art`: the art of a hollow whose piece names none (a toy; the game
 * passes none, so World 1's hollows, which name none, are never drawn here). `forceReady` (tests): draw whether or not the pictures
 * are in, through the pictures' stand-ins. True when something was drawn.
 */
export function drawHurtBeds(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], view: { x0: number; x1: number }, art?: string, opts: { forceReady?: boolean } = {}): boolean {
  let any = false;
  for (const g of hollowsOf(platforms)) {
    const a = artOf(g, art), bed = a ? HURT_BEDS[a] : undefined;
    if (!bed || g.floor === undefined || g.x1 < view.x0 - 200 || g.x0 > view.x1 + 200) continue;
    if (opts.forceReady) {
      // (a test: the pictures' stand-ins, one drawImage per picture the bed lays)
      const n = bed.kind === 'strip' ? Math.max(1, Math.ceil((g.x1 - g.x0) / STRIP_TILE)) : Math.max(1, Math.ceil((g.x1 - g.x0) / THORN_BED.low));
      for (let i = 0; i < n; i++) ctx.drawImage({} as CanvasImageSource, g.x0, g.floor);
      any = true;
      continue;
    }
    const ims = bed.files.map(pic);
    if (ims.some((im) => !im)) continue;
    let b = baked.get(g);
    if (b === undefined) {
      if (bed.kind === 'brambles' && isLone(g)) b = bakeLone(g, ims[0]!, ims[1]!);
      else if (bed.kind === 'brambles') {
        // (bakeThorns' canvas starts at the hollow's span, the x World 1's own draw uses, w1Pits.ts h.ox)
        const c = bakeThorns(g, ims[0]!, ims[1]!);
        // (its own canvas, baked for this painter only: World 1's draw bakes its own, so the rim never reaches World 1's pits)
        if (c) {
          rimLight(c, THORN_TIP);
          rimLight(c, THORN_RIM);
        }
        b = c ? { c, ox: Math.floor(hollowSpan(g)[0]), oy: g.floor + THORN_BED.sink - c.height } : null;
      } else b = bakeStrip(g, bed, ims[0]!);
      baked.set(g, b);
    }
    if (!b) continue;
    ctx.drawImage(b.c, b.ox, b.oy);
    any = true;
  }
  return any;
}
