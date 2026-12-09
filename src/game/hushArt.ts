/**
 * hushArt — how the hunted ground's pieces are drawn (hush.ts, ENG-35G).
 *
 * PAINTED (Hugging Face, the lead's cut pieces; each baked ONCE at load, sized against Pokey): the lantern stone, the moss curtain, the
 * dry-leaf floor strip, the border's dead thorns and the tangle overlay. Until a piece's picture is in, its painter draws nothing and
 * returns false: no code-drawn stand-in ships (a DEV build may outline where it stands, devOutline).
 *
 * CODE TOUCHES (small, STAGE-RULES §4): the lantern's warm edge glow (one sprite, baked once), the noise ring (a thin stroked ring), and the
 * hush's cool tint and edge vignette (the vignette baked once per view size; drawn with one drawImage and one fillRect a frame).
 */
import { HUSH } from './hush.ts';

type Pic = HTMLCanvasElement | HTMLImageElement;

/** the painted pieces, by name, once loaded and baked (null until then) */
export type HushPiece = 'lantern' | 'curtain' | 'leaves' | 'border' | 'tangle';
const baked: Record<HushPiece, Pic | null> = { lantern: null, curtain: null, leaves: null, border: null, tangle: null };
/** each piece's drawn size against Pokey (px): what the bake scales its picture to (the tangle is drawn over him, his size) */
//  (the lead's README, reference/art/hf35: lantern ~0.8 Pokey, curtain ~1.4, leaves a floor tile ~0.3, border ~0.6, tangle ~1.2 across)
export const HUSH_SIZE: Record<HushPiece, { h: number }> = {
  lantern: { h: HUSH.lantern.h },
  curtain: { h: HUSH.curtain.h },
  leaves: { h: 27 },
  border: { h: 53 },
  tangle: { h: 109 },
};

const U = (n: string) => new URL(`../assets/w3-35/${n}`, import.meta.url).href;
/** the pictures' urls (the catalog's rows w3-35#*: the lead's Hugging Face cut, reference/art/hf35/cut) */
const URLS: Partial<Record<HushPiece, string>> = {
  lantern: U('lantern-stone.webp'),
  curtain: U('moss-curtain.webp'),
  leaves: U('leaf-strip.webp'),
  border: U('hush-border.webp'),
  tangle: U('tangle-ring.webp'),
};
let started = false;

/** load and bake every piece whose picture is in (once a page; a piece that fails to load stays undrawn) */
export function warmHushArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[HushPiece, string]>) {
    const img = new Image();
    img.onload = () => {
      // (baked once to its drawn size, x2 for a sharp phone: never scaled from the big cut every frame)
      const h = HUSH_SIZE[k].h * 2;
      const w = Math.max(1, Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      baked[k] = c;
    };
    img.src = url;
  }
}

export const hushArtReady = (k: HushPiece): boolean => !!baked[k];

function devBuild(): boolean {
  try {
    return !!import.meta.env.DEV;
  } catch {
    return false;
  }
}

/** a DEV build's outline of where an unpainted piece stands (never in a shipped build): a dashed box and its name */
function devOutline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, name: string, color: string): void {
  if (!devBuild()) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.font = '700 12px sans-serif';
  ctx.fillText(name, x + 4, y + 14);
  ctx.restore();
}

/** a piece's picture standing on the floor `y` centred on `x` (its baked size halved back to world px); false when not in */
function stand(ctx: CanvasRenderingContext2D, k: HushPiece, x: number, y: number, alpha = 1): boolean {
  const pic = baked[k];
  if (!pic) return false;
  const w = pic.width / 2;
  const h = pic.height / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(pic, x - w / 2, y - h, w, h);
  ctx.restore();
  return true;
}

/** the lantern stone on its floor (world px), its warm halo behind it (the glow sprite, code: the README's rule) */
export function drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const g = glowOf();
  if (g && baked.lantern) {
    const r = HUSH.lantern.h * 1.15;
    ctx.save();
    ctx.globalAlpha *= 0.55 + 0.08 * Math.sin(t * 1.7 + x * 0.01);
    ctx.drawImage(g, x - r, y - HUSH.lantern.h * 0.45 - r, r * 2, r * 2);
    ctx.restore();
  }
  if (!stand(ctx, 'lantern', x, y + 3)) devOutline(ctx, x - HUSH.lantern.w / 2, y - HUSH.lantern.h, HUSH.lantern.w, HUSH.lantern.h, 'lantern', '#fbbf24');
}

/**
 * the moss curtain over its floor (world px; the cover's box `x`..`x + w`), in front of him. `rustle` 0..1 sways it (he moved inside),
 * `inside` thins it a little so he shows through as a shape
 */
export function drawCurtain(ctx: CanvasRenderingContext2D, b: { x: number; w: number; y: number }, inside: boolean, rustle: number, t: number): void {
  const pic = baked.curtain;
  if (!pic) {
    devOutline(ctx, b.x, b.y - HUSH.curtain.h, b.w, HUSH.curtain.h, 'curtain', '#4ade80');
    return;
  }
  // (the painted piece is one hanging strand, ~0.4 as wide as tall: the cover's width is hung with overlapping strands, every other one
  //  mirrored, their lengths a little different, each swaying on its own: its foot swings, its rock lip stays)
  const sw = pic.width / 2;
  const n = Math.max(1, Math.ceil(b.w / (sw * 0.85)));
  const step = n > 1 ? (b.w - sw) / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const h = HUSH.curtain.h * (1 + 0.07 * Math.sin(i * 2.3 + b.x * 0.37));
    const sway = Math.sin(t * 1.3 + b.x * 0.01 + i * 1.1) * 0.015 + rustle * Math.sin(t * 9 + i * 1.7) * 0.07;
    ctx.save();
    ctx.globalAlpha *= inside ? 0.86 : 1;
    ctx.translate(b.x + sw / 2 + i * step, b.y - h);
    ctx.transform(i % 2 ? -1 : 1, 0, sway, 1, 0, 0);
    ctx.drawImage(pic, -sw / 2, 0, sw, h);
    ctx.restore();
  }
}

/** a dry-leaf strip along its floor (world px), tiled from its painted piece */
export function drawLeaves(ctx: CanvasRenderingContext2D, s: { x0: number; x1: number; y: number }, view0: number, view1: number): void {
  const pic = baked.leaves;
  if (!pic) {
    devOutline(ctx, s.x0, s.y - 14, s.x1 - s.x0, 18, 'leaves', '#d97706');
    return;
  }
  const w = pic.width / 2;
  const h = pic.height / 2;
  const a = Math.max(s.x0, view0 - w);
  const b = Math.min(s.x1, view1 + w);
  for (let x = s.x0 + Math.floor((a - s.x0) / w) * w; x < b; x += w) {
    const cw = Math.min(w, s.x1 - x);
    ctx.drawImage(pic, 0, 0, (cw / w) * pic.width, pic.height, x, s.y - h * 0.72, cw, h);
  }
}

/** the border's grey dead thorns across the floor at its x (world px) */
export function drawBorder(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  if (!stand(ctx, 'border', x, y + 6)) devOutline(ctx, x - 60, y - 60, 120, 66, 'border', '#94a3b8');
}

/** the tangle over him (world px, his feet at `y`), `u` 0..1 how far it has curled in */
export function drawTangle(ctx: CanvasRenderingContext2D, x: number, y: number, u: number): void {
  const e = Math.min(1, u * 1.6);
  const pic = baked.tangle;
  if (pic) {
    // (centred on his middle, ~45 px over his feet: it closes in from a little wider, turning as it curls, and settles round him)
    const w = pic.width / 2;
    const h = pic.height / 2;
    const k = 1.3 - 0.3 * e;
    ctx.save();
    ctx.globalAlpha *= e;
    ctx.translate(x, y - 45);
    ctx.rotate((1 - e) * 0.7);
    ctx.drawImage(pic, (-w / 2) * k, (-h / 2) * k, w * k, h * k);
    ctx.restore();
    return;
  }
  devOutline(ctx, x - 50, y - 100, 100, 100, `tangle ${u.toFixed(2)}`, '#f472b6');
}

// ─────────────── the code touches ───────────────

let glowSprite: HTMLCanvasElement | null = null;
/** the warm edge glow's sprite (baked once a page) */
function glowOf(): HTMLCanvasElement | null {
  if (glowSprite || typeof document === 'undefined') return glowSprite;
  const r = HUSH.edge.r;
  const c = document.createElement('canvas');
  c.width = c.height = r * 2;
  const g = c.getContext('2d');
  if (!g) return null;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, 'rgba(255, 214, 140, 0.85)');
  gr.addColorStop(0.35, 'rgba(251, 176, 72, 0.45)');
  gr.addColorStop(1, 'rgba(251, 146, 60, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, r * 2, r * 2);
  glowSprite = c;
  return c;
}

/** the lantern's glow on its side of the screen (screen px): a warm half-sun breathing on the edge at the lantern's height `sy` (kept on
 *  the screen), `k` its strength */
export function drawEdgeGlow(ctx: CanvasRenderingContext2D, side: -1 | 1, k: number, vw: number, vh: number, t: number, sy: number): void {
  const s = glowOf();
  if (!s) return;
  const r = HUSH.edge.r;
  ctx.save();
  ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(t * 2.2));
  ctx.drawImage(s, (side < 0 ? 0 : vw) - r, Math.max(r, Math.min(vh - r, sy)) - r, r * 2, r * 2);
  ctx.restore();
}

/** one noise ring (world px): opening to its reach (drawn no wider than HUSH.ring.maxR) and fading over its life; `u` 0..1 its age */
export function drawNoiseRing(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, u: number): void {
  const R = Math.min(HUSH.ring.maxR, r * HUSH.ring.k) * (0.3 + 0.7 * u);
  ctx.save();
  ctx.globalAlpha = (1 - u) * 0.85;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3 * (1 - u) + 1;
  ctx.beginPath();
  ctx.ellipse(x, y - 6, R, R * 0.38, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

let vig: { w: number; h: number; c: HTMLCanvasElement } | null = null;
/** the hush's vignette for a view (baked once per view size: a resize bakes it again, a frame never does) */
function vignetteOf(vw: number, vh: number): HTMLCanvasElement | null {
  const w = Math.max(1, Math.round(vw));
  const h = Math.max(1, Math.round(vh));
  if (vig && vig.w === w && vig.h === h) return vig.c;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
  gr.addColorStop(0, 'rgba(8, 14, 24, 0)');
  gr.addColorStop(1, 'rgba(8, 14, 24, 1)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  vig = { w, h, c };
  return c;
}

/** the hush over the picture (screen px), `k` 0..1: a little cooler, and a faint vignette at the edges */
export function drawHush(ctx: CanvasRenderingContext2D, k: number, vw: number, vh: number): void {
  if (k <= 0.005) return;
  const v = vignetteOf(vw, vh);
  ctx.save();
  ctx.globalAlpha = HUSH.border.cool * k;
  ctx.fillStyle = '#3b5f8f';
  ctx.fillRect(0, 0, vw, vh);
  if (v) {
    ctx.globalAlpha = HUSH.border.vignette * k;
    ctx.drawImage(v, 0, 0, vw, vh);
  }
  ctx.restore();
}
