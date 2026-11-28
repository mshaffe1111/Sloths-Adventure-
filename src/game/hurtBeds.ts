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
import { bakeThorns, hollowSpan, hurtPits, thornBedSpan, THORN_BED, type PitGap } from './w1Pits.ts';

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
const hollowsOf = (platforms: readonly Platform[]) => {
  let v = hollowsCache.get(platforms);
  if (!v) hollowsCache.set(platforms, (v = hurtPits(platforms)));
  return v;
};
const baked = new WeakMap<PitGap, { c: HTMLCanvasElement; ox: number; oy: number } | null>();

function bakeStrip(g: PitGap, bed: HurtBed, sheet: CanvasImageSource): { c: HTMLCanvasElement; ox: number; oy: number } | null {
  const [fx, fy, fw, fh] = bed.frame!, th = (STRIP_TILE * fh) / fw, lift = (STRIP_TILE * (bed.rest ?? 0)) / fw;
  const [s0, s1] = thornBedSpan(g), ox = Math.floor(s0), W = Math.ceil(s1 - ox) + 2, H = Math.ceil(th) + 2;
  if (typeof document === 'undefined' || W <= 0) return null;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const k = c.getContext('2d');
  if (!k) return null;
  for (let x = -((g.x0 * 7) % 60); x < W; x += STRIP_TILE * 0.92) k.drawImage(sheet, fx, fy, fw, fh, x, 0, STRIP_TILE, th);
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
      if (bed.kind === 'brambles') {
        // (bakeThorns' canvas starts at the hollow's span, the x World 1's own draw uses, w1Pits.ts h.ox)
        const c = bakeThorns(g, ims[0]!, ims[1]!);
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
