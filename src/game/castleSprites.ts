/**
 * Painted castles for the story. The Highland Fortress in the World 10 story pictures used to be four flat towers drawn in code; these are
 * painted moonlit castles (from the castle sheet, upscaled and cleaned) that fill the picture behind the actors.
 *
 * Each painting is drawn at the picture's height and centred on its castle, with feathered side edges over the colours of
 * its own two sides, which fill any extra width (the story picture is 16:9 on a phone and wider on a desktop). Both layers are built once when
 * the image has loaded. A switch like the other painted art: `?castles=classic` brings the drawn fortress back, which is also what
 * shows until the image has loaded (draw returns false).
 */
import { trackAtlas } from './atlasLoader.ts';

export const DEFAULT_SPRITE_CASTLES = true;

/** the castle the Highland Fortress is, unless a picture asks for another */
export const FORTRESS_CASTLE = 6;

/** the castles shipped: where the castle stands across the painting (0-1), and how much of its height is sky added over the first painting (px: it stands above the picture's
 *  own fit, so nothing below it moves. The fortress's painting ended in the middle of its moon: tools/art/storyart/castle_sky.py) */
export const CASTLES: Record<number, { name: string; x: number; sky?: number }> = {
  5: { name: "Midnight's Grim", x: 0.4 },
  6: { name: 'Peak of Peril', x: 0.66, sky: 420 },
  7: { name: 'Overgrown Tower', x: 0.62 },
};

let enabled: boolean | null = null;
function isEnabled(): boolean {
  if (enabled !== null) return enabled;
  let v = DEFAULT_SPRITE_CASTLES;
  try {
    const q = new URLSearchParams(location.search).get('castles');
    if (q === 'sprite') v = true;
    else if (q === 'classic') v = false;
    else if (localStorage.getItem('sloth_castles') === 'classic') v = false;
  } catch {
    /* no window or storage: keep the default */
  }
  enabled = v;
  return v;
}

interface Built { fg: HTMLCanvasElement; bg: HTMLCanvasElement; w: number; h: number }
const built: Record<number, Built | undefined> = {};
const loading: Record<number, boolean | undefined> = {};

const urls: Record<number, string> = {
  5: new URL('../assets/story/castle5.webp', import.meta.url).href,
  6: new URL('../assets/story/castle6.webp', import.meta.url).href,
  7: new URL('../assets/story/castle7.webp', import.meta.url).href,
};

function build(img: HTMLImageElement): Built {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  // the sharp layer: the painting with its side and bottom edges feathered away
  const fg = document.createElement('canvas');
  fg.width = w;
  fg.height = h;
  const g = fg.getContext('2d')!;
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  const hx = g.createLinearGradient(0, 0, w, 0);
  hx.addColorStop(0, 'rgba(0,0,0,0)');
  hx.addColorStop(0.14, 'rgba(0,0,0,1)');
  hx.addColorStop(0.86, 'rgba(0,0,0,1)');
  hx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hx;
  g.fillRect(0, 0, w, h);
  const vy = g.createLinearGradient(0, 0, 0, h);
  vy.addColorStop(0, 'rgba(0,0,0,0)');
  vy.addColorStop(0.12, 'rgba(0,0,0,1)');
  vy.addColorStop(0.9, 'rgba(0,0,0,1)');
  vy.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = vy;
  g.fillRect(0, 0, w, h);
  // the filler: the painting's own two sides, each as one soft column, going on outward (its middle was used till 12-31, and beside the castle stood a gray slab: the moon, blown up).
  // The middle third of it is the painting's height; its first line and its last go on above and below
  const bg = document.createElement('canvas');
  bg.width = 2;
  bg.height = 96;
  const b = bg.getContext('2d')!;
  b.imageSmoothingQuality = 'high';
  for (const [at, x] of [[0, 0], [w * 0.95, 1]] as const) {
    b.drawImage(img, at, 0, w * 0.05, 8, x, 0, 1, 32);
    b.drawImage(img, at, h - 8, w * 0.05, 8, x, 64, 1, 32);
    b.drawImage(img, at, 0, w * 0.05, h, x, 32, 1, 32);
  }
  return { fg, bg, w, h };
}

function load(n: number) {
  if (loading[n] || typeof Image === 'undefined' || !urls[n]) return;
  loading[n] = true;
  const img = new Image();
  trackAtlas(img, urls[n], () => { built[n] = build(img); }, () => { loading[n] = false; });
}

/** true when the painted castles are on (starts loading the one asked for) */
export function castlePainted(n: number): boolean {
  if (!isEnabled()) return false;
  load(n);
  return !!built[n];
}

/**
 * paints castle `n` over a w x h picture, and `top` more above it upright (it overscans the bottom so a lifted picture never shows a gap). `t` drifts it very slowly.
 * `tall`, upright: the first line of the picture the screen shows and the ground they stand on. The painting is fitted between the two: over the whole tall picture (till 12-24) its castle was off the top, and only rock was left.
 * Returns false when the painted castle is off or not loaded yet.
 */
export function drawCastleBackdrop(ctx: CanvasRenderingContext2D, n: number, w: number, h: number, t: number, top = 0, tall?: { from: number; floor: number }): boolean {
  if (!castlePainted(n)) return false;
  const b = built[n]!;
  const info = CASTLES[n] ?? { name: '', x: 0.5 };
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // the painting: the picture's height (upright, with the room above it: `top`, storyArt.ts drawStoryScene, or its top edge showed as a
  // hard line across the sky), castle centred at 0.64 of the width, with a slow push
  const foot = tall ? tall.floor + (tall.floor - tall.from) * 0.1 : h * 1.02;
  const sc = (tall ? foot - tall.from : top > 0 ? (h * 1.02 + top) * 1.02 : h * 0.95) / (b.h - (info.sky ?? 0)) * (1 + 0.012 * Math.sin(t * 0.12));
  const dw = b.w * sc;
  const dh = b.h * sc;
  const x0 = w * 0.64 - info.x * dw + Math.sin(t * 0.09) * 6;
  // the filler covers everything, with room for the camera's zoom and lift
  ctx.drawImage(b.bg, -w * 0.5, foot - 2 * dh, w * 2, 3 * dh);
  ctx.drawImage(b.fg, x0, foot - dh, dw, dh);
  ctx.restore();
  return true;
}
