/**
 * neighboursArt — THE NEIGHBOURS drawn (neighbours.ts, ENG-W6HERD). Every picture is a NAMED STAND-IN on one sheet, through one lookup (`put` below,
 * neighboursAtlasData.ts), so a painted frame drops in by its name. Stamps only: no gradient, filter or clip made in a frame (PERFORMANCE-RULES §2);
 * in gray water a picture is cut off at the water's top, in clear water all of it is there and the water is drawn over it.
 * It reads as an ANIMAL by how it moves, before any picture: it breathes, its head goes its own way a little, it blinks, it leans into a stroll and
 * trails a wake, it shivers and blows bubbles before it goes under, and it goes under nose first.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawAfter } from './ringsArt.ts';
import { NEIGHBOUR_FRAMES, type NeighbourFrame } from './neighboursAtlasData.ts';
import { YAWN, type Back, type Who } from './neighbours.ts';

export const NEIGHBOURS_URL = new URL('../assets/w6/neighbours.webp', import.meta.url).href;
let img: HTMLImageElement | null = null, ok = false;
function sheet(): HTMLImageElement | null {
  if (!img && typeof Image !== 'undefined') {
    const im = (img = new Image()), gone = () => { img = null; ok = false; };
    trackAtlas(im, NEIGHBOURS_URL, () => { ok = true; }, gone, gone);
  }
  return ok ? img : null;
}
/** ask for the sheet as a stage starts, never in play */
export function warmNeighbours(_who: Iterable<Who>): void { sheet(); }

/** what a neighbour is doing now, for its picture */
export interface NeighbourLook {
  /** its warning (0..1) */
  shiver: number;
  /** a caiman's mouth (0 shut, over 0: its eyes squeeze, 1 wide) and s since it spat him out */
  gape: number;
  spat: number;
  /** a heron's head (0 low .. 1 high) */
  lift: number;
  high: number;
  /** what another piece has it do */
  pose: 'sit' | 'pull' | 'chew' | null;
  /** the water it is in hides what is under it */
  gray: boolean;
  /** only its head is up, to look */
  peek: boolean;
}

/**
 * frame `name` with its (ax, ay) at (x, y), looking the way `f`, `sx`, `sy` its breath; cut off at the water's top `cut` (NaN: not). THE ONE LOOKUP
 */
function put(ctx: CanvasRenderingContext2D, name: NeighbourFrame, x: number, y: number, f: 1 | -1, cut: number, sx = 1, sy = 1): void {
  const im = sheet(), q = NEIGHBOUR_FRAMES[name];
  if (!im) return;
  const k = q.gw / q.w, top = y - q.ay * sy, h = q.h * k * sy, show = Number.isNaN(cut) ? 1 : Math.min(1, (cut - top) / h);
  if (show <= 0) return;
  if (f > 0) ctx.drawImage(im, q.x, q.y, q.w, q.h * show, x - q.ax * sx, top, q.gw * sx, h * show);
  else { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(im, q.x, q.y, q.w, q.h * show, -x - q.ax * sx, top, q.gw * sx, h * show); ctx.restore(); }
}
/** which yawn it is on, 0 none, 1 half, 2 wide */
const yawnOf = (b: Back): 0 | 1 | 2 => { const u = b.yawn / YAWN.lasts; return !(u >= 0 && u < 1) ? 0 : u < 0.2 || u > 0.82 ? 1 : 2; };
/** eyes shut: a slow blink of its own every few seconds, and through its warning */
const shut = (b: Back, L: NeighbourLook, t: number): boolean => L.shiver > 0 || b.phase === 'sink' || (t * 0.9 + b.rest * 1.7 + b.w * 0.37 + b.x * 0.0001) % 4.3 < 0.16;

export function drawNeighbour(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number): void {
  const ph = b.w * 0.7 + b.rest, breath = Math.sin(t * 1.5 + ph), y = b.y - b.up, cut = L.gray ? b.y + 1.5 : NaN;
  // (the shiver: quick, small, side to side; and a stroll's slow roll)
  const x = b.x + (L.shiver > 0 ? Math.sin(t * 58) * (0.8 + 1.8 * L.shiver) : 0), sy = 1 + 0.018 * breath, yawn = yawnOf(b);
  if (b.who === 'heron') { heron(ctx, b, L, t, cut, yawn > 0); return; }
  if (b.who === 'caiman') {
    const g = L.gape, wide = yawn === 2 || g > 0.55, half = yawn === 1 || g > 0.12;
    put(ctx, wide ? 'caiman-wide' : half ? 'caiman-half' : 'caiman-calm', x, y, b.face, cut, 1, sy);
    return;
  }
  if (b.who === 'turtle') { put(ctx, yawn ? 'turtle-wide' : 'turtle-calm', x, y, b.face, cut, 1, sy); return; }
  const face = L.pose === 'chew' ? (Math.floor(t * 3.2) % 2 ? 'chew' : 'calm') : yawn === 2 ? 'wide' : yawn === 1 ? 'half' : shut(b, L, t) ? 'blink' : 'calm';
  put(ctx, b.who === 'calf' ? `calf-${face === 'chew' ? 'half' : face}` : `manatee-${face}`, x, y, b.face, cut, 1, sy);
}

const LINE = '#2a2620';
/** the heron: its body stands still on its leg, its head is where the back is, and the neck bends between them */
function heron(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number, cut: number, yawn: boolean): void {
  const f = b.face, low = 1 - L.lift, dip = b.on ? 0 : Math.max(0, Math.sin(t * 1.1 + b.x)) * 5 * low;
  const nx = b.x - f * 58, ny = b.y - 92, hx = b.x - f * 14, hy = b.y - b.up + 16 + dip;
  put(ctx, 'heron-body', nx + f * 4, ny, -f as 1 | -1, cut);
  // (the neck: out and down to the water when it is low, a long S when it is high)
  const c1x = nx + f * (18 + 30 * low), c1y = ny - 46 + 16 * L.lift, c2x = hx - f * (20 - 26 * low), c2y = hy + (hy < ny ? 34 : -46);
  const neck = (w: number, col: string) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(nx - f * 4, ny + 10); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, hx, hy + 2); ctx.stroke(); };
  ctx.lineCap = 'butt';
  neck(19, LINE);
  neck(14.5, '#8fa9c4');
  ctx.save(); ctx.translate(f * 3, 1.5); neck(4.5, '#dfe6e6'); ctx.restore();
  put(ctx, yawn ? 'heron-wide' : 'heron-calm', b.x, b.y - b.up + dip, -f as 1 | -1, cut);
}

/** over it and him: the water where the body meets it, its wake as it strolls, the bubbles at its nose before it goes under, the ring where it went */
export function neighbourWaterline(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number): void {
  if (b.who === 'heron') return;
  const w = b.w / 2, up = b.up > -6;
  if (up) {
    const slow = (t * 0.45 + b.w * 0.01) % 1;
    drawAfter(ctx, b.x + b.face * (w + 8), b.y, slow, 62);
    if (Math.abs(b.v) > 12) for (let k = 0; k < 2; k++) { const u = (t * 1.1 + k * 0.5) % 1; drawAfter(ctx, b.x - b.face * (w * 0.7 + 34 * u), b.y, u, 66); }
  }
  if (L.shiver > 0 || b.phase === 'sink') {
    const nose = b.x + b.face * (w + (b.who === 'caiman' ? 60 : b.who === 'turtle' ? 6 : 44)), g = ctx.globalAlpha;
    for (let k = 0; k < 5; k++) {
      const u = (t * 1.9 + k * 0.21) % 1, r = 3 + 2.4 * ((k * 7) % 3);
      ctx.globalAlpha = g * (1 - u) * Math.min(1, 0.5 + L.shiver);
      ctx.fillStyle = '#f3f8f6'; ctx.strokeStyle = LINE; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(nose + ((k * 11) % 26) - 13 + Math.sin(u * 7 + k) * 3, b.y - 2 - 17 * u, r * (0.6 + 0.5 * u), 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = g;
  }
}
