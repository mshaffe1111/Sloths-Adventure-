/**
 * doorArt — 3-7's HIDDEN DOOR, painted (ENG-37B; the lead's Hugging Face cut, reference/art/hf37/cut, README there; catalog rows w3-37#*):
 *   - 'mouth'   the river's MOUTH: a mossy rock arch, blue-green glow deep inside (~260 world px wide, 2.9 Pokey), its foot on the floor line
 *   - 'tunnel'  the TUNNEL's back wall: a band of cave wall with a moss lip and a row of glowing specks along it (where the waking glowworm
 *               line runs), a stone floor at its foot; it TILES left to right (TUNNEL.w a tile, never stretched)
 *   - 'river'   the GLOWING RIVER: the room behind the door, a cave river of glowworm light (~1600 world px wide), stood behind the ground
 * Each is baked ONCE (the mouth at twice its drawn size, a sharp phone; the tunnel and the river at their own pixels, which are already
 * over their drawn size or near it), never the cut scaled every frame. A piece that fails to load stays undrawn. Pure sizes are exported
 * for the lay check and the toys (no canvas needed to read them).
 */
const U = (n: string) => new URL(`../assets/w3-37/${n}`, import.meta.url).href;

export type DoorPiece = 'mouth' | 'tunnel' | 'river';
/** what is baked: each piece, and the tunnel's first tile (its 'cap', faded in from the left behind the mouth) */
export type DoorBake = DoorPiece | 'tunnelCap';
/** the tunnel band's feathered edges, baked into its tiles once: its top fades in over this share of its height (no hard line along the
 *  cave's roof), and its first tile from the left over this share of its width (no hard edge at the mouth: it comes out of the dark) */
export const TUNNEL_FADE = { top: 0.24, capLeft: 0.6 } as const;

/** the mouth's world size (its picture 537 x 440, drawn 260 wide at its own shape) and the row of its height on the floor line */
export const MOUTH = { w: 260, h: Math.round((260 * 440) / 537), foot: 0.95 } as const;
/**
 * the tunnel band's world size (its picture 723 x 600, drawn 300 tall at its own shape: the README's band; at 360 its specks stood 215 px
 * up, and sideways the line hung under the HUD's bar), the row of its height on the floor line (the top
 * of its painted stone floor) and the row of its glowing specks: a sleeping glowworm hung `speckUp` px over the floor sits on them, inside
 * the stop's reach up (zones.ts GLOW_REACH.up 240)
 */
export const TUNNEL = (() => {
  const h = 300, w = Math.round((723 * h) / 600), foot = 0.83, speck = 0.233;
  return { w, h, foot, speck, speckUp: Math.round((foot - speck) * h) } as const;
})();
/** the river's world size (its picture 1344 x 768, drawn 1600 wide at its own shape) and how far its foot runs on under the floor line
 *  (the ground's earth covers it there: the river's near water reads as running under the bank he stands on) */
export const RIVER = { w: 1600, h: Math.round((1600 * 768) / 1344), under: 150 } as const;

const URLS: Record<DoorPiece, string> = { mouth: U('river-mouth.webp'), tunnel: U('tunnel-wall.webp'), river: U('glow-river.webp') };
const DRAWN: Record<DoorPiece, number> = { mouth: MOUTH.w, tunnel: TUNNEL.w, river: RIVER.w };
const baked: Partial<Record<DoorBake, HTMLCanvasElement>> = {};
let started = false;

/** load and bake every piece (once a page) */
export function warmDoorArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[DoorPiece, string]>) {
    const img = new Image();
    img.onload = () => {
      // (the mouth at twice its drawn width; the others at their own pixels, never over them)
      const w = k === 'mouth' ? Math.min(img.naturalWidth, DRAWN[k] * 2) : img.naturalWidth;
      const h = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g?.drawImage(img, 0, 0, w, h);
      if (g && k === 'tunnel') {
        // (the feathering: a mask of alpha, once, at the bake; the cap is a copy of the tile with its left side faded as well)
        feather(g, w, h, 'top');
        const cap = document.createElement('canvas');
        cap.width = w;
        cap.height = h;
        const cg = cap.getContext('2d');
        if (cg) {
          cg.drawImage(c, 0, 0);
          feather(cg, w, h, 'left');
          baked.tunnelCap = cap;
        }
      }
      baked[k] = c;
    };
    img.src = url;
  }
}

/** fade a baked picture's alpha in from its top (or its left) edge, over TUNNEL_FADE's share (once, at the bake: never a frame's work) */
function feather(g: CanvasRenderingContext2D, w: number, h: number, edge: 'top' | 'left'): void {
  const n = edge === 'top' ? h * TUNNEL_FADE.top : w * TUNNEL_FADE.capLeft;
  const grad = edge === 'top' ? g.createLinearGradient(0, 0, 0, n) : g.createLinearGradient(0, 0, n, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,1)');
  g.save();
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = grad;
  // (the whole picture: 'destination-in' clears every pixel the fill does not cover, and the gradient holds opaque past its last stop)
  g.fillRect(0, 0, w, h);
  g.restore();
}

/** a piece's baked picture, or null while it loads (or headless) */
export const doorArt = (k: DoorBake): HTMLCanvasElement | null => baked[k] ?? null;
